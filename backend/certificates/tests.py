import shutil
import tempfile
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APIClient, APITestCase, APITransactionTestCase
from storages.backends.s3 import S3Storage

from certificates.models import CertificateRecord

User = get_user_model()


class CertificateFlowTests(APITestCase):
    def setUp(self):
        self.media_dir = tempfile.mkdtemp()
        self.override = override_settings(MEDIA_ROOT=self.media_dir)
        self.override.enable()

        self.user_a = User.objects.create_user(
            email='a@jmc.edu.in',
            password='Password@123',
            full_name='Participant A',
        )
        self.user_b = User.objects.create_user(
            email='b@jmc.edu.in',
            password='Password@123',
            full_name='Participant B',
        )

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def _auth_client(self, email, password='Password@123'):
        client = APIClient()
        res = client.post('/api/login/', {'email': email, 'password': password}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return client

    def test_home_before_generation_shows_input_and_generate_action(self):
        client = self._auth_client('a@jmc.edu.in')
        res = client.get('/api/home/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertFalse(res.data['certificate_generated'])
        self.assertIsNone(res.data['confirmed_name'])
        self.assertTrue(res.data['show_name_input'])
        self.assertTrue(res.data['show_generate_action'])
        self.assertFalse(res.data['show_download_action'])

    def test_download_before_generation_returns_404(self):
        client = self._auth_client('a@jmc.edu.in')
        res = client.get('/api/certificate/download/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_generate_rejects_blank_and_oversized_names(self):
        client = self._auth_client('a@jmc.edu.in')

        blank_res = client.post('/api/certificate/generate/', {'full_name': '   '}, format='json')
        self.assertEqual(blank_res.status_code, status.HTTP_400_BAD_REQUEST)

        long_res = client.post('/api/certificate/generate/', {'full_name': 'A' * 121}, format='json')
        self.assertEqual(long_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_first_generation_locks_name_and_allows_repeat_downloads(self):
        client = self._auth_client('a@jmc.edu.in')

        gen_res = client.post(
            '/api/certificate/generate/',
            {'full_name': '  Mohammed   Mafaz T.S  '},
            format='json',
        )
        self.assertEqual(gen_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(gen_res.data['certificate_generated'])
        self.assertEqual(gen_res.data['confirmed_name'], 'Mohammed Mafaz T.S')
        self.assertFalse(gen_res.data['show_name_input'])
        self.assertFalse(gen_res.data['show_generate_action'])
        self.assertTrue(gen_res.data['show_download_action'])

        # Second generation or name edit attempt must be rejected.
        second_res = client.post(
            '/api/certificate/generate/',
            {'full_name': 'Different Name'},
            format='json',
        )
        self.assertEqual(second_res.status_code, status.HTTP_409_CONFLICT)

        # Re-login and check /home/ preserves locked status.
        relogin_client = self._auth_client('a@jmc.edu.in')
        home_res = relogin_client.get('/api/home/')
        self.assertEqual(home_res.status_code, status.HTTP_200_OK)
        self.assertTrue(home_res.data['certificate_generated'])
        self.assertEqual(home_res.data['confirmed_name'], 'Mohammed Mafaz T.S')
        self.assertFalse(home_res.data['show_name_input'])
        self.assertTrue(home_res.data['show_download_action'])

        # Repeat downloads all succeed, stream identical PDF bytes, and keep download available.
        dl1 = relogin_client.get('/api/certificate/download/')
        self.assertEqual(dl1.status_code, status.HTTP_200_OK)
        self.assertEqual(dl1['Content-Type'], 'application/pdf')
        bytes1 = dl1.content
        self.assertTrue(bytes1.startswith(b'%PDF'))

        dl2 = relogin_client.get('/api/certificate/download/')
        self.assertEqual(dl2.status_code, status.HTTP_200_OK)
        bytes2 = dl2.content
        self.assertEqual(bytes1, bytes2)

        dl3 = relogin_client.get('/api/certificate/download/')
        self.assertEqual(dl3.status_code, status.HTTP_200_OK)
        bytes3 = dl3.content
        self.assertEqual(bytes1, bytes3)

        # /home/ preserves confirmed name and keeps download enabled.
        after_dl_home = relogin_client.get('/api/home/')
        self.assertEqual(after_dl_home.status_code, status.HTTP_200_OK)
        self.assertEqual(after_dl_home.data['full_name'], 'Mohammed Mafaz T.S')
        self.assertFalse(after_dl_home.data['can_generate'])
        self.assertTrue(after_dl_home.data['can_download'])
        self.assertTrue(after_dl_home.data['show_download_action'])

        record = CertificateRecord.objects.get(participant=self.user_a)
        self.assertEqual(record.download_count, 3)

    def test_participant_cannot_access_another_participants_certificate(self):
        client_a = self._auth_client('a@jmc.edu.in')
        client_a.post('/api/certificate/generate/', {'full_name': 'Participant A'}, format='json')

        # Participant B (even if sending participant_id in query/body) cannot see or download A's certificate.
        client_b = self._auth_client('b@jmc.edu.in')
        home_b = client_b.get(f'/api/home/?participant_id={self.user_a.pk}')
        self.assertEqual(home_b.status_code, status.HTTP_200_OK)
        self.assertFalse(home_b.data['certificate_generated'])

        dl_b = client_b.get(f'/api/certificate/download/?participant_id={self.user_a.pk}')
        self.assertEqual(dl_b.status_code, status.HTTP_404_NOT_FOUND)

    def test_missing_certificate_file_returns_safe_404(self):
        client = self._auth_client('a@jmc.edu.in')
        client.post('/api/certificate/generate/', {'full_name': 'Participant A'}, format='json')
        record = CertificateRecord.objects.get(participant=self.user_a)
        record.certificate_file.storage.delete(record.certificate_file.name)

        res = client.get('/api/certificate/download/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertNotIn(self.media_dir, str(res.data))
        record.refresh_from_db()
        self.assertEqual(record.download_count, 0)

    def test_admin_cannot_use_participant_certificate_endpoints(self):
        admin_user = User.objects.create_superuser(
            email='admin-cert-check@jmc.edu.in',
            password='AdminPassword@123',
            full_name='Admin User',
        )
        client = APIClient()
        client.force_authenticate(user=admin_user)
        gen_res = client.post('/api/certificate/generate/', {'full_name': 'Admin Name'}, format='json')
        self.assertEqual(gen_res.status_code, status.HTTP_403_FORBIDDEN)
        dl_res = client.get('/api/certificate/download/')
        self.assertEqual(dl_res.status_code, status.HTTP_403_FORBIDDEN)


class ConcurrentGenerationTests(APITransactionTestCase):
    def setUp(self):
        self.media_dir = tempfile.mkdtemp()
        self.override = override_settings(MEDIA_ROOT=self.media_dir)
        self.override.enable()
        self.user = User.objects.create_user(email='race@jmc.edu.in', password='Password@123')

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def test_duplicate_concurrent_generation_creates_only_one_record(self):
        login_client = APIClient()
        login_res = login_client.post(
            '/api/login/',
            {'email': 'race@jmc.edu.in', 'password': 'Password@123'},
            format='json',
        )
        token = login_res.data['access']

        def attempt_generate(_):
            c = APIClient()
            c.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
            return c.post('/api/certificate/generate/', {'full_name': 'Race User'}, format='json').status_code

        with ThreadPoolExecutor(max_workers=2) as pool:
            statuses = list(pool.map(attempt_generate, range(2)))

        self.assertEqual(CertificateRecord.objects.filter(participant=self.user).count(), 1)
        self.assertIn(status.HTTP_201_CREATED, statuses)
        self.assertTrue(all(code in (status.HTTP_201_CREATED, status.HTTP_409_CONFLICT) for code in statuses))

    def test_concurrent_repeat_downloads_all_succeed_with_identical_pdf(self):
        login_client = APIClient()
        login_res = login_client.post(
            '/api/login/',
            {'email': 'race@jmc.edu.in', 'password': 'Password@123'},
            format='json',
        )
        token = login_res.data['access']
        login_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        gen_res = login_client.post('/api/certificate/generate/', {'full_name': 'Race User'}, format='json')
        self.assertEqual(gen_res.status_code, status.HTTP_201_CREATED)

        def attempt_download(_):
            c = APIClient()
            c.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
            res = c.get('/api/certificate/download/')
            return (res.status_code, res.content)

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(attempt_download, range(2)))

        self.assertTrue(all(code == status.HTTP_200_OK for code, _ in results))
        self.assertEqual(results[0][1], results[1][1])
        self.assertEqual(CertificateRecord.objects.filter(participant=self.user).count(), 1)


class AdminCertificateGenerationTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email='cert-admin@jmc.edu.in',
            password='AdminPassword@123',
            full_name='Cert Admin',
        )
        self.participant = User.objects.create_user(
            email='cert-student@jmc.edu.in',
            password='StudentPassword@123',
            full_name='Cert Student',
        )

    def test_admin_certificate_generation_requires_admin_role(self):
        unauth_res = self.client.post(
            '/api/admin/certificates/generate/',
            {'full_name': 'Test Recipient'},
            format='json',
        )
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.participant)
        part_res = self.client.post(
            '/api/admin/certificates/generate/',
            {'full_name': 'Test Recipient'},
            format='json',
        )
        self.assertEqual(part_res.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        admin_res = self.client.post(
            '/api/admin/certificates/generate/',
            {'full_name': 'Test Recipient'},
            format='json',
        )
        self.assertEqual(admin_res.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_res['Content-Type'], 'application/pdf')
        self.assertTrue(admin_res.content.startswith(b'%PDF'))


class SupabaseStorageIntegrationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='supabase-test@jmc.edu.in',
            password='Password@123',
            full_name='Supabase Tester',
        )
        self.client = APIClient()
        login_res = self.client.post(
            '/api/login/',
            {'email': 'supabase-test@jmc.edu.in', 'password': 'Password@123'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")

    @override_settings(
        AWS_ACCESS_KEY_ID='dummy-access-key',
        AWS_SECRET_ACCESS_KEY='dummy-secret-key',
        AWS_STORAGE_BUCKET_NAME='certificates',
        AWS_S3_ENDPOINT_URL='https://hnwpqigoerfitggehzcs.storage.supabase.co/storage/v1/s3',
        AWS_S3_REGION_NAME='ap-southeast-1',
        AWS_S3_SIGNATURE_VERSION='s3v4',
        AWS_S3_ADDRESSING_STYLE='path',
        AWS_DEFAULT_ACL=None,
        AWS_QUERYSTRING_AUTH=True,
        AWS_S3_FILE_OVERWRITE=False,
        AWS_S3_OBJECT_PARAMETERS={
            'ContentType': 'application/pdf',
            'CacheControl': 'private, max-age=0, no-store',
        },
    )
    def test_supabase_s3_storage_configured_privately(self):
        storage = S3Storage()
        self.assertEqual(storage.bucket_name, 'certificates')
        self.assertEqual(
            storage.endpoint_url,
            'https://hnwpqigoerfitggehzcs.storage.supabase.co/storage/v1/s3',
        )
        self.assertEqual(storage.region_name, 'ap-southeast-1')
        self.assertEqual(storage.signature_version, 's3v4')
        self.assertEqual(storage.addressing_style, 'path')
        self.assertIsNone(storage.default_acl)
        self.assertTrue(storage.querystring_auth)
        self.assertFalse(storage.file_overwrite)
        self.assertEqual(storage.object_parameters.get('ContentType'), 'application/pdf')

    def test_upload_failure_leaves_no_record_and_allows_safe_retry(self):
        with patch('certificates.views.default_storage.save', side_effect=OSError('S3 unreachable')):
            fail_res = self.client.post(
                '/api/certificate/generate/',
                {'full_name': 'Supabase Tester'},
                format='json',
            )
        self.assertEqual(fail_res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertNotIn('S3 unreachable', str(fail_res.data))
        self.assertFalse(CertificateRecord.objects.filter(participant=self.user).exists())

        # Retry succeeds once storage recovers
        media_dir = tempfile.mkdtemp()
        try:
            with override_settings(MEDIA_ROOT=media_dir):
                ok_res = self.client.post(
                    '/api/certificate/generate/',
                    {'full_name': 'Supabase Tester'},
                    format='json',
                )
                self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)
                cert = CertificateRecord.objects.get(participant=self.user)
                self.assertTrue(cert.certificate_file.name.startswith('certificates/'))
                self.assertNotIn('http', cert.certificate_file.name)
        finally:
            shutil.rmtree(media_dir, ignore_errors=True)

    def test_db_failure_cleans_up_uploaded_storage_object(self):
        media_dir = tempfile.mkdtemp()
        try:
            with override_settings(MEDIA_ROOT=media_dir):
                with patch(
                    'certificates.views.CertificateRecord.objects.create',
                    side_effect=RuntimeError('DB write error'),
                ), patch('certificates.views.default_storage.delete') as mock_delete:
                    res = self.client.post(
                        '/api/certificate/generate/',
                        {'full_name': 'Rollback Tester'},
                        format='json',
                    )
                    self.assertEqual(res.status_code, status.HTTP_500_INTERNAL_SERVER_ERROR)
                    self.assertTrue(mock_delete.called)
        finally:
            shutil.rmtree(media_dir, ignore_errors=True)

    def test_storage_download_error_returns_503_safely(self):
        media_dir = tempfile.mkdtemp()
        try:
            with override_settings(MEDIA_ROOT=media_dir):
                gen_res = self.client.post(
                    '/api/certificate/generate/',
                    {'full_name': 'Download Error User'},
                    format='json',
                )
                self.assertEqual(gen_res.status_code, status.HTTP_201_CREATED)

                with patch(
                    'django.core.files.storage.FileSystemStorage.open',
                    side_effect=OSError('Secret bucket connection failed'),
                ):
                    dl_res = self.client.get('/api/certificate/download/')
                    self.assertEqual(dl_res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
                    self.assertNotIn('Secret bucket', str(dl_res.data))
        finally:
            shutil.rmtree(media_dir, ignore_errors=True)

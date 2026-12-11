from django.contrib.auth import get_user_model
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class ParticipantAuthTests(APITestCase):
    def setUp(self):
        self.email = 'participant@jmc.edu.in'
        self.password = 'SecurePass@2027'
        self.user = User.objects.create_user(
            email=self.email,
            password=self.password,
            full_name='Mohammed Mafaz T.S',
        )

    def test_login_existing_participant_succeeds(self):
        response = self.client.post(
            '/api/login/',
            {'email': self.email, 'password': self.password},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['participant']['email'], self.email)
        self.assertNotIn('password', response.data['participant'])

    def test_login_unknown_email_fails_and_does_not_create_user(self):
        response = self.client.post(
            '/api/login/',
            {'email': 'unknown@jmc.edu.in', 'password': 'SomePassword123'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(User.objects.filter(email='unknown@jmc.edu.in').exists())

    def test_login_incorrect_password_fails(self):
        response = self.client.post(
            '/api/login/',
            {'email': self.email, 'password': 'WrongPassword'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_no_registration_endpoint_exists(self):
        for route in ('/register/', '/signup/', '/api/register/', '/api/signup/'):
            response = self.client.post(route, {'email': 'new@jmc.edu.in', 'password': 'Password123'})
            self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_home_requires_authentication(self):
        response = self.client.get('/api/home/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_home_returns_participant_status_for_authenticated_user(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/home/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], self.email)
        self.assertFalse(response.data['certificate_generated'])

    def test_home_rejects_invalid_token(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer invalid.jwt.token')
        response = self.client.get('/api/home/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_blacklists_refresh_token(self):
        login_res = self.client.post(
            '/api/login/',
            {'email': self.email, 'password': self.password},
            format='json',
        )
        access = login_res.data['access']
        refresh = login_res.data['refresh']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        logout_res = self.client.post('/api/logout/', {'refresh': refresh}, format='json')
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Re-using the blacklisted refresh token for another logout should fail.
        second_logout = self.client.post('/api/logout/', {'refresh': refresh}, format='json')
        self.assertEqual(second_logout.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_cannot_login_or_use_participant_endpoints(self):
        admin_user = User.objects.create_superuser(
            email='admin-only@jmc.edu.in',
            password='AdminPassword@2027',
            full_name='Admin Only',
        )
        login_res = self.client.post(
            '/api/login/',
            {'email': 'admin-only@jmc.edu.in', 'password': 'AdminPassword@2027'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=admin_user)
        self.assertEqual(self.client.get('/api/home/').status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.post('/api/logout/', {}, format='json').status_code, status.HTTP_403_FORBIDDEN)


class AdminCreateParticipantTests(APITestCase):
    def setUp(self):
        self.admin_email = 'admin@jmc.edu.in'
        self.admin_password = 'AdminSecure@2027'
        self.admin_user = User.objects.create_superuser(
            email=self.admin_email,
            password=self.admin_password,
            full_name='Portal Admin',
        )
        self.participant_email = 'student@jmc.edu.in'
        self.participant_password = 'StudentPass@2027'
        self.participant_user = User.objects.create_user(
            email=self.participant_email,
            password=self.participant_password,
            full_name='Existing Student',
        )

    def _auth_as(self, email, password):
        endpoint = '/api/admin/login/' if email == self.admin_email else '/api/login/'
        res = self.client.post(endpoint, {'email': email, 'password': password}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")

    def test_unauthenticated_request_rejected(self):
        res = self.client.post(
            '/api/admin/users/',
            {
                'full_name': 'New User',
                'email': 'new@jmc.edu.in',
                'password': 'StrongPassword@2027',
                'confirm_password': 'StrongPassword@2027',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_non_admin_participant_cannot_create_user(self):
        self._auth_as(self.participant_email, self.participant_password)
        res = self.client.post(
            '/api/admin/users/',
            {
                'full_name': 'New User',
                'email': 'new@jmc.edu.in',
                'password': 'StrongPassword@2027',
                'confirm_password': 'StrongPassword@2027',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(User.objects.filter(email='new@jmc.edu.in').exists())

    def test_admin_creates_participant_with_hashed_password(self):
        self._auth_as(self.admin_email, self.admin_password)
        raw_pw = 'StrongPassword@2027'
        res = self.client.post(
            '/api/admin/users/',
            {
                'full_name': '  Ahamed Asfar T.S  ',
                'email': 'Ahamed@JMC.EDU.IN',
                'password': raw_pw,
                'confirm_password': raw_pw,
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['user']['email'], 'ahamed@jmc.edu.in')
        self.assertEqual(res.data['user']['full_name'], 'Ahamed Asfar T.S')
        self.assertNotIn('password', res.data['user'])

        created = User.objects.get(email='ahamed@jmc.edu.in')
        self.assertFalse(created.is_staff)
        self.assertNotEqual(created.password, raw_pw)
        self.assertTrue(created.check_password(raw_pw))

    def test_duplicate_email_rejected(self):
        self._auth_as(self.admin_email, self.admin_password)
        res = self.client.post(
            '/api/admin/users/',
            {
                'full_name': 'Duplicate User',
                'email': self.participant_email,
                'password': 'StrongPassword@2027',
                'confirm_password': 'StrongPassword@2027',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_mismatched_passwords_rejected(self):
        self._auth_as(self.admin_email, self.admin_password)
        res = self.client.post(
            '/api/admin/users/',
            {
                'full_name': 'Test User',
                'email': 'mismatch@jmc.edu.in',
                'password': 'StrongPassword@2027',
                'confirm_password': 'DifferentPassword@2027',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(User.objects.filter(email='mismatch@jmc.edu.in').exists())


class AdminAuthAndManagementTests(APITestCase):
    def setUp(self):
        self.admin_email = 'admin@jmc.edu.in'
        self.admin_password = 'AdminSecure@2027'
        self.admin_user = User.objects.create_superuser(
            email=self.admin_email,
            password=self.admin_password,
            full_name='Portal Admin',
        )
        self.participant_email = 'student@jmc.edu.in'
        self.participant_password = 'StudentPass@2027'
        self.participant_user = User.objects.create_user(
            email=self.participant_email,
            password=self.participant_password,
            full_name='Existing Student',
        )

    def _login_admin(self):
        res = self.client.post(
            '/api/admin/login/',
            {'email': self.admin_email, 'password': self.admin_password},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res.data

    def _login_participant(self):
        res = self.client.post(
            '/api/login/',
            {'email': self.participant_email, 'password': self.participant_password},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res.data

    def test_admin_login_succeeds_and_participant_login_to_admin_rejected(self):
        admin_res = self.client.post(
            '/api/admin/login/',
            {'email': self.admin_email, 'password': self.admin_password},
            format='json',
        )
        self.assertEqual(admin_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', admin_res.data)
        self.assertEqual(admin_res.data['admin']['role'], 'Admin')

        participant_res = self.client.post(
            '/api/admin/login/',
            {'email': self.participant_email, 'password': self.participant_password},
            format='json',
        )
        self.assertEqual(participant_res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertNotIn('access', participant_res.data)

    def test_unauthenticated_requests_to_admin_endpoints_return_401(self):
        endpoints = [
            ('get', '/api/admin/me/'),
            ('get', '/api/admin/dashboard/'),
            ('get', '/api/admin/users/'),
            ('get', f'/api/admin/users/{self.participant_user.pk}/'),
            ('patch', f'/api/admin/users/{self.participant_user.pk}/'),
            ('delete', f'/api/admin/users/{self.participant_user.pk}/'),
            ('get', '/api/admin/settings/'),
            ('patch', '/api/admin/settings/'),
            ('post', '/api/admin/logout/'),
        ]
        for method, url in endpoints:
            res = getattr(self.client, method)(url, format='json')
            self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED, f'{method.upper()} {url}')

    def test_participant_requests_to_admin_endpoints_return_403(self):
        self._login_participant()
        endpoints = [
            ('get', '/api/admin/me/'),
            ('get', '/api/admin/dashboard/'),
            ('get', '/api/admin/users/'),
            ('get', f'/api/admin/users/{self.participant_user.pk}/'),
            ('patch', f'/api/admin/users/{self.participant_user.pk}/'),
            ('delete', f'/api/admin/users/{self.participant_user.pk}/'),
            ('get', '/api/admin/settings/'),
            ('patch', '/api/admin/settings/'),
            ('post', '/api/admin/logout/'),
        ]
        for method, url in endpoints:
            res = getattr(self.client, method)(url, format='json')
            self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN, f'{method.upper()} {url}')

    def test_admin_dashboard_and_user_crud(self):
        self._login_admin()

        me_res = self.client.get('/api/admin/me/')
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['email'], self.admin_email)

        dash_res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data['stats']['total_participants'], 1)

        list_res = self.client.get('/api/admin/users/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data['users']), 2)

        patch_res = self.client.patch(
            f'/api/admin/users/{self.participant_user.pk}/',
            {'full_name': 'Updated Student', 'is_active': False},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['user']['full_name'], 'Updated Student')
        self.assertFalse(patch_res.data['user']['is_active'])

        del_res = self.client.delete(f'/api/admin/users/{self.participant_user.pk}/')
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertFalse(User.objects.filter(pk=self.participant_user.pk).exists())

    def test_admin_settings_and_logout_invalidate_refresh(self):
        tokens = self._login_admin()

        settings_res = self.client.get('/api/admin/settings/')
        self.assertEqual(settings_res.status_code, status.HTTP_200_OK)
        self.assertEqual(settings_res.data['admin']['email'], self.admin_email)

        update_res = self.client.patch(
            '/api/admin/settings/',
            {'full_name': 'Chief Admin'},
            format='json',
        )
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertEqual(update_res.data['admin']['full_name'], 'Chief Admin')

        logout_res = self.client.post(
            '/api/admin/logout/',
            {'refresh': tokens['refresh']},
            format='json',
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Reusing blacklisted refresh token must fail
        reuse_res = self.client.post(
            '/api/admin/logout/',
            {'refresh': tokens['refresh']},
            format='json',
        )
        self.assertEqual(reuse_res.status_code, status.HTTP_400_BAD_REQUEST)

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

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from certificates.models import CertificateRecord

from .permissions import IsAdminUser, IsParticipantUser
from .serializers import (
    AdminCreateParticipantSerializer,
    AdminLoginSerializer,
    AdminSettingsUpdateSerializer,
    AdminUpdateUserSerializer,
    ParticipantLoginSerializer,
    ParticipantLogoutSerializer,
)

User = get_user_model()


def _serialize_admin_user_row(user):
    return {
        'id': user.pk,
        'full_name': user.full_name or user.email.split('@')[0],
        'email': user.email,
        'role': 'Admin' if (user.is_staff or user.is_superuser) else 'Participant',
        'is_staff': user.is_staff,
        'is_active': user.is_active,
        'status': 'Active' if user.is_active else 'Inactive',
        'date_joined': user.date_joined.isoformat(),
    }


class ParticipantLoginView(APIView):
    """
    POST /login/ (and /api/login/)
    Authenticates an existing participant using email and password.
    Never creates new accounts.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ParticipantLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'detail': 'Please provide a valid email and password.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        user = User.objects.filter(email__iexact=email).first()
        if user is None or not user.check_password(password) or not user.is_active:
            return Response(
                {'detail': 'Invalid email or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if user.is_staff or user.is_superuser:
            return Response(
                {'detail': 'Administrator accounts must sign in through the Admin Portal.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'participant': {
                    'email': user.email,
                    'name': user.full_name,
                },
            },
            status=status.HTTP_200_OK,
        )


class ParticipantHomeView(APIView):
    """
    GET /home/ (and /api/home/)
    Returns authenticated participant details and authoritative certificate status.
    """

    permission_classes = [IsAuthenticated, IsParticipantUser]

    def get(self, request):
        user = request.user
        cert = CertificateRecord.objects.filter(participant=user, is_generated=True).first()
        is_generated = cert is not None
        confirmed_name = cert.confirmed_name if is_generated else None

        return Response(
            {
                'email': user.email,
                'name': user.full_name,
                'full_name': confirmed_name,
                'certificate_generated': is_generated,
                'confirmed_name': confirmed_name,
                'generated_at': cert.generated_at.isoformat() if is_generated else None,
                'downloaded_at': cert.last_downloaded_at.isoformat() if (is_generated and cert.last_downloaded_at) else None,
                'download_count': cert.download_count if is_generated else 0,
                'can_generate': not is_generated,
                'can_download': is_generated,
                'show_name_input': not is_generated,
                'show_generate_action': not is_generated,
                'show_download_action': is_generated,
            },
            status=status.HTTP_200_OK,
        )


class ParticipantLogoutView(APIView):
    """
    POST /logout/ (and /api/logout/)
    Logs out the authenticated participant and blacklists the refresh token if supplied.
    """

    permission_classes = [IsAuthenticated, IsParticipantUser]

    def post(self, request):
        serializer = ParticipantLogoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'detail': 'Invalid logout payload.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        refresh_token = serializer.validated_data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                return Response(
                    {'detail': 'Invalid or expired refresh token.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class AdminLoginView(APIView):
    """
    POST /api/admin/login/
    Authenticates an administrator account and verifies staff/superuser status in DB.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'detail': 'Please provide a valid admin email and password.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        user = User.objects.filter(email__iexact=email).first()
        if user is None or not user.check_password(password) or not user.is_active:
            return Response(
                {'detail': 'Invalid email or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not (user.is_staff or user.is_superuser):
            return Response(
                {'detail': 'Access denied. Administrator privileges are required.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'admin': {
                    'id': user.pk,
                    'email': user.email,
                    'full_name': user.full_name or 'Admin',
                    'role': 'Admin',
                },
            },
            status=status.HTTP_200_OK,
        )


class AdminMeView(APIView):
    """
    GET /api/admin/me/
    Verifies that the caller holds a valid, non-expired token for an active admin user.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        user = request.user
        return Response(
            {
                'id': user.pk,
                'email': user.email,
                'full_name': user.full_name or 'Admin',
                'role': 'Admin',
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
            },
            status=status.HTTP_200_OK,
        )


class AdminLogoutView(APIView):
    """
    POST /api/admin/logout/
    Logs out the authenticated admin and blacklists the refresh token if supplied.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def post(self, request):
        serializer = ParticipantLogoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'detail': 'Invalid logout payload.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        refresh_token = serializer.validated_data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                return Response(
                    {'detail': 'Invalid or expired refresh token.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return Response({'detail': 'Admin logged out successfully.'}, status=status.HTTP_200_OK)


class AdminDashboardView(APIView):
    """
    GET /api/admin/dashboard/
    Returns live participant & certificate statistics from the database.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        participants_qs = (
            User.objects.filter(is_staff=False, is_superuser=False)
            .select_related('certificate')
            .order_by('-date_joined')
        )

        total_participants = participants_qs.count()
        certs_qs = CertificateRecord.objects.filter(is_generated=True)
        certificates_generated = certs_qs.count()
        certificates_downloaded = certs_qs.filter(download_count__gt=0).count()
        pending_generation = max(0, total_participants - certificates_generated)

        participants = []
        for p in participants_qs:
            cert = getattr(p, 'certificate', None)
            is_gen = cert is not None and cert.is_generated
            if is_gen:
                dl_status = 'Downloaded' if cert.download_count > 0 else 'Not Downloaded'
            else:
                dl_status = None
            participants.append(
                {
                    'id': p.pk,
                    'name': (cert.confirmed_name if is_gen else None) or p.full_name or p.email.split('@')[0],
                    'email': p.email,
                    'certificate_status': 'Generated' if is_gen else 'Not Generated',
                    'download_status': dl_status,
                    'download_count': cert.download_count if is_gen else 0,
                    'generated_at': cert.generated_at.isoformat() if is_gen else None,
                }
            )

        return Response(
            {
                'stats': {
                    'total_participants': total_participants,
                    'certificates_generated': certificates_generated,
                    'certificates_downloaded': certificates_downloaded,
                    'pending_generation': pending_generation,
                },
                'participants': participants,
            },
            status=status.HTTP_200_OK,
        )


class AdminUsersView(APIView):
    """
    GET /api/admin/users/ - Lists all users.
    POST /api/admin/users/ - Admin-only endpoint to create a new participant account with hashed password.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        return Response(
            {
                'users': [_serialize_admin_user_row(u) for u in users],
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        serializer = AdminCreateParticipantSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    'detail': 'Please correct the highlighted errors.',
                    'errors': serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        try:
            participant = User.objects.create_user(
                email=data['email'],
                password=data['password'],
                full_name=data['full_name'],
                is_staff=False,
                is_superuser=False,
            )
        except IntegrityError:
            return Response(
                {'detail': 'An account with this email address already exists.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                'detail': 'Participant account created successfully.',
                'user': _serialize_admin_user_row(participant),
            },
            status=status.HTTP_201_CREATED,
        )


class AdminUserDetailView(APIView):
    """
    GET / PATCH / DELETE /api/admin/users/<user_id>/
    Admin-only endpoint to inspect, update, or delete a user account.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request, user_id):
        target = get_object_or_404(User, pk=user_id)
        return Response({'user': _serialize_admin_user_row(target)}, status=status.HTTP_200_OK)

    def patch(self, request, user_id):
        target = get_object_or_404(User, pk=user_id)
        serializer = AdminUpdateUserSerializer(
            data=request.data,
            context={'user_id': target.pk},
        )
        if not serializer.is_valid():
            return Response(
                {
                    'detail': 'Please correct the highlighted errors.',
                    'errors': serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        if target.pk == request.user.pk:
            if data.get('is_active') is False:
                return Response(
                    {'detail': 'You cannot deactivate your own administrator account.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if data.get('is_staff') is False:
                return Response(
                    {'detail': 'You cannot remove your own administrator privileges.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if 'full_name' in data:
            target.full_name = data['full_name']
        if 'email' in data:
            target.email = data['email']
        if 'is_active' in data:
            target.is_active = data['is_active']
        if 'is_staff' in data:
            target.is_staff = data['is_staff']
            if not data['is_staff']:
                target.is_superuser = False

        try:
            target.save()
        except IntegrityError:
            return Response(
                {'detail': 'An account with this email address already exists.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                'detail': 'User updated successfully.',
                'user': _serialize_admin_user_row(target),
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, user_id):
        target = get_object_or_404(User, pk=user_id)
        if target.pk == request.user.pk:
            return Response(
                {'detail': 'You cannot delete your own administrator account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        target.delete()
        return Response({'detail': 'User deleted successfully.'}, status=status.HTTP_200_OK)


class AdminSettingsView(APIView):
    """
    GET / PATCH /api/admin/settings/
    Returns and updates authenticated administrator profile & portal settings.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        user = request.user
        access_lifetime = settings.SIMPLE_JWT.get('ACCESS_TOKEN_LIFETIME')
        return Response(
            {
                'admin': {
                    'id': user.pk,
                    'full_name': user.full_name or 'Admin',
                    'email': user.email,
                    'role': 'Admin',
                },
                'portal': {
                    'event_name': 'REALIZE YOURSELF 2027 (உன்னை உணர்)',
                    'institution': 'Jamal Mohamed College (Autonomous), Tiruchirappalli',
                    'participant_certificate_limit': 1,
                    'session_timeout_minutes': int(access_lifetime.total_seconds() // 60) if access_lifetime else 120,
                },
            },
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        user = request.user
        serializer = AdminSettingsUpdateSerializer(
            data=request.data,
            context={'user': user},
        )
        if not serializer.is_valid():
            return Response(
                {
                    'detail': 'Please correct the highlighted errors.',
                    'errors': serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'new_password' in data:
            user.set_password(data['new_password'])
        user.save()

        return Response(
            {
                'detail': 'Admin settings updated successfully.',
                'admin': {
                    'id': user.pk,
                    'full_name': user.full_name or 'Admin',
                    'email': user.email,
                    'role': 'Admin',
                },
            },
            status=status.HTTP_200_OK,
        )

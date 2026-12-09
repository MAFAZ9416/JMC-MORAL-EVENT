from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from certificates.models import CertificateRecord

from .serializers import (
    AdminCreateParticipantSerializer,
    ParticipantLoginSerializer,
    ParticipantLogoutSerializer,
)

User = get_user_model()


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

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        cert = CertificateRecord.objects.filter(participant=user, is_generated=True).first()
        is_generated = cert is not None

        return Response(
            {
                'email': user.email,
                'name': user.full_name,
                'certificate_generated': is_generated,
                'confirmed_name': cert.confirmed_name if is_generated else None,
                'generated_at': cert.generated_at.isoformat() if is_generated else None,
                'download_count': cert.download_count if is_generated else 0,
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

    permission_classes = [IsAuthenticated]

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


class AdminCreateParticipantView(APIView):
    """
    POST /api/admin/users/
    Admin-only endpoint to create a new participant account with hashed password.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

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
                'user': {
                    'id': participant.pk,
                    'full_name': participant.full_name,
                    'email': participant.email,
                    'is_active': participant.is_active,
                },
            },
            status=status.HTTP_201_CREATED,
        )

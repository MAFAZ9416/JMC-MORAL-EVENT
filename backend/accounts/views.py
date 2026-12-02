from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.decorators import login_required

from certificates.models import CertificateRecord

from .serializers import ParticipantLoginSerializer, ParticipantLogoutSerializer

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

@login_required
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

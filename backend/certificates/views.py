from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.db import IntegrityError, OperationalError, transaction
from django.http import FileResponse, HttpResponse
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUser, IsParticipantUser

from .models import CertificateRecord
from .pdf_generator import build_certificate_pdf
from .serializers import CertificateGenerateSerializer

User = get_user_model()


class CertificateGenerateView(APIView):
    """
    POST /certificate/generate/ (and /api/certificate/generate/)
    Confirms the participant's full name and generates their certificate once.
    """

    permission_classes = [IsAuthenticated, IsParticipantUser]

    def post(self, request):
        serializer = CertificateGenerateSerializer(data=request.data)
        if not serializer.is_valid():
            errors = serializer.errors.get('full_name', ['Invalid full name.'])
            return Response(
                {'detail': str(errors[0])},
                status=status.HTTP_400_BAD_REQUEST,
            )

        confirmed_name = serializer.validated_data['full_name']

        try:
            with transaction.atomic():
                # Lock the participant row to prevent concurrent duplicate generation.
                locked_user = User.objects.select_for_update().get(pk=request.user.pk)

                existing = CertificateRecord.objects.filter(participant=locked_user).first()
                if existing is not None:
                    return Response(
                        {
                            'detail': 'Certificate has already been generated and the name is permanently locked.',
                            'confirmed_name': existing.confirmed_name,
                            'certificate_generated': True,
                        },
                        status=status.HTTP_409_CONFLICT,
                    )

                pdf_bytes = build_certificate_pdf(confirmed_name)
                safe_slug = slugify(confirmed_name) or f'participant-{locked_user.pk}'
                filename = f'realize-yourself-2027-{safe_slug}-{locked_user.pk}.pdf'

                cert = CertificateRecord(
                    participant=locked_user,
                    confirmed_name=confirmed_name,
                    is_generated=True,
                )
                cert.certificate_file.save(filename, ContentFile(pdf_bytes), save=True)
        except (IntegrityError, OperationalError):
            return Response(
                {'detail': 'Certificate has already been generated or is being processed.'},
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {
                'detail': 'Certificate generated successfully.',
                'certificate_generated': True,
                'is_downloaded': False,
                'confirmed_name': cert.confirmed_name,
                'generated_at': cert.generated_at.isoformat(),
                'show_name_input': False,
                'show_generate_action': False,
                'show_download_action': True,
            },
            status=status.HTTP_201_CREATED,
        )


class CertificateDownloadView(APIView):
    """
    GET /certificate/download/ (and /api/certificate/download/)
    Streams the previously generated certificate PDF once per participant.
    Uses an atomic row lock so simultaneous requests cannot bypass the one-time download limit.
    Note: The server marks the download as consumed once the PDF response is prepared,
    since HTTP cannot guarantee the client saved or opened the downloaded file.
    """

    permission_classes = [IsAuthenticated, IsParticipantUser]

    def get(self, request):
        cert = CertificateRecord.objects.filter(
            participant=request.user,
            is_generated=True,
        ).first()

        if cert is None:
            return Response(
                {'detail': 'Certificate has not been generated yet.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        if cert.download_count >= 1:
            return Response(
                {
                    'detail': 'Your certificate has already been downloaded successfully.',
                    'is_downloaded': True,
                    'downloaded_at': (
                        cert.last_downloaded_at.isoformat() if cert.last_downloaded_at else None
                    ),
                },
                status=status.HTTP_409_CONFLICT,
            )

        if not cert.certificate_file or not cert.certificate_file.storage.exists(cert.certificate_file.name):
            return Response(
                {'detail': 'Certificate file is currently unavailable.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        with cert.certificate_file.open('rb') as file_handle:
            pdf_bytes = file_handle.read()

        safe_slug = slugify(cert.confirmed_name) or 'certificate'
        download_filename = f'REALIZE-YOURSELF-2027-{safe_slug}.pdf'
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{download_filename}"'

        try:
            updated = CertificateRecord.objects.filter(
                pk=cert.pk,
                download_count=0,
            ).update(
                download_count=1,
                last_downloaded_at=timezone.now(),
            )
        except OperationalError:
            updated = 0

        if updated == 0:
            return Response(
                {
                    'detail': 'Your certificate has already been downloaded successfully.',
                    'is_downloaded': True,
                },
                status=status.HTTP_409_CONFLICT,
            )
        return response


class AdminCertificateGenerateView(APIView):
    """
    POST /api/admin/certificates/generate/
    Admin-only endpoint to generate and download a certificate PDF for any participant name.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]

    def post(self, request):
        serializer = CertificateGenerateSerializer(data=request.data)
        if not serializer.is_valid():
            errors = serializer.errors.get('full_name', ['Invalid full name.'])
            return Response(
                {'detail': str(errors[0])},
                status=status.HTTP_400_BAD_REQUEST,
            )

        confirmed_name = serializer.validated_data['full_name']
        pdf_bytes = build_certificate_pdf(confirmed_name)
        safe_slug = slugify(confirmed_name) or 'certificate'
        download_filename = f'REALIZE-YOURSELF-2027-{safe_slug}.pdf'

        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{download_filename}"'
        return response

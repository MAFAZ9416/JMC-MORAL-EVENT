import logging

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.db import IntegrityError, OperationalError, transaction
from django.db.models import F
from django.http import HttpResponse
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

logger = logging.getLogger(__name__)
User = get_user_model()


def _safe_delete_storage_file(storage_backend, object_key):
    """Best-effort cleanup of an orphaned storage object without masking the primary error."""
    if not object_key:
        return
    try:
        storage_backend.delete(object_key)
    except Exception:
        logger.warning('Failed to clean up orphaned certificate object during rollback.')


class CertificateGenerateView(APIView):
    """
    POST /certificate/generate/ (and /api/certificate/generate/)
    Confirms the participant's full name and generates their certificate once.
    Uploads the PDF to the configured storage backend outside the DB transaction,
    then atomically records the reference in Neon PostgreSQL.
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

        # Fast pre-check before generating/uploading to storage.
        existing = CertificateRecord.objects.filter(participant=request.user).first()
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
        safe_slug = slugify(confirmed_name) or f'participant-{request.user.pk}'
        object_key = f'certificates/realize-yourself-2027-{safe_slug}-{request.user.pk}.pdf'

        try:
            saved_key = default_storage.save(object_key, ContentFile(pdf_bytes))
        except Exception as exc:
            err_code = getattr(exc, 'response', {}).get('Error', {}).get('Code', '') if hasattr(exc, 'response') else ''
            logger.error(
                'Certificate storage upload failed (%s%s).',
                exc.__class__.__name__,
                f': {err_code}' if err_code else '',
            )
            return Response(
                {'detail': 'Unable to store the generated certificate right now. Please try again.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            with transaction.atomic():
                # Lock the participant row to prevent concurrent duplicate generation.
                locked_user = User.objects.select_for_update().get(pk=request.user.pk)

                existing = CertificateRecord.objects.filter(participant=locked_user).first()
                if existing is not None:
                    if existing.certificate_file.name != saved_key:
                        _safe_delete_storage_file(default_storage, saved_key)
                    return Response(
                        {
                            'detail': 'Certificate has already been generated and the name is permanently locked.',
                            'confirmed_name': existing.confirmed_name,
                            'certificate_generated': True,
                        },
                        status=status.HTTP_409_CONFLICT,
                    )

                cert = CertificateRecord.objects.create(
                    participant=locked_user,
                    confirmed_name=confirmed_name,
                    is_generated=True,
                    certificate_file=saved_key,
                )
        except (IntegrityError, OperationalError):
            _safe_delete_storage_file(default_storage, saved_key)
            return Response(
                {'detail': 'Certificate has already been generated or is being processed.'},
                status=status.HTTP_409_CONFLICT,
            )
        except Exception as exc:
            _safe_delete_storage_file(default_storage, saved_key)
            logger.error('Certificate database save failed (%s).', exc.__class__.__name__)
            return Response(
                {'detail': 'Unable to save certificate record. Please try again.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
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
    Streams the previously generated certificate PDF without regenerating it.
    Participants can download their generated certificate unlimited times.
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

        if not cert.certificate_file or not cert.certificate_file.name:
            return Response(
                {'detail': 'Certificate file is currently unavailable.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            exists = cert.certificate_file.storage.exists(cert.certificate_file.name)
            if not exists:
                return Response(
                    {'detail': 'Certificate file is currently unavailable.'},
                    status=status.HTTP_404_NOT_FOUND,
                )

            with cert.certificate_file.open('rb') as file_handle:
                pdf_bytes = file_handle.read()
        except Exception as exc:
            err_code = getattr(exc, 'response', {}).get('Error', {}).get('Code', '') if hasattr(exc, 'response') else ''
            logger.error(
                'Certificate storage download failed (%s%s).',
                exc.__class__.__name__,
                f': {err_code}' if err_code else '',
            )
            return Response(
                {'detail': 'Unable to retrieve certificate file right now. Please try again shortly.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        CertificateRecord.objects.filter(pk=cert.pk).update(
            download_count=F('download_count') + 1,
            last_downloaded_at=timezone.now(),
        )

        safe_slug = slugify(cert.confirmed_name) or 'certificate'
        download_filename = f'REALIZE-YOURSELF-2027-{safe_slug}.pdf'
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{download_filename}"'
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

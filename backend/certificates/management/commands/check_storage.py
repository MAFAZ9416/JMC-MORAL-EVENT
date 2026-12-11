from botocore.exceptions import BotoCoreError, ClientError
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Safely verify Supabase S3 storage connectivity using a temporary test PDF object.'

    def handle(self, *args, **options):
        if not getattr(settings, 'USE_S3_MEDIA', False):
            self.stdout.write(self.style.WARNING('USE_S3_MEDIA is False; default_storage is local FileSystemStorage.'))
            return

        has_key = bool(getattr(settings, 'AWS_ACCESS_KEY_ID', ''))
        has_secret = bool(getattr(settings, 'AWS_SECRET_ACCESS_KEY', ''))
        bucket = getattr(settings, 'AWS_STORAGE_BUCKET_NAME', '')
        endpoint = getattr(settings, 'AWS_S3_ENDPOINT_URL', '')
        region = getattr(settings, 'AWS_S3_REGION_NAME', '')

        self.stdout.write(f'Storage backend: {type(default_storage).__name__}')
        self.stdout.write(f'Bucket: {bucket} | Region: {region} | Endpoint configured: {bool(endpoint)}')
        self.stdout.write(f'Credentials present: access_key={has_key}, secret_key={has_secret}')

        if not (has_key and has_secret and bucket and endpoint and region):
            self.stderr.write(self.style.ERROR('Missing required Supabase S3 configuration variables.'))
            return

        test_key = 'certificates/_diagnostic_storage_check.pdf'
        try:
            saved_key = default_storage.save(test_key, ContentFile(b'%PDF-1.4\n%diagnostic\n'))
            self.stdout.write(self.style.SUCCESS(f'1. Upload succeeded: {saved_key}'))

            exists = default_storage.exists(saved_key)
            self.stdout.write(self.style.SUCCESS(f'2. Exists check: {exists}'))

            with default_storage.open(saved_key, 'rb') as f:
                content = f.read()
            if not content.startswith(b'%PDF'):
                raise ValueError('Read-back content did not match expected PDF header.')
            self.stdout.write(self.style.SUCCESS(f'3. Read-back succeeded ({len(content)} bytes)'))

            default_storage.delete(saved_key)
            self.stdout.write(self.style.SUCCESS('4. Cleanup delete succeeded.'))
        except ClientError as exc:
            err = exc.response.get('Error', {})
            code = err.get('Code', 'ClientError')
            msg = err.get('Message', str(exc))
            self.stderr.write(
                self.style.ERROR(f'Supabase S3 ClientError ({code}): {msg}')
            )
            if code in ('InvalidAccessKeyId', 'SignatureDoesNotMatch', '403'):
                self.stderr.write(
                    self.style.WARNING(
                        'Hint: Verify your Supabase S3 Access Key ID and Secret Access Key in backend/.env '
                        '(Supabase S3 keys are typically 32-char access key / 64-char secret key from Project Settings -> Storage -> S3 Access Keys).'
                    )
                )
        except BotoCoreError as exc:
            self.stderr.write(self.style.ERROR(f'Storage network/client error ({type(exc).__name__}): {exc}'))
        except Exception as exc:
            self.stderr.write(self.style.ERROR(f'Unexpected storage error ({type(exc).__name__}): {exc}'))

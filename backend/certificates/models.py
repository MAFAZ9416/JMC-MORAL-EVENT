from django.conf import settings
from django.db import models


class CertificateRecord(models.Model):
    """
    Stores the single, immutable participation certificate for a participant.
    Enforces one certificate per participant via a database-level OneToOneField.
    """

    participant = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='certificate',
    )
    confirmed_name = models.CharField(max_length=120)
    is_generated = models.BooleanField(default=True)
    certificate_file = models.FileField(upload_to='certificates/')
    generated_at = models.DateTimeField(auto_now_add=True)
    download_count = models.PositiveIntegerField(default=0)
    last_downloaded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Certificate Record'
        verbose_name_plural = 'Certificate Records'

    @property
    def is_downloaded(self):
        return self.download_count > 0

    def __str__(self):
        return f'{self.confirmed_name} ({self.participant.email})'

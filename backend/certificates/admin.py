from django.contrib import admin

from .models import CertificateRecord


@admin.register(CertificateRecord)
class CertificateRecordAdmin(admin.ModelAdmin):
    list_display = ('participant', 'confirmed_name', 'is_generated', 'generated_at', 'download_count')
    search_fields = ('participant__email', 'confirmed_name')
    readonly_fields = ('generated_at', 'download_count', 'last_downloaded_at')

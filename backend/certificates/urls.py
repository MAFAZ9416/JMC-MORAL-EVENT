from django.urls import path

from .views import (
    AdminCertificateGenerateView,
    CertificateDownloadView,
    CertificateGenerateView,
)

urlpatterns = [
    path('certificate/generate/', CertificateGenerateView.as_view(), name='certificate-generate'),
    path('certificate/download/', CertificateDownloadView.as_view(), name='certificate-download'),
    path('admin/certificates/generate/', AdminCertificateGenerateView.as_view(), name='admin-certificate-generate'),
]

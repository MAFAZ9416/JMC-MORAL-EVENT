from django.urls import path

from .views import CertificateDownloadView, CertificateGenerateView

urlpatterns = [
    path('certificate/generate/', CertificateGenerateView.as_view(), name='certificate-generate'),
    path('certificate/download/', CertificateDownloadView.as_view(), name='certificate-download'),
]

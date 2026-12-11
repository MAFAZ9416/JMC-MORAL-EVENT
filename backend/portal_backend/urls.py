from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(_request):
    return JsonResponse({'status': 'ok'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    # Participant routes mounted both at root and under /api/
    path('', include('accounts.urls')),
    path('', include('certificates.urls')),
    path('api/', include('accounts.urls')),
    path('api/', include('certificates.urls')),
]

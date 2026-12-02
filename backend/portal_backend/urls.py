from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    # Participant routes mounted both at root and under /api/
    path('', include('accounts.urls')),
    path('', include('certificates.urls')),
    path('api/', include('accounts.urls')),
    path('api/', include('certificates.urls')),
]

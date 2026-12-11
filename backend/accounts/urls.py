from django.urls import path

from .views import (
    AdminDashboardView,
    AdminLoginView,
    AdminLogoutView,
    AdminMeView,
    AdminSettingsView,
    AdminUserDetailView,
    AdminUsersView,
    ParticipantHomeView,
    ParticipantLoginView,
    ParticipantLogoutView,
)

urlpatterns = [
    path('login/', ParticipantLoginView.as_view(), name='participant-login'),
    path('home/', ParticipantHomeView.as_view(), name='participant-home'),
    path('logout/', ParticipantLogoutView.as_view(), name='participant-logout'),
    path('admin/login/', AdminLoginView.as_view(), name='admin-login'),
    path('admin/me/', AdminMeView.as_view(), name='admin-me'),
    path('admin/logout/', AdminLogoutView.as_view(), name='admin-logout'),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/users/', AdminUsersView.as_view(), name='admin-users'),
    path('admin/users/<int:user_id>/', AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('admin/settings/', AdminSettingsView.as_view(), name='admin-settings'),
]

from django.urls import path

from .views import ParticipantHomeView, ParticipantLoginView, ParticipantLogoutView

urlpatterns = [
    path('login/', ParticipantLoginView.as_view(), name='participant-login'),
    path('home/', ParticipantHomeView.as_view(), name='participant-home'),
    path('logout/', ParticipantLogoutView.as_view(), name='participant-logout'),
]

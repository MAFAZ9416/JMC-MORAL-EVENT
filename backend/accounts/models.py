from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from .managers import ParticipantUserManager


class ParticipantUser(AbstractBaseUser, PermissionsMixin):
    """Participant account stored in the database (email + hashed password)."""

    email = models.EmailField(unique=True, max_length=254)
    full_name = models.CharField(max_length=120, blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = ParticipantUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = 'Participant User'
        verbose_name_plural = 'Participant Users'

    def __str__(self):
        return self.email

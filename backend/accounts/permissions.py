from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    """
    Allows access only to active, authenticated administrator accounts
    verified against the database user record (is_staff or is_superuser).
    """

    message = 'Administrator privileges are required to access this resource.'

    def has_permission(self, request, view):
        user = getattr(request, 'user', None)
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and (user.is_staff or user.is_superuser)
        )

from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """Allow access only to authenticated PackVision administrators."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role == 'admin' or request.user.is_superuser)
        )


class IsOwnerOrAdmin(permissions.BasePermission):
    """Customers can only access their own records; admins can access all."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == 'admin' or request.user.is_superuser:
            return True
        if hasattr(obj, 'user'):
            return obj.user_id == request.user.id
        if hasattr(obj, 'package'):
            return obj.package.user_id == request.user.id
        return False

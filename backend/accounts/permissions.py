from rest_framework.permissions import BasePermission


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        if not request.auth:
            return False

        return request.auth.get("role") == "customer"


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        if not request.auth:
            return False

        return request.auth.get("role") == "admin"

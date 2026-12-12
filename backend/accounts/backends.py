
from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model
from django.db.models import Q


class EmailOrUsernameBackend(ModelBackend):

    def authenticate(self, request, username=None, password=None, **kwargs):
        User = get_user_model()

        if username is None or password is None:
            return None

        users = list(
            User.objects.filter(
                Q(username__iexact=username) |
                Q(email__iexact=username)
            )[:2]
        )

        if len(users) != 1:
            return None

        user = users[0]

        if user.check_password(password) and self.user_can_authenticate(user):
            return user

        return None

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


class Command(BaseCommand):
    help = "Check production admin account"

    def handle(self, *args, **options):
        User = get_user_model()

        users = User.objects.filter(
            email__iexact="mouqueeranwar@gmail.com"
        )

        if not users.exists():
            self.stdout.write(self.style.ERROR(
                "No account found for this email."
            ))
            return

        for user in users:
            self.stdout.write(
                f"Username: {user.username}"
            )
            self.stdout.write(
                f"Role: {user.role}"
            )
            self.stdout.write(
                f"Active: {user.is_active}"
            )
            self.stdout.write(
                f"Staff: {user.is_staff}"
            )
            self.stdout.write(
                f"Superuser: {user.is_superuser}"
            )
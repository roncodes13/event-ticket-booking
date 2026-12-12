
from django.conf import settings
from django.db import models
from django.db.models import Q, F


class Booking(models.Model):

    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="bookings"
    )

    event = models.ForeignKey(
        "events.Event",
        on_delete=models.PROTECT,
        related_name="bookings"
    )

    tickets = models.PositiveIntegerField()

    total_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CONFIRMED
    )

    booked_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-booked_at"]
        constraints = [
            models.CheckConstraint(
                condition=Q(tickets__gte=1),
                name="booking_tickets_at_least_one"
            ),
            models.CheckConstraint(
                condition=Q(total_price__gte=0),
                name="booking_total_price_nonnegative"
            ),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.event.name}"

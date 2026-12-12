
from django.db import models
from django.db.models import Q


class Event(models.Model):

    class Category(models.TextChoices):
        CONCERT = "concert", "Concert"
        CONFERENCE = "conference", "Conference"
        SPORTS = "sports", "Sports"
        THEATRE = "theatre", "Theatre"

    event_code = models.CharField(
        max_length=30,
        unique=True
    )

    name = models.CharField(max_length=200)

    venue = models.CharField(max_length=255)

    category = models.CharField(
        max_length=20,
        choices=Category.choices
    )

    description = models.TextField(blank=True)

    date_time = models.DateTimeField()

    ticket_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    total_seats = models.PositiveIntegerField()

    available_seats = models.PositiveIntegerField()

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["date_time"]
        constraints = [
            models.CheckConstraint(
                condition=Q(ticket_price__gte=0),
                name="event_ticket_price_nonnegative"
            ),
            models.CheckConstraint(
                condition=Q(available_seats__lte=models.F("total_seats")),
                name="event_available_seats_lte_capacity"
            ),
        ]

    def __str__(self):
        return f"{self.event_code} - {self.name}"

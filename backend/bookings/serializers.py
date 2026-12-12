
from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):

    event_name = serializers.CharField(
        source="event.name",
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            "id",
            "event",
            "event_name",
            "tickets",
            "total_price",
            "status",
            "booked_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "total_price",
            "status",
            "booked_at",
            "updated_at",
        ]

    def validate_tickets(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "You must book at least one ticket."
            )
        return value


from rest_framework import serializers
from .models import Event


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event
        fields = "__all__"
        read_only_fields = [
            "id",
            "available_seats",
            "created_at",
            "updated_at",
        ]

    def validate_total_seats(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Total seats must be greater than zero."
            )
        return value

    def validate_ticket_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Ticket price cannot be negative."
            )
        return value

    def create(self, validated_data):
        validated_data["available_seats"] = validated_data["total_seats"]
        return super().create(validated_data)

    def update(self, instance, validated_data):
        new_total_seats = validated_data.get(
            "total_seats",
            instance.total_seats
        )

        booked_seats = instance.total_seats - instance.available_seats

        if new_total_seats < booked_seats:
            raise serializers.ValidationError({
                "total_seats": (
                    "Total seats cannot be less than "
                    "the number of already booked seats."
                )
            })

        validated_data["available_seats"] = (
            new_total_seats - booked_seats
        )

        return super().update(instance, validated_data)

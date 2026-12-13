
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from accounts.permissions import IsCustomer
from events.models import Event
from .models import Booking
from .serializers import BookingSerializer


class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related("event", "user")

    def perform_create(self, serializer):
        with transaction.atomic():
            event_id = serializer.validated_data["event"].pk
            tickets = serializer.validated_data["tickets"]

            try:
                event = Event.objects.select_for_update().get(
                    pk=event_id
                )
            except Event.DoesNotExist:
                raise serializers.ValidationError({
                    "event": "This event no longer exists."
                })

            # Prevent booking events that have already started.
            if event.date_time <= timezone.now():
                raise serializers.ValidationError({
                    "event": "You cannot book tickets for a past event or an event that has already started."
                })

            if tickets > event.available_seats:
                raise serializers.ValidationError({
                    "tickets": (
                        f"Only {event.available_seats} "
                        "tickets are currently available."
                    )
                })

            total_price = event.ticket_price * tickets

            serializer.save(
                user=self.request.user,
                event=event,
                total_price=total_price,
            )

            event.available_seats -= tickets
            event.save(
                update_fields=["available_seats", "updated_at"]
            )


class BookingCancelAPIView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request, pk):
        with transaction.atomic():
            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                pk=pk,
                user=request.user,
            )

            if booking.status == Booking.Status.CANCELLED:
                raise serializers.ValidationError(
                    "This booking has already been cancelled."
                )

            event = Event.objects.select_for_update().get(
                pk=booking.event_id
            )

            # Prevent cancellation after the event has started.
            if event.date_time <= timezone.now():
                raise serializers.ValidationError(
                    "You cannot cancel a booking after the event has started."
                )

            new_available_seats = (
                event.available_seats + booking.tickets
            )

            if new_available_seats > event.total_seats:
                raise serializers.ValidationError(
                    "Seat inventory is inconsistent. Contact support."
                )

            event.available_seats = new_available_seats
            event.save(
                update_fields=["available_seats", "updated_at"]
            )

            booking.status = Booking.Status.CANCELLED
            booking.save(
                update_fields=["status", "updated_at"]
            )

        return Response(
            BookingSerializer(booking).data,
            status=status.HTTP_200_OK,
        )

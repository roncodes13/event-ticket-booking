
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from events.models import Event
from .models import Booking

User = get_user_model()


class BookingAPITests(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username="bookingcustomer",
            email="bookingcustomer@example.com",
            password="StrongPass!9384",
            role=User.Role.CUSTOMER,
        )

        self.other_customer = User.objects.create_user(
            username="othercustomer",
            email="othercustomer@example.com",
            password="StrongPass!9384",
            role=User.Role.CUSTOMER,
        )

        self.admin = User.objects.create_user(
            username="bookingadmin",
            email="bookingadmin@example.com",
            password="StrongPass!9384",
            role=User.Role.ADMIN,
        )

        self.event = Event.objects.create(
            event_code="BOOKING-TEST-001",
            name="Booking Test Concert",
            venue="Test Arena",
            category="concert",
            description="Booking test",
            date_time=timezone.now() + timedelta(days=30),
            ticket_price=Decimal("500.00"),
            total_seats=10,
            available_seats=10,
        )

    def authenticate(self, username):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "username": username,
                "password": "StrongPass!9384",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

    def test_customer_can_book_tickets_and_seats_are_reduced(self):
        self.authenticate("bookingcustomer")

        response = self.client.post(
            "/api/bookings/",
            {
                "event": self.event.id,
                "tickets": 2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 8)

        booking = Booking.objects.get(
            user=self.customer,
            event=self.event,
        )

        self.assertEqual(booking.tickets, 2)
        self.assertEqual(booking.total_price, Decimal("1000.00"))
        self.assertEqual(booking.status, Booking.Status.CONFIRMED)

    def test_booking_more_than_available_seats_is_rejected(self):
        self.authenticate("bookingcustomer")

        response = self.client.post(
            "/api/bookings/",
            {
                "event": self.event.id,
                "tickets": 11,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_customer_can_cancel_booking_and_seats_are_restored(self):
        booking = Booking.objects.create(
            user=self.customer,
            event=self.event,
            tickets=3,
            total_price=Decimal("1500.00"),
        )

        self.event.available_seats = 7
        self.event.save(update_fields=["available_seats"])

        self.authenticate("bookingcustomer")

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.event.refresh_from_db()
        booking.refresh_from_db()

        self.assertEqual(self.event.available_seats, 10)
        self.assertEqual(booking.status, Booking.Status.CANCELLED)

    def test_customer_cannot_cancel_another_users_booking(self):
        booking = Booking.objects.create(
            user=self.other_customer,
            event=self.event,
            tickets=2,
            total_price=Decimal("1000.00"),
        )

        self.authenticate("bookingcustomer")

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        booking.refresh_from_db()
        self.event.refresh_from_db()

        self.assertEqual(booking.status, Booking.Status.CONFIRMED)
        self.assertEqual(self.event.available_seats, 10)

    def test_booking_cannot_be_cancelled_twice(self):
        booking = Booking.objects.create(
            user=self.customer,
            event=self.event,
            tickets=2,
            total_price=Decimal("1000.00"),
            status=Booking.Status.CANCELLED,
        )

        self.authenticate("bookingcustomer")

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 10)

    def test_customer_cannot_book_an_event_that_has_started(self):
        self.event.date_time = timezone.now() - timedelta(hours=1)
        self.event.save(update_fields=["date_time"])

        self.authenticate("bookingcustomer")

        response = self.client.post(
            "/api/bookings/",
            {
                "event": self.event.id,
                "tickets": 2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_customer_cannot_cancel_booking_after_event_has_started(self):
        self.event.date_time = timezone.now() - timedelta(hours=1)
        self.event.available_seats = 7

        self.event.save(
            update_fields=["date_time", "available_seats"]
        )

        booking = Booking.objects.create(
            user=self.customer,
            event=self.event,
            tickets=3,
            total_price=Decimal("1500.00"),
        )

        self.authenticate("bookingcustomer")

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()
        booking.refresh_from_db()

        self.assertEqual(self.event.available_seats, 7)
        self.assertEqual(booking.status, Booking.Status.CONFIRMED)

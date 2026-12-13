from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Event

User = get_user_model()


class EventAPITests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user(
            username="eventcustomer",
            email="eventcustomer@example.com",
            password="StrongPass!9384",
            role=User.Role.CUSTOMER,
        )

        self.admin = User.objects.create_user(
            username="eventadmin",
            email="eventadmin@example.com",
            password="StrongPass!9384",
            role=User.Role.ADMIN,
        )

        self.event_data = {
            "event_code": "TEST-EVENT-001",
            "name": "Test Concert",
            "venue": "Test Arena",
            "category": "concert",
            "description": "Automated test event",
            "date_time": (timezone.now() + timedelta(days=30)).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 100,
        }

    def authenticate(self, username):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "username": username,
                "password": "StrongPass!9384",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

    def test_public_user_can_list_events(self):
        Event.objects.create(
            **self.event_data,
            available_seats=100,
        )

        response = self.client.get("/api/events/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_admin_can_create_event(self):
        self.authenticate("eventadmin")

        response = self.client.post(
            "/api/events/",
            self.event_data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        event = Event.objects.get(event_code="TEST-EVENT-001")
        self.assertEqual(event.available_seats, 100)

    def test_customer_cannot_create_event(self):
        self.authenticate("eventcustomer")

        response = self.client.post(
            "/api/events/",
            self.event_data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(
            Event.objects.filter(event_code="TEST-EVENT-001").exists()
        )

    def test_duplicate_event_code_is_rejected(self):
        Event.objects.create(
            **self.event_data,
            available_seats=100,
        )

        self.authenticate("eventadmin")

        duplicate_data = {
            **self.event_data,
            "name": "Another Concert",
        }

        response = self.client.post(
            "/api/events/",
            duplicate_data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            Event.objects.filter(event_code="TEST-EVENT-001").count(),
            1,
        )

    def test_negative_ticket_price_is_rejected(self):
        self.authenticate("eventadmin")

        invalid_data = {
            **self.event_data,
            "event_code": "TEST-EVENT-002",
            "ticket_price": "-10.00",
        }

        response = self.client.post(
            "/api/events/",
            invalid_data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(
            Event.objects.filter(event_code="TEST-EVENT-002").exists()
        )
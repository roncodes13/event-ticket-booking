from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

User = get_user_model()


class AccountAPITests(APITestCase):
    def test_customer_registration(self):
        response = self.client.post(
            "/api/accounts/register/",
            {
                "username": "customer1",
                "email": "customer1@example.com",
                "password": "StrongPass!9384",
                "password_confirm": "StrongPass!9384",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            User.objects.filter(email="customer1@example.com").exists()
        )

        user = User.objects.get(email="customer1@example.com")
        self.assertEqual(user.role, User.Role.CUSTOMER)
        self.assertTrue(user.check_password("StrongPass!9384"))

    def test_registration_rejects_mismatched_passwords(self):
        response = self.client.post(
            "/api/accounts/register/",
            {
                "username": "customer2",
                "email": "customer2@example.com",
                "password": "StrongPass!9384",
                "password_confirm": "DifferentPass!9384",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(
            User.objects.filter(email="customer2@example.com").exists()
        )

    def test_customer_can_login_and_access_profile(self):
        User.objects.create_user(
            username="customer3",
            email="customer3@example.com",
            password="StrongPass!9384",
            role=User.Role.CUSTOMER,
        )

        login_response = self.client.post(
            "/api/accounts/login/",
            {
                "username": "customer3",
                "password": "StrongPass!9384",
            },
            format="json",
        )

        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertIn("access", login_response.data)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login_response.data['access']}"
        )

        profile_response = self.client.get("/api/accounts/profile/")

        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_response.data["email"], "customer3@example.com")
        self.assertEqual(profile_response.data["role"], User.Role.CUSTOMER)
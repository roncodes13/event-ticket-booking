
from django.urls import path
from .views import (
    BookingListCreateView,
    BookingCancelAPIView,
)

urlpatterns = [
    path(
        "",
        BookingListCreateView.as_view(),
        name="booking-list-create",
    ),
    path(
        "<int:pk>/cancel/",
        BookingCancelAPIView.as_view(),
        name="booking-cancel",
    ),
]

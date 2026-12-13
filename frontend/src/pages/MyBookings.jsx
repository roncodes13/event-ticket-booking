import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ticket,
  CalendarDays,
  ArrowLeft,
  RefreshCw,
  LoaderCircle,
  XCircle,
  CheckCircle,
  AlertCircle,
  ShieldAlert,
  X,
} from "lucide-react";

const API_URL = "https://event-ticket-booking-pd6l.onrender.com/api/bookings/";

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateString) {
  if (!dateString) return "Date unavailable";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  function getToken() {
    return localStorage.getItem("accessToken");
  }

  async function fetchBookings() {
    const token = getToken();

    if (!token) {
      navigate("/login", {
        state: {
          message: "Please log in to view your bookings.",
        },
      });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        navigate("/login", {
          state: {
            message: "Your session has expired. Please log in again.",
          },
        });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "object"
            ? Object.entries(data)
                .map(
                  ([key, value]) =>
                    `${key}: ${Array.isArray(value) ? value.join(" ") : value}`,
                )
                .join(" ")
            : "Unable to load bookings.",
        );
      }

      const bookingList = Array.isArray(data) ? data : data.results;

      if (!Array.isArray(bookingList)) {
        throw new Error("Unexpected booking data received.");
      }

      setBookings(bookingList);
    } catch (err) {
      console.error("Bookings API error:", err);
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  function openCancelModal(booking) {
    setError("");
    setSuccessMessage("");
    setSelectedBooking(booking);
  }

  function closeCancelModal() {
    if (cancellingId !== null) return;
    setSelectedBooking(null);
  }

  async function confirmCancellation() {
    if (!selectedBooking || cancellingId !== null) return;

    const bookingId = selectedBooking.id;
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setCancellingId(bookingId);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_URL}${bookingId}/cancel/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        const message =
          typeof data === "object"
            ? Object.entries(data)
                .map(
                  ([key, value]) =>
                    `${key}: ${Array.isArray(value) ? value.join(" ") : value}`,
                )
                .join(" ")
            : "Unable to cancel booking.";

        throw new Error(message);
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking.id === bookingId ? data : booking,
        ),
      );

      setSuccessMessage(
        `Booking #${bookingId} has been cancelled successfully.`,
      );

      setSelectedBooking(null);
    } catch (err) {
      console.error("Cancellation error:", err);
      setError(err.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  }

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed",
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "cancelled",
  ).length;

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-[#09090b]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <span className="rounded-xl bg-violet-600 p-2">
              <Ticket size={20} />
            </span>
            Eventora
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Explore events
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-violet-400">
              YOUR ACCOUNT
            </p>

            <h1 className="mt-2 text-3xl font-bold md:text-4xl">My Bookings</h1>

            <p className="mt-3 text-zinc-400">
              Manage your reservations and track your tickets.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:border-violet-500/50 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#141416] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Total bookings</p>
              <Ticket className="text-violet-400" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold">{bookings.length}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#141416] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Confirmed</p>
              <CheckCircle className="text-emerald-400" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold">{confirmedCount}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#141416] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Cancelled</p>
              <XCircle className="text-red-400" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold">{cancelledCount}</p>
          </div>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mt-7 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <CheckCircle size={19} />
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mt-7 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Booking list */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">Your reservations</h2>
            <span className="text-sm text-zinc-500">
              {bookings.length} booking(s)
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-zinc-400">
              <LoaderCircle
                size={35}
                className="animate-spin text-violet-500"
              />
              Loading your bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141416] px-6 py-16 text-center">
              <Ticket size={42} className="mx-auto text-zinc-600" />

              <h3 className="mt-5 text-xl font-semibold">No bookings yet</h3>

              <p className="mt-2 text-sm text-zinc-500">
                You haven't booked any events yet. Find something exciting!
              </p>

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
              >
                Explore events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const isCancelled = booking.status === "cancelled";
                const isCancelling = cancellingId === booking.id;

                return (
                  <article
                    key={booking.id}
                    className="rounded-2xl border border-white/10 bg-[#141416] p-5 transition hover:border-violet-500/30 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                      <div className="flex gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                          <Ticket size={27} />
                        </div>

                        <div>
                          <h3 className="text-lg font-bold">
                            {booking.event_name || `Event #${booking.event}`}
                          </h3>

                          <p className="mt-1 text-sm text-zinc-500">
                            Booking ID: #{booking.id}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-zinc-400">
                            <span className="flex items-center gap-2">
                              <Ticket size={15} />
                              {booking.tickets} ticket(s)
                            </span>

                            <span className="flex items-center gap-2">
                              <CalendarDays size={15} />
                              Booked: {formatDate(booking.booked_at)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <span
                          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            isCancelled
                              ? "bg-red-500/10 text-red-400"
                              : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {isCancelled ? (
                            <XCircle size={14} />
                          ) : (
                            <CheckCircle size={14} />
                          )}

                          {booking.status}
                        </span>

                        <p className="text-xl font-bold">
                          {formatPrice(booking.total_price)}
                        </p>

                        {!isCancelled && (
                          <button
                            onClick={() => openCancelModal(booking)}
                            disabled={isCancelling || cancellingId !== null}
                            className="flex items-center gap-2 rounded-lg border border-red-500/20 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10 disabled:opacity-50"
                          >
                            <XCircle size={15} />
                            Cancel booking
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Modern cancellation confirmation modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeCancelModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#15151b] p-6 shadow-2xl shadow-black/50 sm:p-8"
          >
            <button
              type="button"
              onClick={closeCancelModal}
              disabled={cancellingId !== null}
              aria-label="Close confirmation"
              className="absolute right-5 top-5 rounded-full p-2 text-zinc-500 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
            >
              <X size={19} />
            </button>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
              <ShieldAlert size={28} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-red-400">
              Cancellation request
            </p>

            <h2
              id="cancel-title"
              className="mt-2 text-2xl font-bold tracking-tight"
            >
              Cancel your booking?
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              You're about to cancel this reservation. Please review the booking
              details before continuing.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="font-semibold text-white">
                {selectedBooking.event_name ||
                  `Event #${selectedBooking.event}`}
              </p>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-zinc-500">Booking ID</span>
                <span className="font-medium text-zinc-200">
                  #{selectedBooking.id}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-zinc-500">Tickets</span>
                <span className="font-medium text-zinc-200">
                  {selectedBooking.tickets}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-sm">
                <span className="text-zinc-500">Total amount</span>
                <span className="text-lg font-bold text-white">
                  {formatPrice(selectedBooking.total_price)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/[0.06] p-3">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <p className="text-xs leading-5 text-zinc-400">
                This action cannot be undone. Your tickets will be returned to
                the event's available seats if the cancellation succeeds.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancellingId !== null}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Keep booking
              </button>

              <button
                type="button"
                onClick={confirmCancellation}
                disabled={cancellingId !== null}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId !== null ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  <>
                    <XCircle size={17} />
                    Confirm cancellation
                  </>
                )}
              </button>
            </div>

            <p className="mt-5 text-center text-xs text-zinc-600">
              Eventora · Your experiences, your choice.
            </p>
          </div>
        </div>
      )}

      <footer className="mt-16 border-t border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-zinc-500">
          © 2026 Eventora. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default MyBookings;

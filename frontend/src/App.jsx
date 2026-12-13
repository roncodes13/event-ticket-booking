import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  Music2,
  Trophy,
  Mic2,
  Theater,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  LogIn,
  UserPlus,
  X,
  Minus,
  Plus,
  CheckCircle,
  LogOut,
} from "lucide-react";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";

const API_URL = "https://event-ticket-booking-pd6l.onrender.com/api";
const EVENTS_URL = `${API_URL}/events/`;
const BOOKINGS_URL = `${API_URL}/bookings/`;

const categories = [
  { name: "All", value: "all", icon: Ticket },
  { name: "Concerts", value: "concert", icon: Music2 },
  { name: "Sports", value: "sports", icon: Trophy },
  { name: "Conferences", value: "conference", icon: Mic2 },
  { name: "Theatre", value: "theatre", icon: Theater },
];

const categoryStyles = {
  concert: {
    icon: Music2,
    label: "Concert",
    color: "from-violet-600 to-fuchsia-600",
  },
  sports: {
    icon: Trophy,
    label: "Sports",
    color: "from-blue-600 to-cyan-500",
  },
  conference: {
    icon: Mic2,
    label: "Conference",
    color: "from-orange-500 to-pink-600",
  },
  theatre: {
    icon: Theater,
    label: "Theatre",
    color: "from-emerald-600 to-teal-500",
  },
};

function formatDate(dateString) {
  if (!dateString) return "Date to be announced";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function getErrorMessage(data) {
  if (!data) return "Something went wrong. Please try again.";

  if (typeof data === "string") return data;

  if (Array.isArray(data)) return data.join(" ");

  return Object.entries(data)
    .map(([field, value]) => {
      const message = Array.isArray(value)
        ? value.join(" ")
        : typeof value === "string"
          ? value
          : JSON.stringify(value);

      return `${field}: ${message}`;
    })
    .join(" ");
}

function HomePage() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    Boolean(localStorage.getItem("accessToken")),
  );
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;

    async function checkAdminRole() {
      try {
        const response = await fetch(`${API_URL}/accounts/profile/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (!cancelled) setIsAdmin(false);
          return;
        }

        const user = await response.json();
        if (!cancelled) setIsAdmin(user.role === "admin");
      } catch (err) {
        console.error("Unable to verify account role:", err);
        if (!cancelled) setIsAdmin(false);
      }
    }

    checkAdminRole();
    return () => {
      cancelled = true;
    };
  }, []);

  async function fetchEvents() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(EVENTS_URL);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      const eventList = Array.isArray(data) ? data : data.results;

      if (!Array.isArray(eventList)) {
        throw new Error("Unexpected event data received.");
      }

      setEvents(eventList);
    } catch (err) {
      console.error("Event API error:", err);
      setError(
        "Unable to load events. Make sure your Django backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        event.name?.toLowerCase().includes(search) ||
        event.venue?.toLowerCase().includes(search) ||
        event.event_code?.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" || event.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [events, searchTerm, selectedCategory]);

  function scrollToEvents() {
    document.getElementById("events")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsLoggedIn(false);
    setIsAdmin(false);
    navigate("/");
  }

  function openBooking(event) {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      navigate("/login", {
        state: {
          message: "Please log in before booking tickets.",
        },
      });
      return;
    }

    if (Number(event.available_seats) < 1) {
      return;
    }

    setSelectedEvent(event);
    setTicketCount(1);
    setBookingError("");
    setBookingSuccess(null);
  }

  function closeBooking() {
    if (bookingLoading) return;

    setSelectedEvent(null);
    setBookingError("");
    setBookingSuccess(null);
    setTicketCount(1);
  }

  async function submitBooking() {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!selectedEvent) return;

    if (
      ticketCount < 1 ||
      ticketCount > Number(selectedEvent.available_seats)
    ) {
      setBookingError("Please select a valid ticket quantity.");
      return;
    }

    setBookingLoading(true);
    setBookingError("");

    try {
      const response = await fetch(BOOKINGS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event: selectedEvent.id,
          tickets: ticketCount,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setIsLoggedIn(false);

        navigate("/login", {
          state: {
            message: "Your session has expired. Please log in again.",
          },
        });

        return;
      }

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setBookingSuccess(data);
      await fetchEvents();
    } catch (err) {
      console.error("Booking error:", err);
      setBookingError(err.message || "Unable to complete booking.");
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <span className="rounded-xl bg-violet-600 p-2">
              <Ticket size={21} />
            </span>
            Eventora
          </Link>

          <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
            <a
              href="#home"
              className="text-white transition hover:text-violet-400"
            >
              Home
            </a>

            <a href="#events" className="transition hover:text-white">
              Explore Events
            </a>

            <a href="#categories" className="transition hover:text-white">
              Categories
            </a>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <Link
                  to="/my-bookings"
                  className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-300 transition hover:text-white sm:flex"
                >
                  <Ticket size={16} />
                  My Bookings
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-300 transition hover:bg-violet-500/20"
                  >
                    Dashboard
                  </Link>
                )}

                <button
                  onClick={logout}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-red-500/40 hover:text-red-400"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden items-center gap-2 rounded-lg px-4 py-2 text-sm text-zinc-300 transition hover:text-white sm:flex"
                >
                  <LogIn size={16} />
                  Log in
                </Link>

                <Link
                  to="/signup"
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
                >
                  <UserPlus size={16} />
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main id="home">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-700/20 blur-[130px]" />

          <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-24 text-center">
            <div className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
              <Sparkles size={15} />
              Discover experiences worth remembering
            </div>

            <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
              Your next great
              <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                experience starts here.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-zinc-400 md:text-lg">
              Discover concerts, sports, theatre and unforgettable experiences.
              Find your event and secure your tickets in minutes.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                scrollToEvents();
              }}
              className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/10 bg-[#18181b] p-3 shadow-2xl shadow-black/40 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="text-zinc-500" size={20} />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search events or venues..."
                  className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-zinc-500"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-violet-600 px-7 py-3 font-semibold transition hover:bg-violet-500"
              >
                Explore events
              </button>
            </form>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-7">
            <p className="text-sm font-medium text-violet-400">
              BROWSE BY INTEREST
            </p>

            <h2 className="mt-2 text-2xl font-bold">Explore categories</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories
              .filter((category) => category.value !== "all")
              .map((category) => {
                const Icon = category.icon;

                return (
                  <button
                    key={category.value}
                    onClick={() => {
                      setSelectedCategory(category.value);
                      scrollToEvents();
                    }}
                    className={`flex min-w-0 items-center gap-2 rounded-xl border p-3 text-left transition sm:gap-4 sm:p-5 ${
                      selectedCategory === category.value
                        ? "border-violet-500 bg-violet-500/10"
                        : "border-white/10 bg-[#141416] hover:border-violet-500/50 hover:bg-[#1c1b22]"
                    }`}
                  >
                    <span className="shrink-0 rounded-lg bg-violet-500/15 p-2 text-violet-400 sm:p-3">
                      <Icon size={20} />
                    </span>

                    <span className="min-w-0 break-words text-sm font-semibold sm:text-base">
                      {category.name}
                    </span>

                    <ArrowRight
                      className="ml-auto hidden shrink-0 text-zinc-600 sm:block"
                      size={18}
                    />
                  </button>
                );
              })}
          </div>
        </section>

        {/* Events */}
        <section id="events" className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-violet-400">
                DON'T MISS OUT
              </p>

              <h2 className="mt-2 text-3xl font-bold">Upcoming events</h2>

              <p className="mt-2 text-sm text-zinc-500">
                Find your next unforgettable experience.
              </p>
            </div>

            <button
              onClick={fetchEvents}
              disabled={loading}
              className="flex items-center gap-2 text-sm font-medium text-violet-400 transition hover:text-violet-300 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh events
            </button>
          </div>

          {/* Category filters */}
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category.value
                    ? "bg-violet-600 text-white"
                    : "border border-white/10 bg-[#141416] text-zinc-400 hover:border-violet-500/50 hover:text-white"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {loading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-zinc-400">
              <LoaderCircle
                size={36}
                className="animate-spin text-violet-500"
              />
              <p>Loading upcoming events...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
              <p className="font-semibold text-red-400">{error}</p>

              <button
                onClick={fetchEvents}
                className="mt-5 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold transition hover:bg-violet-500"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredEvents.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#141416] px-6 py-16 text-center">
              <Search className="mx-auto text-zinc-500" size={36} />

              <h3 className="mt-4 text-xl font-semibold">No events found</h3>

              <p className="mt-2 text-sm text-zinc-500">
                Try another search or select a different category.
              </p>

              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                }}
                className="mt-5 text-sm font-semibold text-violet-400 hover:text-violet-300"
              >
                Clear filters
              </button>
            </div>
          )}

          {!loading && !error && filteredEvents.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredEvents.map((event) => {
                const style =
                  categoryStyles[event.category] || categoryStyles.concert;

                const Icon = style.icon;

                return (
                  <article
                    key={event.id}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition hover:-translate-y-1 hover:border-violet-500/40"
                  >
                    <div
                      className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${style.color}`}
                    >
                      <div className="absolute inset-0 bg-black/10" />

                      <Icon
                        className="relative text-white/80 transition duration-300 group-hover:scale-110"
                        size={65}
                        strokeWidth={1.2}
                      />

                      <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs font-medium backdrop-blur">
                        {style.label}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-semibold">{event.name}</h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        {event.event_code}
                      </p>

                      <div className="mt-4 space-y-3 text-sm text-zinc-400">
                        <div className="flex items-start gap-2">
                          <CalendarDays
                            size={16}
                            className="mt-0.5 shrink-0 text-violet-400"
                          />
                          <span>{formatDate(event.date_time)}</span>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin
                            size={16}
                            className="mt-0.5 shrink-0 text-violet-400"
                          />
                          <span>{event.venue}</span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                        <div>
                          <p className="text-xs text-zinc-500">Starting from</p>

                          <p className="mt-1 text-lg font-bold">
                            {formatPrice(event.ticket_price)}
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            {event.available_seats} seats available
                          </p>
                        </div>

                        <button
                          onClick={() => openBooking(event)}
                          disabled={event.available_seats < 1}
                          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
                        >
                          {event.available_seats < 1 ? "Sold out" : "Book now"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Booking Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeBooking();
          }}
        >
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#18181b] p-6 shadow-2xl">
            <button
              onClick={closeBooking}
              disabled={bookingLoading}
              className="absolute right-5 top-5 rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close booking"
            >
              <X size={20} />
            </button>

            {!bookingSuccess ? (
              <>
                <div className="mb-6">
                  <div className="mb-4 inline-flex rounded-xl bg-violet-500/15 p-3 text-violet-400">
                    <Ticket size={25} />
                  </div>

                  <h2 className="text-2xl font-bold">Book your tickets</h2>

                  <p className="mt-2 text-sm text-zinc-400">
                    Complete your reservation for this event.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#09090b] p-4">
                  <h3 className="font-semibold">{selectedEvent.name}</h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
                    <CalendarDays size={15} />
                    {formatDate(selectedEvent.date_time)}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
                    <MapPin size={15} />
                    {selectedEvent.venue}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Number of tickets</span>

                    <span className="text-xs text-zinc-500">
                      {selectedEvent.available_seats} available
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#09090b] p-3">
                    <button
                      onClick={() =>
                        setTicketCount((count) => Math.max(1, count - 1))
                      }
                      disabled={ticketCount <= 1}
                      className="rounded-lg border border-white/10 p-2 transition hover:bg-white/10 disabled:opacity-30"
                    >
                      <Minus size={18} />
                    </button>

                    <span className="text-2xl font-bold tabular-nums">
                      {ticketCount}
                    </span>

                    <button
                      onClick={() =>
                        setTicketCount((count) =>
                          Math.min(
                            Number(selectedEvent.available_seats),
                            count + 1,
                          ),
                        )
                      }
                      disabled={
                        ticketCount >= Number(selectedEvent.available_seats)
                      }
                      className="rounded-lg border border-white/10 p-2 transition hover:bg-white/10 disabled:opacity-30"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  <div className="flex justify-between text-sm text-zinc-400">
                    <span>Ticket price</span>
                    <span>{formatPrice(selectedEvent.ticket_price)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-zinc-400">
                    <span>Quantity</span>
                    <span>{ticketCount}</span>
                  </div>

                  <div className="flex justify-between pt-2 text-lg font-bold">
                    <span>Estimated total</span>

                    <span className="text-violet-400">
                      {formatPrice(
                        Number(selectedEvent.ticket_price) * ticketCount,
                      )}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {bookingError}
                  </div>
                )}

                <button
                  onClick={submitBooking}
                  disabled={bookingLoading || ticketCount < 1}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {bookingLoading ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Processing booking...
                    </>
                  ) : (
                    <>
                      Confirm booking
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <p className="mt-4 text-center text-xs text-zinc-500">
                  No payment is collected in this version.
                </p>
              </>
            ) : (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle size={35} />
                </div>

                <h2 className="mt-5 text-2xl font-bold">Booking confirmed!</h2>

                <p className="mt-2 text-sm text-zinc-400">
                  Your reservation has been created successfully.
                </p>

                <div className="mt-6 rounded-xl border border-white/10 bg-[#09090b] p-5 text-left">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Booking ID</span>

                    <span className="font-semibold">#{bookingSuccess.id}</span>
                  </div>

                  <div className="mt-4 flex justify-between text-sm">
                    <span className="text-zinc-500">Event</span>

                    <span className="max-w-[60%] text-right font-medium">
                      {bookingSuccess.event_name || selectedEvent.name}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between text-sm">
                    <span className="text-zinc-500">Tickets</span>

                    <span className="font-medium">
                      {bookingSuccess.tickets}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between border-t border-white/10 pt-4">
                    <span className="text-zinc-400">Total price</span>

                    <span className="text-lg font-bold text-violet-400">
                      {formatPrice(bookingSuccess.total_price)}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between text-sm">
                    <span className="text-zinc-500">Status</span>

                    <span className="font-semibold capitalize text-emerald-400">
                      {bookingSuccess.status}
                    </span>
                  </div>
                </div>

                <button
                  onClick={closeBooking}
                  className="mt-6 w-full rounded-xl bg-violet-600 py-3 font-semibold transition hover:bg-violet-500"
                >
                  Continue exploring
                </button>

                <Link
                  to="/my-bookings"
                  onClick={closeBooking}
                  className="mt-4 block text-sm font-medium text-violet-400 hover:text-violet-300"
                >
                  View my bookings
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-white">Eventora</p>
          <p>© 2026 Eventora. All rights reserved.</p>
          <p>Made for experiences that matter.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}

export default App;

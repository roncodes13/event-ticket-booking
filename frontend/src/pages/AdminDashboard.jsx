import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ticket,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  MapPin,
  IndianRupee,
  Users,
  LayoutDashboard,
  ArrowLeft,
  X,
  LoaderCircle,
} from "lucide-react";

const API_URL = "https://event-ticket-booking-pd6l.onrender.com/api";

const emptyForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "concert",
  description: "",
  date_time: "",
  ticket_price: "",
  total_seats: "",
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const token = localStorage.getItem("accessToken");

  useEffect(() => {
    verifyAdmin();
  }, []);

  const verifyAdmin = async () => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const response = await fetch(`${API_URL}/accounts/profile/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to verify your account.");
      }

      const user = await response.json();

      if (user.role !== "admin") {
        navigate("/", { replace: true });
        return;
      }

      await fetchEvents();
    } catch (err) {
      setError(err.message || "Authentication failed.");
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/events/`);

      if (!response.ok) {
        throw new Error("Failed to load events.");
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);

    setFormData({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      description: event.description || "",
      date_time: event.date_time
        ? new Date(event.date_time).toISOString().slice(0, 16)
        : "",
      ticket_price: event.ticket_price,
      total_seats: event.total_seats,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...formData,
        ticket_price: Number(formData.ticket_price),
        total_seats: Number(formData.total_seats),
        date_time: new Date(formData.date_time).toISOString(),
      };

      const url = editingEvent
        ? `${API_URL}/events/${editingEvent.id}/`
        : `${API_URL}/events/`;

      const response = await fetch(url, {
        method: editingEvent ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(", ")
              : typeof value === "object"
                ? JSON.stringify(value)
                : value;

            return `${field}: ${message}`;
          })
          .join("\n");

        throw new Error(messages || "Unable to save event.");
      }

      setSuccess(
        editingEvent
          ? "Event updated successfully."
          : "Event created successfully.",
      );

      setShowModal(false);
      setFormData(emptyForm);
      setEditingEvent(null);

      await fetchEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/events/${event.id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Unable to delete this event.");
      }

      setSuccess("Event deleted successfully.");
      await fetchEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalSeats = events.reduce(
    (sum, event) => sum + Number(event.total_seats || 0),
    0,
  );

  const availableSeats = events.reduce(
    (sum, event) => sum + Number(event.available_seats || 0),
    0,
  );

  const bookedSeats = totalSeats - availableSeats;

  const stats = [
    {
      label: "Total events",
      value: events.length,
      icon: Ticket,
    },
    {
      label: "Total capacity",
      value: totalSeats.toLocaleString(),
      icon: Users,
    },
    {
      label: "Available tickets",
      value: availableSeats.toLocaleString(),
      icon: CalendarDays,
    },
    {
      label: "Booked tickets",
      value: bookedSeats.toLocaleString(),
      icon: IndianRupee,
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#080b14] text-white">
      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#0d1220]">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="shrink-0 rounded-xl bg-violet-600 p-2">
              <Ticket size={22} />
            </div>

            <span className="text-lg font-bold sm:text-xl">Eventora</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <span className="hidden rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300 md:block">
              Administrator
            </span>

            <Link
              to="/"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs text-gray-300 transition hover:bg-white/5 hover:text-white sm:gap-2 sm:px-3 sm:text-sm"
            >
              <ArrowLeft size={16} />
              <span>Back to website</span>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        {/* PAGE TITLE */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-400 sm:text-sm">
              <LayoutDashboard size={17} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">Dashboard</h1>

            <p className="mt-2 text-sm text-gray-400 sm:text-base">
              Manage your events and ticket inventory.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold transition hover:bg-violet-500 sm:w-auto sm:min-w-[160px]"
          >
            <Plus size={19} />
            Create event
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && !showModal && (
          <div className="mb-5 whitespace-pre-line break-words rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-5 break-words rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:mb-9 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="min-w-0 rounded-2xl border border-white/10 bg-[#111827] p-4 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-2 sm:mb-5">
                  <p className="text-sm text-gray-400">{stat.label}</p>

                  <Icon className="shrink-0 text-violet-400" size={21} />
                </div>

                <p className="break-words text-2xl font-bold sm:text-3xl">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* EVENT MANAGEMENT */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold sm:text-xl">
                Event management
              </h2>

              <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                Create, edit and manage your events.
              </p>
            </div>

            <span className="text-xs text-gray-400 sm:text-sm">
              {events.length} events
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-20 text-gray-400">
              <LoaderCircle className="animate-spin" />
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="px-4 py-20 text-center">
              <Ticket size={40} className="mx-auto mb-4 text-gray-600" />

              <p className="text-lg font-semibold">No events yet</p>

              <p className="mt-2 text-sm text-gray-400">
                Create your first event to get started.
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[800px] text-left">
                <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Event</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Inventory</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {events.map((event) => (
                    <tr
                      key={event.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-5">
                        <p className="font-semibold">{event.name}</p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <MapPin size={12} />
                          {event.venue}
                        </p>

                        <p className="mt-1 text-xs text-gray-600">
                          {event.event_code}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs capitalize text-violet-300">
                          {event.category}
                        </span>
                      </td>

                      <td className="px-5 py-5 text-sm text-gray-300">
                        {new Date(event.date_time).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-5 text-sm">
                        ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm font-medium">
                          {event.available_seats} / {event.total_seats}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {event.total_seats - event.available_seats} booked
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(event)}
                            title="Edit event"
                            aria-label={`Edit ${event.name}`}
                            className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-violet-500 hover:bg-violet-500/10 hover:text-violet-300"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(event)}
                            title="Delete event"
                            aria-label={`Delete ${event.name}`}
                            className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-red-500 hover:bg-red-500/10 hover:text-red-300"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 px-3 py-4 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl sm:max-h-[90dvh]">
            {/* MODAL HEADER */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold sm:text-xl">
                  {editingEvent ? "Edit event" : "Create new event"}
                </h2>

                <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                  Enter the event information below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}
            <form
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5"
            >
              {error && (
                <div className="mb-4 whitespace-pre-line break-words rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    name: "event_code",
                    label: "Event code",
                    placeholder: "EVT002",
                    type: "text",
                  },
                  {
                    name: "name",
                    label: "Event name",
                    placeholder: "Summer Music Festival",
                    type: "text",
                  },
                  {
                    name: "venue",
                    label: "Venue",
                    placeholder: "Kolkata",
                    type: "text",
                  },
                  {
                    name: "ticket_price",
                    label: "Ticket price (₹)",
                    placeholder: "500",
                    type: "number",
                  },
                  {
                    name: "date_time",
                    label: "Date and time",
                    type: "datetime-local",
                  },
                  {
                    name: "total_seats",
                    label: "Total seats",
                    placeholder: "500",
                    type: "number",
                  },
                ].map((field) => (
                  <div key={field.name} className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      {field.label}
                    </label>

                    <input
                      required
                      type={field.type}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleInputChange}
                      placeholder={field.placeholder || ""}
                      min={
                        field.name === "ticket_price"
                          ? "0"
                          : field.name === "total_seats"
                            ? "1"
                            : undefined
                      }
                      step={field.name === "ticket_price" ? "0.01" : undefined}
                      className="block w-full min-w-0 rounded-xl border border-white/10 bg-[#080b14] px-3 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500 sm:px-4"
                    />
                  </div>
                ))}

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="block w-full min-w-0 rounded-xl border border-white/10 bg-[#080b14] px-3 py-3 text-sm text-white outline-none focus:border-violet-500 sm:px-4"
                  >
                    <option value="concert">Concert</option>
                    <option value="conference">Conference</option>
                    <option value="sports">Sports</option>
                    <option value="theatre">Theatre</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Describe your event..."
                  className="block w-full min-w-0 resize-y rounded-xl border border-white/10 bg-[#080b14] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-violet-500 sm:px-4"
                />
              </div>

              {/* MODAL BUTTONS */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {saving && (
                    <LoaderCircle size={18} className="animate-spin" />
                  )}

                  {editingEvent ? "Save changes" : "Create event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;

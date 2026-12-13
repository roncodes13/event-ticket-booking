import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ticket,
  User,
  Mail,
  Lock,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

const API_URL = "https://event-ticket-booking-pd6l.onrender.com/api/accounts";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password_confirm: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.password_confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const details = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
                ? value
                : JSON.stringify(value);

            return `${field}: ${details}`;
          })
          .join(" ");

        throw new Error(messages || "Registration failed.");
      }

      navigate("/login", {
        state: {
          message: "Account created successfully. Please log in.",
        },
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-5 py-12 text-white">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="mb-10 flex items-center justify-center gap-3">
          <span className="rounded-xl bg-violet-600 p-3">
            <Ticket size={25} />
          </span>
          <span className="text-2xl font-bold">Eventora</span>
        </Link>

        {/* Signup Card */}
        <div className="rounded-2xl border border-white/10 bg-[#141416] p-8 shadow-2xl shadow-black/30">
          <h1 className="text-3xl font-bold">Create an account</h1>

          <p className="mt-2 text-sm text-zinc-400">
            Join Eventora and discover unforgettable experiences.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Username */}
            <div>
              <label className="mb-2 block text-sm font-medium">Username</label>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090b] px-4">
                <User size={18} className="text-zinc-500" />

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Choose a username"
                  required
                  autoComplete="username"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090b] px-4">
                <Mail size={18} className="text-zinc-500" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium">Password</label>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090b] px-4">
                <Lock size={18} className="text-zinc-500" />

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  autoComplete="new-password"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Confirm password
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090b] px-4">
                <Lock size={18} className="text-zinc-500" />

                <input
                  type="password"
                  name="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  autoComplete="new-password"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-3.5 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-zinc-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-violet-400 hover:text-violet-300"
            >
              Log in
            </Link>
          </p>
        </div>

        <p className="mt-7 text-center text-xs text-zinc-600">
          © 2026 Eventora. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Signup;

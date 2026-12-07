import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Check,
  Clock3,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Brand } from "../components/Brand";
import { useAuth } from "../context/AuthContext";

const features = [
  {
    icon: CalendarCheck2,
    title: "Booking made simple",
    description:
      "Choose an open time and keep your appointment details together in one place.",
  },
  {
    icon: Clock3,
    title: "Availability you can trust",
    description:
      "See current openings before you book, with conflicts handled at the source.",
  },
  {
    icon: ShieldCheck,
    title: "Your bookings stay yours",
    description:
      "Personal appointments are protected and visible only to the account that created them.",
  },
];

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Brand />
          <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
            <a className="nav-link" href="#features">
              Features
            </a>
            <a className="nav-link" href="#how-it-works">
              How it works
            </a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Link to="/dashboard" className="button button-outline">
                  Open dashboard
                </Link>
                <button className="button button-quiet" onClick={logout}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="button button-quiet">
                  Sign in
                </Link>
                <Link to="/register" className="button button-primary">
                  Create account
                  <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-3">
              <a
                className="nav-link py-2"
                href="#features"
                onClick={() => setMenuOpen(false)}
              >
                Features
              </a>
              <a
                className="nav-link py-2"
                href="#how-it-works"
                onClick={() => setMenuOpen(false)}
              >
                How it works
              </a>
              {user ? (
                <Link
                  to="/dashboard"
                  className="button button-primary mt-1 justify-center"
                  onClick={() => setMenuOpen(false)}
                >
                  Open dashboard
                </Link>
              ) : (
                <div className="mt-1 grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    className="button button-outline justify-center"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="button button-primary justify-center"
                    onClick={() => setMenuOpen(false)}
                  >
                    Get started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative isolate overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.11),_transparent_44%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28 lg:pt-24">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 px-3.5 py-2 text-sm font-medium text-indigo-700">
                <span className="size-2 rounded-full bg-indigo-500" />
                A little more room in your day
              </div>
              <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-[4.25rem]">
                Make time for what{" "}
                <span className="text-indigo-600">matters.</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                Book and manage appointments without the back-and-forth. Find
                an available time, confirm your plans, and keep everything
                organized.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="button button-primary button-large"
                >
                  Book an appointment
                  <ArrowRight size={18} />
                </Link>
                {!user && (
                  <Link
                    to="/login"
                    className="button button-outline button-large"
                  >
                    Sign in to your account
                  </Link>
                )}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <Check size={16} className="text-emerald-600" />
                  Clear availability
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check size={16} className="text-emerald-600" />
                  Private appointments
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-indigo-100/70 via-white to-blue-100/70 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-[0_30px_90px_-40px_rgba(30,41,59,0.32)] sm:p-8">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Your schedule
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                      One clear view
                    </h2>
                  </div>
                  <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <CalendarDays size={24} />
                  </div>
                </div>
                <div className="mt-8 grid grid-cols-[52px_repeat(5,minmax(0,1fr))] gap-2 sm:gap-3">
                  <div className="h-9" />
                  {["M", "T", "W", "T", "F"].map((day, index) => (
                    <div
                      key={`${day}-${index}`}
                      className="grid h-9 place-items-center text-xs font-medium text-slate-400"
                    >
                      {day}
                    </div>
                  ))}
                  {["09", "10", "11", "12"].map((hour, row) => (
                    <div className="contents" key={hour}>
                      <div className="flex h-14 items-start pt-2 text-xs font-medium text-slate-400">
                        {hour}:00
                      </div>
                      {Array.from({ length: 5 }, (_, column) => (
                        <div
                          key={`${hour}-${column}`}
                          className={`h-14 rounded-xl border ${
                            row === 1 && column === 2
                              ? "border-indigo-200 bg-indigo-50"
                              : "border-slate-100 bg-slate-50/70"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-slate-950 px-4 py-4 text-white sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-white/10 text-indigo-200">
                      <CalendarCheck2 size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Plan with clarity</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Your appointments, in one place
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="text-indigo-200" size={18} />
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 hidden size-16 rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-900/5 sm:grid sm:place-items-center">
                <Clock3 className="text-indigo-600" size={25} />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-y border-slate-100 bg-slate-50/70">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
                Built around your day
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Scheduling that feels straightforward
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Spend less time coordinating and more time focused on what
                comes next.
              </p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/[0.02] transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/[0.06] sm:p-7"
                    key={feature.title}
                  >
                    <div className="grid size-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={22} />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-slate-950">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
                Simple by design
              </p>
              <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                From looking for a time to having it booked.
              </h2>
              <p className="mt-5 max-w-xl leading-7 text-slate-600">
                Create an account, choose from live availability, and manage
                your appointments whenever plans change.
              </p>
            </div>
            <div className="grid gap-4">
              {[
                ["01", "Create your account", "Set up your personal account in a moment."],
                ["02", "Choose an open slot", "Only currently available times are shown."],
                ["03", "Manage your bookings", "Review, update, or cancel your appointments."],
              ].map(([number, title, description]) => (
                <div
                  className="flex gap-4 rounded-2xl border border-slate-200 p-5 sm:p-6"
                  key={number}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-sm font-semibold text-indigo-700">
                    {number}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-950">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Make your next appointment easier.
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300 sm:text-base">
                Get started with a personal account.
              </p>
            </div>
            <Link
              to={user ? "/dashboard" : "/register"}
              className="button button-light button-large"
            >
              Get started
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Brand />
          <p>© {new Date().getFullYear()} Slotly. All rights reserved.</p>
          <Link className="nav-link" to="/login">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}

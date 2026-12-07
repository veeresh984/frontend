import {
  Activity,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../services/api";
import type {
  Appointment,
  AppointmentListResponse,
  AppointmentStatus,
} from "../types/appointment";

const statuses: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

const formatAppointmentDate = (date: string): string =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));

const getCurrentZonedDateTime = (): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

const isUpcoming = (appointment: Appointment, now: string): boolean =>
  (appointment.status === "pending" || appointment.status === "confirmed") &&
  `${appointment.date.slice(0, 10)}T${appointment.time}` >= now;

export function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Record<AppointmentStatus, number>>({
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [listResponse, ...statusResponses] = await Promise.all([
        api.get<AppointmentListResponse>("/api/appointments", {
          params: { page: 1, limit: 100 },
        }),
        ...statuses.map((status) =>
          api.get<AppointmentListResponse>("/api/appointments", {
            params: { status, page: 1, limit: 1 },
          })
        ),
      ]);

      const nextCounts = Object.fromEntries(
        statuses.map((status, index) => [
          status,
          statusResponses[index].data.pagination.total,
        ])
      ) as Record<AppointmentStatus, number>;

      setAppointments(listResponse.data.appointments);
      setTotal(listResponse.data.pagination.total);
      setCounts(nextCounts);
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        "Could not load your appointments."
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const upcoming = useMemo(
    () =>
      appointments
        .filter((appointment) =>
          isUpcoming(appointment, getCurrentZonedDateTime())
        )
        .sort((left, right) =>
          `${left.date}${left.time}`.localeCompare(`${right.date}${right.time}`)
        )
        .slice(0, 4),
    [appointments]
  );

  const recent = useMemo(
    () =>
      [...appointments]
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime()
        )
        .slice(0, 5),
    [appointments]
  );

  const summaryCards = [
    {
      label: "Total appointments",
      value: total,
      icon: CalendarDays,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Pending",
      value: counts.pending,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Confirmed",
      value: counts.confirmed,
      icon: CalendarCheck2,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Completed",
      value: counts.completed,
      icon: ShieldCheck,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Cancelled",
      value: counts.cancelled,
      icon: Activity,
      color: "bg-slate-100 text-slate-600",
    },
  ];

  return (
    <div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-600">
              Your workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Welcome, {user?.name?.split(" ")[0] ?? "there"}
            </h1>
            <p className="mt-2 text-slate-500">
              Here’s an overview of your appointment activity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="button button-outline self-start sm:self-auto"
          >
            <RefreshCw
              className={loading ? "animate-spin" : ""}
              size={16}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div
            className="mt-7 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
            role="alert"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        <section
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          aria-label="Appointment statistics"
        >
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02]"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>
                  <span
                    className={`grid size-10 place-items-center rounded-xl ${card.color}`}
                  >
                    <Icon size={19} />
                  </span>
                </div>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">
                  {loading ? (
                    <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-slate-100" />
                  ) : (
                    card.value
                  )}
                </p>
              </article>
            );
          })}
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="font-semibold text-slate-950">
                  Upcoming appointments
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your next scheduled bookings
                </p>
              </div>
              <CalendarCheck2 className="text-indigo-500" size={20} />
            </div>
            {loading ? (
              <div className="space-y-3 p-5 sm:p-6" aria-label="Loading appointments">
                {[1, 2, 3].map((item) => (
                  <div
                    className="h-[68px] animate-pulse rounded-xl bg-slate-100"
                    key={item}
                  />
                ))}
              </div>
            ) : upcoming.length ? (
              <ul className="divide-y divide-slate-100">
                {upcoming.map((appointment) => (
                  <li
                    className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
                    key={appointment._id}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {appointment.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatAppointmentDate(appointment.date)} ·{" "}
                        {appointment.time}
                      </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                  <CalendarDays size={21} />
                </div>
                <h3 className="mt-4 font-medium text-slate-900">
                  No upcoming appointments
                </h3>
                <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-slate-500">
                  Your upcoming bookings will appear here.
                </p>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="font-semibold text-slate-950">Recent bookings</h2>
                <p className="mt-1 text-sm text-slate-500">
                  The latest activity on your account
                </p>
              </div>
              <Clock3 className="text-indigo-500" size={20} />
            </div>
            {loading ? (
              <div className="space-y-3 p-5 sm:p-6" aria-label="Loading recent bookings">
                {[1, 2, 3].map((item) => (
                  <div
                    className="h-[54px] animate-pulse rounded-xl bg-slate-100"
                    key={item}
                  />
                ))}
              </div>
            ) : recent.length ? (
              <ul className="divide-y divide-slate-100">
                {recent.map((appointment) => (
                  <li
                    className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6"
                    key={appointment._id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {appointment.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Booked{" "}
                        {new Intl.DateTimeFormat("en-IN", {
                          day: "numeric",
                          month: "short",
                          timeZone: "Asia/Kolkata",
                        }).format(new Date(appointment.createdAt))}
                      </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-12 text-center">
                <h3 className="font-medium text-slate-900">
                  No bookings yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your appointment history will show here.
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-5 py-4 text-sm text-indigo-900 sm:px-6">
          <p className="font-medium">Your schedule is private</p>
          <p className="mt-1 text-indigo-800/80">
            Appointment details are loaded from your account and are not shared
            with other users.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Link to="/appointments" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all appointments
          </Link>
        </div>
    </div>
  );
}

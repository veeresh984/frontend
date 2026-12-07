import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  LoaderCircle,
  Pencil,
  Search,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { StatusBadge } from "../components/StatusBadge";
import { appointmentService } from "../services/appointments";
import { getApiErrorMessage } from "../services/api";
import type {
  Appointment,
  AppointmentListResponse,
} from "../types/appointment";
import {
  formatAppointmentDate,
  formatAppointmentTime,
  formatCreatedDate,
} from "../utils/appointmentFormatting";

const pageSize = 10;

export function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pagination, setPagination] =
    useState<AppointmentListResponse["pagination"]>({
      page: 1,
      limit: pageSize,
      total: 0,
      totalPages: 0,
    });
  const [searchInput, setSearchInput] = useState("");
  const [statusInput, setStatusInput] = useState("all");
  const [dateInput, setDateInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    date: "",
  });
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    appointmentService
      .list({
        page,
        limit: pageSize,
        search: filters.search || undefined,
        status: filters.status || undefined,
        date: filters.date || undefined,
      })
      .then((result) => {
        if (active) {
          if (
            result.pagination.totalPages > 0 &&
            page > result.pagination.totalPages
          ) {
            setPage(result.pagination.totalPages);
            return;
          }
          setAppointments(result.appointments);
          setPagination(result.pagination);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(
              requestError,
              "Could not load your appointments."
            )
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters, page, refreshVersion]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setFilters({
      search: searchInput.trim(),
      status: statusInput === "all" ? "" : statusInput,
      date: dateInput,
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    setStatusInput("all");
    setDateInput("");
    setPage(1);
    setFilters({ search: "", status: "", date: "" });
  };

  const cancelAppointment = async () => {
    if (!cancelTarget) {
      return;
    }

    setCancelling(true);
    try {
      await appointmentService.cancel(cancelTarget._id);
      toast.success("Appointment cancelled.");
      setCancelTarget(null);
      setRefreshVersion((version) => version + 1);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Could not cancel this appointment.")
      );
    } finally {
      setCancelling(false);
    }
  };

  const canChange = (appointment: Appointment) =>
    appointment.status === "pending" || appointment.status === "confirmed";
  const visiblePageCount = Math.max(1, pagination.totalPages);
  const hasActiveFilters = Boolean(
    filters.search || filters.status || filters.date
  );

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Your schedule</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            My appointments
          </h1>
          <p className="mt-2 text-slate-500">
            Search, review, and manage your bookings.
          </p>
        </div>
        <Link to="/book" className="button button-primary self-start sm:self-auto">
          <CalendarDays size={17} />
          Book appointment
        </Link>
      </div>

      <form
        className="mt-7 grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_180px_180px_auto_auto]"
        onSubmit={applyFilters}
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={17}
          />
          <label htmlFor="appointment-search" className="sr-only">
            Search appointments
          </label>
          <input
            id="appointment-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="form-input pl-10"
            placeholder="Search by title"
          />
        </div>
        <div>
          <label htmlFor="appointment-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="appointment-status"
            className="form-input"
            value={statusInput}
            onChange={(event) => setStatusInput(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label htmlFor="appointment-filter-date" className="sr-only">
            Filter by date
          </label>
          <input
            id="appointment-filter-date"
            type="date"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
            className="form-input"
          />
        </div>
        <button type="submit" className="button button-primary justify-center">
          Apply
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="button button-outline justify-center"
        >
          <X size={16} />
          Clear
        </button>
      </form>

      {error && (
        <div
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRefreshVersion((version) => version + 1)}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-slate-950">All bookings</h2>
            <p className="mt-1 text-sm text-slate-500">
              {pagination.total} appointment{pagination.total === 1 ? "" : "s"}
            </p>
          </div>
          {loading && (
            <LoaderCircle
              className="animate-spin text-indigo-600"
              size={19}
              aria-label="Loading appointments"
            />
          )}
        </div>

        {loading ? (
          <div className="space-y-3 p-5 sm:p-6" aria-label="Loading appointments">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : appointments.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Appointment ID</th>
                    <th className="px-6 py-3.5">Appointment</th>
                    <th className="px-6 py-3.5">Date &amp; time</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Created</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((appointment) => (
                    <tr
                      key={appointment._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td
                        className="px-6 py-4 font-mono text-xs text-slate-500"
                        title={appointment._id}
                      >
                        {appointment._id.slice(-10)}
                      </td>
                      <td className="max-w-48 truncate px-6 py-4 font-medium text-slate-900">
                        {appointment.title}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {formatAppointmentDate(appointment.date)} ·{" "}
                        {formatAppointmentTime(appointment.time)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={appointment.status} />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatCreatedDate(appointment.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <Link
                            to={`/appointments/${appointment._id}`}
                            className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                            aria-label={`View ${appointment.title}`}
                            title="View details"
                          >
                            <Eye size={17} />
                          </Link>
                          {canChange(appointment) && (
                            <>
                              <Link
                                to={`/appointments/${appointment._id}/edit`}
                                className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                                aria-label={`Update ${appointment.title}`}
                                title="Update appointment"
                              >
                                <Pencil size={16} />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(appointment)}
                                className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                                aria-label={`Cancel ${appointment.title}`}
                                title="Cancel appointment"
                              >
                                <X size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {appointments.map((appointment) => (
                <article className="p-4" key={appointment._id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-950">
                        {appointment.title}
                      </p>
                      <p
                        className="mt-1 font-mono text-xs text-slate-400"
                        title={appointment._id}
                      >
                        ID · {appointment._id.slice(-10)}
                      </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span>{formatAppointmentDate(appointment.date)}</span>
                    <span>{formatAppointmentTime(appointment.time)}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Created {formatCreatedDate(appointment.createdAt)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/appointments/${appointment._id}`}
                      className="button button-outline min-h-9 px-3 py-1.5 text-xs"
                    >
                      <Eye size={14} />
                      View
                    </Link>
                    {canChange(appointment) && (
                      <>
                        <Link
                          to={`/appointments/${appointment._id}/edit`}
                          className="button button-outline min-h-9 px-3 py-1.5 text-xs"
                        >
                          <Pencil size={14} />
                          Update
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(appointment)}
                          className="button min-h-9 border border-rose-200 bg-white px-3 py-1.5 text-xs text-rose-700 hover:bg-rose-50"
                        >
                          <X size={14} />
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
              <CalendarDays size={21} />
            </div>
            <h3 className="mt-4 font-medium text-slate-900">
              {hasActiveFilters ? "No matches found" : "No appointments yet"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
              {hasActiveFilters
                ? "Try changing or clearing your filters."
                : "When you book an appointment, it will appear here."}
            </p>
            {!hasActiveFilters && (
              <Link to="/book" className="button button-primary mt-5">
                Book your first appointment
              </Link>
            )}
          </div>
        )}

        <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-slate-500">
            Page {page} of {visiblePageCount}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="button button-outline min-h-9 px-3 py-1.5 text-xs"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
            >
              <ChevronLeft size={15} />
              Previous
            </button>
            <button
              type="button"
              className="button button-outline min-h-9 px-3 py-1.5 text-xs"
              onClick={() =>
                setPage((current) =>
                  Math.min(visiblePageCount, current + 1)
                )
              }
              disabled={page >= visiblePageCount || loading}
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </footer>
      </section>

      {cancelTarget && (
        <ConfirmDialog
          title="Cancel this appointment?"
          description={`“${cancelTarget.title}” will be cancelled and its time will become available to others.`}
          confirmLabel="Cancel appointment"
          busy={cancelling}
          onCancel={() => setCancelTarget(null)}
          onConfirm={() => void cancelAppointment()}
        />
      )}
    </div>
  );
}

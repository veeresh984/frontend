import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  LoaderCircle,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { StatusBadge } from "../components/StatusBadge";
import { appointmentService } from "../services/appointments";
import { getApiErrorMessage } from "../services/api";
import type { Appointment } from "../types/appointment";
import {
  formatAppointmentDate,
  formatAppointmentTime,
  formatCreatedDate,
} from "../utils/appointmentFormatting";

export function AppointmentDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    appointmentService
      .getById(id)
      .then((result) => {
        if (active) {
          setAppointment(result);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(requestError, "Appointment not found.")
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
  }, [id]);

  const cancelAppointment = async () => {
    if (!appointment) {
      return;
    }

    setCancelling(true);
    try {
      await appointmentService.cancel(appointment._id);
      toast.success("Appointment cancelled.");
      navigate("/appointments", { replace: true });
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Could not cancel this appointment.")
      );
    } finally {
      setCancelling(false);
      setShowCancel(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center">
        <LoaderCircle
          className="animate-spin text-indigo-600"
          size={30}
          aria-label="Loading appointment details"
        />
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <section
        className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center"
        role="alert"
      >
        <h1 className="text-xl font-semibold text-slate-950">
          Could not load this appointment
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error || "Appointment not found."}
        </p>
        <Link to="/appointments" className="button button-primary mt-6">
          <ArrowLeft size={16} />
          Back to appointments
        </Link>
      </section>
    );
  }

  const isActive =
    appointment.status === "pending" || appointment.status === "confirmed";

  return (
    <div>
      <Link
        to="/appointments"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700"
      >
        <ArrowLeft size={16} />
        My appointments
      </Link>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Appointment details
          </p>
          <h1 className="mt-2 max-w-3xl break-words text-3xl font-semibold tracking-tight text-slate-950">
            {appointment.title}
          </h1>
          <p className="mt-2 break-all font-mono text-xs text-slate-500">
            ID: {appointment._id}
          </p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-7">
          <h2 className="font-semibold text-slate-950">Booking information</h2>
          <dl className="mt-5 divide-y divide-slate-100">
            <div className="flex items-start gap-4 py-5 first:pt-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <CalendarDays size={19} />
              </span>
              <div>
                <dt className="text-sm text-slate-500">Booking date</dt>
                <dd className="mt-1 font-medium text-slate-950">
                  {formatAppointmentDate(appointment.date)}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-4 py-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <Clock3 size={19} />
              </span>
              <div>
                <dt className="text-sm text-slate-500">Booking time</dt>
                <dd className="mt-1 font-medium text-slate-950">
                  {formatAppointmentTime(appointment.time)} · Asia/Kolkata
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-4 py-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck size={19} />
              </span>
              <div>
                <dt className="text-sm text-slate-500">Current status</dt>
                <dd className="mt-2">
                  <StatusBadge status={appointment.status} />
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-4 py-5 last:pb-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                <CalendarDays size={19} />
              </span>
              <div>
                <dt className="text-sm text-slate-500">Created</dt>
                <dd className="mt-1 font-medium text-slate-950">
                  {formatCreatedDate(appointment.createdAt)}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <h2 className="font-semibold text-slate-950">Manage booking</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isActive
              ? "You can update the appointment details or cancel this booking."
              : "This appointment is no longer active and cannot be changed."}
          </p>
          {isActive && (
            <div className="mt-5 grid gap-3">
              <Link
                to={`/appointments/${appointment._id}/edit`}
                className="button button-primary w-full justify-center"
              >
                <Pencil size={16} />
                Update appointment
              </Link>
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="button w-full justify-center border border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
              >
                <X size={17} />
                Cancel appointment
              </button>
            </div>
          )}
        </aside>
      </div>

      {showCancel && (
        <ConfirmDialog
          title="Cancel this appointment?"
          description={`“${appointment.title}” will be cancelled and its time will become available to others.`}
          confirmLabel="Cancel appointment"
          busy={cancelling}
          onCancel={() => setShowCancel(false)}
          onConfirm={() => void cancelAppointment()}
        />
      )}
    </div>
  );
}

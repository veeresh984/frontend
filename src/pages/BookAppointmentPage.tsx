import {
  CalendarDays,
  Check,
  Clock3,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { appointmentService } from "../services/appointments";
import { getApiErrorMessage } from "../services/api";
import type { Appointment } from "../types/appointment";
import {
  appointmentTimezone,
  getBusinessDateTime,
  formatAppointmentDate,
  formatAppointmentTime,
  getBusinessDate,
  getInitialAppointmentDate,
} from "../utils/appointmentFormatting";

export function BookAppointmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(getInitialAppointmentDate);
  const [selectedTime, setSelectedTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [original, setOriginal] = useState<Appointment | null>(null);
  const [loadingAppointment, setLoadingAppointment] = useState(Boolean(id));
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [slotError, setSlotError] = useState("");

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;
    setLoadingAppointment(true);
    appointmentService
      .getById(id)
      .then((appointment) => {
        if (!active) {
          return;
        }
        setOriginal(appointment);
        setTitle(appointment.title);
        setDate(appointment.date.slice(0, 10));
        setSelectedTime(appointment.time);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, "Appointment not found."));
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAppointment(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!date) {
      setSlots([]);
      return;
    }

    let active = true;
    setLoadingSlots(true);
    setSlotError("");
    appointmentService
      .getAvailableSlots(date)
      .then((availableSlots) => {
        if (!active) {
          return;
        }
        const times = [...availableSlots];
        const originalSlotIsFuture =
          original?.date.slice(0, 10) === date &&
          `${date}T${original.time}` > getBusinessDateTime();
        if (
          originalSlotIsFuture &&
          !times.includes(original.time)
        ) {
          times.push(original.time);
          times.sort();
        }
        setSlots(times);
        setSelectedTime((current) =>
          times.includes(current) ? current : ""
        );
      })
      .catch((requestError: unknown) => {
        if (active) {
          setSlots([]);
          setSlotError(
            getApiErrorMessage(
              requestError,
              "Could not load available times for this date."
            )
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingSlots(false);
        }
      });

    return () => {
      active = false;
    };
  }, [date, original]);

  const dateIsValidForCurrentTime = useMemo(
    () => date >= getBusinessDate(),
    [date]
  );
  const selectedSlotIsFuture = Boolean(
    date &&
      selectedTime &&
      `${date}T${selectedTime}` > getBusinessDateTime()
  );

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    setSelectedTime("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (
      !title.trim() ||
      !date ||
      !slots.includes(selectedTime) ||
      !selectedSlotIsFuture
    ) {
      setError(
        "Enter an appointment title, choose a date, and select a future available time."
      );
      return;
    }

    setSubmitting(true);
    try {
      const input = { title: title.trim(), date, time: selectedTime };
      const appointment = id
        ? await appointmentService.update(id, input)
        : await appointmentService.create(input);
      toast.success(id ? "Appointment updated." : "Appointment booked.");
      navigate(`/appointments/${appointment._id}`, { replace: true });
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        "Could not save this appointment."
      );
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const terminalStatus =
    original?.status === "cancelled" || original?.status === "completed";

  if (loadingAppointment) {
    return (
      <div className="grid min-h-64 place-items-center">
        <LoaderCircle
          className="animate-spin text-indigo-600"
          size={30}
          aria-label="Loading appointment"
        />
      </div>
    );
  }

  if (id && (!original || terminalStatus)) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-950">
          {original ? "This appointment can’t be changed" : "Appointment not found"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error ||
            "Cancelled and completed appointments can no longer be updated."}
        </p>
        <Link to="/appointments" className="button button-primary mt-6">
          Back to appointments
        </Link>
      </section>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-sm font-medium text-indigo-600">
          {id ? "Manage booking" : "New booking"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          {id ? "Update appointment" : "Book an appointment"}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          Choose a date to see current availability, then confirm the details.
        </p>
      </div>

      <form
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]"
        onSubmit={handleSubmit}
      >
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <CalendarDays size={21} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-950">
                  Appointment details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a short title so you can recognize this booking.
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="appointment-title" className="form-label">
                  Appointment title
                </label>
                <input
                  id="appointment-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="form-input"
                  placeholder="e.g. Initial consultation"
                />
              </div>
              <div>
                <label htmlFor="appointment-date" className="form-label">
                  Date
                </label>
                <input
                  id="appointment-date"
                  type="date"
                  required
                  min={getBusinessDate()}
                  value={date}
                  onChange={(event) => handleDateChange(event.target.value)}
                  className="form-input"
                  aria-describedby="schedule-hint"
                />
              </div>
              <div>
                <span className="form-label">Timezone</span>
                <div className="flex min-h-12 items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-600">
                  {appointmentTimezone}
                </div>
              </div>
            </div>
            <p id="schedule-hint" className="mt-3 text-xs text-slate-500">
              Appointments are available Monday–Friday, 09:00–17:00.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <Clock3 size={21} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-950">
                  Choose an available time
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Times are shown in {appointmentTimezone}.
                </p>
              </div>
            </div>

            {loadingSlots ? (
              <div
                className="mt-6 flex items-center gap-2 text-sm text-slate-500"
                role="status"
              >
                <LoaderCircle
                  className="animate-spin text-indigo-600"
                  size={18}
                />
                Checking live availability...
              </div>
            ) : slotError ? (
              <p
                className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                role="alert"
              >
                {slotError}
              </p>
            ) : slots.length ? (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {slots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    aria-pressed={selectedTime === time}
                    onClick={() => setSelectedTime(time)}
                    className={`min-h-12 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                      selectedTime === time
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                  >
                    {formatAppointmentTime(time)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                <p className="font-medium text-slate-700">
                  {dateIsValidForCurrentTime
                    ? "No available times on this date"
                    : "Choose today or a future date"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try another weekday to see the latest openings.
                </p>
              </div>
            )}
          </section>

          {error && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>

        <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 xl:sticky xl:top-24">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-950">
                Booking summary
              </h2>
              <p className="text-xs text-slate-500">Review before confirming</p>
            </div>
          </div>
          <dl className="mt-6 space-y-4 border-y border-slate-100 py-5 text-sm">
            <div>
              <dt className="text-slate-500">Appointment</dt>
              <dd className="mt-1 break-words font-medium text-slate-900">
                {title.trim() || "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Date</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {date ? formatAppointmentDate(`${date}T00:00:00.000Z`) : "Not selected"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Time</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {selectedTime
                  ? formatAppointmentTime(selectedTime)
                  : "Not selected"}
              </dd>
            </div>
          </dl>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
            <Check className="mt-0.5 shrink-0 text-emerald-600" size={15} />
            Your appointment time is reserved only after the booking is
            confirmed.
          </p>
          <button
            type="submit"
            disabled={
              submitting ||
              loadingSlots ||
              !date ||
              !slots.includes(selectedTime) ||
              !selectedSlotIsFuture ||
              !dateIsValidForCurrentTime
            }
            className="button button-primary mt-6 w-full justify-center py-3"
          >
            {submitting ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Saving...
              </>
            ) : id ? (
              "Save changes"
            ) : (
              "Confirm appointment"
            )}
          </button>
          <Link
            to="/appointments"
            className="mt-3 block py-2 text-center text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            Cancel
          </Link>
        </aside>
      </form>
    </div>
  );
}

export const appointmentTimezone = "Asia/Kolkata";

export const getBusinessDate = (): string => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: appointmentTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

export const getBusinessDateTime = (): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: appointmentTimezone,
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

export const getInitialAppointmentDate = (): string => {
  const businessDate = getBusinessDate();
  const [year, month, day] = businessDate.split("-").map(Number);
  const candidate = new Date(Date.UTC(year, month - 1, day));
  const weekday = candidate.getUTCDay();

  if (
    weekday >= 1 &&
    weekday <= 5 &&
    getBusinessDateTime() < `${businessDate}T16:30`
  ) {
    return businessDate;
  }

  do {
    candidate.setUTCDate(candidate.getUTCDate() + 1);
  } while (candidate.getUTCDay() === 0 || candidate.getUTCDay() === 6);

  return candidate.toISOString().slice(0, 10);
};

export const formatAppointmentDate = (date: string): string =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));

export const formatCreatedDate = (date: string): string =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: appointmentTimezone,
  }).format(new Date(date));

export const formatAppointmentTime = (time: string): string => {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;
  return `${hour}:${minutes.toString().padStart(2, "0")} ${suffix}`;
};

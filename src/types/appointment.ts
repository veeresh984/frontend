export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

export interface Appointment {
  _id: string;
  title: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentInput {
  title: string;
  date: string;
  time: string;
}

export interface AppointmentListResponse {
  success: boolean;
  appointments: Appointment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AvailableSlotsResponse {
  success: boolean;
  date: string;
  timezone: string;
  slots: string[];
}

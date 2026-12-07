import { api } from "./api";
import type {
  Appointment,
  AppointmentInput,
  AppointmentListResponse,
  AvailableSlotsResponse,
} from "../types/appointment";

export interface AppointmentFilters {
  search?: string;
  status?: string;
  date?: string;
  page?: number;
  limit?: number;
}

export const appointmentService = {
  async list(filters: AppointmentFilters = {}) {
    const { data } = await api.get<AppointmentListResponse>(
      "/api/appointments",
      { params: filters }
    );
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get<{ appointment: Appointment }>(
      `/api/appointments/${id}`
    );
    return data.appointment;
  },

  async getAvailableSlots(date: string) {
    const { data } = await api.get<AvailableSlotsResponse>(
      "/api/appointments/available-slots",
      { params: { date } }
    );
    return data.slots;
  },

  async create(input: AppointmentInput) {
    const { data } = await api.post<{ appointment: Appointment }>(
      "/api/appointments",
      input
    );
    return data.appointment;
  },

  async update(id: string, input: AppointmentInput) {
    const { data } = await api.put<{ appointment: Appointment }>(
      `/api/appointments/${id}`,
      input
    );
    return data.appointment;
  },

  async cancel(id: string) {
    const { data } = await api.patch<{ appointment: Appointment }>(
      `/api/appointments/${id}/cancel`
    );
    return data.appointment;
  },
};

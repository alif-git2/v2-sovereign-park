import { create } from "zustand";
import axios from "@/app/frontend/utils/axios";

export const useScheduleStore = create((set) => ({
  schedules: [],
  loading: false,
  error: null,

  fetchSchedules: async () => {
    try {
      set({ loading: true, error: null });

      const res = await axios.get("/cruise-schedules");

      if (!res.data.success) {
        throw new Error(res.data.error || "Failed to fetch cruise schedules");
      }

      set({
        schedules: res.data.data,
        loading: false,
        error: null,
      });

      return res.data.data;
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch cruise schedules";

      set({
        loading: false,
        error: message,
      });

      throw new Error(message);
    }
  },
}));
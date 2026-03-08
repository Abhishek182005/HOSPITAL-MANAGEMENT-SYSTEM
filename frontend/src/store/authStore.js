import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setUser: (user, token) => {
        set({ user, token, isAuthenticated: true });
        if (token) Cookies.set("token", token, { expires: 30 });
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        Cookies.remove("token");
      },

      updateUser: (user) =>
        set((state) => ({ user: { ...state.user, ...user } })),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

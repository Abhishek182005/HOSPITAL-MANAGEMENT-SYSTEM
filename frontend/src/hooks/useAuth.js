"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/authStore";
import Cookies from "js-cookie";

export function useAuthGuard(requiredRoles = []) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token || !isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (requiredRoles.length > 0 && !requiredRoles.includes(user?.role)) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, user, router, requiredRoles]);

  return { user, isAuthenticated };
}

export function useAuth() {
  return useAuthStore();
}

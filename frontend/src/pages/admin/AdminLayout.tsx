import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import { restoreSession } from "@/services/authService";

export function AdminLayout() {
  useEffect(() => {
    restoreSession().catch(() => {});
  }, []);

  return <Outlet />;
}

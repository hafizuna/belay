import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/services/store";

export function useRequireAuth() {
  const session = useStore((s) => s.session);
  const navigate = useNavigate();
  useEffect(() => {
    if (!session) navigate("/admin/login");
  }, [session, navigate]);
  return session;
}

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "./api";
import type { MeProfile } from "./types";

interface State {
  loading: boolean;
  user: MeProfile | null;
}

/** โหลดสถานะผู้ใช้ปัจจุบันจาก session cookie ถ้ายังไม่ได้ login จะได้ user เป็น null แบบเงียบ ๆ (ไม่ error) */
export function useCurrentUser() {
  const [state, setState] = useState<State>({ loading: true, user: null });

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const user = await apiFetch<MeProfile>("/me");
      setState({ loading: false, user });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setState({ loading: false, user: null });
      } else {
        console.error("failed_to_load_current_user", err);
        setState({ loading: false, user: null });
      }
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}

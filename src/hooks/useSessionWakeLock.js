import { useEffect } from "react";

// Scope the lock to a visible assignment, independent of the one-second polls.
export function useSessionWakeLock(sessionId, token, studentId) {
  useEffect(() => {
    if (!sessionId || !token || !navigator.wakeLock?.request) return;
    let current = null;

    function release() {
      const previous = current;
      current = null;
      void previous?.lock?.release().catch(() => {});
    }

    async function sync() {
      if (document.hidden) {
        release();
        return;
      }
      // A pending request and an unreleased lock both count as occupied.
      if (current && !current.lock?.released) return;
      const request = {};
      current = request;
      try {
        const lock = await navigator.wakeLock.request("screen");
        // Cleanup may have run while the browser was deciding permission.
        if (current !== request) {
          await lock.release();
          return;
        }
        request.lock = lock;
        if (document.hidden) release();
      } catch {
        // Denial leaves the activity usable. Retry on foreground or reconnect.
        if (current === request) current = null;
      }
    }

    void sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("online", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("online", sync);
      release();
    };
  }, [sessionId, token, studentId]);
}

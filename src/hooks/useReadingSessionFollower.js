import { useCallback, useEffect, useReducer, useRef } from "react";
import {
  getStudentReadingSession,
  READING_SESSION_CONTENT_VERSION
} from "../data/readingSessionCore.js";
import { warmQuestOfflineAssets } from "../utils/offlineShell.js";
import { useSessionWakeLock } from "./useSessionWakeLock.js";
import {
  followerRetryDelay,
  INITIAL_READING_FOLLOWER_STATE,
  reduceReadingFollowerState,
  resolveFollowerPage
} from "./readingSessionFollowerState.js";

export function useReadingSessionFollower({
  client,
  token = "",
  loadBooks,
  enabled = true,
  contentVersion = READING_SESSION_CONTENT_VERSION
}) {
  // A new pupil may join the same book and session as the previous pupil.
  // Wait for a poll under the current token before keeping the screen awake.
  const [{ state, sessionToken }, dispatch] = useReducer(
    (previous, action) => ({
      state: reduceReadingFollowerState(previous.state, action),
      sessionToken: action.token ?? previous.sessionToken
    }),
    { state: INITIAL_READING_FOLLOWER_STATE, sessionToken: "" }
  );
  const stateRef = useRef(state);
  const timerRef = useRef(null);
  const stoppedRef = useRef(false);
  const pollingRef = useRef(false);
  const pollRef = useRef(null);
  const pollGeneration = useRef(0);
  const warmedSessionRef = useRef("");
  useSessionWakeLock(enabled && sessionToken === token && state.contentOk ? state.session?.id : null, token);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const poll = useCallback(async () => {
    if (stoppedRef.current || pollingRef.current || document.hidden || !enabled || !token) return;
    const generation = pollGeneration.current;
    const isCurrent = () => !stoppedRef.current && generation === pollGeneration.current;
    pollingRef.current = true;
    window.clearTimeout(timerRef.current);
    try {
      const current = stateRef.current;
      const data = await getStudentReadingSession({
        client,
        token,
        pageIndex: current.session?.page_index ?? null,
        contentOk: current.contentOk
      });
      if (data?.ok === false) throw new Error(data.error || "reading_session_poll_failed");
      const session = data?.session || null;
      if (!isCurrent()) return;
      const books = session ? await loadBooks() : [];
      if (!isCurrent()) return;
      const resolved = resolveFollowerPage({ books, session, contentVersion });
      dispatch({ type: "session", token, session, ...resolved });
      if (session && resolved.contentOk && warmedSessionRef.current !== session.id) {
        const { readingSessionMediaUrls } = await import("../data/readingSession.js");
        if (!isCurrent()) return;
        warmedSessionRef.current = session.id;
        void warmQuestOfflineAssets(
          readingSessionMediaUrls(resolved.book, session.page_numbers),
          { chapterId: `reading-${session.id}` }
        );
      }
      timerRef.current = window.setTimeout(() => void pollRef.current?.(), 1000);
    } catch {
      if (!isCurrent()) return;
      const failureCount = stateRef.current.failureCount + 1;
      dispatch({ type: "failure" });
      timerRef.current = window.setTimeout(
        () => void pollRef.current?.(),
        followerRetryDelay(failureCount)
      );
    } finally {
      pollingRef.current = false;
      if (!stoppedRef.current && !isCurrent()) void pollRef.current?.();
    }
  }, [client, contentVersion, enabled, loadBooks, token]);

  useEffect(() => {
    pollGeneration.current += 1;
    pollRef.current = poll;
  }, [poll]);

  useEffect(() => {
    stoppedRef.current = false;
    if (enabled && token && !document.hidden) void poll();
    function handleVisibilityChange() {
      window.clearTimeout(timerRef.current);
      if (!document.hidden) {
        void poll();
      }
    }
    function handleOnline() {
      if (!document.hidden) void poll();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("online", handleOnline);
    return () => {
      stoppedRef.current = true;
      window.clearTimeout(timerRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("online", handleOnline);
    };
  }, [enabled, poll, token]);

  useEffect(() => {
    if (state.connection !== "ended") return undefined;
    const timer = window.setTimeout(() => dispatch({ type: "reset" }), 1800);
    return () => window.clearTimeout(timer);
  }, [state.connection]);

  return state;
}

import { useCallback, useEffect, useRef, useState } from "react";
import { MIN_PENDING_MS, POLL_INTERVAL_MS } from "../config/api";
import { ApiError, describePollError, getDashboard, resetDemo, simulateMode } from "../services/dashboardApi";
import type {
  ConnectionState,
  DashboardData,
  SimulationAction,
  SimulationFeedback,
  SimulationMode,
} from "../types/dashboard";

const SUCCESS_FEEDBACK_MS = 8000;

export const ACTION_LABELS: Record<SimulationAction, string> = {
  normal: "Normal user",
  theft: "Data theft",
  ransomware: "Ransomware",
  reset: "Reset demo",
};

function isSimulationMode(action: SimulationAction): action is SimulationMode {
  return action !== "reset";
}

function describeMutationError(error: unknown, action: SimulationAction): string {
  const label = ACTION_LABELS[action];
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) return `${label} request failed — backend unreachable at https://chronos-ubtt.onrender.com.`;
  if (error instanceof DOMException && error.name === "TimeoutError") return `${label} request timed out.`;
  if (error instanceof Error && error.message) return `${label} request failed — ${error.message}`;
  return `${label} request failed.`;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export interface UseDashboardResult {
  /** Last successfully validated snapshot. `null` until the first sync succeeds. */
  data: DashboardData | null;
  connection: ConnectionState;
  /** Epoch ms of the last successful `GET /dashboard`, or `null`. */
  lastUpdated: number | null;
  /** Last polling error, for the connection-details popover. */
  lastError: string | null;
  /** True when previously loaded data is being shown without a live backend. */
  isStale: boolean;
  pendingAction: SimulationAction | null;
  feedback: SimulationFeedback | null;
  refreshNow: () => void;
  runAction: (action: SimulationAction) => void;
  dismissFeedback: () => void;
}

/**
 * Owns all Control Center server state:
 *  - GET /dashboard immediately on mount, then every 1000 ms (no overlapping requests)
 *  - keeps the last good snapshot during outages and marks it stale
 *  - serialises simulation/reset requests so only one can run at a time
 *  - triggers an immediate refresh after every accepted mutation
 */
export function useDashboard(): UseDashboardResult {
  const [data, setData] = useState<DashboardData | null>(null);
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<SimulationAction | null>(null);
  const [feedback, setFeedback] = useState<SimulationFeedback | null>(null);

  /** Set by the polling effect; lets mutations and the UI request an immediate sync. */
  const syncRef = useRef<(queueIfBusy?: boolean) => void>(() => {});
  /** Incremented after every accepted mutation so older in-flight GETs cannot overwrite fresh state. */
  const epochRef = useRef(0);
  /** Synchronous guard: true while a simulate/reset request is pending. */
  const pendingRef = useRef(false);
  const aliveRef = useRef(true);

  useEffect(() => {
    let disposed = false;
    let inFlight = false;
    let followUpQueued = false;
    let controller: AbortController | null = null;

    const runSync = async () => {
      if (disposed || inFlight) return;
      inFlight = true;
      const startedEpoch = epochRef.current;
      const ctrl = new AbortController();
      controller = ctrl;

      try {
        const snapshot = await getDashboard(ctrl.signal);
        if (disposed) return;
        if (epochRef.current === startedEpoch) {
          setData(snapshot);
          setLastUpdated(Date.now());
        }
        setConnection("connected");
        setLastError(null);
      } catch (error) {
        if (disposed) return;
        setConnection("disconnected");
        setLastError(describePollError(error));
      } finally {
        if (controller === ctrl) controller = null;
        inFlight = false;
        if (followUpQueued && !disposed) {
          followUpQueued = false;
          void runSync();
        }
      }
    };

    syncRef.current = (queueIfBusy = false) => {
      if (disposed) return;
      if (inFlight) {
        if (queueIfBusy) followUpQueued = true;
        return;
      }
      followUpQueued = false;
      void runSync();
    };

    // Immediate first fetch, then poll every POLL_INTERVAL_MS. Ticks are skipped while a request is in flight.
    syncRef.current();
    const intervalId = window.setInterval(() => syncRef.current(), POLL_INTERVAL_MS);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      controller?.abort();
      syncRef.current = () => {};
    };
  }, []);

  // Liveness flag for asynchronous mutation callbacks.
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  // Success feedback fades out on its own; errors stay until dismissed, replaced or re-run.
  useEffect(() => {
    if (!feedback || feedback.status !== "success") return;
    const feedbackId = feedback.id;
    const timeoutId = window.setTimeout(() => {
      setFeedback((current) => (current && current.id === feedbackId ? null : current));
    }, SUCCESS_FEEDBACK_MS);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  const runAction = useCallback((action: SimulationAction) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPendingAction(action);
    setFeedback(null);

    void (async () => {
      const startedAt = performance.now();
      const finishPendingWindow = async () => {
        const remaining = MIN_PENDING_MS - (performance.now() - startedAt);
        if (remaining > 0) await wait(remaining);
      };

      try {
        const result = isSimulationMode(action) ? await simulateMode(action) : await resetDemo();
        await finishPendingWindow();
        if (!aliveRef.current) return;

        // Newer truth: invalidate any GET that started before this mutation completed.
        epochRef.current += 1;
        const backendNote = result.message ? ` Backend response: “${result.message}”.` : "";
        setFeedback({
          id: Date.now(),
          action,
          status: "success",
          message: `${ACTION_LABELS[action]} request accepted (HTTP ${result.status}).${backendNote} Refreshing dashboard data.`,
          receivedAt: Date.now(),
        });
        pendingRef.current = false;
        setPendingAction(null);
        syncRef.current(true);
      } catch (error) {
        await finishPendingWindow();
        if (!aliveRef.current) return;
        setFeedback({
          id: Date.now(),
          action,
          status: "error",
          message: describeMutationError(error, action),
          receivedAt: Date.now(),
        });
        pendingRef.current = false;
        setPendingAction(null);
      }
    })();
  }, []);

  const refreshNow = useCallback(() => {
    syncRef.current(true);
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  return {
    data,
    connection,
    lastUpdated,
    lastError,
    isStale: connection === "disconnected" && data !== null,
    pendingAction,
    feedback,
    refreshNow,
    runAction,
    dismissFeedback,
  };
}

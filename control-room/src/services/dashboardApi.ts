import { API_BASE_URL, API_ENDPOINTS, REQUEST_TIMEOUT_MS } from "../config/api";
import type { DashboardData, SimulationMode, UniverseAStatus, User } from "../types/dashboard";

/** Error type used for every non-2xx, malformed or timed-out backend interaction. */
export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Successful outcome of `POST /simulate` or `POST /reset`. */
export interface SimulationResult {
  /** HTTP status returned by the backend. */
  status: number;
  /** Optional human-readable message supplied by the backend itself. */
  message: string | null;
}

const USER_UNIVERSES = new Set(["A", "B"]);
const USER_STATUSES = new Set(["safe", "trapped"]);
const UNIVERSE_A_STATUSES = new Set(["SAFE", "FROZEN_RESTORED"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseUser(value: unknown): User | null {
  if (!isRecord(value)) return null;
  const { username, universe, status } = value;
  if (typeof username !== "string" || username.trim().length === 0) return null;
  if (typeof universe !== "string" || !USER_UNIVERSES.has(universe)) return null;
  if (typeof status !== "string" || !USER_STATUSES.has(status)) return null;
  return {
    username,
    universe: universe as User["universe"],
    status: status as User["status"],
  };
}

/**
 * Strictly validates the `GET /dashboard` payload. Only the four documented
 * fields are read; unknown extra fields are ignored. Returns `null` when the
 * payload is malformed so callers can treat it as a failed poll.
 */
export function parseDashboardResponse(payload: unknown): DashboardData | null {
  if (!isRecord(payload)) return null;

  const { universe_a_status, users, ai_alerts, hacker_logs } = payload;
  if (typeof universe_a_status !== "string" || !UNIVERSE_A_STATUSES.has(universe_a_status)) return null;
  if (!Array.isArray(users) || !isStringArray(ai_alerts) || !isStringArray(hacker_logs)) return null;

  const parsedUsers: User[] = [];
  for (const entry of users) {
    const user = parseUser(entry);
    if (!user) return null;
    parsedUsers.push(user);
  }

  return {
    universe_a_status: universe_a_status as UniverseAStatus,
    users: parsedUsers,
    ai_alerts: [...ai_alerts],
    hacker_logs: [...hacker_logs],
  };
}

/**
 * Thin fetch wrapper: applies the shared timeout and forwards an optional
 * caller signal (used to cancel in-flight polls on unmount).
 */
async function request(url: string, init: RequestInit, externalSignal?: AbortSignal): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (timedOut) {
      throw new ApiError(`Backend did not respond within ${REQUEST_TIMEOUT_MS / 1000}s (${url}).`);
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) externalSignal.removeEventListener("abort", forwardAbort);
  }
}

const SUCCESS_MESSAGE_KEYS = ["message", "detail", "status", "result"] as const;
const ERROR_MESSAGE_KEYS = ["detail", "message", "error"] as const;

function extractMessage(payload: unknown, keys: readonly string[], allowRawString: boolean): string | null {
  const clean = (text: string) => text.trim().replace(/\s+/g, " ").slice(0, 180);

  if (isRecord(payload)) {
    for (const key of keys) {
      const value = payload[key];
      if (typeof value === "string" && value.trim().length > 0) return clean(value);
    }
  }
  if (allowRawString && typeof payload === "string" && payload.trim().length > 0) return clean(payload);
  return null;
}

async function readMutationResponse(response: Response, label: string): Promise<SimulationResult> {
  const bodyText = await response.text();

  let payload: unknown = null;
  if (bodyText.trim().length > 0) {
    try {
      payload = JSON.parse(bodyText);
    } catch {
      payload = bodyText;
    }
  }

  if (!response.ok) {
    const detail = extractMessage(payload, ERROR_MESSAGE_KEYS, false);
    throw new ApiError(
      detail ? `${label} failed (HTTP ${response.status}): ${detail}` : `${label} failed with HTTP ${response.status}.`,
      response.status,
    );
  }

  return {
    status: response.status,
    message: extractMessage(payload, SUCCESS_MESSAGE_KEYS, true),
  };
}

/** `GET /dashboard` — always resolves to a validated snapshot or throws. */
export async function getDashboard(signal?: AbortSignal): Promise<DashboardData> {
  const response = await request(API_ENDPOINTS.dashboard, { method: "GET", headers: { Accept: "application/json" } }, signal);

  if (!response.ok) {
    throw new ApiError(`Dashboard request failed with HTTP ${response.status}.`, response.status);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("Dashboard response was not valid JSON.");
  }

  const snapshot = parseDashboardResponse(payload);
  if (!snapshot) {
    throw new ApiError("Dashboard response did not match the expected schema.");
  }
  return snapshot;
}

/** Human-readable action names used when a mutation fails. */
const SIMULATION_FAILURE_LABELS: Record<SimulationMode, string> = {
  normal: "Normal user simulation",
  theft: "Data theft simulation",
  ransomware: "Ransomware simulation",
};

/** `POST /simulate` with `{ "mode": mode }`. Success is decided by the real HTTP response. */
export async function simulateMode(mode: SimulationMode): Promise<SimulationResult> {
  const response = await request(API_ENDPOINTS.simulate, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ mode }),
  });
  return readMutationResponse(response, SIMULATION_FAILURE_LABELS[mode]);
}

/** `POST /reset` — clears simulated attacks, alerts and logs on the backend. */
export async function resetDemo(): Promise<SimulationResult> {
  const response = await request(API_ENDPOINTS.reset, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
  });
  return readMutationResponse(response, "Reset");
}

/** Human-readable summary of a polling failure (never shown repeatedly as a toast). */
export function describePollError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof DOMException && error.name === "TimeoutError") return "Backend request timed out.";
  if (error instanceof TypeError) return `Backend unreachable at ${API_BASE_URL}.`;
  if (error instanceof Error && error.message) return error.message;
  return "Backend request failed.";
}

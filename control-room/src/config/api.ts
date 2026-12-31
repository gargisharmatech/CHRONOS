export const API_BASE_URL = "https://chronos-ubtt.onrender.com";

/**
 * Every network request in the Control Center is derived from API_BASE_URL.
 * Do not redefine the base URL anywhere else in the codebase.
 */
export const API_ENDPOINTS = {
  dashboard: `${API_BASE_URL}/dashboard`,
  simulate: `${API_BASE_URL}/simulate`,
  reset: `${API_BASE_URL}/reset`,
} as const;

/** Dashboard polling cadence (milliseconds). */
export const POLL_INTERVAL_MS = 1000;

/** Abort a request if the backend does not answer within this window. */
export const REQUEST_TIMEOUT_MS = 4000;

/** Minimum time a simulation button stays in its pending state (perceivable feedback). */
export const MIN_PENDING_MS = 450;

/** Input limits so the DOM cannot grow without bound on long-running demos. */
export const MAX_ALERT_ITEMS = 100;
export const MAX_LOG_LINES = 300;

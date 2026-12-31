export type UniverseId = "A" | "B";

export type UserStatus = "safe" | "trapped";

export type UniverseAStatus = "SAFE" | "FROZEN_RESTORED";

/** A single monitored session as reported by `GET /dashboard`. */
export interface User {
  username: string;
  universe: UniverseId;
  status: UserStatus;
  browser?: string;
  operating_system?: string;
}
/** The exact four fields read from `GET /dashboard`. */
export interface DashboardData {
  universe_a_status: UniverseAStatus;
  users: User[];
  ai_alerts: string[];
  hacker_logs: string[];
}

/** Modes accepted by `POST /simulate`. */
export type SimulationMode = "normal" | "theft" | "ransomware";

/** Every action exposed to judges (the three simulate modes plus reset). */
export type SimulationAction = SimulationMode | "reset";

export type ConnectionState = "connecting" | "connected" | "disconnected";

export type FeedbackStatus = "success" | "error";

export interface SimulationFeedback {
  id: number;
  action: SimulationAction;
  status: FeedbackStatus;
  message: string;
  receivedAt: number;
}

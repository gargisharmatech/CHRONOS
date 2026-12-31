# CHRONOS — CCTV Control Center

The **left 60%** of the CHRONOS split-screen: a real-time Security Operations Center dashboard for the
Multiverse Cyber Range. It monitors **Universe A** (the real confidential file portal) against
**Universe B** (the AI Mirror Trap), lets judges trigger the four demo scenarios, and streams the
backend's AI threat alerts and hacker activity log.

Built with **React 19 + TypeScript + Vite 8 + Tailwind CSS v4**, with `lucide-react` icons. No data is
faked in the browser: every value on screen comes from the backend API or is derived from it.

---

## What is on screen

| Area | What it shows | Source |
| --- | --- | --- |
| **Header** | CHRONOS brand, backend pill (`SYSTEM ONLINE / CONNECTING / OFFLINE`), monitoring state (`LIVE MONITORING`, `MONITORING PAUSED`, …), last successful sync clock, and a settings popover with connection details + "Refresh dashboard now" | connection state + client clock |
| **Universe A — Real Portal** | `SAFE` (green) or `FROZEN_RESTORED` (amber lockdown/restored) with a one-line protection note | `universe_a_status` |
| **Universe B — AI Mirror Trap** | `TRAP ACTIVE` (red) only when at least one user has `universe: "B"` **and** `status: "trapped"`; `STANDBY` otherwise. Lists the trapped attacker names | `users` |
| **Judge Simulation Panel** | Four buttons: **Normal User**, **Data Theft**, **Ransomware**, **Reset Demo** with inline pending / success / error feedback | `POST /simulate`, `POST /reset` |
| **Live User Monitoring** | Active / Safe / Trapped counters plus a scrolling session list (green = safe in Universe A, red = trapped in Universe B) | `users` |
| **Live AI Threat Alerts** | Alert list, **latest first**, colour-coded Critical / Warning / Protection / Info; empty state `No active threats detected.` | `ai_alerts` |
| **Live Hacker Activity Terminal** | Monospace log feed with auto-follow, a **Latest** button when scrolled up, and a visible cap of the newest 300 lines | `hacker_logs` |

### Behaviour rules that matter

- **Polling:** `GET /dashboard` immediately on mount, then every **1000 ms**. Requests never overlap; a
  slow or hung request is aborted after 4 s so the next poll can run.
- **No fake success:** a simulation is reported as successful only after the backend answers `2xx`.
  Errors from the API (for example HTTP 500) are shown verbatim and nothing on the dashboard changes
  until the next real snapshot arrives.
- **Reloading:** after an accepted `POST /simulate` or `POST /reset`, the client invalidates older
  in-flight snapshots and immediately requests a fresh `GET /dashboard`.
- **One action at a time:** while a request is pending, the clicked button shows a spinner/“Running
  scenario…”, and **all four** buttons are locked. Offline, all four are disabled.
- **Disconnects:** if polling fails, the exact banner
  `BACKEND DISCONNECTED – WAITING FOR API CONNECTION.` appears, the header switches to offline /
  monitoring paused, every panel keeps its **last good snapshot** tagged `STALE`, the terminal shows
  `FEED PAUSED`, and the header clock turns amber. When the API returns, the next successful poll
  clears the stale state automatically. Before any data has ever loaded the cards show
  “awaiting data” states instead of invented values.
- **Input validation:** `GET /dashboard` is validated strictly (only the four documented fields are
  read; unknown extra fields are ignored). A malformed payload — wrong types, unknown status values,
  non-array fields — is treated as a failed poll, never rendered.
- **DOM growth limits:** the newest **100** alerts and **300** log lines are rendered; the rest are
  summarised (“… N older alerts not shown” / “… N earlier entries not shown”) while counters keep
  reporting the true totals returned by the backend.

---

## Project structure

```
.
├── index.html                     # Vite entry (fonts, favicon, meta)
├── package.json
├── vite.config.ts                 # React + Tailwind v4 Vite plugins
├── tsconfig*.json / eslint.config.js
├── public/favicon.svg
└── src
    ├── main.tsx                   # mounts <App />
    ├── App.tsx                    # renders <ControlCenter /> (standalone entry point)
    ├── index.css                  # Tailwind v4 theme tokens, keyframes, animations, scrollbars, container tweaks
    ├── config/api.ts              # single API_BASE_URL, endpoints, polling / timeout / cap constants
    ├── types/dashboard.ts         # shared TypeScript types
    ├── services/dashboardApi.ts   # fetch wrapper, strict payload validation, ApiError, message extraction
    ├── utils/severity.ts          # keyword-based alert severity + log colour classifiers
    ├── utils/format.ts            # clock formatting, initials, stable list keys
    ├── hooks/useDashboard.ts      # polling loop, connection/stale state, action serialisation, feedback
    └── components
        ├── ControlCenter.tsx      # root layout + container queries (this is what you embed)
        ├── Header.tsx / BrandMark.tsx / SystemStatus.tsx
        ├── ConnectionBanner.tsx   # exact disconnect banner
        ├── UniverseMonitoring.tsx / UniverseACard.tsx / UniverseBCard.tsx
        ├── JudgeSimulationPanel.tsx / SimulationButton.tsx
        ├── UserMonitoring.tsx
        ├── ThreatAlerts.tsx
        ├── HackerTerminal.tsx
        └── Panel.tsx              # shared panel shell + StaleBadge
```

---

## Getting started

**Requirements:** Node.js 20.19+ (or 22.12+) and npm. A CHRONOS backend must be reachable at
`http://127.0.0.1:8000`.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve the production build locally
npm run lint       # ESLint (typescript-eslint, react-hooks, react-refresh)
```

### Backend connection

The only place to change the backend address is [`src/config/api.ts`](src/config/api.ts):

```ts
export const API_BASE_URL = "http://127.0.0.1:8000";
```

The backend must allow the frontend origin (e.g. `http://localhost:5173`) via CORS, including the
`Content-Type` header used by the POST requests. Requests made by the dashboard:

| Method | Path | Body | Used for |
| --- | --- | --- | --- |
| `GET` | `/dashboard` | — | Polled every 1000 ms |
| `POST` | `/simulate` | `{ "mode": "normal" \| "theft" \| "ransomware" }` | Normal User / Data Theft / Ransomware buttons |
| `POST` | `/reset` | — (empty POST) | Reset Demo button |

Expected `GET /dashboard` response:

```json
{
  "universe_a_status": "SAFE",
  "users": [{ "username": "Faculty_01", "universe": "A", "status": "safe" }],
  "ai_alerts": ["Unusual bulk download activity detected."],
  "hacker_logs": ["[20:15:02] Suspicious login detected: Suspicious_User."]
}
```

- `universe_a_status`: `"SAFE"` or `"FROZEN_RESTORED"`.
- `users[]`: `{ username: string, universe: "A" | "B", status: "safe" | "trapped" }`.
- `ai_alerts[]`, `hacker_logs[]`: arrays of plain strings.

**Ordering assumption:** `ai_alerts` and `hacker_logs` are treated as append-only feeds (oldest →
newest, as the backend appends new entries). Alerts are therefore rendered in reverse (latest first);
logs are rendered in order and auto-scroll to the newest line. If your backend prepends instead,
reverse those two arrays in `ThreatAlerts.tsx` / `HackerTerminal.tsx`.

**Severity colouring is presentational only.** The API sends plain strings, so alert badges
(Critical / Warning / Protection / Info) and terminal line colours are inferred from keywords
(`src/utils/severity.ts`). Messages and timestamps are always rendered exactly as sent by the backend.

For `POST /simulate` and `POST /reset`, any `2xx` counts as success; if the JSON body contains a
`message`, `detail`, `status` or `result` string, it is quoted back in the feedback row. Non-`2xx`
responses use the backend's `detail` / `message` / `error` text when present.

---

## Using it inside the 60/40 split-screen

`<ControlCenter />` is self-contained: its root is `w-full h-screen` (with `overflow-hidden`) and
**all responsive rules are CSS container queries**, so it adapts to the width of whatever column it
is given — not to the browser window. To place it in the left 60% of the final product:

```tsx
import { ControlCenter } from "./components/ControlCenter";

export default function SplitScreen() {
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <div className="h-full w-[60%] min-w-0">
        <ControlCenter />
      </div>
      <div className="h-full min-w-0 flex-1">{/* College Portal (right 40%) */}</div>
    </div>
  );
}
```

When running `npm run dev` on this repo on its own, `App.tsx` mounts `<ControlCenter />` directly for
easy testing.

### Responsive behaviour (by Control Center width)

| Container width | Layout |
| --- | --- |
| `< 360px` | Single-column everything; user avatars hidden; terminal chrome trimmed |
| `≥ 360px` | Simulation buttons 2 × 2 |
| `≥ 512px` | Universe A and Universe B cards side by side (they stack below this) |
| `≥ 672px` | Users and alerts side by side; on narrower containers they stack and size to their content (user list capped at 16 rem, alerts capped at 18 rem, both scrolling internally) so no panel is ever crushed on a short screen |
| `≥ 768px` | Simulation buttons in one row of four; the whole dashboard (cards, judge panel, users/alerts row, terminal) fits a 768 px-tall frame without page scrolling in the full ransomware state |

Internal scroll areas: user list, alert list (`soc-scroll`), terminal viewport, and `<main>` for very
short viewports. Horizontal overflow is prevented at every size.

---

## How to test the four judge scenarios

Start the backend on `http://127.0.0.1:8000`, then run `npm run dev` and open the printed URL.

1. **Baseline / Reset** — click **Reset Demo** (or start from a fresh backend). Expect Universe A
   `SAFE`, Universe B `STANDBY`, counters `1 active · 1 safe · 0 trapped`, `Faculty_01` green, the
   alerts panel to read `No active threats detected.`, the terminal `No hacker activity recorded.`
2. **Normal User** — click **Normal User**. The button shows a spinner and “Running scenario…”, the
   other three buttons lock, and the feedback row says the request is being sent. When the backend
   answers, a green confirmation appears (including the HTTP status and the backend's message),
   `Faculty_01` stays green in Universe A, Universe B stays `STANDBY`, no alerts are added, and two
   green legitimate-activity lines stream into the terminal.
3. **Data Theft** — click **Data Theft**. Universe A stays `SAFE`. Universe B flips to `TRAP ACTIVE`
   and names `Suspicious_User`; counters become `2 active · 1 safe · 1 trapped`; `Suspicious_User`
   appears red with `B · MIRROR` / `TRAPPED`; three alerts appear newest-first
   (`User redirected to Universe B.`, `Suspicious file access pattern identified.`,
   `Unusual bulk download activity detected.`); the terminal appends the suspicious login, bulk
   download, redirect and dummy-file lines and scrolls to the latest one.
4. **Ransomware** — click **Ransomware**. Universe A switches to amber `FROZEN_RESTORED` with the
   frozen/read-only + backup-restored note; Universe B stays `TRAP ACTIVE` and now lists
   `Suspicious_User` and `Ransomware_Actor`; counters become `3 active · 1 safe · 2 trapped`; four
   new alerts (seven total) appear at the top, newest first; the terminal adds the ransomware,
   freeze, backup-restore and redirect lines.
5. **Reset Demo** — click **Reset Demo**. Everything returns to the baseline state and the alerts and
   terminal return to their empty states.
6. **Double-click / conflict** — click any scenario twice quickly, or click another scenario while
   one is pending: exactly one `POST /simulate` is sent and all buttons stay locked until the request
   completes.

### Failure drills worth trying

- **Stop the backend** (or block `127.0.0.1:8000` in DevTools → Network): within about a second the
  banner `BACKEND DISCONNECTED – WAITING FOR API CONNECTION.` appears, data stays on screen marked
  `STALE`, buttons disable, the terminal shows `FEED PAUSED`. Restart the backend: the next poll
  reconnects automatically.
- **Return HTTP 500 from `/simulate`** (e.g. temporarily break the route in the backend): the
  feedback row shows a red error containing the HTTP status and the backend's detail string, state
  does not change, and the buttons unlock again.
- **Return a malformed `/dashboard` payload**: the snapshot is rejected, the disconnect banner shows
  and the last valid snapshot remains (stale) until valid data returns.
- **Load the page with the backend already down**: cards show awaiting-data placeholders, counts are
  zero and no alerts/logs are invented; the UI fills in as soon as a poll succeeds.
- **Long-running demo**: let logs exceed 300 lines or alerts exceed 100 — the DOM stays capped, the
  counter shows the real total, and the “not shown” notes tell the user how many older entries exist.

---

## Verification

The project builds and lints cleanly:

```bash
npm run build   # tsc -b && vite build
npm run lint    # eslint .
```

During development the UI was exercised in headless Chrome against a temporary mock of the documented
API (kept outside this repository; the real backend was not modified). Scenarios covered included:
initial load and 1 s polling cadence, pending-button locking across all four buttons, Normal / Data
Theft / Ransomware / Reset states, HTTP 500 error feedback, malformed and empty dashboard payloads,
back-end disconnect & recovery with stale data, first load with the API down, terminal auto-follow /
“Latest” button / 300-line cap, 100-alert cap, and a 60/40 split-screen harness (864 px, 600 px and
1152 px frames) confirming container-query responsiveness and zero horizontal overflow down to 320 px.

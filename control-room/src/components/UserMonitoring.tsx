import { LockKeyhole, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { User } from "../types/dashboard";
import { getUsernameInitials } from "../utils/format";
import { Panel, StaleBadge } from "./Panel";

interface UserMonitoringProps {
  users: User[];
  /** True once at least one dashboard snapshot has been received. */
  hasData: boolean;
  isStale: boolean;
}

interface StatTileProps {
  label: string;
  description: string;
  value: number;
  icon: LucideIcon;
  valueClass: string;
  iconClass: string;
  tileClass: string;
}

function StatTile({ label, description, value, icon: Icon, valueClass, iconClass, tileClass }: StatTileProps) {
  return (
    <div
      role="group"
      aria-label={`${description}: ${value}`}
      title={description}
      className={`flex min-w-0 flex-col rounded-lg border px-2.5 py-1 transition-colors duration-500 ${tileClass}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={`font-mono text-[19px] font-semibold leading-none tabular-nums ${valueClass}`}>{value}</span>
        <Icon className={`size-3.5 shrink-0 ${iconClass}`} strokeWidth={2.2} aria-hidden="true" />
      </div>
      <span aria-hidden="true" className="mt-1 truncate text-[8.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </span>
    </div>
  );
}

const UNIVERSE_STYLE = {
  A: {
    title: "Universe A — Real Portal",
    chip: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    label: "A · Real",
  },
  B: {
    title: "Universe B — AI Mirror Trap",
    chip: "border-violet-400/35 bg-violet-400/10 text-violet-200",
    label: "B · Mirror",
  },
} as const;

/** Stable column template shared by the list header and every row. */
const ROW_GRID = "grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-2";

function UserRow({ user }: { user: User }) {
  const trapped = user.status === "trapped";
  const universe = UNIVERSE_STYLE[user.universe];

  const rowClass = trapped
    ? "border-rose-400/20 border-l-rose-400/90 bg-rose-500/[0.075] hover:bg-rose-500/[0.11] anim-row-danger-in"
    : "border-emerald-400/10 border-l-emerald-400/70 bg-emerald-400/[0.035] hover:bg-emerald-400/[0.065] anim-row-in";

  return (
    <li
      className={`${ROW_GRID} rounded-lg border border-l-2 px-2 py-1 transition-colors duration-500 ${rowClass}`}
    >
      {/* Identity */}
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={`hidden size-[26px] shrink-0 items-center justify-center rounded-full border text-[9.5px] font-bold tracking-wide @min-[21rem]:flex ${
            trapped
              ? "border-rose-400/30 bg-rose-500/15 text-rose-200"
              : "border-emerald-400/25 bg-emerald-400/10 text-emerald-200"
          }`}
        >
          {getUsernameInitials(user.username)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
  <span
    className="truncate text-[12.5px] font-semibold tracking-[0.01em] text-slate-100"
    title={user.username}
  >
    {user.username}
  </span>

  <span className="truncate text-[9px] text-slate-400">
    {user.browser || "Unknown Browser"} · {user.operating_system || "Unknown OS"}
  </span>
</div>
      </div>

      {/* Universe */}
      <span
        title={universe.title}
        className={`inline-flex items-center justify-center justify-self-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[8.5px] font-bold uppercase leading-none tracking-[0.05em] ${universe.chip}`}
      >
        {universe.label}
      </span>

      {/* Status */}
      {trapped ? (
        <span className="inline-flex items-center justify-center justify-self-center gap-1 whitespace-nowrap rounded-md border border-rose-400/30 bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-[0.06em] text-rose-200">
          <LockKeyhole className="size-2.5" strokeWidth={2.4} aria-hidden="true" />
          Trapped
        </span>
      ) : (
        <span className="inline-flex items-center justify-center justify-self-center gap-1 whitespace-nowrap rounded-md border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-[0.06em] text-emerald-300">
          <ShieldCheck className="size-3" strokeWidth={2.4} aria-hidden="true" />
          Safe
        </span>
      )}
    </li>
  );
}

/** Live user monitoring: status totals plus a scrolling session directory. */
export function UserMonitoring({ users, hasData, isStale }: UserMonitoringProps) {
  const total = users.length;
  const safeCount = users.filter((user) => user.status === "safe").length;
  const trappedCount = users.filter((user) => user.status === "trapped").length;

  return (
    <Panel title="Live User Monitoring" icon={Users} className="h-full" right={isStale ? <StaleBadge /> : undefined}>
      {/* Dynamic totals, computed only from the backend users array */}
      <div className="grid shrink-0 grid-cols-3 gap-2">
        <StatTile
          label="Active"
          description="Total active users"
          value={total}
          icon={Users}
          valueClass="text-slate-50"
          iconClass="text-sky-300"
          tileClass="border-edge bg-white/[0.025]"
        />
        <StatTile
          label="Safe"
          description="Safe users"
          value={safeCount}
          icon={ShieldCheck}
          valueClass="text-emerald-300"
          iconClass="text-emerald-300"
          tileClass="border-emerald-400/15 bg-emerald-400/[0.045]"
        />
        <StatTile
          label="Trapped"
          description="Trapped users"
          value={trappedCount}
          icon={LockKeyhole}
          valueClass="text-rose-300"
          iconClass="text-rose-300"
          tileClass="border-rose-400/15 bg-rose-500/[0.05]"
        />
      </div>

      {/* Session directory */}
      <div className="@container mt-1.5 flex min-h-0 flex-1 flex-col">
        {total > 0 && (
          <div
            aria-hidden="true"
            className={`${ROW_GRID} shrink-0 px-2 pb-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-slate-500`}
          >
            <span>User</span>
            <span className="text-center">Universe</span>
            <span className="text-center">Status</span>
          </div>
        )}

        <div className="soc-scroll -mx-1 max-h-64 min-h-0 flex-1 overflow-y-auto px-1 @2xl:max-h-none">
          {total === 0 ? (
            <div className="flex h-full min-h-[7rem] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-edge bg-white/[0.012] px-3 py-4 text-center">
              <span className="flex size-9 items-center justify-center rounded-full border border-edge bg-white/[0.03] text-slate-500" aria-hidden="true">
                <Users className="size-4" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-slate-300">
                  {hasData ? "No active sessions" : "Waiting for user telemetry"}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {hasData
                    ? "Users appear here as soon as the backend reports portal activity."
                    : "The session list populates after the first successful dashboard sync."}
                </p>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-1" aria-label="Active user sessions">
              {users.map((user, index) => (
                <UserRow key={`${user.username}|${user.universe}|${user.status}|${index}`} user={user} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </Panel>
  );
}

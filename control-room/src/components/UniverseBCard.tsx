import { Crosshair, LoaderCircle, Radar, VenetianMask } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { User } from "../types/dashboard";

interface UniverseBCardProps {
  /** Users with `universe: "B"` and `status: "trapped"`, or `null` when no snapshot has loaded yet. */
  trappedUsers: User[] | null;
}

type Tone = "active" | "standby" | "unknown";

interface ToneStyle {
  pill: string;
  card: string;
  glow: string;
  iconTile: string;
  icon: LucideIcon;
  pillClass: string;
  dot: string;
  noteBox: string;
  noteIcon: LucideIcon;
  pulse: boolean;
}

const TONES: Record<Tone, ToneStyle> = {
  active: {
    pill: "TRAP ACTIVE",
    card: "border-rose-400/35 bg-panel shadow-[0_20px_50px_-30px_rgba(244,63,94,0.6),inset_0_1px_0_rgba(255,255,255,0.04)]",
    glow: "bg-rose-500/[0.14]",
    iconTile: "border-rose-400/30 bg-rose-500/10 text-rose-300",
    icon: VenetianMask,
    pillClass: "border-rose-400/40 bg-rose-500/[0.14] text-rose-200",
    dot: "bg-rose-400",
    noteBox: "border-rose-400/20 bg-rose-500/[0.07] text-rose-50/90",
    noteIcon: Crosshair,
    pulse: true,
  },
  standby: {
    pill: "STANDBY",
    card: "border-edge bg-panel shadow-[0_20px_50px_-34px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.03)]",
    glow: "bg-violet-500/[0.07]",
    iconTile: "border-violet-400/20 bg-violet-400/[0.08] text-violet-300",
    icon: VenetianMask,
    pillClass: "border-edge-strong bg-white/[0.03] text-slate-300",
    dot: "bg-slate-500",
    noteBox: "border-edge bg-white/[0.02] text-slate-400",
    noteIcon: Radar,
    pulse: false,
  },
  unknown: {
    pill: "AWAITING DATA",
    card: "border-edge bg-panel",
    glow: "bg-violet-500/[0.05]",
    iconTile: "border-edge-strong bg-white/[0.03] text-slate-400",
    icon: VenetianMask,
    pillClass: "border-edge-strong bg-white/[0.03] text-slate-400",
    dot: "bg-slate-500",
    noteBox: "border-edge bg-white/[0.02] text-slate-400",
    noteIcon: LoaderCircle,
    pulse: false,
  },
};

function toneFromUsers(trappedUsers: User[] | null): Tone {
  if (trappedUsers === null) return "unknown";
  return trappedUsers.length > 0 ? "active" : "standby";
}

/**
 * Universe B — the AI Mirror Trap. TRAP ACTIVE is derived purely from the live
 * users array (at least one user with universe "B" and status "trapped").
 */
export function UniverseBCard({ trappedUsers }: UniverseBCardProps) {
  const tone = toneFromUsers(trappedUsers);
  const style = TONES[tone];
  const Icon = style.icon;
  const NoteIcon = style.noteIcon;
  const isUnknown = tone === "unknown";

  let activity: ReactNode;
  if (tone === "active" && trappedUsers) {
    const names = trappedUsers.map((user) => user.username);
    const shown = names.slice(0, 2).join(", ");
    const extra = names.length > 2 ? ` +${names.length - 2} more` : "";
    const attackerLabel = trappedUsers.length === 1 ? "1 attacker trapped" : `${trappedUsers.length} attackers trapped`;
    activity = (
      <>
        <span className="font-semibold">{attackerLabel}:</span> {shown}
        {extra}.
      </>
    );
  } else if (tone === "standby") {
    activity = (
      <>
        <span className="font-semibold">No attacker activity.</span> Decoy files are idle.
      </>
    );
  } else {
    activity = (
      <>
        <span className="font-semibold">Awaiting telemetry:</span> attacker activity not synced yet.
      </>
    );
  }

  return (
    <article
      aria-label={`Universe B — AI Mirror Trap, ${style.pill.toLowerCase()}`}
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border px-3 py-2.5 transition-[border-color,box-shadow] duration-500 ${style.card}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-14 -top-16 size-44 rounded-full blur-3xl transition-colors duration-700 ${style.glow}`}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-500 ${style.iconTile}`}>
            <Icon className="size-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase leading-none tracking-[0.2em] text-slate-400">Universe B</p>
            <h3 className="mt-1.5 whitespace-nowrap text-[14px] font-bold leading-none tracking-[0.06em] text-white">
              AI MIRROR TRAP
            </h3>
          </div>
        </div>

        <span
          key={tone}
          className={`anim-pop-in inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[10.5px] font-bold leading-none tracking-[0.1em] ${style.pillClass}`}
        >
          {isUnknown ? (
            <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
          ) : (
            <span className="relative flex size-1.5" aria-hidden="true">
              {style.pulse && <span className={`anim-ping absolute inline-flex size-full rounded-full opacity-70 ${style.dot}`} />}
              <span className={`relative inline-flex size-1.5 rounded-full ${style.dot}`} />
            </span>
          )}
          {style.pill}
        </span>
      </div>

      <p className="relative mt-2 text-[12px] leading-relaxed text-slate-400">
        <span className="font-medium text-slate-300">AI deception mirror.</span> Realistic dummy files log every move.
      </p>

      <div
        key={`${tone}-note`}
        className={`anim-fade-in relative mt-2 flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug ${style.noteBox}`}
      >
        <NoteIcon className={`mt-px size-3.5 shrink-0 ${isUnknown ? "animate-spin" : ""}`} strokeWidth={2.2} aria-hidden="true" />
        <p>{activity}</p>
      </div>
    </article>
  );
}

import { Database, LoaderCircle, LockKeyhole, ShieldAlert, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UniverseAStatus } from "../types/dashboard";

interface UniverseACardProps {
  /** `null` until the first successful dashboard sync. */
  status: UniverseAStatus | null;
}

type Tone = "safe" | "frozen" | "unknown";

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
  noteLead: string;
  noteText: string;
  pulse: boolean;
}

const TONES: Record<Tone, ToneStyle> = {
  safe: {
    pill: "SAFE",
    card: "border-emerald-400/25 bg-panel shadow-[0_20px_50px_-30px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.04)]",
    glow: "bg-emerald-400/[0.11]",
    iconTile: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    icon: ShieldCheck,
    pillClass: "border-emerald-400/30 bg-emerald-400/[0.12] text-emerald-300",
    dot: "bg-emerald-400",
    noteBox: "border-emerald-400/15 bg-emerald-400/[0.05] text-emerald-50/90",
    noteIcon: ShieldCheck,
    noteLead: "Protection state:",
    noteText: " Online and writable — no lockdown.",
    pulse: false,
  },
  frozen: {
    pill: "FROZEN_RESTORED",
    card: "border-amber-400/35 bg-panel shadow-[0_20px_50px_-30px_rgba(245,158,11,0.6),inset_0_1px_0_rgba(255,255,255,0.04)]",
    glow: "bg-amber-400/[0.13]",
    iconTile: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    icon: ShieldAlert,
    pillClass: "border-amber-400/40 bg-amber-400/[0.12] text-amber-300",
    dot: "bg-amber-400",
    noteBox: "border-amber-400/20 bg-amber-400/[0.06] text-amber-50/90",
    noteIcon: LockKeyhole,
    noteLead: "Protection state:",
    noteText: " Frozen read-only; backup restored.",
    pulse: true,
  },
  unknown: {
    pill: "AWAITING DATA",
    card: "border-edge bg-panel",
    glow: "bg-sky-500/[0.05]",
    iconTile: "border-edge-strong bg-white/[0.03] text-slate-400",
    icon: Database,
    pillClass: "border-edge-strong bg-white/[0.03] text-slate-400",
    dot: "bg-slate-500",
    noteBox: "border-edge bg-white/[0.02] text-slate-400",
    noteIcon: LoaderCircle,
    noteLead: "Awaiting telemetry:",
    noteText: " protection state not synced yet.",
    pulse: false,
  },
};

function toneFromStatus(status: UniverseAStatus | null): Tone {
  if (status === "SAFE") return "safe";
  if (status === "FROZEN_RESTORED") return "frozen";
  return "unknown";
}

/** Universe A — the real confidential file portal, SAFE or FROZEN_RESTORED. */
export function UniverseACard({ status }: UniverseACardProps) {
  const tone = toneFromStatus(status);
  const style = TONES[tone];
  const Icon = style.icon;
  const NoteIcon = style.noteIcon;
  const isUnknown = tone === "unknown";

  return (
    <article
      aria-label={`Universe A — Real Portal, status ${status ?? "awaiting data"}`}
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
            <p className="text-[9.5px] font-semibold uppercase leading-none tracking-[0.2em] text-slate-400">Universe A</p>
            <h3 className="mt-1.5 whitespace-nowrap text-[14px] font-bold leading-none tracking-[0.06em] text-white">
              REAL PORTAL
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
        <span className="font-medium text-slate-300">Live confidential file portal.</span> Legitimate users only.
      </p>

      <div
        key={`${tone}-note`}
        className={`anim-fade-in relative mt-2 flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug ${style.noteBox}`}
      >
        <NoteIcon className={`mt-px size-3.5 shrink-0 ${isUnknown ? "animate-spin" : ""}`} strokeWidth={2.2} aria-hidden="true" />
        <p>
          <span className="font-semibold">{style.noteLead}</span>
          {style.noteText}
        </p>
      </div>
    </article>
  );
}

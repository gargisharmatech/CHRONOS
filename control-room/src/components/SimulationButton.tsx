import { CheckCircle2, LoaderCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SimulationAction } from "../types/dashboard";

export type SimulationTone = "safe" | "warn" | "danger" | "neutral";

interface SimulationButtonProps {
  action: SimulationAction;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: SimulationTone;
  /** This button's request is currently in flight. */
  pending: boolean;
  /** The latest feedback is a success for this action. */
  finished: boolean;
  /** Any request is pending, or the backend is offline. */
  disabled: boolean;
  onRun: (action: SimulationAction) => void;
}

interface ToneStyle {
  bar: string;
  tile: string;
  base: string;
  hover: string;
  ring: string;
  pending: string;
  sweep: string;
  done: string;
}

const TONES: Record<SimulationTone, ToneStyle> = {
  safe: {
    bar: "bg-emerald-400",
    tile: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    base: "border-emerald-400/20 bg-emerald-400/[0.045]",
    hover: "hover:border-emerald-300/50 hover:bg-emerald-400/[0.09]",
    ring: "focus-visible:ring-emerald-400/70",
    pending: "border-emerald-300/60 bg-emerald-400/[0.09] shadow-[0_0_28px_-14px_rgba(52,211,153,0.95)]",
    sweep: "from-emerald-400/0 via-emerald-300/80 to-emerald-400/0",
    done: "border-emerald-300/50 bg-emerald-400/[0.1]",
  },
  warn: {
    bar: "bg-amber-400",
    tile: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    base: "border-amber-400/20 bg-amber-400/[0.045]",
    hover: "hover:border-amber-300/50 hover:bg-amber-400/[0.09]",
    ring: "focus-visible:ring-amber-400/70",
    pending: "border-amber-300/60 bg-amber-400/[0.09] shadow-[0_0_28px_-14px_rgba(251,191,36,0.95)]",
    sweep: "from-amber-400/0 via-amber-300/80 to-amber-400/0",
    done: "border-amber-300/50 bg-amber-400/[0.1]",
  },
  danger: {
    bar: "bg-rose-500",
    tile: "border-rose-400/25 bg-rose-500/10 text-rose-300",
    base: "border-rose-400/20 bg-rose-500/[0.05]",
    hover: "hover:border-rose-300/50 hover:bg-rose-500/[0.1]",
    ring: "focus-visible:ring-rose-400/70",
    pending: "border-rose-300/60 bg-rose-500/[0.1] shadow-[0_0_28px_-14px_rgba(251,113,133,0.95)]",
    sweep: "from-rose-400/0 via-rose-300/80 to-rose-400/0",
    done: "border-rose-300/50 bg-rose-500/[0.1]",
  },
  neutral: {
    bar: "bg-sky-400",
    tile: "border-sky-400/25 bg-sky-400/10 text-sky-300",
    base: "border-sky-400/20 bg-sky-400/[0.04]",
    hover: "hover:border-sky-300/50 hover:bg-sky-400/[0.09]",
    ring: "focus-visible:ring-sky-400/70",
    pending: "border-sky-300/60 bg-sky-400/[0.09] shadow-[0_0_28px_-14px_rgba(56,189,248,0.95)]",
    sweep: "from-sky-400/0 via-sky-300/80 to-sky-400/0",
    done: "border-sky-300/50 bg-sky-400/[0.1]",
  },
};

/**
 * One judge scenario. Purely presentational: it never decides success — the
 * pending / finished / disabled states are driven by real API outcomes.
 */
export function SimulationButton({
  action,
  title,
  description,
  icon: Icon,
  tone,
  pending,
  finished,
  disabled,
  onRun,
}: SimulationButtonProps) {
  const style = TONES[tone];

  const visual = pending
    ? style.pending
    : disabled
      ? "border-edge/80 bg-white/[0.015] opacity-45 saturate-50"
      : `${style.base} ${style.hover} ${finished ? style.done : ""}`;

  return (
    <button
      type="button"
      onClick={() => onRun(action)}
      disabled={disabled}
      aria-busy={pending}
      aria-label={`${title}: ${description}`}
      className={`group relative flex min-w-0 items-start gap-2 overflow-hidden rounded-lg border px-2.5 py-1.5 text-left transition-[background-color,border-color,opacity,transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:scale-[0.99] disabled:active:scale-100 ${style.ring} ${visual}`}
    >
      {/* Accent bar */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] transition-opacity ${style.bar} ${disabled && !pending ? "opacity-30" : "opacity-90"}`}
      />

      {/* Icon / spinner tile */}
      <span
        className={`relative flex size-7 shrink-0 items-center justify-center rounded-md border transition-colors ${style.tile} ${
          disabled && !pending ? "opacity-70" : ""
        }`}
      >
        {pending ? (
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Icon className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
        )}
      </span>

      {/* Label + description */}
      <span className="relative min-w-0 flex-1">
        <span className="flex items-start justify-between gap-1">
          <span className="text-[11px] font-bold uppercase leading-tight tracking-[0.08em] text-white">{title}</span>
          {finished && !pending && <CheckCircle2 className="mt-px size-3.5 shrink-0 text-emerald-300" aria-hidden="true" />}
        </span>
        <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-400">
          {pending ? "Running scenario…" : description}
        </span>
      </span>

      {/* Loading sweep */}
      {pending && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
          <span className={`anim-sweep block h-full w-1/3 bg-gradient-to-r ${style.sweep}`} />
        </span>
      )}
    </button>
  );
}

import { useId } from "react";
import { History } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  icon: LucideIcon;
  /** Overrides the icon tile colours (border / background / text). */
  iconClassName?: string;
  /** Small badges or controls aligned to the right of the panel heading. */
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Shared section shell used by the monitoring, simulation, alert and terminal panels. */
export function Panel({
  title,
  icon: Icon,
  iconClassName = "border-sky-400/20 bg-sky-400/10 text-sky-300",
  right,
  children,
  className = "",
  bodyClassName = "",
}: PanelProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={`relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-edge/90 bg-panel/95 shadow-[0_18px_40px_-28px_rgba(2,6,23,0.9),inset_0_1px_0_rgba(255,255,255,0.03)] ${className}`}
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 pb-1.5 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${iconClassName}`}>
            <Icon className="size-3" strokeWidth={2.3} aria-hidden="true" />
          </span>
          <h2 id={headingId} className="truncate text-[11px] font-bold uppercase tracking-[0.15em] text-slate-200">
            {title}
          </h2>
        </div>
        {right ? <div className="flex shrink-0 items-center gap-1.5">{right}</div> : null}
      </header>
      <div className={`flex min-h-0 flex-1 flex-col px-3 pb-2.5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

/** Amber chip shown on panels while the backend is disconnected and data is last-known. */
export function StaleBadge() {
  return (
    <span
      title="Backend disconnected — showing the last successfully synced snapshot"
      className="inline-flex items-center gap-1 rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-amber-300"
    >
      <History className="size-2.5" aria-hidden="true" />
      Stale
    </span>
  );
}

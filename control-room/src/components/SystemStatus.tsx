import { useEffect, useRef, useState } from "react";
import { Clock3, LoaderCircle, RefreshCw, Settings, WifiOff, X } from "lucide-react";
import type { ReactNode } from "react";
import { API_BASE_URL, POLL_INTERVAL_MS } from "../config/api";
import type { ConnectionState } from "../types/dashboard";
import { formatClockTime, formatFullTimestamp } from "../utils/format";

interface SystemStatusProps {
  connection: ConnectionState;
  lastUpdated: number | null;
  lastError: string | null;
  isStale: boolean;
  onRefresh: () => void;
}

const STATUS_META: Record<ConnectionState, { label: string; pill: string; dot: string }> = {
  connected: {
    label: "System Online",
    pill: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
    dot: "bg-emerald-400",
  },
  connecting: {
    label: "System Connecting",
    pill: "border-sky-400/25 bg-sky-400/[0.08] text-sky-300",
    dot: "bg-sky-400",
  },
  disconnected: {
    label: "System Offline",
    pill: "border-rose-400/30 bg-rose-500/[0.1] text-rose-300",
    dot: "bg-rose-400",
  },
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</span>
      <span className="min-w-0 break-words text-right text-[11px] text-slate-200">{children}</span>
    </div>
  );
}

/**
 * Header status cluster: backend Online/Offline pill, Live Monitoring indicator,
 * last-updated clock and the settings popover with connection details.
 */
export function SystemStatus({ connection, lastUpdated, lastError, isStale, onRefresh }: SystemStatusProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const status = STATUS_META[connection];

  const monitoring =
    connection === "connected"
      ? { label: "Live Monitoring", pill: "border-sky-400/20 bg-sky-400/[0.06] text-sky-300", dot: "bg-sky-400", pulse: true }
      : connection === "connecting"
        ? { label: "Monitoring Starting", pill: "border-sky-400/20 bg-sky-400/[0.06] text-sky-300", dot: "bg-sky-400", pulse: true }
        : isStale
          ? { label: "Monitoring Paused", pill: "border-amber-400/25 bg-amber-400/[0.07] text-amber-300", dot: "bg-amber-400", pulse: false }
          : { label: "Monitoring Offline", pill: "border-edge bg-white/[0.025] text-slate-400", dot: "bg-rose-400", pulse: false };

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      {/* Backend connection state */}
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.11em] ${status.pill}`}
      >
        {connection === "connecting" ? (
          <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
        ) : connection === "disconnected" ? (
          <WifiOff className="size-3" strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className={`anim-ping absolute inline-flex size-full rounded-full opacity-70 ${status.dot}`} />
            <span className={`relative inline-flex size-1.5 rounded-full ${status.dot}`} />
          </span>
        )}
        {status.label}
      </span>

      {/* Live monitoring state */}
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.11em] ${monitoring.pill}`}
      >
        <span className="relative flex size-1.5" aria-hidden="true">
          {monitoring.pulse && <span className={`anim-ping absolute inline-flex size-full rounded-full opacity-70 ${monitoring.dot}`} />}
          <span className={`relative inline-flex size-1.5 rounded-full ${monitoring.dot}`} />
        </span>
        {monitoring.label}
      </span>

      {/* Last updated */}
      <span
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-edge bg-white/[0.02] px-2 py-1"
        title={`Last successful sync: ${formatFullTimestamp(lastUpdated)}`}
      >
        <Clock3 className="size-3 text-slate-500" aria-hidden="true" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">Last sync</span>
        <span className={`font-mono text-[11px] font-medium tabular-nums ${isStale ? "text-amber-300" : "text-slate-200"}`}>
          {formatClockTime(lastUpdated)}
        </span>
      </span>

      {/* Settings / connection details */}
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Connection details and settings"
          className={`flex size-7 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
            open
              ? "border-sky-400/45 bg-sky-400/10 text-sky-300"
              : "border-edge bg-white/[0.02] text-slate-400 hover:border-edge-strong hover:text-slate-100"
          }`}
        >
          <Settings className="size-3.5" aria-hidden="true" />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label="Connection details"
            className="anim-pop-in absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(18rem,calc(100vw-1.5rem))] origin-top-right rounded-xl border border-edge-strong bg-panel-2 p-3.5 shadow-[0_28px_70px_-16px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200">Connection Details</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close connection details"
                className="flex size-5 items-center justify-center rounded text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2 divide-y divide-edge/70">
              <DetailRow label="Backend">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${connection === "connected" ? "text-emerald-300" : connection === "connecting" ? "text-sky-300" : "text-rose-300"}`}>
                  <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                  {status.label}
                </span>
              </DetailRow>
              <DetailRow label="API">
                <span className="select-all font-mono text-[10.5px] text-sky-200">{API_BASE_URL}</span>
              </DetailRow>
              <DetailRow label="Polling">
                <span className="font-mono text-[10.5px]">{POLL_INTERVAL_MS.toLocaleString("en-US")} ms</span>
              </DetailRow>
              <DetailRow label="Last sync">
                <span className="font-mono text-[10.5px] tabular-nums">{formatClockTime(lastUpdated)}</span>
              </DetailRow>
              <DetailRow label="Last error">
                {lastError ? (
                  <span className="text-[10.5px] leading-snug text-amber-200">{lastError}</span>
                ) : (
                  <span className="text-[10.5px] text-slate-500">None</span>
                )}
              </DetailRow>
            </div>

            <button
              type="button"
              onClick={() => {
                onRefresh();
                setOpen(false);
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-400/10 px-2.5 py-1.5 text-[11px] font-semibold text-sky-200 transition-colors hover:border-sky-300/50 hover:bg-sky-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              Refresh dashboard now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

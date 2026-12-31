import { useMemo } from "react";
import { BellRing, Clock3, Info, OctagonAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MAX_ALERT_ITEMS } from "../config/api";
import type { AlertSeverity } from "../utils/severity";
import { classifyAlert } from "../utils/severity";
import { buildStableKeys } from "../utils/format";
import { Panel, StaleBadge } from "./Panel";

interface ThreatAlertsProps {
  ai_alerts: string[];
  /** True once at least one dashboard snapshot has been received. */
  hasData: boolean;
  isStale: boolean;
}

interface SeverityStyle {
  label: string;
  item: string;
  iconTile: string;
  labelClass: string;
  icon: LucideIcon;
}

const SEVERITY_STYLES: Record<AlertSeverity, SeverityStyle> = {
  critical: {
    label: "Critical",
    item: "border-rose-400/25 border-l-rose-400 bg-rose-500/[0.075] hover:bg-rose-500/[0.1]",
    iconTile: "border-rose-400/30 bg-rose-500/15 text-rose-300",
    labelClass: "text-rose-300",
    icon: OctagonAlert,
  },
  warning: {
    label: "Warning",
    item: "border-amber-400/20 border-l-amber-400 bg-amber-400/[0.055] hover:bg-amber-400/[0.08]",
    iconTile: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    labelClass: "text-amber-300",
    icon: TriangleAlert,
  },
  protection: {
    label: "Protection",
    item: "border-emerald-400/20 border-l-emerald-400 bg-emerald-400/[0.05] hover:bg-emerald-400/[0.075]",
    iconTile: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    labelClass: "text-emerald-300",
    icon: ShieldCheck,
  },
  info: {
    label: "Info",
    item: "border-sky-400/20 border-l-sky-400 bg-sky-400/[0.05] hover:bg-sky-400/[0.075]",
    iconTile: "border-sky-400/25 bg-sky-400/10 text-sky-300",
    labelClass: "text-sky-300",
    icon: Info,
  },
};

const SEVERITY_RANK: Record<AlertSeverity, number> = { info: 0, protection: 1, warning: 2, critical: 3 };

const COUNT_BADGE_STYLES: Record<AlertSeverity, string> = {
  critical: "border-rose-400/30 bg-rose-500/[0.1] text-rose-200",
  warning: "border-amber-400/25 bg-amber-400/[0.08] text-amber-300",
  protection: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
  info: "border-sky-400/25 bg-sky-400/[0.08] text-sky-300",
};

/**
 * Live AI Threat Alerts. Renders the backend `ai_alerts` strings verbatim,
 * newest first (the backend appends alerts chronologically). Severity styling
 * is inferred from keywords in each message; no alerts are invented locally.
 */
export function ThreatAlerts({ ai_alerts, hasData, isStale }: ThreatAlertsProps) {
  // Limit DOM growth, keep chronological keys, then reverse so the latest alert is on top.
  const visible = useMemo(() => {
    const slice = ai_alerts.slice(-MAX_ALERT_ITEMS);
    const keys = buildStableKeys(slice);
    return slice
      .map((message, index) => ({ key: keys[index], message, severity: classifyAlert(message) }))
      .reverse();
  }, [ai_alerts]);

  const total = ai_alerts.length;
  const hiddenCount = Math.max(0, total - visible.length);

  let topSeverity: AlertSeverity = "info";
  for (const entry of visible) {
    if (SEVERITY_RANK[entry.severity] > SEVERITY_RANK[topSeverity]) topSeverity = entry.severity;
  }

  const countBadge =
    total === 0
      ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300"
      : COUNT_BADGE_STYLES[topSeverity];

  return (
    <Panel
      title="Live AI Threat Alerts"
      icon={BellRing}
      iconClassName="border-amber-400/20 bg-amber-400/10 text-amber-300"
      className="h-full"
      right={
        <>
          {isStale && <StaleBadge />}
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-[0.1em] ${countBadge}`}
          >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {total === 0 ? "Clear" : `${total} ${total === 1 ? "Alert" : "Alerts"}`}
          </span>
        </>
      }
    >
      <div className="soc-scroll -mx-1 max-h-72 min-h-0 flex-1 overflow-y-auto px-1 @2xl:max-h-none">
        {visible.length === 0 ? (
          <div className="flex h-full min-h-[7rem] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-edge bg-white/[0.012] px-3 py-4 text-center">
            <span
              className={`flex size-9 items-center justify-center rounded-full border ${
                hasData
                  ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300"
                  : "border-edge bg-white/[0.03] text-slate-500"
              }`}
              aria-hidden="true"
            >
              {hasData ? <ShieldCheck className="size-4" /> : <Clock3 className="size-4" />}
            </span>
            {hasData ? (
              <div>
                <p className="text-[12px] font-medium text-slate-200">No active threats detected.</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  Threat and protection alerts from the backend appear here, newest first.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-[12px] font-medium text-slate-300">Waiting for alert feed</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  Alerts appear after the first successful dashboard sync.
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-1.5" aria-label="Threat alerts, latest first">
              {visible.map((entry) => {
                const style = SEVERITY_STYLES[entry.severity];
                const Icon = style.icon;
                return (
                  <li
                    key={entry.key}
                    className={`anim-alert-in flex min-w-0 items-start gap-2 rounded-lg border border-l-2 px-2 py-1.5 transition-colors duration-300 ${style.item}`}
                  >
                    <span
                      className={`mt-px flex size-6 shrink-0 items-center justify-center rounded-md border ${style.iconTile}`}
                      aria-hidden="true"
                    >
                      <Icon className="size-3" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-[8.5px] font-bold uppercase leading-none tracking-[0.14em] ${style.labelClass}`}>
                        {style.label}
                      </p>
                      <p className="mt-1 break-words text-[12px] leading-snug text-slate-100">{entry.message}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {hiddenCount > 0 && (
              <p className="pt-1.5 text-center font-mono text-[9.5px] text-slate-500">
                {hiddenCount} older {hiddenCount === 1 ? "alert" : "alerts"} not shown
              </p>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}

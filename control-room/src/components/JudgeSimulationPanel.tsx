import { Biohazard, CheckCircle2, CircleX, Download, Info, RotateCcw, UserCheck, WifiOff, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ACTION_LABELS } from "../hooks/useDashboard";
import type { ConnectionState, SimulationAction, SimulationFeedback } from "../types/dashboard";
import { Panel } from "./Panel";
import { SimulationButton } from "./SimulationButton";
import type { SimulationTone } from "./SimulationButton";

interface JudgeSimulationPanelProps {
  connection: ConnectionState;
  pendingAction: SimulationAction | null;
  feedback: SimulationFeedback | null;
  onRun: (action: SimulationAction) => void;
  onDismissFeedback: () => void;
}

interface ActionConfig {
  action: SimulationAction;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: SimulationTone;
}

const ACTIONS: ActionConfig[] = [
  {
    action: "normal",
    title: "Normal User",
    description: "Legitimate portal login.",
    icon: UserCheck,
    tone: "safe",
  },
  {
    action: "theft",
    title: "Data Theft",
    description: "Bulk download attempt.",
    icon: Download,
    tone: "warn",
  },
  {
    action: "ransomware",
    title: "Ransomware",
    description: "File-locking attack.",
    icon: Biohazard,
    tone: "danger",
  },
  {
    action: "reset",
    title: "Reset Demo",
    description: "Clear simulated data.",
    icon: RotateCcw,
    tone: "neutral",
  },
];

/**
 * Judge Simulation Panel — the only place that triggers backend scenarios.
 * Only one request can be in flight at a time; buttons stay locked until the
 * real HTTP response (success or failure) has been received.
 */
export function JudgeSimulationPanel({
  connection,
  pendingAction,
  feedback,
  onRun,
  onDismissFeedback,
}: JudgeSimulationPanelProps) {
  const offline = connection !== "connected";
  const isBusy = pendingAction !== null;

  return (
    <Panel
      title="Judge Simulation Panel"
      icon={Biohazard}
      iconClassName="border-amber-400/20 bg-amber-400/10 text-amber-300"
      className="shrink-0"
      right={
        <span className="hidden font-mono text-[9.5px] tracking-tight text-slate-500 @xl:inline">
          POST /simulate · POST /reset
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-2 @min-[22.5rem]:grid-cols-2 @3xl:grid-cols-4">
        {ACTIONS.map((item) => {
          const pending = pendingAction === item.action;
          const finished = !pending && feedback?.status === "success" && feedback.action === item.action;
          return (
            <SimulationButton
              key={item.action}
              action={item.action}
              title={item.title}
              description={item.description}
              icon={item.icon}
              tone={item.tone}
              pending={pending}
              finished={finished}
              disabled={offline || isBusy}
              onRun={onRun}
            />
          );
        })}
      </div>

      {/* Always-present feedback row keeps the panel height stable */}
      <div
        role="status"
        aria-live="polite"
        className="mt-1.5 flex min-h-[1.5rem] items-start gap-1.5 text-[11px] leading-snug"
      >
        {pendingAction ? (
          <>
            <span className="mt-[5px] size-1.5 shrink-0 animate-pulse rounded-full bg-sky-400" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-sky-200">
              Sending <span className="font-semibold text-white">{ACTION_LABELS[pendingAction]}</span> request to the backend —
              waiting for confirmation…
            </span>
          </>
        ) : feedback ? (
          <>
            {feedback.status === "success" ? (
              <CheckCircle2 className="mt-px size-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <CircleX className="mt-px size-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            )}
            <span
              className={`min-w-0 flex-1 break-words ${
                feedback.status === "success" ? "text-emerald-100" : "text-rose-200"
              }`}
            >
              {feedback.message}
            </span>
            <button
              type="button"
              onClick={onDismissFeedback}
              aria-label="Dismiss simulation result"
              className="-my-0.5 flex size-5 shrink-0 items-center justify-center rounded text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </>
        ) : offline ? (
          <>
            <WifiOff className="mt-px size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-amber-200/90">
              Backend offline — scenario controls unlock automatically when the API connection returns.
            </span>
          </>
        ) : (
          <>
            <Info className="mt-px size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-slate-500">
              Each scenario posts to the backend; every panel updates from the live API response.
            </span>
          </>
        )}
      </div>
    </Panel>
  );
}

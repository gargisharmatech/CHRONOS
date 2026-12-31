import { useDashboard } from "../hooks/useDashboard";
import { ConnectionBanner } from "./ConnectionBanner";
import { HackerTerminal } from "./HackerTerminal";
import { Header } from "./Header";
import { JudgeSimulationPanel } from "./JudgeSimulationPanel";
import { ThreatAlerts } from "./ThreatAlerts";
import { UniverseMonitoring } from "./UniverseMonitoring";
import { UserMonitoring } from "./UserMonitoring";

/**
 * CHRONOS CCTV Control Center — the full left 60% of the split-screen product.
 *
 * The root is `w-full h-screen` so it fills whatever column its parent gives it;
 * every responsive rule below uses container queries (not viewport breakpoints),
 * so the layout adapts to the width of the Control Center itself.
 */
export function ControlCenter() {
  const {
    data,
    connection,
    lastUpdated,
    lastError,
    isStale,
    pendingAction,
    feedback,
    refreshNow,
    runAction,
    dismissFeedback,
  } = useDashboard();

  // TRAP ACTIVE is derived strictly from the live users array.
  const trappedUsers = data ? data.users.filter((user) => user.universe === "B" && user.status === "trapped") : null;

  return (
    <div className="@container relative flex h-screen min-w-0 w-full flex-col overflow-hidden bg-abyss font-sans text-slate-100 antialiased">
      {/* Ambient SOC backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-soc-grid absolute inset-0" />
        <div className="absolute -left-24 -top-32 size-[28rem] rounded-full bg-sky-500/[0.09] blur-[110px]" />
        <div className="absolute -bottom-40 right-[-6rem] size-[26rem] rounded-full bg-indigo-500/[0.07] blur-[120px]" />
        <div
          className={`absolute left-1/2 top-0 h-40 w-2/3 -translate-x-1/2 rounded-full blur-[100px] transition-colors duration-1000 ${
            data?.universe_a_status === "FROZEN_RESTORED" ? "bg-amber-500/[0.06]" : "bg-emerald-500/[0.04]"
          }`}
        />
      </div>

      <Header
        connection={connection}
        lastUpdated={lastUpdated}
        lastError={lastError}
        isStale={isStale}
        onRefresh={refreshNow}
      />

      {connection === "disconnected" && <ConnectionBanner isStale={isStale} />}

      <main className="soc-scroll flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden p-2.5">
        <UniverseMonitoring universeAStatus={data ? data.universe_a_status : null} trappedUsers={trappedUsers} />

        <JudgeSimulationPanel
          connection={connection}
          pendingAction={pendingAction}
          feedback={feedback}
          onRun={runAction}
          onDismissFeedback={dismissFeedback}
        />

        {/* Users + alerts sit side-by-side and stretch to fill remaining height on wide containers.
            On narrow containers they stack and size to their own content (capped by internal scroll
            areas) so neither panel is ever crushed when the viewport is short — <main> scrolls instead. */}
        <div className="grid shrink-0 grid-cols-1 gap-2.5 @2xl:min-h-[13.5rem] @2xl:flex-1 @2xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
          <UserMonitoring users={data ? data.users : []} hasData={data !== null} isStale={isStale} />
          <ThreatAlerts ai_alerts={data ? data.ai_alerts : []} hasData={data !== null} isStale={isStale} />
        </div>

        <HackerTerminal
          hacker_logs={data ? data.hacker_logs : []}
          connection={connection}
          isStale={isStale}
          hasData={data !== null}
        />
      </main>
    </div>
  );
}

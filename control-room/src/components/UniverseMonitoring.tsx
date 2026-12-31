import type { UniverseAStatus, User } from "../types/dashboard";
import { UniverseACard } from "./UniverseACard";
import { UniverseBCard } from "./UniverseBCard";

interface UniverseMonitoringProps {
  /** Universe A status from the latest snapshot, or `null` before the first sync. */
  universeAStatus: UniverseAStatus | null;
  /** Trapped Universe B users from the latest snapshot, or `null` before the first sync. */
  trappedUsers: User[] | null;
}

/** Side-by-side Universe A / Universe B cards (stacked when the container is narrow). */
export function UniverseMonitoring({ universeAStatus, trappedUsers }: UniverseMonitoringProps) {
  return (
    <section aria-label="Universe monitoring" className="grid shrink-0 grid-cols-1 gap-2.5 @lg:grid-cols-2">
      <UniverseACard status={universeAStatus} />
      <UniverseBCard trappedUsers={trappedUsers} />
    </section>
  );
}

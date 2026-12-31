import type { ConnectionState } from "../types/dashboard";
import { BrandMark } from "./BrandMark";
import { SystemStatus } from "./SystemStatus";

interface HeaderProps {
  connection: ConnectionState;
  lastUpdated: number | null;
  lastError: string | null;
  isStale: boolean;
  onRefresh: () => void;
}

export function Header({ connection, lastUpdated, lastError, isStale, onRefresh }: HeaderProps) {
  return (
    <header className="relative z-30 shrink-0 border-b border-edge/80 bg-[#060b15]/85 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 @3xl:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="relative shrink-0">
            <div className="absolute inset-0 -z-10 rounded-xl bg-sky-500/25 blur-lg" aria-hidden="true" />
            <BrandMark className="size-9" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[17px] font-extrabold leading-none tracking-[0.24em] text-white">CHRONOS</h1>
            <p className="mt-1.5 truncate text-[8.5px] font-semibold uppercase leading-none tracking-[0.17em] text-slate-400">
              Multiverse Security Operations Center
            </p>
          </div>
        </div>

        <SystemStatus connection={connection} lastUpdated={lastUpdated} lastError={lastError} isStale={isStale} onRefresh={onRefresh} />
      </div>
    </header>
  );
}

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, SquareTerminal, Terminal } from "lucide-react";
import { MAX_LOG_LINES } from "../config/api";
import type { ConnectionState } from "../types/dashboard";
import { buildStableKeys } from "../utils/format";
import type { LogLevel } from "../utils/severity";
import { classifyLog, parseLogEntry } from "../utils/severity";

interface HackerTerminalProps {
  hacker_logs: string[];
  connection: ConnectionState;
  isStale: boolean;
  /** True once at least one dashboard snapshot has been received. */
  hasData: boolean;
}

const LEVEL_STYLES: Record<LogLevel, { text: string; prompt: string }> = {
  threat: { text: "text-rose-300", prompt: "text-rose-400/80" },
  warning: { text: "text-amber-300", prompt: "text-amber-400/80" },
  normal: { text: "text-emerald-300", prompt: "text-emerald-400/70" },
};

/** Distance from the bottom (px) within which the feed still counts as "pinned". */
const PIN_THRESHOLD_PX = 24;

function LogLine({ raw }: { raw: string }) {
  const { timestamp, message } = parseLogEntry(raw);
  const style = LEVEL_STYLES[classifyLog(message)];

  return (
    <li className="anim-log-in -mx-1 flex items-start gap-1.5 px-1">
      <span aria-hidden="true" className={`shrink-0 select-none ${style.prompt}`}>
        ❯
      </span>
      <span className="min-w-0 flex-1 break-words">
        {timestamp !== null && <span className="text-slate-500">[{timestamp}] </span>}
        <span className={style.text}>{message}</span>
      </span>
    </li>
  );
}

interface TerminalFeedProps {
  /** Newest `MAX_LOG_LINES` log lines (chronological, oldest first). */
  visibleLogs: string[];
  stableKeys: string[];
  hiddenCount: number;
}

/**
 * The scrolling log viewport. Mounted only while there is at least one log
 * line, so its pin/scroll state starts fresh every time the feed goes from
 * empty to populated (e.g. after Reset Demo → Normal User).
 */
function TerminalFeed({ visibleLogs, stableKeys, hiddenCount }: TerminalFeedProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef(true);
  const previousCountRef = useRef(0);
  const [isPinned, setIsPinned] = useState(true);

  // Follow the tail whenever new lines are appended while pinned to the bottom.
  // useLayoutEffect avoids flashing the top of the feed when the viewport mounts
  // with lines that already overflow.
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const previousCount = previousCountRef.current;
    previousCountRef.current = visibleLogs.length;

    if (visibleLogs.length > previousCount && pinnedRef.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [visibleLogs]);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    const atBottom = element.scrollHeight - element.scrollTop - element.clientHeight <= PIN_THRESHOLD_PX;
    pinnedRef.current = atBottom;
    setIsPinned(atBottom);
  };

  const jumpToLatest = () => {
    const element = scrollRef.current;
    if (!element) return;
    pinnedRef.current = true;
    setIsPinned(true);
    element.scrollTop = element.scrollHeight;
  };

  return (
    <>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label="Hacker activity log lines"
        className="soc-scroll terminal-scroll h-full overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-[1.7]"
      >
        {hiddenCount > 0 && (
          <p className="mb-1 select-none text-[10px] text-slate-600">
            … {hiddenCount} earlier {hiddenCount === 1 ? "entry" : "entries"} not shown
          </p>
        )}
        <ol className="flex flex-col">
          {visibleLogs.map((line, index) => (
            <LogLine key={stableKeys[index]} raw={line} />
          ))}
          <li aria-hidden="true" className="flex items-center gap-1.5 pt-0.5">
            <span className="select-none text-emerald-400/50">❯</span>
            <span className="anim-cursor inline-block h-3 w-[7px] rounded-[1px] bg-emerald-300/80" />
          </li>
        </ol>
      </div>

      {!isPinned && (
        <button
          type="button"
          onClick={jumpToLatest}
          className="absolute bottom-2.5 right-3 z-10 flex items-center gap-1 rounded-full border border-sky-400/30 bg-[#0a1526]/95 px-2.5 py-1 text-[10px] font-semibold text-sky-200 shadow-lg transition-colors hover:border-sky-300/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
        >
          <ArrowDown className="size-3" aria-hidden="true" />
          Latest
        </button>
      )}
    </>
  );
}

/**
 * Live Hacker Activity Terminal. Shows backend `hacker_logs` strings verbatim
 * (with an added prompt glyph) and auto-scrolls to the latest entry while the
 * user is pinned to the bottom of the feed.
 */
export function HackerTerminal({ hacker_logs, connection, isStale, hasData }: HackerTerminalProps) {
  const visibleLogs = useMemo(() => hacker_logs.slice(-MAX_LOG_LINES), [hacker_logs]);
  const hiddenCount = Math.max(0, hacker_logs.length - visibleLogs.length);
  const stableKeys = useMemo(() => buildStableKeys(visibleLogs), [visibleLogs]);

  const feed =
    connection === "connected"
      ? { label: "Live Feed", dot: "bg-emerald-400", text: "text-emerald-300", pulse: true }
      : connection === "connecting"
        ? { label: "Connecting", dot: "bg-sky-400", text: "text-sky-300", pulse: true }
        : isStale
          ? { label: "Feed Paused", dot: "bg-amber-400", text: "text-amber-300", pulse: false }
          : { label: "Offline", dot: "bg-rose-400", text: "text-rose-300", pulse: false };

  return (
    <section
      aria-label="Live Hacker Activity Terminal"
      className="terminal-shell relative flex h-[10.75rem] shrink-0 flex-col overflow-hidden rounded-xl border border-edge/90 bg-[#040810] shadow-[0_18px_40px_-28px_rgba(2,6,23,0.95)]"
    >
      {/* Terminal title bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#070d18] px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="terminal-traffic flex shrink-0 items-center gap-1" aria-hidden="true">
            <span className="size-[7px] rounded-full bg-rose-400/70" />
            <span className="size-[7px] rounded-full bg-amber-400/70" />
            <span className="size-[7px] rounded-full bg-emerald-400/70" />
          </div>
          <SquareTerminal className="size-3.5 shrink-0 text-sky-300" aria-hidden="true" />
          <h2 className="terminal-title truncate text-[11px] font-bold uppercase tracking-[0.15em] text-slate-200">
            Live Hacker Activity Terminal
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="terminal-count font-mono text-[10px] tabular-nums text-slate-500">
            {hacker_logs.length} {hacker_logs.length === 1 ? "event" : "events"}
          </span>
          <span
            className={`flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] ${feed.text}`}
          >
            <span className="relative flex size-1.5" aria-hidden="true">
              {feed.pulse && <span className={`anim-ping absolute inline-flex size-full rounded-full opacity-70 ${feed.dot}`} />}
              <span className={`relative inline-flex size-1.5 rounded-full ${feed.dot}`} />
            </span>
            <span className="terminal-live-label whitespace-nowrap">{feed.label}</span>
          </span>
        </div>
      </header>

      {/* Terminal viewport */}
      <div className="terminal-scanlines relative min-h-0 flex-1">
        {visibleLogs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center">
            <Terminal className="size-4 text-slate-600" aria-hidden="true" />
            <p className="font-mono text-[11px] text-slate-400">
              {hasData ? "No hacker activity recorded." : "Awaiting hacker activity stream…"}
            </p>
            <p className="font-mono text-[10px] leading-snug text-slate-600">
              {hasData
                ? "Actions taken inside Universe B will stream here in real time."
                : "Log lines appear once the backend connection is established."}
            </p>
          </div>
        ) : (
          <TerminalFeed visibleLogs={visibleLogs} stableKeys={stableKeys} hiddenCount={hiddenCount} />
        )}
      </div>
    </section>
  );
}

import { WifiOff } from "lucide-react";

interface ConnectionBannerProps {
  /** True when a previous successful snapshot is still being shown. */
  isStale: boolean;
}

/**
 * Single, persistent disconnect notice (never stacked or repeated). It sits
 * between the header and the main grid so it stays visible while scrolling.
 */
export function ConnectionBanner({ isStale }: ConnectionBannerProps) {
  return (
    <div
      role="alert"
      className="anim-fade-in flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-0.5 border-b border-amber-400/20 bg-amber-400/[0.07] px-3 py-1 text-amber-200 @3xl:px-4"
    >
      <div className="flex min-w-0 items-center gap-2">
        <WifiOff className="size-3.5 shrink-0 animate-pulse" strokeWidth={2.3} aria-hidden="true" />
        <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.1em]">
          BACKEND DISCONNECTED – WAITING FOR API CONNECTION.
        </p>
      </div>
      {isStale ? (
        <span className="hidden text-[10px] font-medium text-amber-200/75 @lg:inline">
          Showing last synced snapshot — not live.
        </span>
      ) : null}
    </div>
  );
}

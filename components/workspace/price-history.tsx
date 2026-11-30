import { ArrowRight, ChevronDown } from "lucide-react";

import { RelativeTime } from "@/components/ui/relative-time";
import { formatMoney } from "@/lib/repair/format";
import type { PartPriceEvent } from "@/lib/repair/types";
import { cn } from "@/lib/utils";

/** Native disclosures keep the history in document flow, including earlier entries. */
export function PriceHistory({
  events,
  limit = 4,
  className,
}: {
  events: PartPriceEvent[];
  limit?: number;
  className?: string;
}) {
  if (events.length === 0) return null;

  const shown = events.slice(0, limit);
  const earlier = events.slice(shown.length);

  return (
    <details className={cn("pw-price-history group/history mt-1 min-w-0 max-w-[24rem] whitespace-normal", className)}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-2 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-overlay hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright [&::-webkit-details-marker]:hidden">
        <span>{`Price history · ${events.length}`}</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-150 group-open/history:rotate-180" />
      </summary>
      <ol className="divide-y divide-hairline border-t border-hairline">
        {shown.map((event) => <PriceEntry key={event.id} event={event} />)}
        {earlier.length > 0 ? (
          <li>
            <details className="group/earlier">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-2 text-[13px] text-ink-secondary hover:bg-overlay hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright [&::-webkit-details-marker]:hidden">
                <span>+{earlier.length} earlier</span>
                <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-150 group-open/earlier:rotate-180" />
              </summary>
              <ol className="divide-y divide-hairline border-t border-hairline">
                {earlier.map((event) => <PriceEntry key={event.id} event={event} />)}
              </ol>
            </details>
          </li>
        ) : null}
      </ol>
    </details>
  );
}

function PriceEntry({ event }: { event: PartPriceEvent }) {
  const baseline = event.old_price_cents === event.new_price_cents;
  const down = event.new_price_cents < event.old_price_cents;

  return (
    <li className="px-2 py-3 text-[13px] leading-5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {baseline ? (
          <span className="text-ink-secondary">Set at {formatMoney(event.new_price_cents)}</span>
        ) : (
          <>
            <span className="figure text-ink-secondary">{formatMoney(event.old_price_cents)}</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-ink-secondary" />
            <span className="figure font-medium text-ink">{formatMoney(event.new_price_cents)}</span>
            <span className="sr-only">{down ? "down from" : "up from"} {formatMoney(event.old_price_cents)}</span>
          </>
        )}
      </div>
      <p className="mt-1 break-words text-ink-secondary">
        {event.actor?.full_name ?? "System"} · <RelativeTime value={event.created_at} />
      </p>
    </li>
  );
}

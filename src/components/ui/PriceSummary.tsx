import { cn } from "@/lib/cn";
import { Card } from "./Card";

export type PriceSummaryItem = {
  label: string;
  /** Formatted amount or range, e.g. "752 000 – 921 000 Kč". */
  value: string;
  note?: string;
  /** The main figure; shown larger. */
  primary?: boolean;
};

/**
 * Card with the headline figures of a quote: one primary amount and a few
 * secondary ones (monthly fee, price of the next project).
 */
export function PriceSummary({
  items,
  className,
}: {
  items: PriceSummaryItem[];
  className?: string;
}) {
  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <dl className="flex flex-wrap gap-x-14 gap-y-7">
        {items.map((item) => (
          <div key={item.label} className="flex min-w-0 flex-col gap-1.5">
            <dt className="font-text text-[11px] leading-[1.4] font-bold tracking-[0.8px] text-fg-3 uppercase">
              {item.label}
            </dt>
            <dd
              className={cn(
                "font-title leading-[1.15] font-medium text-fg tabular-nums",
                item.primary ? "text-[32px]" : "text-2xl",
              )}
            >
              {item.value}
            </dd>
            {item.note && (
              <dd className="font-text text-[13px] leading-[1.4] text-fg-3">
                {item.note}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </Card>
  );
}

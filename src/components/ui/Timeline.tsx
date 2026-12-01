export type TimelinePhase = {
  title: string;
  /** How long the phase takes, e.g. "2–3 týdny". */
  duration: string;
  /** Optional line under the duration. */
  note?: string;
};

/**
 * Phases of a project in order, each with its duration. A row on wider
 * screens, a column on phones.
 */
export function Timeline({ phases }: { phases: TimelinePhase[] }) {
  return (
    <ol className="flex flex-col sm:flex-row">
      {phases.map((phase) => (
        <li
          key={phase.title}
          className="group flex min-w-0 flex-1 gap-3 pb-4 last:pb-0 sm:flex-col sm:pr-3 sm:pb-0"
        >
          <span
            aria-hidden
            className="flex flex-col items-center pt-1 sm:flex-row sm:pt-0"
          >
            <span className="size-[11px] shrink-0 rounded-full bg-beige" />
            <span className="w-px flex-1 bg-line group-last:hidden sm:h-px sm:w-auto" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-text text-sm leading-[1.4] font-semibold text-fg">
              {phase.title}
            </span>
            <span className="font-text text-[13px] leading-[1.4] text-fg-2 tabular-nums">
              {phase.duration}
            </span>
            {phase.note && (
              <span className="font-text text-xs leading-[1.4] text-fg-3">
                {phase.note}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

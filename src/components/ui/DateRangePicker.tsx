"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { controlBox } from "@/components/ui/form/control";
import { cn } from "@/lib/cn";
import { formatDate, plural } from "@/lib/format";
import { addDays, czechHolidays, toIso, toTime, weekOf } from "@/lib/weeks";

export type DateRange = { from: string | null; to: string | null };

type Unit = "day" | "week";

const DAY = 86_400_000;
const WEEKDAYS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const monthTitle = new Intl.DateTimeFormat("cs-CZ", { month: "long", year: "numeric", timeZone: "UTC" });

const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;
function addMonths(iso: string, count: number) {
  const d = new Date(toTime(iso));
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + count, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return toIso(target.getTime());
}
const monthEnd = (iso: string) => addDays(monthStart(addMonths(monthStart(iso), 1)), -1);
const weekday = (iso: string) => (new Date(toTime(iso)).getUTCDay() + 6) % 7;
const isHoliday = (iso: string) => czechHolidays(Number(iso.slice(0, 4))).get(iso);

/** Délka období: dny, týdny a pracovní dny (bez víkendů a svátků). */
export function rangeSummary(from: string, to: string) {
  const days = Math.round((toTime(to) - toTime(from)) / DAY) + 1;
  let workdays = 0;
  for (let i = 0; i < days; i += 1) {
    const date = addDays(from, i);
    if (weekday(date) < 5 && !isHoliday(date)) workdays += 1;
  }
  const weeks = days / 7;
  const weeksText = Number.isInteger(weeks)
    ? `${weeks} ${plural(weeks, ["týden", "týdny", "týdnů"])}`
    : `necelých ${Math.ceil(weeks)} ${plural(Math.ceil(weeks), ["týden", "týdny", "týdnů"])}`;
  return {
    days,
    daysText: `${days} ${plural(days, ["den", "dny", "dní"])}`,
    detail: `${days >= 7 ? `${weeksText} · ` : ""}${workdays} ${plural(workdays, ["pracovní den", "pracovní dny", "pracovních dní"])}`,
    workdays,
  };
}

function presetsFor(unit: Unit, today: string) {
  if (unit === "week") {
    const week = weekOf(today);
    return [
      { label: "Tento týden", from: week, to: addDays(week, 4) },
      { label: "Příští týden", from: addDays(week, 7), to: addDays(week, 11) },
      { label: "2 týdny", from: week, to: addDays(week, 11) },
      { label: "4 týdny", from: week, to: addDays(week, 25) },
      { label: "Do konce měsíce", from: week, to: addDays(weekOf(monthEnd(today)), 4) },
    ];
  }
  const year = Number(today.slice(0, 4));
  const endYear = Number(today.slice(5, 7)) >= 10 ? year + 1 : year;
  return [
    { label: "Tento měsíc", from: monthStart(today), to: monthEnd(today) },
    { label: "Příští měsíc", from: monthStart(addMonths(monthStart(today), 1)), to: monthEnd(addMonths(monthStart(today), 1)) },
    { label: "1 měsíc", from: today, to: addDays(addMonths(today, 1), -1) },
    { label: "3 měsíce", from: today, to: addDays(addMonths(today, 3), -1) },
    { label: "6 měsíců", from: today, to: addDays(addMonths(today, 6), -1) },
    { label: `Do konce roku ${endYear}`, from: today, to: `${endYear}-12-31` },
  ];
}

/** Dny měsíce po týdnech (null = den jiného měsíce). */
function monthGrid(month: string) {
  const first = monthStart(month);
  const last = monthEnd(month);
  const cells: (string | null)[] = Array(weekday(first)).fill(null);
  for (let d = first; d <= last; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/**
 * Výběr období od–do podle návrhu „Sekce 15 – Výběr období" (Pencil):
 * rychlý výběr, dva měsíce vedle sebe, svátky, délka v pracovních dnech.
 * V režimu `week` se vybírají celé týdny (po–pá) pro plánování úkolů.
 * Okno je v top-layer (popover API), takže ho neořízne ani dialog.
 */
export function DateRangePicker({
  label,
  value,
  onChange,
  today,
  unit = "day",
  placeholder = "Vyber období",
  hint,
  error,
  disabled,
}: {
  label: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** "2026-12-01" (ze serveru). */
  today: string;
  unit?: Unit;
  placeholder?: string;
  /** Text pod polem; bez něj se ukáže délka období. */
  hint?: string;
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(value);
  const [hovered, setHovered] = useState<string | null>(null);
  const [month, setMonth] = useState(monthStart(value.from ?? today));
  const [position, setPosition] = useState<{ top: number; left: number; width: number; compact: boolean }>({
    top: 0,
    left: 0,
    width: 824,
    compact: false,
  });

  const snapFrom = (iso: string) => (unit === "week" ? weekOf(iso) : iso);
  const snapTo = (iso: string) => (unit === "week" ? addDays(weekOf(iso), 4) : iso);

  function openPicker() {
    if (disabled) return;
    setDraft(value);
    setMonth(monthStart(value.from ?? today));
    setOpen(true);
  }

  function close(focusTrigger = true) {
    setOpen(false);
    setHovered(null);
    if (focusTrigger) triggerRef.current?.focus();
  }

  // Umístění pod pole (nebo nad, když dole není místo), v rámci okna.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const margin = 8;
      const compact = window.innerWidth < 760;
      const width = Math.min(compact ? 360 : 824, window.innerWidth - margin * 2);
      const height = popoverRef.current?.offsetHeight ?? 420;
      const below = rect.bottom + 8;
      const top =
        below + height <= window.innerHeight - margin
          ? below
          : Math.max(margin, rect.top - 8 - height);
      const left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);
      setPosition({ top, left, width, compact });
    };
    place();
    // Po zobrazení obsahu změřit skutečnou výšku a umístit znovu.
    const frame = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover) return;
    if (open && !popover.matches(":popover-open")) popover.showPopover();
    if (!open && popover.matches(":popover-open")) popover.hidePopover();
  }, [open]);

  // Klik mimo zavře bez uložení.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close(false);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [open]);

  function pick(iso: string) {
    if (!draft.from || draft.to) {
      setDraft({ from: snapFrom(iso), to: null });
      return;
    }
    const a = draft.from;
    const b = snapFrom(iso);
    setDraft(b < a ? { from: b, to: snapTo(a) } : { from: a, to: snapTo(iso) });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation(); // nezavírat i dialog pod tím
      close();
    }
  }

  const presets = presetsFor(unit, today);
  const activePreset = presets.find((p) => p.from === draft.from && p.to === draft.to);
  const previewTo = draft.from && !draft.to && hovered ? (hovered < draft.from ? draft.from : snapTo(hovered)) : draft.to;
  const previewFrom = draft.from && !draft.to && hovered && hovered < draft.from ? snapFrom(hovered) : draft.from;
  const summary = draft.from && draft.to ? rangeSummary(draft.from, draft.to) : null;
  const valueSummary = value.from && value.to ? rangeSummary(value.from, value.to) : null;
  const months = position.compact ? [month] : [month, addMonths(month, 1)];

  const fieldText =
    value.from && value.to
      ? `${formatDate(value.from)} – ${formatDate(value.to)}`
      : value.from
        ? `od ${formatDate(value.from)}`
        : placeholder;

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-sm leading-[1.4] font-medium text-fg">
        {label}
      </label>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : openPicker())}
        className={cn(controlBox({ invalid: Boolean(error), disabled }), "w-full cursor-pointer gap-3 text-left", open && "border-beige")}
      >
        <CalendarBlankIcon weight="fill" className="size-[18px] shrink-0 text-fg-3" />
        <span className={cn("min-w-0 flex-1 truncate text-[15px]", value.from ? "text-fg" : "text-fg-3")}>
          {fieldText}
        </span>
        <CaretDownIcon weight="fill" className={cn("size-3 shrink-0 text-fg-3 transition-transform", open && "rotate-180")} />
      </button>
      {error ? (
        <p className="text-[13px] text-red">{error}</p>
      ) : (
        (hint || valueSummary) && (
          <p className="text-[13px] leading-[1.4] text-fg-3">
            {hint ?? `${valueSummary!.daysText} · ${valueSummary!.detail}`}
          </p>
        )
      )}

      <div
        ref={popoverRef}
        popover="manual"
        role="dialog"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "m-0 overflow-y-auto overscroll-contain border border-line bg-popover p-0 text-fg shadow-float",
          position.compact ? "rounded-t-[20px]" : "rounded-[20px]",
        )}
        style={
          position.compact
            ? // Na telefonu jako spodní panel přes celou šířku.
              { position: "fixed", inset: "auto 0 0 0", width: "100%", maxHeight: "88dvh" }
            : {
                position: "fixed",
                inset: "auto",
                top: position.top,
                left: position.left,
                width: position.width,
                maxHeight: "calc(100dvh - 16px)",
              }
        }
      >
        {open && (
          <>
            <div className={cn("flex", position.compact && "flex-col")}>
              {/* Rychlý výběr */}
              <div
                className={cn(
                  "flex shrink-0 gap-1 border-line-soft",
                  position.compact
                    ? "overflow-x-auto border-b px-3 py-3 [scrollbar-width:none]"
                    : "w-[168px] flex-col border-r px-2.5 py-3.5",
                )}
              >
                {!position.compact && (
                  <span className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-[0.8px] text-fg-3 uppercase">
                    Rychlý výběr
                  </span>
                )}
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setDraft({ from: preset.from, to: preset.to });
                      setMonth(monthStart(preset.from));
                    }}
                    className={cn(
                      "shrink-0 rounded-[10px] px-2.5 py-2 text-left text-[13px] whitespace-nowrap transition-colors",
                      activePreset?.label === preset.label ? "bg-beige/12 font-semibold text-fg" : "text-fg-2 hover:bg-tint/5 hover:text-fg",
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
                <span
                  className={cn(
                    "shrink-0 rounded-[10px] px-2.5 py-2 text-[13px] whitespace-nowrap",
                    !activePreset && draft.from ? "bg-beige/12 font-semibold text-fg" : "text-fg-3",
                  )}
                >
                  Vlastní
                </span>
              </div>

              {/* Kalendáře */}
              <div className="flex min-w-0 flex-1 flex-col gap-3 px-5 pt-3.5 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Předchozí měsíc"
                    onClick={() => setMonth(addMonths(month, -1))}
                    className="flex size-8 items-center justify-center rounded-[10px] border border-line-soft text-fg-2 hover:bg-tint/5 hover:text-fg"
                  >
                    <CaretLeftIcon weight="fill" className="size-3.5" />
                  </button>
                  <div className="flex flex-1">
                    {months.map((m) => (
                      <span key={m} className="flex-1 text-center font-title text-[15px] font-medium text-fg first-letter:uppercase">
                        {monthTitle.format(new Date(toTime(m)))}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Další měsíc"
                    onClick={() => setMonth(addMonths(month, 1))}
                    className="flex size-8 items-center justify-center rounded-[10px] border border-line-soft text-fg-2 hover:bg-tint/5 hover:text-fg"
                  >
                    <CaretRightIcon weight="fill" className="size-3.5" />
                  </button>
                </div>

                <div className="flex gap-6" onPointerLeave={() => setHovered(null)}>
                  {months.map((m) => (
                    <div key={m} role="grid" aria-label={monthTitle.format(new Date(toTime(m)))} className="flex min-w-0 flex-1 flex-col">
                      <div role="row" className="flex">
                        {WEEKDAYS.map((d) => (
                          <span key={d} role="columnheader" className="flex h-7 flex-1 items-center justify-center text-[11px] font-semibold text-fg-3">
                            {d}
                          </span>
                        ))}
                      </div>
                      {monthGrid(m).map((week, row) => (
                        <div key={row} role="row" className="flex">
                          {week.map((day, col) => {
                            if (!day) return <span key={col} className="h-[38px] flex-1" />;
                            const isStart = day === previewFrom;
                            const isEnd = day === previewTo;
                            const inRange = previewFrom && previewTo && day > previewFrom && day < previewTo;
                            const holiday = isHoliday(day);
                            const isToday = day === today;
                            // Pás období: celý, nebo jen půlka u začátku/konce.
                            const band =
                              previewFrom && previewTo && previewFrom !== previewTo
                                ? inRange
                                  ? "bg-beige/10"
                                  : isStart
                                    ? "bg-[linear-gradient(90deg,transparent_50%,color-mix(in_srgb,var(--color-beige)_10%,transparent)_50%)]"
                                    : isEnd
                                      ? "bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-beige)_10%,transparent)_50%,transparent_50%)]"
                                      : ""
                                : "";
                            return (
                              <span key={day} role="gridcell" className={cn("flex h-[38px] flex-1 items-center justify-center", band)}>
                                <button
                                  type="button"
                                  aria-label={`${formatDate(day)}${holiday ? `, ${holiday}` : ""}${isToday ? ", dnes" : ""}`}
                                  aria-pressed={isStart || isEnd}
                                  title={holiday}
                                  onClick={() => pick(day)}
                                  onPointerEnter={() => setHovered(day)}
                                  onFocus={() => setHovered(day)}
                                  className={cn(
                                    "relative flex size-9 flex-col items-center justify-center rounded-[10px] text-sm tabular-nums transition-colors focus-visible:outline-[1.5px] focus-visible:outline-beige",
                                    isStart || isEnd
                                      ? "bg-beige font-semibold text-ink"
                                      : cn("hover:bg-tint/8", col >= 5 ? "text-fg-3" : "text-fg"),
                                    isToday && !isStart && !isEnd && "ring-1 ring-mist/35 ring-inset",
                                  )}
                                >
                                  {Number(day.slice(8))}
                                  {holiday && (
                                    <span className={cn("absolute bottom-1 size-1 rounded-full", isStart || isEnd ? "bg-ink" : "bg-red")} />
                                  )}
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-fg-3">
                  <span className="flex items-center gap-1.5"><span className="size-3 rounded-[4px] ring-1 ring-mist/35 ring-inset" />Dnes</span>
                  <span className="flex items-center gap-1.5"><span className="size-3 rounded-[4px] bg-beige" />Začátek a konec</span>
                  <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-red" />Svátek</span>
                  {unit === "week" && <span>Klik vybere celý týden (po–pá)</span>}
                </div>
              </div>
            </div>

            {/* Patička */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line-soft px-5 py-3.5">
              <div className="flex items-center gap-2">
                {(["from", "to"] as const).map((key, index) => {
                  const picking = key === "from" ? !draft.from || Boolean(draft.to) : Boolean(draft.from) && !draft.to;
                  return (
                    <span key={key} className="flex items-center gap-2">
                      {index === 1 && <ArrowRightIcon weight="bold" className="size-3 text-fg-3" />}
                      <span
                        className={cn(
                          "flex min-w-[96px] flex-col gap-0.5 rounded-[10px] border px-3 py-1.5",
                          picking ? "border-beige bg-beige/8" : "border-line",
                        )}
                      >
                        <span className="text-[10px] font-semibold tracking-[0.6px] text-fg-3 uppercase">
                          {key === "from" ? "Začátek" : "Konec"}
                        </span>
                        <span className="text-sm text-fg tabular-nums">
                          {draft[key] ? formatDate(draft[key]!) : "–"}
                        </span>
                      </span>
                    </span>
                  );
                })}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                {summary ? (
                  <>
                    <span className="text-sm font-semibold text-fg">{summary.daysText}</span>
                    <span className="text-xs text-fg-3">{summary.detail}</span>
                  </>
                ) : (
                  <span className="text-xs text-fg-3">
                    {draft.from ? "Vyber konec období." : "Vyber začátek období."}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraft({ from: null, to: null })}
                  className="h-10 rounded-full px-4 text-[13px] font-semibold text-fg-2 hover:bg-tint/5 hover:text-fg"
                >
                  Vymazat
                </button>
                <button
                  type="button"
                  disabled={Boolean(draft.from) && !draft.to}
                  onClick={() => {
                    onChange(draft);
                    close();
                  }}
                  className="h-10 rounded-full bg-beige px-5 text-[13px] font-bold text-ink hover:bg-primary-hover disabled:opacity-35"
                >
                  Použít
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

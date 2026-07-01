"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { monthLabel, shiftMonth, currentMonth } from "@/lib/format";

export default function MonthSwitcher({
  month,
  onChange,
}: {
  month: string;
  onChange: (m: string) => void;
}) {
  const isCurrent = month === currentMonth();
  return (
    <div className="flex items-center gap-1 rounded-md border border-line bg-surface px-1 py-1">
      <button
        onClick={() => onChange(shiftMonth(month, -1))}
        className="rounded p-1.5 text-ink-soft transition-base hover:bg-primary-soft hover:text-ink"
        aria-label="Mes anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="min-w-[150px] text-center text-sm font-medium capitalize">
        {monthLabel(month)}
      </span>
      <button
        onClick={() => onChange(shiftMonth(month, 1))}
        disabled={isCurrent}
        className="rounded p-1.5 text-ink-soft transition-base hover:bg-primary-soft hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
        aria-label="Mes siguiente"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

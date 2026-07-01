import { type LucideIcon } from "lucide-react";
import { formatCLP } from "@/lib/format";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "neutral",
  sublabel,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: "income" | "expense" | "warn" | "neutral";
  sublabel?: string;
}) {
  const toneClasses: Record<string, string> = {
    income: "bg-income-soft text-income",
    expense: "bg-danger-soft text-danger",
    warn: "bg-warn-soft text-warn",
    neutral: "bg-primary-soft text-primary",
  };

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${toneClasses[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-mono-num font-display text-2xl">{formatCLP(value)}</p>
      {sublabel && <p className="mt-1 text-xs text-ink-soft">{sublabel}</p>}
    </div>
  );
}

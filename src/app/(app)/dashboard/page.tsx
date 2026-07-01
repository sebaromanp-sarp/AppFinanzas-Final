"use client";

import { useEffect, useState, useCallback } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Wallet, Clock, Plus, PiggyBank, AlertTriangle } from "lucide-react";
import StatCard from "@/components/StatCard";
import MeterGauge from "@/components/MeterGauge";
import MonthSwitcher from "@/components/MonthSwitcher";
import { StatusBadge, CategoryBadge } from "@/components/Badges";
import { EmptyState, ErrorBanner } from "@/components/States";
import TransactionModal from "@/components/TransactionModal";
import type { Category, Transaction } from "@/lib/db";
import { formatCLP, formatDate, currentMonth, monthLabel } from "@/lib/format";

type GoalRow = {
  id: number; name: string; goal_type: "ahorro" | "limite"; measure: "monto" | "porcentaje";
  target_value: string; color: string; icon: string; category_name: string | null;
  current_value: number;
};

type Summary = {
  ingresos: number; gastos: number; ahorro: number; balance: number;
  pendiente: { total: number; count: number };
  byCategory: { id: number; name: string; color: string; icon: string; type: string; total: number }[];
  byPayment: { payment_method: string; total: number }[];
  goals: GoalRow[];
  trend: { month: string; type: string; total: number }[];
};

// ─── Reglas financieras (basadas en sueldo) ──────────────────────────────────
function FinancialAlerts({ summary, byCategory }: {
  summary: Summary;
  byCategory: { name: string; total: number }[];
}) {
  if (summary.ingresos === 0) return null;

  const alerts: { level: "warn" | "danger"; msg: string }[] = [];

  const arriendo = byCategory.find((c) => c.name === "Arriendo")?.total ?? 0;
  const arPct = (arriendo / summary.ingresos) * 100;
  if (arPct > 30) alerts.push({ level: "danger", msg: `Tu arriendo es el ${arPct.toFixed(0)}% de tu ingreso — lo recomendado es máximo 30%.` });

  const alimentacion = byCategory.find((c) => c.name === "Alimentación")?.total ?? 0;
  const alPct = (alimentacion / summary.ingresos) * 100;
  if (alPct > 20) alerts.push({ level: "warn", msg: `Alimentación representa el ${alPct.toFixed(0)}% de tu ingreso (recomendado: máx. 20%).` });

  const ahorroPct = (summary.ahorro / summary.ingresos) * 100;
  if (summary.ahorro === 0) alerts.push({ level: "warn", msg: "No has registrado ahorro este mes. Lo ideal es guardar al menos el 10%." });
  else if (ahorroPct < 10) alerts.push({ level: "warn", msg: `Estás ahorrando el ${ahorroPct.toFixed(0)}% de tu ingreso. Apunta al 10% o más.` });

  const balancePct = (summary.balance / summary.ingresos) * 100;
  if (summary.balance < 0) alerts.push({ level: "danger", msg: "Tus gastos superan tus ingresos este mes. Revisa en qué estás gastando más." });
  else if (balancePct < 5) alerts.push({ level: "warn", msg: "Tu balance positivo es muy ajustado. Cualquier gasto extra te puede poner en rojo." });

  if (alerts.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      {alerts.map((a, i) => (
        <div key={i} className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
          a.level === "danger" ? "border-danger/30 bg-danger-soft text-danger" : "border-warn/30 bg-warn-soft text-warn"}`}>
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {a.msg}
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pending, setPending] = useState<Transaction[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [sumRes, catRes, pendRes, recRes] = await Promise.all([
        fetch(`/api/summary?month=${month}`),
        fetch(`/api/categories`),
        fetch(`/api/transactions?month=${month}&status=pendiente`),
        fetch(`/api/transactions?month=${month}`),
      ]);
      if (!sumRes.ok) {
        const d = await sumRes.json().catch(() => ({}));
        throw new Error(d.error || "Error al cargar los datos.");
      }
      setSummary(await sumRes.json());
      setCategories(await catRes.json());
      setPending(await pendRes.json());
      setRecent((await recRes.json()).slice(0, 6));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally { setLoading(false); }
  }, [month]);

  useEffect(() => { load(); }, [load]);

  const percentUsed = summary && summary.ingresos > 0
    ? (summary.gastos / summary.ingresos) * 100 : 0;

  const trendByMonth: Record<string, { month: string; Ingresos: number; Gastos: number; Ahorro: number }> = {};
  summary?.trend.forEach((t) => {
    if (!trendByMonth[t.month]) trendByMonth[t.month] = { month: t.month, Ingresos: 0, Gastos: 0, Ahorro: 0 };
    if (t.type === "ingreso") trendByMonth[t.month].Ingresos = t.total;
    else if (t.type === "gasto") trendByMonth[t.month].Gastos = t.total;
    else if (t.type === "ahorro") trendByMonth[t.month].Ahorro = t.total;
  });
  const trendData = Object.values(trendByMonth).map((d) => ({
    ...d, label: monthLabel(d.month).split(" ")[0].slice(0, 3),
  }));

  const PAYMENT_LABELS: Record<string, string> = {
    efectivo: "💵 Efectivo", débito: "💳 Débito",
    crédito: "🏦 Crédito", transferencia: "↔️ Transferencia",
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Resumen</h1>
          <p className="text-sm text-ink-soft">Tu balance del mes, de un vistazo.</p>
        </div>
        <div className="flex items-center gap-2">
          <MonthSwitcher month={month} onChange={setMonth} />
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-base hover:opacity-90">
            <Plus className="h-4 w-4" /> Nuevo
          </button>
        </div>
      </div>

      {error && <div className="mb-6"><ErrorBanner message={error} /></div>}
      {!error && loading && <p className="text-sm text-ink-soft">Cargando...</p>}

      {!error && !loading && summary && (
        <>
          {/* Alertas de reglas financieras */}
          <FinancialAlerts summary={summary} byCategory={summary.byCategory} />

          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard label="Ingresos"  value={summary.ingresos} icon={TrendingUp}   tone="income" />
            <StatCard label="Gastos"    value={summary.gastos}   icon={TrendingDown}  tone="expense" />
            <StatCard label="Ahorro"    value={summary.ahorro}   icon={PiggyBank}     tone="income"
              sublabel={summary.ingresos > 0 ? `${((summary.ahorro/summary.ingresos)*100).toFixed(0)}% del ingreso` : undefined} />
            <StatCard label="Balance"   value={summary.balance}  icon={Wallet}
              tone={summary.balance >= 0 ? "income" : "expense"} />
            <StatCard label="Por pagar" value={summary.pendiente.total} icon={Clock} tone="warn"
              sublabel={`${summary.pendiente.count} pendiente${summary.pendiente.count === 1 ? "" : "s"}`} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Medidor */}
            <div className="rounded-lg border border-line bg-surface p-5">
              <p className="mb-2 text-sm font-medium">Uso del ingreso</p>
              <div className="flex items-center justify-center py-2">
                <MeterGauge percent={percentUsed} label={monthLabel(month)} />
              </div>
              {/* Medio de pago */}
              {summary.byPayment.length > 0 && (
                <div className="mt-2 border-t border-line pt-3">
                  <p className="mb-2 text-xs font-medium text-ink-soft">Gastos por medio de pago</p>
                  <ul className="space-y-1.5">
                    {summary.byPayment.map((p) => (
                      <li key={p.payment_method} className="flex items-center justify-between text-sm">
                        <span className="text-ink-soft">{PAYMENT_LABELS[p.payment_method] ?? p.payment_method}</span>
                        <span className="font-mono-num">{formatCLP(p.total)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Tendencia */}
            <div className="rounded-lg border border-line bg-surface p-5 lg:col-span-2">
              <p className="mb-4 text-sm font-medium">Tendencia — últimos 6 meses</p>
              {trendData.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-soft">Aún no hay suficientes datos.</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={trendData}>
                    <XAxis dataKey="label" tickLine={false} axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--color-ink-soft)" }} />
                    <YAxis hide />
                    <Tooltip formatter={(v) => formatCLP(Number(v))}
                      contentStyle={{ borderRadius: 8, borderColor: "var(--color-line)", fontSize: 13 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Ingresos"  fill="var(--color-income)" radius={[4,4,0,0]} />
                    <Bar dataKey="Gastos"    fill="var(--color-danger)" radius={[4,4,0,0]} />
                    <Bar dataKey="Ahorro"    fill="#3D8C6F"             radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Dona por categoría */}
            <div className="rounded-lg border border-line bg-surface p-5">
              <p className="mb-4 text-sm font-medium">Gastos por categoría</p>
              {summary.byCategory.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-soft">Sin gastos este mes.</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={summary.byCategory} dataKey="total" nameKey="name"
                        innerRadius={45} outerRadius={75} paddingAngle={2}>
                        {summary.byCategory.map((c) => <Cell key={c.id} fill={c.color} />)}
                      </Pie>
                      <Tooltip formatter={(v) => formatCLP(Number(v))} />
                    </PieChart>
                  </ResponsiveContainer>
                  <ul className="mt-2 space-y-1.5">
                    {summary.byCategory.slice(0, 5).map((c) => (
                      <li key={c.id} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                          {c.name}
                        </span>
                        <span className="font-mono-num text-ink-soft">{formatCLP(c.total)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* Pendientes */}
            <div className="rounded-lg border border-line bg-surface p-5">
              <p className="mb-4 text-sm font-medium">Próximos a pagar</p>
              {pending.length === 0 ? (
                <EmptyState icon={Clock} title="Todo al día" description="No tienes cuentas pendientes." />
              ) : (
                <ul className="space-y-3">
                  {pending.map((t) => (
                    <li key={t.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{t.category_name}</p>
                        <p className="text-xs text-ink-soft">{formatDate(t.date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono-num text-sm">{formatCLP(Number(t.amount))}</p>
                        <StatusBadge status={t.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recientes */}
            <div className="rounded-lg border border-line bg-surface p-5">
              <p className="mb-4 text-sm font-medium">Movimientos recientes</p>
              {recent.length === 0 ? (
                <EmptyState icon={Wallet} title="Sin movimientos" description="Agrega tu primer ingreso o gasto." />
              ) : (
                <ul className="space-y-3">
                  {recent.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{t.category_name}</p>
                        <p className="text-xs text-ink-soft">{formatDate(t.date)}</p>
                      </div>
                      <span className={`shrink-0 font-mono-num text-sm ${
                        t.category_type === "ingreso" ? "text-income" :
                        t.category_type === "ahorro" ? "text-[#3D8C6F]" : "text-ink"}`}>
                        {t.category_type === "gasto" ? "-" : "+"}
                        {formatCLP(Number(t.amount))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Progreso de metas si hay */}
          {summary.goals.length > 0 && (
            <div className="mt-6 rounded-lg border border-line bg-surface p-5">
              <p className="mb-4 text-sm font-medium">Metas del mes</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {summary.goals.slice(0, 3).map((g) => {
                  const current = Number(g.current_value);
                  let target = Number(g.target_value);
                  if (g.measure === "porcentaje" && summary.ingresos > 0) {
                    target = (target / 100) * summary.ingresos;
                  }
                  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
                  const over = g.goal_type === "limite" && pct >= 100;
                  return (
                    <div key={g.id}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="font-medium truncate">{g.name}</span>
                        <span className={`text-xs ml-2 shrink-0 ${over ? "text-danger" : "text-ink-soft"}`}>
                          {Math.round(pct)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: over ? "var(--color-danger)" : g.color }} />
                      </div>
                      <div className="mt-1 flex justify-between text-xs text-ink-soft">
                        <span>{formatCLP(current)}</span>
                        <span>{formatCLP(target)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {showModal && (
        <TransactionModal categories={categories} onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }} />
      )}
    </div>
  );
}

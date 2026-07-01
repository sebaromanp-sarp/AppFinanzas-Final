"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";
import { Plus, Trash2, Target, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { CategoryIcon, ICON_OPTIONS } from "@/components/IconMap";
import { EmptyState, ErrorBanner } from "@/components/States";
import type { Category, Goal } from "@/lib/db";
import { formatCLP, currentMonth, monthLabel } from "@/lib/format";

const SWATCHES = ["#1F5C52","#3D8C6F","#3B7DA8","#C9772F","#B14A2E","#6B5680","#6B8E4E","#A8475E","#8A6B4E"];

type GoalWithProgress = Goal & { current_value: number };

export default function MetasPage() {
  const [goals, setGoals] = useState<GoalWithProgress[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ingresos, setIngresos] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [goalType, setGoalType] = useState<"ahorro" | "limite">("ahorro");
  const [measure, setMeasure] = useState<"monto" | "porcentaje">("porcentaje");
  const [targetValue, setTargetValue] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [color, setColor] = useState(SWATCHES[0]);
  const [icon, setIcon] = useState("target");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const month = currentMonth();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryRes, catRes] = await Promise.all([
        fetch(`/api/summary?month=${month}`),
        fetch(`/api/categories`),
      ]);
      const summary = await summaryRes.json();
      setGoals(summary.goals || []);
      setIngresos(summary.ingresos || 0);
      setCategories(await catRes.json());
    } catch {
      setError("Error al cargar las metas.");
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !targetValue || Number(targetValue) <= 0) {
      setFormError("Completa el nombre y el valor objetivo.");
      return;
    }
    setSaving(true);
    setFormError("");
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(), goal_type: goalType, measure, target_value: Number(targetValue),
        category_id: categoryId ? Number(categoryId) : null, color, icon,
      }),
    });
    setSaving(false);
    if (res.ok) { setName(""); setTargetValue(""); setCategoryId(""); setShowForm(false); load(); }
    else { const d = await res.json().catch(() => ({})); setFormError(d.error || "Error al guardar."); }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar esta meta?")) return;
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    load();
  }

  function getProgress(goal: GoalWithProgress) {
    const current = Number(goal.current_value);
    let target = Number(goal.target_value);
    if (goal.measure === "porcentaje" && ingresos > 0) {
      target = (target / 100) * ingresos;
    }
    const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
    return { current, target, pct };
  }

  const gastos_cat = categories.filter((c) => c.type === "gasto");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Metas financieras</h1>
          <p className="text-sm text-ink-soft">Metas de ahorro y límites de gasto para {monthLabel(month).toLowerCase()}.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-base hover:opacity-90">
          <Plus className="h-4 w-4" /> Nueva meta
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 space-y-4 rounded-lg border border-line bg-surface p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Nombre de la meta</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder='Ej: "Ahorrar 10% del sueldo"'
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Tipo de meta</label>
              <select value={goalType} onChange={(e) => setGoalType(e.target.value as "ahorro" | "limite")}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary">
                <option value="ahorro">🐷 Meta de ahorro</option>
                <option value="limite">🚨 Límite de gasto</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Medir en</label>
              <select value={measure} onChange={(e) => setMeasure(e.target.value as "monto" | "porcentaje")}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary">
                <option value="porcentaje">% del ingreso</option>
                <option value="monto">Monto fijo (CLP)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {measure === "porcentaje" ? "Porcentaje (%)" : "Monto (CLP)"}
              </label>
              <input type="number" min="0" step={measure === "porcentaje" ? "1" : "1000"}
                value={targetValue} onChange={(e) => setTargetValue(e.target.value)}
                placeholder={measure === "porcentaje" ? "10" : "100000"}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm font-mono-num outline-none focus:border-primary" />
            </div>
            {goalType === "limite" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">Categoría (opcional)</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary">
                  <option value="">Todos los gastos</option>
                  {gastos_cat.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Preview si hay ingresos */}
          {measure === "porcentaje" && targetValue && ingresos > 0 && (
            <p className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
              = {formatCLP((Number(targetValue) / 100) * ingresos)} al mes (basado en tus ingresos de {formatCLP(ingresos)})
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {SWATCHES.map((s) => (
              <button type="button" key={s} onClick={() => setColor(s)}
                className={`h-7 w-7 rounded-full transition-base ${color === s ? "ring-2 ring-offset-2 ring-[var(--color-ink)]" : ""}`}
                style={{ backgroundColor: s }} />
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {ICON_OPTIONS.slice(0, 10).map((i) => (
              <button type="button" key={i} onClick={() => setIcon(i)}
                className={`flex h-9 w-9 items-center justify-center rounded-md border transition-base ${
                  icon === i ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-soft"}`}>
                <CategoryIcon name={i} className="h-4 w-4" />
              </button>
            ))}
          </div>

          {formError && <p className="text-sm text-danger">{formError}</p>}

          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)}
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink-soft transition-base hover:bg-paper">
              Cancelar
            </button>
            <button type="submit" disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-base hover:opacity-90 disabled:opacity-60">
              {saving ? "Guardando..." : "Crear meta"}
            </button>
          </div>
        </form>
      )}

      {error && <ErrorBanner message={error} />}
      {!error && loading && <p className="text-sm text-ink-soft">Cargando...</p>}

      {!error && !loading && goals.length === 0 && (
        <EmptyState icon={Target} title="Sin metas definidas"
          description='Crea tu primera meta, por ejemplo "ahorrar el 10% del sueldo" o "no gastar más del 30% en arriendo".' />
      )}

      {!error && !loading && goals.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const { current, target, pct } = getProgress(goal);
            const isLimite = goal.goal_type === "limite";
            const overLimit = isLimite && pct >= 100;
            const nearLimit = isLimite && pct >= 80 && pct < 100;
            const achieved = !isLimite && pct >= 100;

            return (
              <div key={goal.id}
                className={`rounded-lg border bg-surface p-5 ${
                  overLimit ? "border-danger/40" : nearLimit ? "border-warn/40" : "border-line"}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${goal.color}1A`, color: goal.color }}>
                      <CategoryIcon name={goal.icon} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-medium leading-tight">{goal.name}</p>
                      <p className="text-xs text-ink-soft">
                        {isLimite ? "Límite de gasto" : "Meta de ahorro"}
                        {goal.category_name ? ` · ${goal.category_name}` : ""}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(goal.id)}
                    className="rounded p-1 text-ink-soft hover:bg-danger-soft hover:text-danger">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-end justify-between text-sm">
                    <span className="font-mono-num">{formatCLP(current)}</span>
                    <span className="text-ink-soft">de {formatCLP(target)}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: overLimit ? "var(--color-danger)" : nearLimit ? "var(--color-warn)" : goal.color,
                      }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`text-xs font-medium ${overLimit ? "text-danger" : nearLimit ? "text-warn" : "text-ink-soft"}`}>
                      {Math.round(pct)}%
                      {goal.measure === "porcentaje" ? ` del ${goal.target_value}% objetivo` : ""}
                    </span>
                    {overLimit && (
                      <span className="flex items-center gap-1 text-xs text-danger font-medium">
                        <AlertTriangle className="h-3 w-3" /> Límite superado
                      </span>
                    )}
                    {nearLimit && (
                      <span className="flex items-center gap-1 text-xs text-warn font-medium">
                        <TrendingUp className="h-3 w-3" /> Cerca del límite
                      </span>
                    )}
                    {achieved && (
                      <span className="flex items-center gap-1 text-xs text-primary font-medium">
                        <CheckCircle className="h-3 w-3" /> ¡Meta lograda!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

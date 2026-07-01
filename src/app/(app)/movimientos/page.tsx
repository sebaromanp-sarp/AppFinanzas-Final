"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, Receipt } from "lucide-react";
import MonthSwitcher from "@/components/MonthSwitcher";
import { StatusBadge, CategoryBadge } from "@/components/Badges";
import { EmptyState, ErrorBanner } from "@/components/States";
import TransactionModal from "@/components/TransactionModal";
import ExportButton from "@/components/ExportButton";
import type { Category, Transaction } from "@/lib/db";
import { formatCLP, formatDate, currentMonth } from "@/lib/format";

const PAYMENT_LABELS: Record<string, string> = {
  efectivo: "💵", débito: "💳", crédito: "🏦", transferencia: "↔️",
};

export default function MovimientosPage() {
  const [month, setMonth] = useState(currentMonth());
  const [type, setType] = useState<"" | "ingreso" | "gasto" | "ahorro">("");
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | undefined>(undefined);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ month });
      if (type) params.set("type", type);
      if (categoryId) params.set("categoryId", categoryId);
      if (paymentMethod) params.set("paymentMethod", paymentMethod);

      const [txRes, catRes] = await Promise.all([
        fetch(`/api/transactions?${params.toString()}`),
        fetch(`/api/categories`),
      ]);
      if (!txRes.ok) {
        const d = await txRes.json().catch(() => ({}));
        throw new Error(d.error || "Error al cargar los movimientos.");
      }
      setTransactions(await txRes.json());
      setCategories(await catRes.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally { setLoading(false); }
  }, [month, type, categoryId, paymentMethod]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este movimiento?")) return;
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.ok) load();
  }

  async function toggleStatus(t: Transaction) {
    const newStatus = t.status === "pagado" ? "pendiente" : "pagado";
    const res = await fetch(`/api/transactions/${t.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) load();
  }

  const totalIngresos = transactions.filter((t) => t.category_type === "ingreso").reduce((s, t) => s + Number(t.amount), 0);
  const totalGastos   = transactions.filter((t) => t.category_type === "gasto").reduce((s, t) => s + Number(t.amount), 0);
  const totalAhorro   = transactions.filter((t) => t.category_type === "ahorro").reduce((s, t) => s + Number(t.amount), 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Movimientos</h1>
          <p className="text-sm text-ink-soft">Todos tus ingresos, ahorros y gastos en orden.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButton transactions={transactions} month={month} />
          <button onClick={() => { setEditing(undefined); setModalOpen(true); }}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-base hover:opacity-90">
            <Plus className="h-4 w-4" /> Nuevo
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <MonthSwitcher month={month} onChange={setMonth} />
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-primary">
          <option value="">Todos los tipos</option>
          <option value="ingreso">Ingresos</option>
          <option value="ahorro">Ahorros</option>
          <option value="gasto">Gastos</option>
        </select>
        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-primary">
          <option value="">Todos los medios de pago</option>
          <option value="efectivo">💵 Efectivo</option>
          <option value="débito">💳 Débito</option>
          <option value="crédito">🏦 Crédito</option>
          <option value="transferencia">↔️ Transferencia</option>
        </select>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-primary">
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {!loading && !error && transactions.length > 0 && (
          <div className="ml-auto flex gap-4 text-sm">
            <span className="text-income">+{formatCLP(totalIngresos)}</span>
            {totalAhorro > 0 && <span className="text-[#3D8C6F]">🐷 {formatCLP(totalAhorro)}</span>}
            <span className="text-danger">-{formatCLP(totalGastos)}</span>
          </div>
        )}
      </div>

      {error && <ErrorBanner message={error} />}
      {!error && loading && <p className="text-sm text-ink-soft">Cargando...</p>}

      {!error && !loading && transactions.length === 0 && (
        <EmptyState icon={Receipt} title="Sin movimientos en este período"
          description="Registra tu sueldo, ahorro o gasto para empezar."
          action={
            <button onClick={() => { setEditing(undefined); setModalOpen(true); }}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-base hover:opacity-90">
              Agregar movimiento
            </button>
          } />
      )}

      {!error && !loading && transactions.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Categoría</th>
                <th className="px-4 py-3 font-medium">Descripción</th>
                <th className="px-4 py-3 font-medium">Pago</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Monto</th>
                <th className="px-4 py-3 text-right font-medium">Acc.</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-line last:border-0 hover:bg-paper/60">
                  <td className="px-4 py-3 text-ink-soft">{formatDate(t.date)}</td>
                  <td className="px-4 py-3">
                    <CategoryBadge name={t.category_name || ""} color={t.category_color || "#999"} icon={t.category_icon} />
                  </td>
                  <td className="max-w-[160px] truncate px-4 py-3 text-ink-soft">{t.description || "—"}</td>
                  <td className="px-4 py-3 text-center text-base" title={t.payment_method}>
                    {t.category_type === "gasto" ? (PAYMENT_LABELS[t.payment_method] ?? "💵") : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(t)} title="Cambiar estado">
                      <StatusBadge status={t.status} />
                    </button>
                  </td>
                  <td className={`px-4 py-3 text-right font-mono-num ${
                    t.category_type === "ingreso" ? "text-income" :
                    t.category_type === "ahorro" ? "text-[#3D8C6F]" : "text-ink"}`}>
                    {t.category_type === "gasto" ? "-" : "+"}
                    {formatCLP(Number(t.amount))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setEditing(t); setModalOpen(true); }}
                        className="rounded p-1.5 text-ink-soft transition-base hover:bg-primary-soft hover:text-primary" aria-label="Editar">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(t.id)}
                        className="rounded p-1.5 text-ink-soft transition-base hover:bg-danger-soft hover:text-danger" aria-label="Eliminar">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <TransactionModal categories={categories} initial={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); load(); }} />
      )}
    </div>
  );
}

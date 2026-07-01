"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, ChevronDown, ChevronUp, FileStack, ArrowUp, ArrowDown } from "lucide-react";
import { StatusBadge } from "@/components/Badges";
import { CategoryIcon } from "@/components/IconMap";
import { EmptyState, ErrorBanner } from "@/components/States";
import TransactionModal from "@/components/TransactionModal";
import type { Category, Transaction } from "@/lib/db";
import { formatCLP, formatDate, currentMonth, shiftMonth } from "@/lib/format";

export default function ServiciosPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [billTx, setBillTx] = useState<Transaction[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | undefined>(undefined);
  const [defaultCategoryId, setDefaultCategoryId] = useState<number | undefined>(undefined);
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [catRes, txRes] = await Promise.all([
        fetch(`/api/categories`),
        fetch(`/api/transactions?isBill=true`),
      ]);
      if (!catRes.ok || !txRes.ok) {
        const data = await catRes.json().catch(() => ({}));
        throw new Error(data.error || "Error al cargar los servicios.");
      }
      setCategories(await catRes.json());
      setBillTx(await txRes.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleStatus(t: Transaction) {
    const newStatus = t.status === "pagado" ? "pendiente" : "pagado";
    const res = await fetch(`/api/transactions/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) load();
  }

  const bills = categories.filter((c) => c.is_bill);
  const month = currentMonth();
  const prevMonth = shiftMonth(month, -1);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Servicios y cuentas</h1>
          <p className="text-sm text-ink-soft">Agua, luz, gas y otras cuentas recurrentes del hogar.</p>
        </div>
        <button
          onClick={() => {
            setEditing(undefined);
            setDefaultCategoryId(undefined);
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-base hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Nueva boleta
        </button>
      </div>

      {error && <ErrorBanner message={error} />}
      {!error && loading && <p className="text-sm text-ink-soft">Cargando...</p>}

      {!error && !loading && bills.length === 0 && (
        <EmptyState
          icon={FileStack}
          title="No tienes servicios configurados"
          description="Crea categorías como Agua, Luz o Gas en la sección Categorías para empezar a llevarlas aquí."
        />
      )}

      {!error && !loading && bills.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bills.map((cat) => {
            const history = billTx
              .filter((t) => t.category_id === cat.id)
              .sort((a, b) => b.date.localeCompare(a.date));
            const currentTx = history.find((t) => t.date.slice(0, 7) === month);
            const prevTx = history.find((t) => t.date.slice(0, 7) === prevMonth);
            const isOpen = expanded === cat.id;
            const diff =
              currentTx && prevTx
                ? ((Number(currentTx.amount) - Number(prevTx.amount)) / Number(prevTx.amount)) * 100
                : null;

            return (
              <div key={cat.id} className="rounded-lg border border-line bg-surface p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${cat.color}1A`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-medium">{cat.name}</p>
                      <p className="text-xs text-ink-soft">
                        {currentTx ? formatDate(currentTx.date) : "Sin registrar este mes"}
                      </p>
                    </div>
                  </div>
                  {currentTx && (
                    <button onClick={() => toggleStatus(currentTx)}>
                      <StatusBadge status={currentTx.status} />
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="font-mono-num font-display text-xl">
                      {currentTx ? formatCLP(Number(currentTx.amount)) : "—"}
                    </p>
                    {diff !== null && (
                      <p
                        className={`mt-0.5 flex items-center gap-1 text-xs ${
                          diff > 0 ? "text-danger" : diff < 0 ? "text-primary" : "text-ink-soft"
                        }`}
                      >
                        {diff > 0 ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : diff < 0 ? (
                          <ArrowDown className="h-3 w-3" />
                        ) : null}
                        {Math.abs(diff).toFixed(0)}% vs mes anterior
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {currentTx ? (
                      <button
                        onClick={() => {
                          setEditing(currentTx);
                          setDefaultCategoryId(cat.id);
                          setModalOpen(true);
                        }}
                        className="rounded-md border border-line p-2 text-ink-soft transition-base hover:bg-primary-soft hover:text-primary"
                        aria-label="Editar"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditing(undefined);
                          setDefaultCategoryId(cat.id);
                          setModalOpen(true);
                        }}
                        className="rounded-md bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary transition-base hover:opacity-80"
                      >
                        Registrar
                      </button>
                    )}
                  </div>
                </div>

                {history.length > 0 && (
                  <button
                    onClick={() => setExpanded(isOpen ? null : cat.id)}
                    className="mt-3 flex w-full items-center justify-center gap-1 border-t border-line pt-2 text-xs text-ink-soft transition-base hover:text-ink"
                  >
                    Historial {isOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                )}

                {isOpen && (
                  <ul className="mt-2 space-y-1.5">
                    {history.slice(0, 6).map((t) => (
                      <li key={t.id} className="flex items-center justify-between text-xs">
                        <span className="text-ink-soft">{formatDate(t.date)}</span>
                        <span className="font-mono-num">{formatCLP(Number(t.amount))}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <TransactionModal
          categories={categories}
          initial={editing}
          defaultCategoryId={defaultCategoryId}
          onClose={() => setModalOpen(false)}
          onSaved={async (savedCategoryId) => {
            // Si la categoría no estaba marcada como servicio, la marcamos ahora
            // para que aparezca como tarjeta en este panel automáticamente
            const cat = categories.find((c) => c.id === savedCategoryId);
            if (cat && !cat.is_bill) {
              await fetch(`/api/categories/${savedCategoryId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_bill: true }),
              });
            }
            setModalOpen(false);
            load();
          }}
        />
      )}
    </div>
  );
}

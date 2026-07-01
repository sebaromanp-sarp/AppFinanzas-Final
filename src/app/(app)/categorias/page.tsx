"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";
import { Plus, Trash2, Tags } from "lucide-react";
import { CategoryIcon, ICON_OPTIONS } from "@/components/IconMap";
import { EmptyState, ErrorBanner } from "@/components/States";
import type { Category } from "@/lib/db";

const SWATCHES = [
  "#1F5C52",
  "#3D8C6F",
  "#3B7DA8",
  "#C9772F",
  "#B14A2E",
  "#6B5680",
  "#6B8E4E",
  "#4E7A8E",
  "#A8475E",
  "#8A6B4E",
  "#3B6FA8",
  "#7A5C3B",
];

export default function CategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"ingreso" | "gasto">("gasto");
  const [color, setColor] = useState(SWATCHES[0]);
  const [icon, setIcon] = useState("circle");
  const [isBill, setIsBill] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/categories");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Error al cargar las categorías.");
      }
      setCategories(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Ponle un nombre a la categoría.");
      return;
    }
    setSaving(true);
    setFormError("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), type, color, icon, is_bill: isBill }),
    });
    setSaving(false);
    if (res.ok) {
      setName("");
      setIcon("circle");
      setIsBill(false);
      setShowForm(false);
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      setFormError(data.error || "No se pudo crear la categoría.");
    }
  }

  async function handleDelete(id: number) {
    if (
      !confirm(
        "¿Eliminar esta categoría? También se eliminarán todos sus movimientos asociados."
      )
    )
      return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else alert("No se pudo eliminar la categoría.");
  }

  const ingresos = categories.filter((c) => c.type === "ingreso");
  const gastos = categories.filter((c) => c.type === "gasto");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Categorías</h1>
          <p className="text-sm text-ink-soft">Organiza tus ingresos y gastos a tu manera.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-base hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Nueva categoría
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 space-y-4 rounded-lg border border-line bg-surface p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Plan celular"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "ingreso" | "gasto")}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-primary"
              >
                <option value="gasto">Gasto</option>
                <option value="ingreso">Ingreso</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Color</label>
            <div className="flex flex-wrap gap-2">
              {SWATCHES.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setColor(s)}
                  className={`h-7 w-7 rounded-full transition-base ${
                    color === s ? "ring-2 ring-offset-2 ring-[var(--color-ink)]" : ""
                  }`}
                  style={{ backgroundColor: s }}
                  aria-label={s}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Ícono</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setIcon(i)}
                  className={`flex h-9 w-9 items-center justify-center rounded-md border transition-base ${
                    icon === i ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-soft"
                  }`}
                  aria-label={i}
                >
                  <CategoryIcon name={i} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isBill}
              onChange={(e) => setIsBill(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-[var(--color-primary)]"
            />
            Es una cuenta/servicio recurrente (aparecerá en &ldquo;Servicios y cuentas&rdquo;)
          </label>

          {formError && <p className="text-sm text-danger">{formError}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink-soft transition-base hover:bg-paper"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-base hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Crear categoría"}
            </button>
          </div>
        </form>
      )}

      {error && <ErrorBanner message={error} />}
      {!error && loading && <p className="text-sm text-ink-soft">Cargando...</p>}

      {!error && !loading && categories.length === 0 && (
        <EmptyState icon={Tags} title="Sin categorías" description="Crea tu primera categoría para empezar." />
      )}

      {!error && !loading && categories.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-ink-soft">Ingresos</p>
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {ingresos.map((c) => (
                <CategoryRow key={c.id} category={c} onDelete={handleDelete} />
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-ink-soft">Gastos</p>
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {gastos.map((c) => (
                <CategoryRow key={c.id} category={c} onDelete={handleDelete} />
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryRow({
  category,
  onDelete,
}: {
  category: Category;
  onDelete: (id: number) => void;
}) {
  return (
    <li className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: `${category.color}1A`, color: category.color }}
        >
          <CategoryIcon name={category.icon} className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-medium">{category.name}</p>
          {category.is_bill && <p className="text-xs text-ink-soft">Cuenta recurrente</p>}
        </div>
      </div>
      <button
        onClick={() => onDelete(category.id)}
        className="rounded p-1.5 text-ink-soft transition-base hover:bg-danger-soft hover:text-danger"
        aria-label="Eliminar categoría"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

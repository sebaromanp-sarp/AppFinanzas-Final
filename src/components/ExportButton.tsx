"use client";

import { useState } from "react";
import { Download, Printer, ChevronDown } from "lucide-react";
import type { Transaction } from "@/lib/db";
import { formatCLP, formatDate } from "@/lib/format";

function toCSV(transactions: Transaction[]): string {
  const header = ["Fecha","Categoría","Tipo","Descripción","Medio de Pago","Estado","Monto (CLP)"];
  const rows = transactions.map((t) => [
    formatDate(t.date),
    t.category_name || "",
    t.category_type === "ingreso" ? "Ingreso" : t.category_type === "ahorro" ? "Ahorro" : "Gasto",
    t.description,
    t.payment_method || "",
    t.status === "pagado" ? "Pagado" : "Pendiente",
    t.category_type === "gasto" ? `-${t.amount}` : t.amount,
  ]);
  return [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export default function ExportButton({ transactions, month }: { transactions: Transaction[]; month: string }) {
  const [open, setOpen] = useState(false);

  function downloadCSV() {
    const csv = toCSV(transactions);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }); // BOM for Excel
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finanzas-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  }

  function printTable() {
    const win = window.open("", "_blank")!;
    const rows = transactions.map((t) => `
      <tr>
        <td>${formatDate(t.date)}</td>
        <td>${t.category_name || ""}</td>
        <td>${t.description || "—"}</td>
        <td>${t.payment_method || ""}</td>
        <td class="${t.status === "pendiente" ? "warn" : ""}">${t.status === "pagado" ? "Pagado" : "Pendiente"}</td>
        <td class="num ${t.category_type === "ingreso" ? "ing" : t.category_type === "ahorro" ? "aho" : ""}">
          ${t.category_type === "gasto" ? "-" : "+"}${formatCLP(Number(t.amount))}
        </td>
      </tr>`).join("");

    const total_ing = transactions.filter(t=>t.category_type==="ingreso").reduce((s,t)=>s+Number(t.amount),0);
    const total_gas = transactions.filter(t=>t.category_type==="gasto").reduce((s,t)=>s+Number(t.amount),0);
    const total_aho = transactions.filter(t=>t.category_type==="ahorro").reduce((s,t)=>s+Number(t.amount),0);

    win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
    <title>Finanzas ${month}</title>
    <style>
      body{font-family:system-ui,sans-serif;font-size:12px;padding:24px;color:#1C2B2E}
      h1{font-size:18px;margin-bottom:4px}p.sub{color:#4B5A5C;margin:0 0 16px}
      table{width:100%;border-collapse:collapse}
      th{background:#F1F2ED;text-align:left;padding:6px 10px;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
      td{padding:6px 10px;border-bottom:1px solid #DEDACD}
      .num{text-align:right;font-family:monospace}
      .ing{color:#1F5C52}.aho{color:#3D8C6F}.warn{color:#C9772F}
      .summary{margin-top:20px;display:flex;gap:32px;font-size:13px}
      .summary b{display:block;font-size:16px;font-family:monospace}
      @media print{body{padding:0}}
    </style></head><body>
    <h1>Mis Finanzas — ${month}</h1>
    <p class="sub">Exportado el ${new Date().toLocaleDateString("es-CL")}</p>
    <table>
      <thead><tr>
        <th>Fecha</th><th>Categoría</th><th>Descripción</th>
        <th>Medio de pago</th><th>Estado</th><th style="text-align:right">Monto</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="summary">
      <div>Ingresos<b class="ing">${formatCLP(total_ing)}</b></div>
      <div>Gastos<b style="color:#B14A2E">${formatCLP(total_gas)}</b></div>
      <div>Ahorro<b class="aho">${formatCLP(total_aho)}</b></div>
      <div>Balance<b>${formatCLP(total_ing - total_gas - total_aho)}</b></div>
    </div>
    <script>window.onload=()=>window.print()<\/script>
    </body></html>`);
    win.document.close();
    setOpen(false);
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink-soft transition-base hover:bg-paper">
        <Download className="h-4 w-4" /> Exportar <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-lg border border-line bg-surface shadow-md">
            <button onClick={downloadCSV}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-paper">
              <Download className="h-4 w-4 text-ink-soft" /> Descargar Excel (CSV)
            </button>
            <button onClick={printTable}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-paper">
              <Printer className="h-4 w-4 text-ink-soft" /> Imprimir / Guardar PDF
            </button>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Receipt, FileStack, Tags, LogOut, Menu, X, Target } from "lucide-react";
import { useState } from "react";

const NAV = [
  { href: "/dashboard",   label: "Resumen",           icon: LayoutDashboard },
  { href: "/movimientos", label: "Movimientos",        icon: Receipt },
  { href: "/servicios",   label: "Servicios y cuentas",icon: FileStack },
  { href: "/metas",       label: "Metas",              icon: Target },
  { href: "/categorias",  label: "Categorías",         icon: Tags },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const NavLinks = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-base ${
              active ? "bg-primary text-white" : "text-ink-soft hover:bg-primary-soft hover:text-ink"}`}>
            <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
        <span className="font-display text-lg">Mis Finanzas</span>
        <button onClick={() => setOpen(!open)} aria-label="Abrir menú"
          className="rounded-md p-2 text-ink-soft hover:bg-primary-soft">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-b border-line bg-surface px-4 pb-4 md:hidden">
          {NavLinks}
          <button onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ink-soft hover:bg-danger-soft hover:text-danger">
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      )}

      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 md:flex">
        <div className="mb-8 px-2">
          <p className="font-display text-xl leading-none">Mis Finanzas</p>
          <p className="mt-1 text-xs text-ink-soft">tu libro de cuentas</p>
        </div>
        {NavLinks}
        <div className="mt-auto">
          <button onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ink-soft transition-base hover:bg-danger-soft hover:text-danger">
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}

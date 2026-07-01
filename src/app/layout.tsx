import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mis Finanzas — Control de gastos del hogar",
  description: "Lleva tus ingresos, cuentas de servicios y gastos en un solo lugar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full bg-paper text-ink">{children}</body>
    </html>
  );
}

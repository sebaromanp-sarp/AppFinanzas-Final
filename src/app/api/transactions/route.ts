import { NextRequest, NextResponse } from "next/server";
import { getTransactions, createTransaction } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || undefined;
    const type = (searchParams.get("type") as "ingreso" | "gasto" | "ahorro" | null) || undefined;
    const categoryId = searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined;
    const isBillParam = searchParams.get("isBill");
    const isBill = isBillParam === null ? undefined : isBillParam === "true";
    const status = (searchParams.get("status") as "pagado" | "pendiente" | null) || undefined;
    const paymentMethod = searchParams.get("paymentMethod") || undefined;

    const transactions = await getTransactions({ month, type, categoryId, isBill, status, paymentMethod });
    return NextResponse.json(transactions);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo conectar a la base de datos. Revisa la variable POSTGRES_URL." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.category_id || !body.amount || !body.date) {
      return NextResponse.json({ error: "Faltan campos requeridos." }, { status: 400 });
    }
    const transaction = await createTransaction({
      category_id: Number(body.category_id),
      amount: Number(body.amount),
      description: body.description || "",
      date: body.date,
      status: body.status || "pagado",
      is_recurring: Boolean(body.is_recurring),
      payment_method: body.payment_method || "efectivo",
    });
    return NextResponse.json(transaction, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo crear el movimiento." }, { status: 500 });
  }
}

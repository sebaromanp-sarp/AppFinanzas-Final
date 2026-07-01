import { NextRequest, NextResponse } from "next/server";
import { updateTransaction, deleteTransaction } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await updateTransaction(Number(id), {
      ...(body.category_id !== undefined   && { category_id: Number(body.category_id) }),
      ...(body.amount !== undefined        && { amount: Number(body.amount) }),
      ...(body.description !== undefined   && { description: body.description }),
      ...(body.date !== undefined          && { date: body.date }),
      ...(body.status !== undefined        && { status: body.status }),
      ...(body.is_recurring !== undefined  && { is_recurring: Boolean(body.is_recurring) }),
      ...(body.payment_method !== undefined && { payment_method: body.payment_method }),
    });
    if (!updated) return NextResponse.json({ error: "Movimiento no encontrado." }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo actualizar el movimiento." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteTransaction(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo eliminar el movimiento." }, { status: 500 });
  }
}

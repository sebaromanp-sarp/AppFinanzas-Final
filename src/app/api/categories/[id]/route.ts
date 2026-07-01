import { NextRequest, NextResponse } from "next/server";
import { deleteCategory, ensureSchema } from "@/lib/db";
import { sql } from "@vercel/postgres";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    await ensureSchema();
    if (body.is_bill !== undefined) {
      await sql`UPDATE categories SET is_bill = ${Boolean(body.is_bill)} WHERE id = ${Number(id)}`;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo actualizar la categoría." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteCategory(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "No se pudo eliminar. Puede que tenga movimientos asociados." },
      { status: 500 }
    );
  }
}

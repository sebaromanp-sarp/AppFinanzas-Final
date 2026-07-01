import { NextRequest, NextResponse } from "next/server";
import { getCategories, createCategory } from "@/lib/db";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json(categories);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "No se pudo conectar a la base de datos. Revisa la variable POSTGRES_URL." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.type || !body.color) {
      return NextResponse.json({ error: "Faltan campos requeridos." }, { status: 400 });
    }
    const category = await createCategory({
      name: body.name,
      type: body.type,
      color: body.color,
      icon: body.icon || "circle",
      is_bill: Boolean(body.is_bill),
    });
    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo crear la categoría." }, { status: 500 });
  }
}

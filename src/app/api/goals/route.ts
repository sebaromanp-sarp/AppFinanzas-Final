import { NextRequest, NextResponse } from "next/server";
import { getGoals, createGoal } from "@/lib/db";

export async function GET() {
  try {
    const goals = await getGoals();
    return NextResponse.json(goals);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudieron cargar las metas." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.goal_type || !body.measure || !body.target_value) {
      return NextResponse.json({ error: "Faltan campos requeridos." }, { status: 400 });
    }
    const goal = await createGoal({
      name: body.name,
      goal_type: body.goal_type,
      measure: body.measure,
      target_value: Number(body.target_value),
      category_id: body.category_id ? Number(body.category_id) : null,
      color: body.color || "#1F5C52",
      icon: body.icon || "target",
    });
    return NextResponse.json(goal, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "No se pudo crear la meta." }, { status: 500 });
  }
}

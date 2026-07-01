import { NextRequest, NextResponse } from "next/server";
import { getMonthSummary, getMonthlyTrend } from "@/lib/db";
import { currentMonth } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || currentMonth();
    const [summary, trend] = await Promise.all([getMonthSummary(month), getMonthlyTrend(6)]);
    return NextResponse.json({ ...summary, trend });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "No se pudo conectar a la base de datos. Revisa la variable POSTGRES_URL." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const phase = searchParams.get("phase");
  const week = searchParams.get("week");

  if (!phase || !week) {
    return NextResponse.json([]);
  }

  const { data, error } = await supabase
    .from("workouts")
    .select("id, day_number, workout_type, workout_data")
    .eq("user_id", USER_ID)
    .eq("phase_number", Number(phase))
    .eq("week_number", Number(week));

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

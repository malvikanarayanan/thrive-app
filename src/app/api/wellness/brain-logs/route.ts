import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range"); // "week" returns last 7 days

  if (range === "week") {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);

    const { data, error } = await supabase
      .from("brain_health_logs")
      .select("*")
      .eq("user_id", USER_ID)
      .gte("log_date", weekAgo.toISOString().slice(0, 10))
      .lte("log_date", today.toISOString().slice(0, 10))
      .order("log_date", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data);
  }

  // Default: return today's log
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("brain_health_logs")
    .select("*")
    .eq("user_id", USER_ID)
    .eq("log_date", date)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const date = body.log_date || new Date().toISOString().slice(0, 10);

  // Upsert
  const { data: existing } = await supabase
    .from("brain_health_logs")
    .select("id")
    .eq("user_id", USER_ID)
    .eq("log_date", date)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from("brain_health_logs")
      .update({
        resistance_training: body.resistance_training ?? false,
        meditated: body.meditated ?? false,
        omega3_food: body.omega3_food ?? false,
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from("brain_health_logs")
    .insert({
      user_id: USER_ID,
      log_date: date,
      resistance_training: body.resistance_training ?? false,
      meditated: body.meditated ?? false,
      omega3_food: body.omega3_food ?? false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

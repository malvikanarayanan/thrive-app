import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("hydration_logs")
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

  // Upsert: create or update today's log
  const { data: existing } = await supabase
    .from("hydration_logs")
    .select("id, oz_consumed")
    .eq("user_id", USER_ID)
    .eq("log_date", date)
    .maybeSingle();

  if (existing) {
    const newOz = (existing.oz_consumed || 0) + (body.add_oz || 0);
    const { data, error } = await supabase
      .from("hydration_logs")
      .update({
        oz_consumed: body.oz_consumed !== undefined ? body.oz_consumed : newOz,
        creatine_taken: body.creatine_taken ?? false,
        hit_target: (body.oz_consumed !== undefined ? body.oz_consumed : newOz) >= (body.target_oz || 80),
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data);
  }

  // Create new
  const oz = body.add_oz || body.oz_consumed || 0;
  const { data, error } = await supabase
    .from("hydration_logs")
    .insert({
      user_id: USER_ID,
      log_date: date,
      oz_consumed: oz,
      target_oz: body.target_oz || 80,
      creatine_taken: body.creatine_taken ?? false,
      hit_target: oz >= (body.target_oz || 80),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

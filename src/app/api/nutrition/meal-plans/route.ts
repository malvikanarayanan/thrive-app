import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabase
    .from("meal_plans")
    .select("*")
    .eq("user_id", USER_ID)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();

  // Deactivate old plans
  await supabase
    .from("meal_plans")
    .update({ is_active: false })
    .eq("user_id", USER_ID)
    .eq("is_active", true);

  const { data, error } = await supabase
    .from("meal_plans")
    .insert({ user_id: USER_ID, is_active: true, ...body })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

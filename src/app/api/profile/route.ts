import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", USER_ID)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function PUT(request: Request) {
  const updates = await request.json();

  // Remove fields that shouldn't be directly edited
  delete updates.user_id;
  delete updates.created_at;
  delete updates.updated_at;

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("user_id", USER_ID)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

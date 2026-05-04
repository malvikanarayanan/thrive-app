import { NextResponse } from "next/server";
import { supabase, USER_ID } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  // Fetch profile and recent workout logs in parallel
  const [profileRes, logsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "first_name, primary_goal, event_date, calorie_target, protein_target_g, water_target_oz, current_phase, current_week"
      )
      .eq("user_id", USER_ID)
      .single(),
    supabase
      .from("workout_logs")
      .select("completed_at")
      .eq("user_id", USER_ID)
      .eq("completed", true)
      .order("completed_at", { ascending: false })
      .limit(60),
  ]);

  if (profileRes.error) {
    return NextResponse.json(
      { error: profileRes.error.message },
      { status: 500 }
    );
  }

  // Calculate streak: count consecutive days with a workout log
  let streak = 0;
  if (logsRes.data && logsRes.data.length > 0) {
    const logDates = new Set(
      logsRes.data.map((log: { completed_at: string }) =>
        log.completed_at ? log.completed_at.slice(0, 10) : null
      ).filter(Boolean)
    );

    const today = new Date();
    // Start checking from today, then yesterday, etc.
    for (let i = 0; i < 60; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      if (logDates.has(dateStr)) {
        streak++;
      } else if (i === 0) {
        // If no workout today, that's okay — start checking from yesterday
        continue;
      } else {
        break;
      }
    }
  }

  return NextResponse.json({
    profile: profileRes.data,
    streak,
  });
}

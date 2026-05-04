import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { supabase, USER_ID } from "@/lib/supabase";
import {
  FITNESS_SYSTEM_PROMPT,
  buildWorkoutPrompt,
  buildActivityContext,
  ProfileSnapshot,
} from "@/lib/prompts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.json();
  const dayType = body.day_type || "resistance_a";
  const dayNumber: number | undefined = body.day_number; // 1-7 (Mon-Sun)
  const forceRegenerate = body.force_regenerate === true;

  // Fetch profile
  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", USER_ID)
    .single();

  if (profileErr || !profile) {
    return NextResponse.json(
      { error: "Could not load profile" },
      { status: 500 }
    );
  }

  const phase = profile.current_phase ?? 1;
  const week = profile.current_week ?? 1;

  // Check cache first (if day_number provided and not forcing regenerate)
  if (dayNumber && !forceRegenerate) {
    const { data: cached } = await supabase
      .from("workouts")
      .select("*")
      .eq("user_id", USER_ID)
      .eq("phase_number", phase)
      .eq("week_number", week)
      .eq("day_number", dayNumber)
      .maybeSingle();

    if (cached) {
      return NextResponse.json({
        id: cached.id,
        workout_data: cached.workout_data,
        phase_number: phase,
        week_number: week,
        day_number: dayNumber,
        workout_type: cached.workout_type,
        cached: true,
      });
    }
  }

  // Generate fresh workout
  const userPrompt = buildWorkoutPrompt(
    profile as ProfileSnapshot,
    phase,
    week,
    dayType
  );

  const activityContext = await buildActivityContext();

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      system: FITNESS_SYSTEM_PROMPT +
        "\n\n--- RECENT ACTIVITY CONTEXT ---\n" + activityContext +
        "\n\nUse this context to adjust the workout. If back pain is high (7+), reduce spinal loading and add extra mobility. If energy is low (3 or below), reduce volume by 20% and suggest lighter weights. If sleep is poor (3 or below), shorten the session. If the user skipped recent workouts, make this one engaging and achievable. Honor any user notes.",
      messages: [{ role: "user", content: userPrompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    const jsonStr = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    const workoutData = JSON.parse(jsonStr);

    // Save to cache if day_number provided
    let savedId: string | null = null;
    if (dayNumber) {
      // Delete any existing workout for this slot (for regenerate)
      if (forceRegenerate) {
        await supabase
          .from("workouts")
          .delete()
          .eq("user_id", USER_ID)
          .eq("phase_number", phase)
          .eq("week_number", week)
          .eq("day_number", dayNumber);
      }

      const { data: saved } = await supabase
        .from("workouts")
        .insert({
          user_id: USER_ID,
          phase_number: phase,
          week_number: week,
          day_number: dayNumber,
          workout_type: dayType,
          estimated_duration_min: workoutData.estimated_duration_min || 25,
          workout_data: workoutData,
        })
        .select("id")
        .single();

      savedId = saved?.id ?? null;
    }

    return NextResponse.json({
      id: savedId,
      workout_data: workoutData,
      phase_number: phase,
      week_number: week,
      day_number: dayNumber,
      workout_type: dayType,
      cached: false,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

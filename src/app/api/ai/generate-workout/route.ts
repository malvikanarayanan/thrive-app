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

    return NextResponse.json({
      workout_data: workoutData,
      phase_number: phase,
      week_number: week,
      workout_type: dayType,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { supabase, USER_ID } from "@/lib/supabase";
import { NUTRITION_SYSTEM_PROMPT, buildGroceryListPrompt } from "@/lib/prompts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  // Fetch active meal plan
  const { data: mealPlan, error: planErr } = await supabase
    .from("meal_plans")
    .select("*")
    .eq("user_id", USER_ID)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (planErr || !mealPlan || !mealPlan.plan_data?.days) {
    return NextResponse.json(
      { error: "No active meal plan found. Generate a meal plan first." },
      { status: 400 }
    );
  }

  // Fetch pantry items to exclude from grocery list
  const { data: pantryItems } = await supabase
    .from("pantry_items")
    .select("name, quantity, unit")
    .eq("user_id", USER_ID);

  const userPrompt = buildGroceryListPrompt(mealPlan.plan_data.days, pantryItems ?? []);

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 6000,
      system: NUTRITION_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    const jsonStr = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    const listData = JSON.parse(jsonStr);

    // Deactivate old lists
    await supabase
      .from("grocery_lists")
      .update({ is_active: false })
      .eq("user_id", USER_ID)
      .eq("is_active", true);

    // Save new list
    const { data: saved, error: saveErr } = await supabase
      .from("grocery_lists")
      .insert({
        user_id: USER_ID,
        meal_plan_id: mealPlan.id,
        week_start_date: mealPlan.week_start_date,
        is_active: true,
        estimated_total: listData.estimated_total || 0,
        list_data: listData,
      })
      .select()
      .single();

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    return NextResponse.json(saved);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

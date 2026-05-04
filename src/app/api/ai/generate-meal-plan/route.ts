import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { supabase, USER_ID } from "@/lib/supabase";
import {
  NUTRITION_SYSTEM_PROMPT,
  buildMealPlanPrompt,
  buildGroceryListPrompt,
  buildActivityContext,
  ProfileSnapshot,
} from "@/lib/prompts";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST() {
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

  const weekNumber = profile.current_week ?? 1;
  const userPrompt = buildMealPlanPrompt(profile as ProfileSnapshot, weekNumber);
  const activityContext = await buildActivityContext();

  try {
    // ── Step 1: Generate meal plan ─────────────────────
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 16000,
      system: NUTRITION_SYSTEM_PROMPT +
        "\n\n--- RECENT ACTIVITY CONTEXT ---\n" + activityContext +
        "\n\nUse this context to personalize the meal plan. If energy/mood is low, favor comfort foods and simpler prep. If the user didn't follow last week's plan, suggest simpler or more appealing meals. If hydration is low, include hydrating foods. Honor any user notes as high priority.",
      messages: [{ role: "user", content: userPrompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    if (!text) {
      return NextResponse.json({ error: "Empty response from AI" }, { status: 500 });
    }

    // Strip markdown fences
    let jsonStr = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();

    // If JSON was truncated, try to repair it
    if (message.stop_reason === "max_tokens") {
      // Find the last complete object by truncating to the last valid closing point
      // First, close any open string
      const lastQuote = jsonStr.lastIndexOf('"');
      const afterLastQuote = jsonStr.slice(lastQuote + 1);
      if ((afterLastQuote.match(/"/g) || []).length % 2 !== 0) {
        jsonStr = jsonStr.slice(0, lastQuote + 1);
      }

      // Remove trailing partial content (anything after the last complete value)
      jsonStr = jsonStr.replace(/,\s*$/, "");  // trailing comma
      jsonStr = jsonStr.replace(/,\s*"[^"]*$/, ""); // trailing incomplete key
      jsonStr = jsonStr.replace(/:\s*$/, ': null'); // trailing colon with no value

      // Close unclosed structures
      let braces = 0, brackets = 0;
      let inString = false;
      for (let i = 0; i < jsonStr.length; i++) {
        const ch = jsonStr[i];
        if (ch === '"' && (i === 0 || jsonStr[i-1] !== '\\')) inString = !inString;
        if (inString) continue;
        if (ch === "{") braces++;
        if (ch === "}") braces--;
        if (ch === "[") brackets++;
        if (ch === "]") brackets--;
      }
      while (brackets > 0) { jsonStr += "]"; brackets--; }
      while (braces > 0) { jsonStr += "}"; braces--; }
    }

    let planData;
    try {
      planData = JSON.parse(jsonStr);
    } catch {
      const snippet = jsonStr.slice(0, 200) + "...";
      return NextResponse.json(
        { error: `Failed to parse AI response as JSON. Stop reason: ${message.stop_reason}. Preview: ${snippet}` },
        { status: 500 }
      );
    }

    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));
    const weekStart = monday.toISOString().slice(0, 10);

    // Deactivate old plans
    await supabase
      .from("meal_plans")
      .update({ is_active: false })
      .eq("user_id", USER_ID)
      .eq("is_active", true);

    // Save meal plan
    const { data: savedPlan, error: saveErr } = await supabase
      .from("meal_plans")
      .insert({
        user_id: USER_ID,
        week_start_date: weekStart,
        week_number: weekNumber,
        is_active: true,
        plan_data: planData,
        preferences_used: {
          diet: profile.diet_type,
          calories: profile.calorie_target,
          protein: profile.protein_target_g,
          budget: profile.weekly_budget,
        },
        ai_prompt_used: "nutrition_v1",
      })
      .select()
      .single();

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    // ── Step 2: Auto-generate grocery list ─────────────
    let groceryError: string | null = null;
    try {
      if (planData.days && planData.days.length > 0) {
        const groceryPrompt = buildGroceryListPrompt(planData.days);
        const groceryMsg = await anthropic.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 8000,
          system: NUTRITION_SYSTEM_PROMPT,
          messages: [{ role: "user", content: groceryPrompt }],
        });

        const groceryText =
          groceryMsg.content[0].type === "text" ? groceryMsg.content[0].text : "";
        let groceryJson = groceryText
          .replace(/```json?\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();

        // Repair truncated JSON if needed
        if (groceryMsg.stop_reason === "max_tokens") {
          let braces = 0, brackets = 0;
          for (const ch of groceryJson) {
            if (ch === "{") braces++;
            if (ch === "}") braces--;
            if (ch === "[") brackets++;
            if (ch === "]") brackets--;
          }
          while (brackets > 0) { groceryJson += "]"; brackets--; }
          while (braces > 0) { groceryJson += "}"; braces--; }
        }

        const listData = JSON.parse(groceryJson);

        // Deactivate old lists
        await supabase
          .from("grocery_lists")
          .update({ is_active: false })
          .eq("user_id", USER_ID)
          .eq("is_active", true);

        await supabase.from("grocery_lists").insert({
          user_id: USER_ID,
          meal_plan_id: savedPlan.id,
          week_start_date: weekStart,
          is_active: true,
          estimated_total: listData.estimated_total || 0,
          list_data: listData,
        });
      }
    } catch (e) {
      groceryError =
        e instanceof Error ? e.message : "Grocery list generation failed";
    }

    return NextResponse.json({
      ...savedPlan,
      grocery_generated: !groceryError,
      grocery_error: groceryError,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

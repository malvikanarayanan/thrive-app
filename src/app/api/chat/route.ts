import { supabase, USER_ID } from "@/lib/supabase";
import { NUTRITION_SYSTEM_PROMPT, FITNESS_SYSTEM_PROMPT, buildActivityContext } from "@/lib/prompts";
import Anthropic from "@anthropic-ai/sdk";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request: Request) {
  const body = await request.json();
  const {
    module,
    messages,
    session_id,
  }: {
    module: "nutrition" | "fitness";
    messages: { role: "user" | "assistant"; content: string }[];
    session_id: string;
  } = body;

  // Load profile for context
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", USER_ID)
    .single();

  const profileContext = profile
    ? `\n\nCurrent user profile:\n- Name: ${profile.first_name}\n- Age: ${profile.age}, Gender: ${profile.gender}\n- Height: ${profile.height_cm}cm, Weight: ${profile.weight_kg}kg\n- Primary goal: ${profile.primary_goal}\n- Event date: ${profile.event_date}\n- Diet: ${profile.diet_type}\n- Cooking style: ${profile.cooking_style}\n- Budget: ${profile.weekly_budget}\n- Fitness level: ${profile.fitness_level}\n- Equipment: ${(profile.equipment || []).join(", ")}\n- Workout days/week: ${profile.workout_days_per_week}\n- Session length: ${profile.session_length}\n- Injuries: ${(profile.injuries || []).join(", ") || "None"}\n- Supplements: ${profile.current_supplements || "None"}\n- Calorie target: ${profile.calorie_target} cal\n- Protein: ${profile.protein_target_g}g, Carbs: ${profile.carb_target_g}g, Fat: ${profile.fat_target_g}g\n- Water target: ${profile.water_target_oz}oz\n- Phase: ${profile.current_phase}, Week: ${profile.current_week}\n- Secondary goals: ${(profile.secondary_goals || []).join(", ")}`
    : "";

  const activityContext = await buildActivityContext();

  const systemPrompt =
    (module === "nutrition" ? NUTRITION_SYSTEM_PROMPT : FITNESS_SYSTEM_PROMPT) +
    profileContext +
    "\n\n--- RECENT ACTIVITY CONTEXT ---\n" + activityContext +
    "\n\nUse activity context to give truly personalized advice. Reference specific data when relevant (e.g., 'I see your energy was 4/10 this week...'). Treat user notes as high-priority." +
    "\n\nRespond conversationally but concisely. Use markdown for formatting when helpful. Always explain the WHY behind recommendations.";

  const lastUserMsg = messages[messages.length - 1];

  // Use the Anthropic streaming API with event callbacks
  const stream = anthropic.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system: systemPrompt,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });

  const encoder = new TextEncoder();
  let fullResponse = "";

  // Use a TransformStream so we can pipe and also capture the full text
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();

  // Process stream in background
  (async () => {
    try {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          const text = event.delta.text;
          fullResponse += text;
          await writer.write(
            encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
          );
        }
      }

      // Save to database before closing the stream
      if (lastUserMsg?.content) {
        const { error: e1 } = await supabase.from("ai_chat_history").insert({
          user_id: USER_ID,
          module,
          session_id,
          role: "user",
          content: lastUserMsg.content,
        });
        if (e1) console.error("Chat save user error:", e1.message);
      }
      if (fullResponse) {
        const { error: e2 } = await supabase.from("ai_chat_history").insert({
          user_id: USER_ID,
          module,
          session_id,
          role: "assistant",
          content: fullResponse,
        });
        if (e2) console.error("Chat save assistant error:", e2.message);
      }

      await writer.write(encoder.encode("data: [DONE]\n\n"));
      await writer.close();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Stream failed";
      try {
        await writer.write(
          encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`)
        );
        await writer.close();
      } catch {
        // writer may already be closed
      }
    }
  })();

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

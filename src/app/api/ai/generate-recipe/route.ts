import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const body = await request.json();
  const { meal_name, ingredients } = body;

  if (!meal_name) {
    return NextResponse.json({ error: "meal_name required" }, { status: 400 });
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: `Give me a simple, tasty recipe for "${meal_name}" for 2-4 people.
Ingredients available: ${(ingredients || []).join(", ")}.

Respond with ONLY valid JSON, no markdown, no code fences:
{"steps":["Step 1...","Step 2..."],"cook_time_min":15,"tips":"One helpful tip"}

Keep it to 4-7 steps. Simple and clear — not restaurant-level complexity. Include quantities for 2-4 servings in each step.`,
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    const jsonStr = text
      .replace(/```json?\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const recipe = JSON.parse(jsonStr);

    return NextResponse.json(recipe);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Recipe generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

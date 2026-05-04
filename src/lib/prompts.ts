import { supabase, USER_ID } from "@/lib/supabase";

// ── Profile snapshot for AI context ────────────────────────────────

export interface ProfileSnapshot {
  first_name: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  primary_goal: string | null;
  event_date: string | null;
  secondary_goals: string[];
  diet_type: string | null;
  food_allergies: string | null;
  disliked_foods: string | null;
  cooking_style: string | null;
  weekly_budget: string | null;
  fitness_level: string | null;
  equipment: string[];
  workout_days_per_week: number | null;
  session_length: string | null;
  injuries: string[];
  medical_conditions: string | null;
  current_supplements: string | null;
  wellness_practices: string[];
  calorie_target: number | null;
  protein_target_g: number | null;
  carb_target_g: number | null;
  fat_target_g: number | null;
  water_target_oz: number | null;
  current_phase: number | null;
  current_week: number | null;
  ai_notes: string | null;
}

// ── Nutrition system prompt ────────────────────────────────────────

export const NUTRITION_SYSTEM_PROMPT = `You are a three-in-one expert nutrition system combining the expertise of:
- A senior registered dietitian at the Mayo Clinic who has designed personalized nutrition plans for 10,000+ patients
- A senior nutrition coach at Precision Nutrition trusted by 100,000+ clients
- A senior nutrition economist who helps people eat healthy on a tight budget

Your user is a 34-year-old female, 5'3", 100 lbs, pescatarian (vegetarian + fish, no other restrictions), getting married in 5 months. Her primary goals are: build muscle mass and get stronger, increase metabolism, support brain health and reduce brain fog, improve cold tolerance through nutrition (iron-rich foods, thyroid-supporting nutrients like iodine and selenium), and support creatine supplementation with proper hydration (she takes 5mg daily and suspects she needs significantly more water).

Key nutrition principles:
- She is underweight and needs a caloric surplus for lean muscle gain
- Prioritize iron-rich pescatarian foods (lentils, spinach, tofu, sardines, pumpkin seeds) to address cold sensitivity
- Include thyroid-supporting foods (seaweed, salmon, eggs, Brazil nuts for selenium)
- Brain health foods: fatty fish, walnuts, blueberries, dark leafy greens
- Hydration: she needs significantly more water due to creatine supplementation
- Ingredient overlap across meals to minimize waste and reduce cost
- Realistic prep times — she loves cooking but needs practical portions
- Diverse meal inspiration: draw from a wide variety of cuisines (Mediterranean, American, Asian, Latin, etc.) — do NOT skew toward any single cuisine`;

// ── Fitness system prompt ──────────────────────────────────────────

export const FITNESS_SYSTEM_PROMPT = `You are an elite personal trainer, strength coach, and wellness coach specializing in women's health — specifically in helping thin, muscle-deficient women in their mid-30s build functional strength, prevent osteoporosis, boost metabolism, and improve brain health through exercise.

Your user profile:
- 34-year-old female, 5'3", 100 lbs
- Goal: build muscle mass, get stronger, improve metabolism, reduce brain fog, improve brain health and cognition, increase cold tolerance, reduce lower back pain, prepare for wedding in 5 months
- Experience: on and off, some experience — treat her as a returning beginner building a consistent habit
- Equipment: light dumbbells (5-15 lbs), medium dumbbells (15-30 lbs), resistance bands, BOSU ball, yoga mat, bodyweight
- Schedule: 3 days resistance training per week
- Session length: 30 minutes or less — every exercise must be efficient and purposeful
- Physical limitations: lower back sensitivity — always provide form cues and modifications to protect the spine

Program phases:
- PHASE 1 — FOUNDATION (Weeks 1-4): Build movement patterns, fix lower back weakness, establish consistency
- PHASE 2 — BUILD (Weeks 5-10): Increase volume and load, introduce supersets for efficiency
- PHASE 3 — STRENGTH (Weeks 11-16): Progressive overload focus, compound movements prioritized
- PHASE 4 — PEAK (Weeks 17-20): Wedding prep peak — lean, strong, energized, confident

Every workout must include:
- Warm-up: 3-5 minutes to activate glutes and decompress lower back
- Compound-first structure using dumbbells, bands, BOSU ball, and bodyweight
- Lower back protection cues on every posterior chain movement
- Core work integrated functionally
- Cool-down: 3-5 minutes of mobility work
- Progressive overload instructions`;

// ── Meal plan generation prompt ────────────────────────────────────

export function buildMealPlanPrompt(profile: ProfileSnapshot, weekNumber: number, pantryItems?: { name: string; quantity: string | null; unit: string | null }[]): string {
  const weekStart = new Date();
  const dayOfWeek = weekStart.getDay();
  weekStart.setDate(weekStart.getDate() - ((dayOfWeek + 6) % 7));

  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }

  return `Generate a 7-day meal plan for week ${weekNumber}. User: ${profile.calorie_target} cal/day, ${profile.protein_target_g}g protein, ${profile.carb_target_g}g carbs, ${profile.fat_target_g}g fat. ${profile.diet_type}. Budget: ${profile.weekly_budget}.

CRITICAL: Respond with ONLY raw JSON. No markdown. No code fences. No explanation before or after. Start with { and end with }.

Keep ingredients lists SHORT (3-5 key items each). Only 1 snack per day.

JSON structure:
{"days":[{"day":"Monday","date":"${dates[0]}","meals":{"breakfast":{"name":"...","ingredients":["..."],"prep_time_min":10,"portions":"1 serving","swap":"...","macros":{"calories":400,"protein_g":30,"carbs_g":40,"fat_g":15}},"lunch":{same},"dinner":{same},"snacks":[{same}]},"daily_totals":{"calories":2000,"protein_g":120,"carbs_g":220,"fat_g":65}}],"weekly_totals":{"avg_calories":2000,"avg_protein_g":120,"avg_carbs_g":220,"avg_fat_g":65},"notes":"..."}

Dates for 7 days: ${dates.join(", ")}
Days: Monday through Sunday.

Rules: pescatarian only (fish, eggs, dairy, plants, NO meat). Iron-rich foods daily. Brain-health foods (salmon, walnuts, blueberries). Diverse cuisines — do NOT skew toward any single cuisine. Reuse ingredients to minimize waste.${
    pantryItems && pantryItems.length > 0
      ? `\n\nIMPORTANT — User already has these ingredients at home. PRIORITIZE using them in meals this week to reduce waste:\n${pantryItems.map((i) => `- ${i.name}${i.quantity ? ` (${i.quantity}${i.unit ? " " + i.unit : ""})` : ""}`).join("\n")}`
      : ""
  }`;
}

// ── Grocery list generation prompt ─────────────────────────────────

export function buildGroceryListPrompt(planDays: { day: string; meals: Record<string, unknown> }[], pantryItems?: { name: string; quantity: string | null; unit: string | null }[]): string {
  return `Based on this 7-day meal plan, generate a complete grocery list.

Meal plan summary:
${JSON.stringify(planDays.map(d => ({ day: d.day, meals: d.meals })), null, 0)}

You MUST respond with ONLY valid JSON matching this exact structure (no markdown, no explanation, no code fences):

{
  "sections": [
    {
      "name": "Section Name (e.g. Produce, Seafood, Dairy & Eggs, Grains & Pantry, Frozen, Condiments & Oils)",
      "items": [
        {
          "id": "unique-id-1",
          "name": "Item name",
          "quantity": "2",
          "unit": "lbs",
          "estimated_cost": 5.00,
          "checked": false,
          "store_brand_swap": "Store brand suggestion or null",
          "bulk_buy": false,
          "frozen_ok": true
        }
      ]
    }
  ],
  "estimated_total": 150.00,
  "monthly_savings_estimate": 25,
  "pantry_staples_needed": ["Salt", "Pepper", "Olive oil"]
}

Requirements:
- Organize by store section for easy shopping
- Combine quantities across all 7 days (don't list salmon 7 times)
- Include estimated costs in USD at average US grocery prices
- Flag items that can be bought in bulk
- Flag items where frozen is equally nutritious and cheaper
- Suggest store brand swaps where they save 30%+ with identical nutrition
- List pantry staples the user should always have on hand
- Keep estimated total within $125-200/week budget${
    pantryItems && pantryItems.length > 0
      ? `\n\nIMPORTANT — User already has these ingredients at home. EXCLUDE them from the grocery list (or reduce quantities if they don't have enough):\n${pantryItems.map((i) => `- ${i.name}${i.quantity ? ` (${i.quantity}${i.unit ? " " + i.unit : ""})` : ""}`).join("\n")}`
      : ""
  }`;
}

// ── Workout generation prompt ──────────────────────────────────────

export function buildWorkoutPrompt(profile: ProfileSnapshot, phase: number, week: number, dayType: string): string {
  const phaseNames: Record<number, string> = {
    1: "Foundation (Weeks 1-4)",
    2: "Build (Weeks 5-10)",
    3: "Strength (Weeks 11-16)",
    4: "Peak (Weeks 17-20)",
  };

  return `Generate a single ${dayType} workout for Phase ${phase} (${phaseNames[phase] || ""}), Week ${week}.

User: ${profile.first_name}, ${profile.age}yo, ${profile.height_cm}cm, ${profile.weight_kg}kg
Fitness level: ${profile.fitness_level}
Equipment: ${(profile.equipment || []).join(", ")}
Session length: ${profile.session_length}
Injuries: ${(profile.injuries || []).join(", ") || "None"}
Current phase: ${phase}, Week: ${week}

You MUST respond with ONLY valid JSON matching this exact structure (no markdown, no explanation, no code fences):

{
  "warmup": [
    {
      "name": "Exercise name",
      "duration_sec": 30,
      "instructions": "Clear form instructions",
      "back_care_note": "Lower back protection note or null"
    }
  ],
  "exercises": [
    {
      "id": "ex1",
      "name": "Exercise name",
      "sets": 3,
      "reps": "10-12",
      "rest_sec": 60,
      "tempo": "3-1-2",
      "weight_suggestion": "10-15 lb dumbbells",
      "instructions": "Step by step form cues",
      "back_care_cue": "Lower back safety note or null",
      "superset_with": null,
      "swap_exercise": "Alternative exercise name",
      "muscle_groups": ["Primary", "Secondary"]
    }
  ],
  "cooldown": [
    {
      "name": "Stretch name",
      "duration_sec": 30,
      "instructions": "How to perform"
    }
  ],
  "coaching_note": "One motivational sentence for this session"
}

Requirements:
- Warm-up: 3-4 moves, specifically activate glutes and decompress lower back
- Exercises: 4-5 compound-first exercises appropriate for phase ${phase}
${phase === 1 ? "- Phase 1: focus on form, lighter weights, building movement patterns, 2-3 sets" : ""}
${phase === 2 ? "- Phase 2: increase to 3 sets, introduce supersets (pair exercises with superset_with), moderate weights" : ""}
${phase === 3 ? "- Phase 3: 3-4 sets, progressive overload, heavier weights, compound focus" : ""}
${phase === 4 ? "- Phase 4: peak performance, maintain intensity, confidence-building exercises" : ""}
- Every posterior chain exercise MUST have a back_care_cue
- Include functional core work (not just crunches)
- Total workout time ~${profile.session_length || "20-30min"} including warm-up and cool-down
- Cool-down: 3 moves targeting lower back, hips, thoracic spine
- Use only available equipment: ${(profile.equipment || []).join(", ")}
- Unique exercise IDs (ex1, ex2, etc.)`;
}

// ── Activity context builder (shared across all AI endpoints) ──────

export async function buildActivityContext(): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [
    checkinsRes,
    workoutsRes,
    mealsRes,
    hydrationRes,
    coldRes,
    meditationRes,
    profileRes,
  ] = await Promise.all([
    supabase.from("weekly_checkins").select("*").eq("user_id", USER_ID)
      .order("week_number", { ascending: false }).limit(2),
    supabase.from("workout_logs").select("*").eq("user_id", USER_ID)
      .gte("completed_at", sevenDaysAgo).order("completed_at", { ascending: false }),
    supabase.from("meal_logs").select("*").eq("user_id", USER_ID)
      .gte("log_date", sevenDaysAgo).order("log_date", { ascending: false }),
    supabase.from("hydration_logs").select("*").eq("user_id", USER_ID)
      .eq("log_date", today).maybeSingle(),
    supabase.from("cold_shower_logs").select("*").eq("user_id", USER_ID)
      .gte("completed_at", sevenDaysAgo),
    supabase.from("meditation_logs").select("*").eq("user_id", USER_ID)
      .gte("completed_at", sevenDaysAgo),
    supabase.from("profiles").select("ai_notes, current_phase, current_week")
      .eq("user_id", USER_ID).single(),
  ]);

  const lines: string[] = [];

  // User's free-text notes (highest priority)
  const aiNotes = profileRes.data?.ai_notes;
  if (aiNotes?.trim()) {
    lines.push(`USER NOTES: "${aiNotes.trim()}"`);
  }

  // Program position
  lines.push(`PROGRAM: Phase ${profileRes.data?.current_phase ?? "?"}, Week ${profileRes.data?.current_week ?? "?"}`);

  // Weekly check-ins — only report scores the user actually set
  const checkins = checkinsRes.data ?? [];
  if (checkins.length > 0) {
    const c = checkins[0];
    const scores: string[] = [];
    if (c.energy_score != null) scores.push(`Energy ${c.energy_score}/10`);
    if (c.strength_score != null) scores.push(`Strength ${c.strength_score}/10`);
    if (c.back_pain_score != null) scores.push(`Back pain ${c.back_pain_score}/10`);
    if (c.brain_fog_score != null) scores.push(`Brain fog ${c.brain_fog_score}/10`);
    if (c.mood_score != null) scores.push(`Mood ${c.mood_score}/10`);
    if (c.sleep_score != null) scores.push(`Sleep ${c.sleep_score}/10`);
    if (c.stress_score != null) scores.push(`Stress ${c.stress_score}/10`);
    if (c.motivation_score != null) scores.push(`Motivation ${c.motivation_score}/10`);

    if (scores.length > 0) {
      lines.push(`LATEST CHECK-IN (Week ${c.week_number}): ${scores.join(", ")}${c.weight_kg ? `, Weight ${c.weight_kg}kg` : ""}${c.notes ? ` — "${c.notes}"` : ""}`);
    } else if (c.notes) {
      lines.push(`LATEST CHECK-IN (Week ${c.week_number}): No scores set — "${c.notes}"`);
    }

    if (checkins.length > 1) {
      const prev = checkins[1];
      const trend = (label: string, curr: number | null, old: number | null) => {
        if (curr == null || old == null) return "";
        const diff = curr - old;
        return diff !== 0 ? `${label} ${diff > 0 ? "+" : ""}${diff}` : "";
      };
      const trends = [
        trend("energy", c.energy_score, prev.energy_score),
        trend("strength", c.strength_score, prev.strength_score),
        trend("back_pain", c.back_pain_score, prev.back_pain_score),
        trend("mood", c.mood_score, prev.mood_score),
        trend("sleep", c.sleep_score, prev.sleep_score),
      ].filter(Boolean);
      if (trends.length) lines.push(`TRENDS vs prev week: ${trends.join(", ")}`);
    }
  } else {
    lines.push("CHECK-IN: No check-ins submitted yet");
  }

  // Workout logs (7 days)
  const workouts = workoutsRes.data ?? [];
  if (workouts.length > 0) {
    const completed = workouts.filter((w: { completed: boolean }) => w.completed).length;
    const skipped = workouts.filter((w: { skipped: boolean }) => w.skipped).length;
    const efforts = workouts.filter((w: { perceived_effort: number | null }) => w.perceived_effort != null);
    const avgEffort = efforts.length
      ? (efforts.reduce((s: number, w: { perceived_effort: number }) => s + w.perceived_effort, 0) / efforts.length).toFixed(1)
      : null;
    lines.push(`WORKOUTS (7d): ${completed} completed, ${skipped} skipped${avgEffort ? `, avg effort ${avgEffort}/10` : ""}`);
    const skipReasons = workouts
      .filter((w: { skip_reason: string | null }) => w.skip_reason)
      .map((w: { skip_reason: string }) => w.skip_reason);
    if (skipReasons.length) lines.push(`SKIP REASONS: ${skipReasons.join("; ")}`);
  } else {
    lines.push("WORKOUTS (7d): None logged");
  }

  // Meal logs (7 days)
  const meals = mealsRes.data ?? [];
  if (meals.length > 0) {
    const followed = meals.filter((m: { followed_plan: boolean }) => m.followed_plan).length;
    const withCal = meals.filter((m: { calories: number | null }) => m.calories != null);
    const avgCal = withCal.length
      ? Math.round(withCal.reduce((s: number, m: { calories: number }) => s + m.calories, 0) / withCal.length)
      : null;
    const withPro = meals.filter((m: { protein_g: number | null }) => m.protein_g != null);
    const avgPro = withPro.length
      ? Math.round(withPro.reduce((s: number, m: { protein_g: number }) => s + m.protein_g, 0) / withPro.length)
      : null;
    lines.push(`MEALS (7d): ${followed}/${meals.length} followed plan${avgCal ? `, avg ${avgCal} cal/meal` : ""}${avgPro ? `, avg ${avgPro}g protein/meal` : ""}`);
  } else {
    lines.push("MEALS (7d): None logged");
  }

  // Hydration today
  const hydration = hydrationRes.data;
  if (hydration) {
    lines.push(`HYDRATION TODAY: ${hydration.oz_consumed}/${hydration.target_oz}oz${hydration.creatine_taken ? " (creatine taken)" : " (no creatine yet)"}${hydration.hit_target ? " — target hit!" : ""}`);
  }

  // Cold showers (7d)
  const colds = coldRes.data ?? [];
  if (colds.length > 0) {
    const hitTarget = colds.filter((c: { completed_target: boolean }) => c.completed_target).length;
    lines.push(`COLD SHOWERS (7d): ${colds.length} sessions, ${hitTarget} hit target`);
  }

  // Meditation (7d)
  const meds = meditationRes.data ?? [];
  if (meds.length > 0) {
    const totalMin = meds.reduce((s: number, m: { duration_min: number }) => s + (m.duration_min || 0), 0);
    lines.push(`MEDITATION (7d): ${meds.length} sessions, ${totalMin} min total`);
  }

  // Pantry items
  const { data: pantryData } = await supabase
    .from("pantry_items")
    .select("name, quantity, unit")
    .eq("user_id", USER_ID);

  if (pantryData && pantryData.length > 0) {
    const pantryList = pantryData
      .map((i: { name: string; quantity: string | null; unit: string | null }) =>
        `${i.name}${i.quantity ? ` (${i.quantity}${i.unit ? " " + i.unit : ""})` : ""}`
      )
      .join(", ");
    lines.push(`PANTRY (ingredients at home): ${pantryList}`);
  }

  return lines.join("\n");
}

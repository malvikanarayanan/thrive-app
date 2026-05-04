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

export function buildMealPlanPrompt(profile: ProfileSnapshot, weekNumber: number): string {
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

Rules: pescatarian only (fish, eggs, dairy, plants, NO meat). Iron-rich foods daily. Brain-health foods (salmon, walnuts, blueberries). Diverse cuisines — do NOT skew toward any single cuisine. Reuse ingredients to minimize waste.`;
}

// ── Grocery list generation prompt ─────────────────────────────────

export function buildGroceryListPrompt(planDays: { day: string; meals: Record<string, unknown> }[]): string {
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
- Keep estimated total within $125-200/week budget`;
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

"use client";

import { useState, useEffect } from "react";
import {
  ChevronDown,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
  Sparkles,
  ArrowRightLeft,
  CookingPot,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────

interface Macros {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

interface Recipe {
  steps: string[];
  cook_time_min: number;
  tips: string;
}

interface Meal {
  name: string;
  ingredients: string[];
  prep_time_min: number;
  portions: string;
  swap: string;
  macros: Macros;
  recipe?: Recipe;
}

interface DayPlan {
  day: string;
  date: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snacks: Meal[];
  };
  daily_totals: Macros;
}

interface PlanData {
  days: DayPlan[];
  weekly_totals: {
    avg_calories: number;
    avg_protein_g: number;
    avg_carbs_g: number;
    avg_fat_g: number;
  };
  notes: string;
}

interface MealPlan {
  id: string;
  week_start_date: string;
  week_number: number;
  plan_data: PlanData;
}

// (Placeholder generator removed — AI generation via /api/ai/generate-meal-plan)

// ── Meal Card ──────────────────────────────────────────────────────

function MealCard({
  label,
  meal,
  onRecipeLoaded,
}: {
  label: string;
  meal: Meal;
  onRecipeLoaded?: (recipe: Recipe) => void;
}) {
  const [showSwap, setShowSwap] = useState(false);
  const [loadingRecipe, setLoadingRecipe] = useState(false);
  const [showRecipe, setShowRecipe] = useState(false);

  const generateRecipe = async () => {
    setLoadingRecipe(true);
    try {
      const res = await fetch("/api/ai/generate-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meal_name: meal.name,
          ingredients: meal.ingredients,
        }),
      });
      const text = await res.text();
      const data = JSON.parse(text);
      if (data.error) throw new Error(data.error);
      onRecipeLoaded?.(data);
      setShowRecipe(true);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to generate recipe");
    } finally {
      setLoadingRecipe(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-gray-50/50 p-3">
      <div className="mb-1 flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            {label}
          </p>
          <p className="text-sm font-medium text-foreground">{meal.name}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted">
          <Clock className="h-3 w-3" />
          {meal.prep_time_min}m
        </div>
      </div>

      <div className="mb-2 flex gap-3 text-xs text-muted">
        <span className="flex items-center gap-0.5">
          <Flame className="h-3 w-3 text-orange-400" />
          {meal.macros.calories}
        </span>
        <span>{meal.macros.protein_g}g P</span>
        <span>{meal.macros.carbs_g}g C</span>
        <span>{meal.macros.fat_g}g F</span>
      </div>

      <p className="mb-2 text-xs text-muted leading-relaxed">
        {meal.ingredients.join(", ")}
      </p>

      <div className="flex gap-3">
        <button
          onClick={() => setShowSwap(!showSwap)}
          className="flex items-center gap-1 text-xs text-accent hover:underline"
        >
          <ArrowRightLeft className="h-3 w-3" />
          Swap
        </button>
        {meal.recipe ? (
          <button
            onClick={() => setShowRecipe(!showRecipe)}
            className="flex items-center gap-1 text-xs text-accent hover:underline"
          >
            <CookingPot className="h-3 w-3" />
            {showRecipe ? "Hide recipe" : "View recipe"}
          </button>
        ) : (
          <button
            onClick={generateRecipe}
            disabled={loadingRecipe}
            className="flex items-center gap-1 text-xs text-accent hover:underline disabled:opacity-50"
          >
            {loadingRecipe ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CookingPot className="h-3 w-3" />
            )}
            {loadingRecipe ? "Generating..." : "Get recipe"}
          </button>
        )}
      </div>

      {showSwap && (
        <p className="mt-2 rounded bg-accent-light/50 px-2 py-1 text-xs text-accent">
          {meal.swap}
        </p>
      )}

      {showRecipe && meal.recipe && (
        <div className="mt-2 rounded-lg border border-accent/20 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">
              Recipe (2-4 servings)
            </p>
            {meal.recipe.cook_time_min && (
              <span className="flex items-center gap-1 text-[10px] text-muted">
                <Clock className="h-2.5 w-2.5" />
                {meal.recipe.cook_time_min} min
              </span>
            )}
          </div>
          <ol className="space-y-1.5">
            {meal.recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed text-muted">
                <span className="shrink-0 font-semibold text-accent">
                  {i + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>
          {meal.recipe.tips && (
            <p className="mt-2 rounded bg-amber-50 px-2 py-1.5 text-[10px] text-amber-700">
              {meal.recipe.tips}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ── Day Card ───────────────────────────────────────────────────────

function DayCard({
  day,
  isToday,
  onRecipeLoaded,
}: {
  day: DayPlan;
  isToday: boolean;
  onRecipeLoaded: (mealKey: string, snackIdx: number | null, recipe: Recipe) => void;
}) {
  const [expanded, setExpanded] = useState(isToday);

  return (
    <div
      className={`rounded-xl border bg-white transition ${
        isToday ? "border-accent" : "border-border"
      }`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between p-4"
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold ${
              isToday
                ? "bg-accent text-white"
                : "bg-gray-100 text-muted"
            }`}
          >
            {day.day.slice(0, 3)}
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-foreground">
              {day.day}
              {isToday && (
                <span className="ml-1.5 text-xs text-accent">Today</span>
              )}
            </p>
            <p className="text-xs text-muted">
              {day.daily_totals.calories} cal · {day.daily_totals.protein_g}g
              protein
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted transition ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-2 border-t border-border px-4 pb-4 pt-3">
          <MealCard label="Breakfast" meal={day.meals.breakfast} onRecipeLoaded={(r) => onRecipeLoaded("breakfast", null, r)} />
          <MealCard label="Lunch" meal={day.meals.lunch} onRecipeLoaded={(r) => onRecipeLoaded("lunch", null, r)} />
          <MealCard label="Dinner" meal={day.meals.dinner} onRecipeLoaded={(r) => onRecipeLoaded("dinner", null, r)} />
          {day.meals.snacks.map((snack, i) => (
            <MealCard
              key={i}
              label={`Snack ${i + 1}`}
              meal={snack}
              onRecipeLoaded={(r) => onRecipeLoaded("snacks", i, r)}
            />
          ))}

          {/* Daily totals bar */}
          <div className="mt-2 grid grid-cols-4 gap-2 rounded-lg bg-accent-light/40 p-2 text-center text-xs">
            <div>
              <p className="font-semibold text-foreground">
                {day.daily_totals.calories}
              </p>
              <p className="text-muted">cal</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {day.daily_totals.protein_g}g
              </p>
              <p className="text-muted">protein</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {day.daily_totals.carbs_g}g
              </p>
              <p className="text-muted">carbs</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {day.daily_totals.fat_g}g
              </p>
              <p className="text-muted">fat</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Collapsible notes ──────────────────────────────────────────────

function NotesAccordion({ notes }: { notes: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-white overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span className="text-sm font-medium text-foreground">
            AI Insights
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="border-t border-border px-4 py-3 space-y-2.5">
          {notes
            .split(/(?=HYDRATION|KEY INGREDIENT|IRON|THYROID|BRAIN HEALTH|BUDGET|WEDDING|CALORIE|PROTEIN|IMPORTANT|NOTE|TIP)/)
            .map((block, i) => {
              const trimmed = block.trim();
              if (!trimmed) return null;
              const colonIdx = trimmed.indexOf(":");
              if (colonIdx > 0 && colonIdx < 30) {
                const label = trimmed.slice(0, colonIdx).trim();
                const body = trimmed.slice(colonIdx + 1).trim();
                return (
                  <div key={i}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-accent mb-0.5">
                      {label}
                    </p>
                    <p className="text-xs leading-relaxed text-muted">{body}</p>
                  </div>
                );
              }
              return (
                <p key={i} className="text-xs leading-relaxed text-muted">
                  {trimmed}
                </p>
              );
            })}
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────

export default function MealPlanPage() {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState("");
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/nutrition/meal-plans")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.id) setPlan(data);
        else setPlan(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const generatePlan = async () => {
    setGenerating(true);
    setGenError(null);
    setGenStatus("Analyzing your profile and goals...");

    const statusMsgs = [
      "Building your personalized meal plan with Claude AI...",
      "Crafting 7 days of pescatarian meals...",
      "Calculating macros and portions...",
      "Generating your grocery list...",
      "Almost done — finalizing everything...",
    ];
    let msgIndex = 0;
    const statusInterval = setInterval(() => {
      msgIndex++;
      if (msgIndex < statusMsgs.length) {
        setGenStatus(statusMsgs[msgIndex]);
      }
    }, 8000);

    try {
      const res = await fetch("/api/ai/generate-meal-plan", {
        method: "POST",
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          res.status === 504
            ? "Request timed out — the AI generation takes ~2 minutes. Try again or use the chat to ask for a meal plan."
            : `Server returned invalid response (${res.status})`
        );
      }

      if (!res.ok || data.error) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      setPlan(data);

      // Auto-generate grocery list in the background
      setGenStatus("Generating your grocery list...");
      fetch("/api/ai/generate-grocery-list", { method: "POST" }).catch(() => {
        // Grocery list generation is best-effort — don't block the meal plan
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to generate plan";
      setGenError(msg);
    } finally {
      clearInterval(statusInterval);
      setGenerating(false);
      setGenStatus("");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  // No plan exists — show generate button
  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light">
          <Sparkles className="h-8 w-8 text-accent" />
        </div>
        <h2 className="mb-1 text-lg font-bold text-foreground">
          No meal plan yet
        </h2>
        <p className="mb-6 text-sm text-muted">
          Generate a personalized weekly meal plan based on your profile.
        </p>
        <button
          onClick={generatePlan}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {generating ? "Generating…" : "Generate My Meal Plan"}
        </button>
        {generating && genStatus && (
          <p className="mt-4 text-sm text-muted animate-pulse">{genStatus}</p>
        )}
        {genError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
            {genError}
          </div>
        )}
      </div>
    );
  }

  // Plan exists — show it
  const planData = plan.plan_data;
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4 pb-4">
      {/* Header with regenerate */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted">
            Week of{" "}
            {new Date(plan.week_start_date + "T00:00:00").toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric" }
            )}
          </p>
          <div className="flex gap-3 text-xs text-muted mt-0.5">
            <span>Avg {planData.weekly_totals.avg_calories} cal</span>
            <span>{planData.weekly_totals.avg_protein_g}g protein</span>
          </div>
        </div>
        <button
          onClick={generatePlan}
          disabled={generating}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          {generating ? "Generating…" : "Regenerate"}
        </button>
      </div>

      {generating && genStatus && (
        <div className="rounded-lg bg-accent-light/40 px-4 py-3 text-center">
          <Loader2 className="mx-auto mb-1 h-4 w-4 animate-spin text-accent" />
          <p className="text-xs text-accent">{genStatus}</p>
        </div>
      )}

      {genError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {genError}
        </div>
      )}

      {planData.notes && <NotesAccordion notes={planData.notes} />}

      {/* Day cards */}
      {planData.days.map((day, dayIdx) => (
        <DayCard
          key={day.day}
          day={day}
          isToday={day.date === todayStr}
          onRecipeLoaded={(mealKey, snackIdx, recipe) => {
            // Cache recipe into plan_data and save to Supabase
            if (!plan) return;
            const updated = JSON.parse(JSON.stringify(plan)) as MealPlan;
            const meals = updated.plan_data.days[dayIdx].meals;
            if (mealKey === "snacks" && snackIdx !== null) {
              meals.snacks[snackIdx].recipe = recipe;
            } else {
              (meals as unknown as Record<string, Meal>)[mealKey].recipe = recipe;
            }
            setPlan(updated);
            // Save to Supabase in background
            fetch("/api/nutrition/meal-plans", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: plan.id,
                plan_data: updated.plan_data,
              }),
            }).catch(() => {/* best effort */});
          }}
        />
      ))}
    </div>
  );
}

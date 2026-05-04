"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Loader2,
  UtensilsCrossed,
} from "lucide-react";

const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function LogMealPage() {
  const [mealType, setMealType] = useState("breakfast");
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [followedPlan, setFollowedPlan] = useState(true);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!mealName.trim()) {
      setError("Please enter a meal name.");
      return;
    }

    setSaving(true);
    setError(null);

    const body = {
      log_date: new Date().toISOString().slice(0, 10),
      meal_type: mealType,
      meal_name: mealName.trim(),
      calories: calories ? Number(calories) : null,
      protein_g: protein ? Number(protein) : null,
      carbs_g: carbs ? Number(carbs) : null,
      fat_g: fat ? Number(fat) : null,
      followed_plan: followedPlan,
      notes: notes.trim() || null,
    };

    try {
      const res = await fetch("/api/nutrition/meal-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save meal");
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="pt-6">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light">
            <Check className="h-8 w-8 text-accent" />
          </div>
          <h2 className="mb-1 text-xl font-bold text-foreground">
            Meal Logged!
          </h2>
          <p className="mb-6 text-sm text-muted">
            {mealName} — {MEAL_TYPES.find((t) => t.value === mealType)?.label}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setSaved(false);
                setMealName("");
                setCalories("");
                setProtein("");
                setCarbs("");
                setFat("");
                setNotes("");
              }}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted transition hover:border-accent hover:text-accent"
            >
              Log Another
            </button>
            <Link
              href="/nutrition"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent/90"
            >
              Back to Nutrition
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/nutrition"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition hover:bg-accent-light"
        >
          <ArrowLeft className="h-4 w-4 text-muted" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">Log Meal</h1>
          <p className="text-xs text-muted">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {/* Meal type selector */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            Meal Type
          </label>
          <div className="flex gap-2">
            {MEAL_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => setMealType(type.value)}
                className={`flex-1 rounded-lg border py-2.5 text-center text-sm font-medium transition ${
                  mealType === type.value
                    ? "border-accent bg-accent-light text-accent"
                    : "border-border text-muted hover:border-accent/40"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Meal name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            What did you eat?
          </label>
          <input
            className={inputClass}
            placeholder="e.g. Salmon avocado toast"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
          />
        </div>

        {/* Macros (optional) */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Macros
            <span className="ml-1 font-normal text-muted">(optional)</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1 block text-xs text-muted">Calories</span>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g. 420"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
            </div>
            <div>
              <span className="mb-1 block text-xs text-muted">Protein (g)</span>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g. 30"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
            </div>
            <div>
              <span className="mb-1 block text-xs text-muted">Carbs (g)</span>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g. 34"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
              />
            </div>
            <div>
              <span className="mb-1 block text-xs text-muted">Fat (g)</span>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g. 18"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Followed plan toggle */}
        <div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-white px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">
                Followed meal plan?
              </p>
              <p className="text-xs text-muted">
                Did you eat what was on your plan?
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={followedPlan}
              onClick={() => setFollowedPlan(!followedPlan)}
              className={`relative h-6 w-10 rounded-full transition ${
                followedPlan ? "bg-accent" : "bg-gray-200"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  followedPlan ? "translate-x-4" : ""
                }`}
              />
            </button>
          </label>
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Notes
            <span className="ml-1 font-normal text-muted">(optional)</span>
          </label>
          <textarea
            rows={2}
            className={inputClass}
            placeholder="Any notes about this meal?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Submit */}
        <button
          onClick={submit}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UtensilsCrossed className="h-4 w-4" />
          )}
          {saving ? "Saving…" : "Log Meal"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Save,
  User,
  Target,
  Utensils,
  Dumbbell,
  Heart,
  Bell,
  Calculator,
  ArrowLeft,
  Check,
  Loader2,
} from "lucide-react";
import Link from "next/link";

// ── Option maps for dropdowns & multi-selects ──────────────────────

const GOAL_OPTIONS = [
  { value: "build_muscle", label: "Build Muscle" },
  { value: "lose_fat", label: "Lose Fat" },
  { value: "recomposition", label: "Body Recomposition" },
  { value: "general_health", label: "General Health" },
  { value: "manage_condition", label: "Manage Condition" },
  { value: "event_prep", label: "Event Prep" },
];

const SECONDARY_GOAL_OPTIONS = [
  { value: "build_muscle", label: "Build Muscle" },
  { value: "brain_health", label: "Brain Health" },
  { value: "cold_tolerance", label: "Cold Tolerance" },
  { value: "reduce_brain_fog", label: "Reduce Brain Fog" },
  { value: "bone_density", label: "Bone Density" },
  { value: "longevity", label: "Longevity" },
  { value: "flexibility", label: "Flexibility" },
  { value: "stress_relief", label: "Stress Relief" },
  { value: "better_sleep", label: "Better Sleep" },
  { value: "energy", label: "More Energy" },
];

const DIET_OPTIONS = [
  { value: "pescatarian", label: "Pescatarian" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "omnivore", label: "Omnivore" },
  { value: "paleo", label: "Paleo" },
  { value: "gluten_free", label: "Gluten Free" },
  { value: "diabetic", label: "Diabetic" },
  { value: "none", label: "No Restrictions" },
];

const COOKING_OPTIONS = [
  { value: "loves_cooking", label: "Loves Cooking" },
  { value: "cooks_sometimes", label: "Cooks Sometimes" },
  { value: "needs_fast", label: "Needs Fast Meals" },
  { value: "meal_preps", label: "Meal Preps" },
  { value: "rarely_cooks", label: "Rarely Cooks" },
];

const BUDGET_OPTIONS = [
  { value: "under_75", label: "Under $75/week" },
  { value: "75_125", label: "$75–$125/week" },
  { value: "125_200", label: "$125–$200/week" },
  { value: "200_plus", label: "$200+/week" },
  { value: "flexible", label: "Flexible" },
];

const FITNESS_LEVEL_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "returning", label: "Returning" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const EQUIPMENT_OPTIONS = [
  { value: "dumbbells_light", label: "Light Dumbbells" },
  { value: "dumbbells_medium", label: "Medium Dumbbells" },
  { value: "dumbbells_heavy", label: "Heavy Dumbbells" },
  { value: "resistance_bands", label: "Resistance Bands" },
  { value: "bosu_ball", label: "BOSU Ball" },
  { value: "mat", label: "Exercise Mat" },
  { value: "pull_up_bar", label: "Pull-Up Bar" },
  { value: "kettlebell", label: "Kettlebell" },
  { value: "barbell", label: "Barbell & Rack" },
  { value: "cable_machine", label: "Cable Machine" },
  { value: "none", label: "No Equipment" },
];

const SESSION_LENGTH_OPTIONS = [
  { value: "20_30min", label: "20–30 min" },
  { value: "30_45min", label: "30–45 min" },
  { value: "45_60min", label: "45–60 min" },
  { value: "60_plus", label: "60+ min" },
];

const INJURY_OPTIONS = [
  { value: "lower_back", label: "Lower Back" },
  { value: "upper_back", label: "Upper Back" },
  { value: "neck", label: "Neck" },
  { value: "shoulder", label: "Shoulder" },
  { value: "knee", label: "Knee" },
  { value: "hip", label: "Hip" },
  { value: "ankle", label: "Ankle" },
  { value: "wrist", label: "Wrist" },
  { value: "none", label: "None" },
];

const WELLNESS_OPTIONS = [
  { value: "meditation", label: "Meditation" },
  { value: "cold_exposure", label: "Cold Exposure" },
  { value: "breathwork", label: "Breathwork" },
  { value: "journaling", label: "Journaling" },
  { value: "yoga", label: "Yoga" },
  { value: "gratitude", label: "Gratitude Practice" },
];

const SLEEP_OPTIONS = [
  { value: "great", label: "Great" },
  { value: "okay", label: "Okay" },
  { value: "poor", label: "Poor" },
];

const STRESS_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High" },
  { value: "very_high", label: "Very High" },
];

const WATER_OPTIONS = [
  { value: "under_4", label: "Under 4 cups" },
  { value: "4_6", label: "4–6 cups" },
  { value: "6_8", label: "6–8 cups" },
  { value: "8_plus", label: "8+ cups" },
];

const WORKOUT_TIME_OPTIONS = [
  { value: "morning", label: "Morning" },
  { value: "midday", label: "Midday" },
  { value: "evening", label: "Evening" },
  { value: "varies", label: "Varies" },
];

// ── Types ──────────────────────────────────────────────────────────

interface Profile {
  user_id: string;
  first_name: string;
  profile_type: string | null;
  avatar_url: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  primary_goal: string | null;
  event_date: string | null;
  event_description: string | null;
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
  workout_time_preference: string | null;
  injuries: string[];
  medical_conditions: string | null;
  sleep_quality: string | null;
  stress_level: string | null;
  daily_water_cups: string | null;
  current_supplements: string | null;
  wellness_practices: string[];
  notif_workout: boolean;
  notif_workout_time: string | null;
  notif_hydration: boolean;
  notif_meditation: boolean;
  notif_weekly_plan: boolean;
  notif_checkin: boolean;
  calorie_target: number | null;
  protein_target_g: number | null;
  carb_target_g: number | null;
  fat_target_g: number | null;
  water_target_oz: number | null;
  current_phase: number | null;
  current_week: number | null;
  onboarding_complete: boolean;
  ai_notes: string | null;
}

// ── Reusable components ────────────────────────────────────────────

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-white p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-light">
          <Icon className="h-4 w-4 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

const selectClass = inputClass;

function ChipSelect({
  options,
  selected,
  onChange,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
              active
                ? "border-accent bg-accent-light text-accent"
                : "border-border bg-white text-muted hover:border-accent/40"
            }`}
          >
            {active && <Check className="h-3 w-3" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2.5">
      <span className="text-sm text-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-10 rounded-full transition ${
          checked ? "bg-accent" : "bg-gray-200"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </button>
    </label>
  );
}

// ── Main page ──────────────────────────────────────────────────────

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setProfile(data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const update = useCallback(
    (fields: Partial<Profile>) => {
      setProfile((prev) => (prev ? { ...prev, ...fields } : prev));
      setSaved(false);
    },
    []
  );

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setProfile(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-red-500">Failed to load profile: {error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition hover:bg-accent-light"
          >
            <ArrowLeft className="h-4 w-4 text-muted" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Your Profile
            </h1>
            <p className="text-sm text-muted">
              Edit your health & fitness preferences
            </p>
          </div>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        {/* ── Personal Info ──────────────────────────────── */}
        <Section icon={User} title="Personal Info">
          <Field label="First Name">
            <input
              className={inputClass}
              value={profile.first_name ?? ""}
              onChange={(e) => update({ first_name: e.target.value })}
            />
          </Field>
          <Field label="Gender">
            <input
              className={inputClass}
              value={profile.gender ?? ""}
              onChange={(e) => update({ gender: e.target.value })}
            />
          </Field>
          <Field label="Age">
            <input
              type="number"
              className={inputClass}
              value={profile.age ?? ""}
              onChange={(e) =>
                update({ age: e.target.value ? Number(e.target.value) : null })
              }
            />
          </Field>
          <Field label="Height (cm)">
            <input
              type="number"
              className={inputClass}
              value={profile.height_cm ?? ""}
              onChange={(e) =>
                update({
                  height_cm: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </Field>
          <Field label="Weight (kg)">
            <input
              type="number"
              className={inputClass}
              value={profile.weight_kg ?? ""}
              onChange={(e) =>
                update({
                  weight_kg: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </Field>
        </Section>

        {/* ── Goals ──────────────────────────────────────── */}
        <Section icon={Target} title="Goals">
          <Field label="Primary Goal">
            <select
              className={selectClass}
              value={profile.primary_goal ?? ""}
              onChange={(e) => update({ primary_goal: e.target.value })}
            >
              <option value="">Select…</option>
              {GOAL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          {profile.primary_goal === "event_prep" && (
            <>
              <Field label="Event Date">
                <input
                  type="date"
                  className={inputClass}
                  value={profile.event_date ?? ""}
                  onChange={(e) => update({ event_date: e.target.value })}
                />
              </Field>
              <Field label="Event Description" full>
                <input
                  className={inputClass}
                  value={profile.event_description ?? ""}
                  onChange={(e) =>
                    update({ event_description: e.target.value })
                  }
                />
              </Field>
            </>
          )}
          <Field label="Secondary Goals" full>
            <ChipSelect
              options={SECONDARY_GOAL_OPTIONS}
              selected={profile.secondary_goals ?? []}
              onChange={(v) => update({ secondary_goals: v })}
            />
          </Field>
        </Section>

        {/* ── Diet & Nutrition ───────────────────────────── */}
        <Section icon={Utensils} title="Diet & Nutrition">
          <Field label="Diet Type">
            <select
              className={selectClass}
              value={profile.diet_type ?? ""}
              onChange={(e) => update({ diet_type: e.target.value })}
            >
              <option value="">Select…</option>
              {DIET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Cooking Style">
            <select
              className={selectClass}
              value={profile.cooking_style ?? ""}
              onChange={(e) => update({ cooking_style: e.target.value })}
            >
              <option value="">Select…</option>
              {COOKING_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Weekly Budget">
            <select
              className={selectClass}
              value={profile.weekly_budget ?? ""}
              onChange={(e) => update({ weekly_budget: e.target.value })}
            >
              <option value="">Select…</option>
              {BUDGET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Food Allergies">
            <input
              className={inputClass}
              placeholder="e.g. tree nuts, shellfish"
              value={profile.food_allergies ?? ""}
              onChange={(e) => update({ food_allergies: e.target.value })}
            />
          </Field>
          <Field label="Disliked Foods" full>
            <input
              className={inputClass}
              placeholder="e.g. mushrooms, olives"
              value={profile.disliked_foods ?? ""}
              onChange={(e) => update({ disliked_foods: e.target.value })}
            />
          </Field>
        </Section>

        {/* ── Fitness ────────────────────────────────────── */}
        <Section icon={Dumbbell} title="Fitness">
          <Field label="Fitness Level">
            <select
              className={selectClass}
              value={profile.fitness_level ?? ""}
              onChange={(e) => update({ fitness_level: e.target.value })}
            >
              <option value="">Select…</option>
              {FITNESS_LEVEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Workout Days / Week">
            <input
              type="number"
              min={1}
              max={7}
              className={inputClass}
              value={profile.workout_days_per_week ?? ""}
              onChange={(e) =>
                update({
                  workout_days_per_week: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
          <Field label="Session Length">
            <select
              className={selectClass}
              value={profile.session_length ?? ""}
              onChange={(e) => update({ session_length: e.target.value })}
            >
              <option value="">Select…</option>
              {SESSION_LENGTH_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Preferred Workout Time">
            <select
              className={selectClass}
              value={profile.workout_time_preference ?? ""}
              onChange={(e) =>
                update({ workout_time_preference: e.target.value })
              }
            >
              <option value="">Select…</option>
              {WORKOUT_TIME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Equipment" full>
            <ChipSelect
              options={EQUIPMENT_OPTIONS}
              selected={profile.equipment ?? []}
              onChange={(v) => update({ equipment: v })}
            />
          </Field>
          <Field label="Injuries / Limitations" full>
            <ChipSelect
              options={INJURY_OPTIONS}
              selected={profile.injuries ?? []}
              onChange={(v) => update({ injuries: v })}
            />
          </Field>
          <Field label="Medical Conditions" full>
            <input
              className={inputClass}
              placeholder="Any conditions your workouts should account for"
              value={profile.medical_conditions ?? ""}
              onChange={(e) => update({ medical_conditions: e.target.value })}
            />
          </Field>
        </Section>

        {/* ── Lifestyle & Wellness ───────────────────────── */}
        <Section icon={Heart} title="Lifestyle & Wellness">
          <Field label="Sleep Quality">
            <select
              className={selectClass}
              value={profile.sleep_quality ?? ""}
              onChange={(e) => update({ sleep_quality: e.target.value })}
            >
              <option value="">Select…</option>
              {SLEEP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Stress Level">
            <select
              className={selectClass}
              value={profile.stress_level ?? ""}
              onChange={(e) => update({ stress_level: e.target.value })}
            >
              <option value="">Select…</option>
              {STRESS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Daily Water Intake">
            <select
              className={selectClass}
              value={profile.daily_water_cups ?? ""}
              onChange={(e) => update({ daily_water_cups: e.target.value })}
            >
              <option value="">Select…</option>
              {WATER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Current Supplements">
            <input
              className={inputClass}
              placeholder="e.g. creatine 5mg daily"
              value={profile.current_supplements ?? ""}
              onChange={(e) => update({ current_supplements: e.target.value })}
            />
          </Field>
          <Field label="Wellness Practices" full>
            <ChipSelect
              options={WELLNESS_OPTIONS}
              selected={profile.wellness_practices ?? []}
              onChange={(v) => update({ wellness_practices: v })}
            />
          </Field>
          <Field label="Notes for AI" full>
            <textarea
              className={inputClass + " min-h-[80px] resize-y"}
              placeholder="Tell the AI anything — e.g. 'I'm feeling exhausted this week', 'dinner party Saturday', 'want more Mediterranean food'"
              value={profile.ai_notes ?? ""}
              onChange={(e) => update({ ai_notes: e.target.value })}
              maxLength={500}
            />
            <span className="mt-1 block text-xs text-muted">
              {profile.ai_notes?.length ?? 0}/500 — Included in every AI-generated plan and chat
            </span>
          </Field>
        </Section>

        {/* ── Notifications ──────────────────────────────── */}
        <Section icon={Bell} title="Notifications">
          <Toggle
            label="Workout Reminders"
            checked={profile.notif_workout}
            onChange={(v) => update({ notif_workout: v })}
          />
          {profile.notif_workout && (
            <Field label="Reminder Time">
              <select
                className={selectClass}
                value={profile.notif_workout_time ?? ""}
                onChange={(e) =>
                  update({ notif_workout_time: e.target.value })
                }
              >
                <option value="">Select…</option>
                {WORKOUT_TIME_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Toggle
            label="Hydration Reminders"
            checked={profile.notif_hydration}
            onChange={(v) => update({ notif_hydration: v })}
          />
          <Toggle
            label="Meditation Reminders"
            checked={profile.notif_meditation}
            onChange={(v) => update({ notif_meditation: v })}
          />
          <Toggle
            label="Weekly Plan Notifications"
            checked={profile.notif_weekly_plan}
            onChange={(v) => update({ notif_weekly_plan: v })}
          />
          <Toggle
            label="Check-In Reminders"
            checked={profile.notif_checkin}
            onChange={(v) => update({ notif_checkin: v })}
          />
        </Section>

        {/* ── Macro Targets ──────────────────────────────── */}
        <Section icon={Calculator} title="Daily Targets">
          <Field label="Calories">
            <input
              type="number"
              className={inputClass}
              value={profile.calorie_target ?? ""}
              onChange={(e) =>
                update({
                  calorie_target: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
          <Field label="Protein (g)">
            <input
              type="number"
              className={inputClass}
              value={profile.protein_target_g ?? ""}
              onChange={(e) =>
                update({
                  protein_target_g: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
          <Field label="Carbs (g)">
            <input
              type="number"
              className={inputClass}
              value={profile.carb_target_g ?? ""}
              onChange={(e) =>
                update({
                  carb_target_g: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
          <Field label="Fat (g)">
            <input
              type="number"
              className={inputClass}
              value={profile.fat_target_g ?? ""}
              onChange={(e) =>
                update({
                  fat_target_g: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
          <Field label="Water (oz)">
            <input
              type="number"
              className={inputClass}
              value={profile.water_target_oz ?? ""}
              onChange={(e) =>
                update({
                  water_target_oz: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </Field>
        </Section>
      </div>

      {/* Bottom save bar */}
      <div className="sticky bottom-24 mt-8 flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

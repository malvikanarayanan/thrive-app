"use client";

import { useState, useEffect } from "react";
import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Pill,
  AlertTriangle,
  Loader2,
} from "lucide-react";

interface Profile {
  calorie_target: number | null;
  protein_target_g: number | null;
  carb_target_g: number | null;
  fat_target_g: number | null;
  water_target_oz: number | null;
  current_supplements: string | null;
}

function TargetCard({
  icon: Icon,
  iconColor,
  iconBg,
  label,
  value,
  unit,
}: {
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  label: string;
  value: number | string | null;
  unit: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-white p-4">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: iconBg }}
      >
        <Icon className="h-5 w-5" style={{ color: iconColor }} />
      </div>
      <div>
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className="text-xl font-bold text-foreground">
          {value ?? "—"}
          <span className="ml-1 text-sm font-normal text-muted">{unit}</span>
        </p>
      </div>
    </div>
  );
}

export default function TargetsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setProfile(data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted">Could not load your targets.</p>
      </div>
    );
  }

  const macroTotal =
    (profile.protein_target_g ?? 0) * 4 +
    (profile.carb_target_g ?? 0) * 4 +
    (profile.fat_target_g ?? 0) * 9;

  const proteinPct = macroTotal
    ? Math.round(((profile.protein_target_g ?? 0) * 4 / macroTotal) * 100)
    : 0;
  const carbPct = macroTotal
    ? Math.round(((profile.carb_target_g ?? 0) * 4 / macroTotal) * 100)
    : 0;
  const fatPct = macroTotal ? 100 - proteinPct - carbPct : 0;

  return (
    <div className="space-y-4 pb-4">
      {/* Daily targets */}
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Daily Nutrition Targets
      </p>

      <TargetCard
        icon={Flame}
        iconColor="#f97316"
        iconBg="#fff7ed"
        label="Calories"
        value={profile.calorie_target}
        unit="cal"
      />
      <TargetCard
        icon={Beef}
        iconColor="#ef4444"
        iconBg="#fef2f2"
        label="Protein"
        value={profile.protein_target_g}
        unit="g"
      />
      <TargetCard
        icon={Wheat}
        iconColor="#f59e0b"
        iconBg="#fffbeb"
        label="Carbohydrates"
        value={profile.carb_target_g}
        unit="g"
      />
      <TargetCard
        icon={Droplets}
        iconColor="#6366f1"
        iconBg="#eef2ff"
        label="Fat"
        value={profile.fat_target_g}
        unit="g"
      />
      <TargetCard
        icon={Droplets}
        iconColor="#3b82f6"
        iconBg="#eff6ff"
        label="Water"
        value={profile.water_target_oz}
        unit="oz"
      />

      {/* Macro split bar */}
      <div className="rounded-xl border border-border bg-white p-4">
        <p className="mb-3 text-sm font-semibold text-foreground">
          Macro Split
        </p>
        <div className="mb-2 flex h-3 overflow-hidden rounded-full">
          <div
            className="bg-red-400 transition-all"
            style={{ width: `${proteinPct}%` }}
          />
          <div
            className="bg-amber-400 transition-all"
            style={{ width: `${carbPct}%` }}
          />
          <div
            className="bg-indigo-400 transition-all"
            style={{ width: `${fatPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
            Protein {proteinPct}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
            Carbs {carbPct}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-indigo-400" />
            Fat {fatPct}%
          </span>
        </div>
      </div>

      {/* Creatine reminder */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="mb-2 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <p className="text-sm font-semibold text-amber-800">
            Creatine &amp; Hydration
          </p>
        </div>
        <p className="text-sm leading-relaxed text-amber-700">
          You take creatine daily — your water target is 80oz minimum.
          Headaches are a sign of underhydration. Creatine pulls water into
          your muscles, so staying hydrated is essential for it to work
          properly and to avoid side effects.
        </p>
      </div>

      {/* Current supplements */}
      {profile.current_supplements && (
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-2 flex items-center gap-2">
            <Pill className="h-4 w-4 text-accent" />
            <p className="text-sm font-semibold text-foreground">
              Current Supplements
            </p>
          </div>
          <p className="text-sm text-muted">{profile.current_supplements}</p>
        </div>
      )}

      {/* Supplement recommendations */}
      <div className="rounded-xl border border-border bg-white p-4">
        <p className="mb-3 text-sm font-semibold text-foreground">
          Recommended Supplements
        </p>
        <div className="space-y-3">
          {[
            {
              name: "Creatine Monohydrate",
              dose: "5g daily",
              why: "Supports muscle recovery, brain health, and bone density. You're already taking this — great!",
            },
            {
              name: "Vitamin D3",
              dose: "2000–4000 IU daily",
              why: "Essential for bone density, immune function, and mood — especially important for your bone density and brain health goals.",
            },
            {
              name: "Omega-3 (EPA/DHA)",
              dose: "1000–2000mg daily",
              why: "Anti-inflammatory, supports brain health and reduces brain fog. Your pescatarian diet provides some, but supplementing ensures adequate levels.",
            },
            {
              name: "Magnesium Glycinate",
              dose: "200–400mg before bed",
              why: "Supports sleep quality, muscle recovery, and stress reduction. The glycinate form is gentle on the stomach and promotes relaxation.",
            },
            {
              name: "B-Complex",
              dose: "1 daily with food",
              why: "Supports energy production and reduces brain fog. Important for pescatarians who may get less B12 than omnivores.",
            },
          ].map((supp) => (
            <div
              key={supp.name}
              className="border-b border-border/50 pb-3 last:border-0 last:pb-0"
            >
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-medium text-foreground">
                  {supp.name}
                </p>
                <p className="text-xs text-accent">{supp.dose}</p>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {supp.why}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

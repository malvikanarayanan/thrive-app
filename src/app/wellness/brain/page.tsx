"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dumbbell,
  Brain,
  Fish,
  Check,
  Loader2,
  Zap,
} from "lucide-react";

interface BrainLog {
  id: string;
  log_date: string;
  resistance_training: boolean;
  meditated: boolean;
  omega3_food: boolean;
}

const HABITS = [
  {
    key: "resistance_training" as const,
    label: "Completed resistance training",
    icon: Dumbbell,
    iconColor: "#4a7c59",
    iconBg: "#eaf2ec",
  },
  {
    key: "meditated" as const,
    label: "Meditated today",
    icon: Brain,
    iconColor: "#8b5cf6",
    iconBg: "#f5f3ff",
  },
  {
    key: "omega3_food" as const,
    label: "Had omega-3 rich food today",
    icon: Fish,
    iconColor: "#06b6d4",
    iconBg: "#ecfeff",
  },
];

export default function BrainHealthPage() {
  const [todayLog, setTodayLog] = useState<BrainLog | null>(null);
  const [weekLogs, setWeekLogs] = useState<BrainLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/wellness/brain-logs").then((r) => r.json()),
      fetch("/api/wellness/brain-logs?range=week").then((r) => r.json()),
    ])
      .then(([today, week]) => {
        if (today && today.id) setTodayLog(today);
        if (Array.isArray(week)) setWeekLogs(week);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleHabit = useCallback(
    async (key: "resistance_training" | "meditated" | "omega3_food") => {
      setSaving(true);
      const current = todayLog ?? {
        resistance_training: false,
        meditated: false,
        omega3_food: false,
      };
      const updated = { ...current, [key]: !current[key] };

      try {
        const res = await fetch("/api/wellness/brain-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resistance_training: updated.resistance_training,
            meditated: updated.meditated,
            omega3_food: updated.omega3_food,
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setTodayLog(data);

        // Update week logs
        setWeekLogs((prev) => {
          const todayStr = new Date().toISOString().slice(0, 10);
          const filtered = prev.filter((l) => l.log_date !== todayStr);
          return [...filtered, data].sort((a, b) =>
            a.log_date.localeCompare(b.log_date)
          );
        });
      } catch (e) {
        alert(e instanceof Error ? e.message : "Failed to save");
      } finally {
        setSaving(false);
      }
    },
    [todayLog]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  // Calculate BDNF score: % of days this week where all 3 were true
  const perfectDays = weekLogs.filter(
    (l) => l.resistance_training && l.meditated && l.omega3_food
  ).length;
  const bdnfScore = weekLogs.length > 0
    ? Math.round((perfectDays / 7) * 100)
    : 0;

  const todayComplete =
    todayLog?.resistance_training &&
    todayLog?.meditated &&
    todayLog?.omega3_food;
  const todayCount = [
    todayLog?.resistance_training,
    todayLog?.meditated,
    todayLog?.omega3_food,
  ].filter(Boolean).length;

  // Build week display
  const today = new Date();
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    const dayOfWeek = today.getDay();
    const mondayOffset = (dayOfWeek + 6) % 7;
    d.setDate(today.getDate() - mondayOffset + i);
    const dateStr = d.toISOString().slice(0, 10);
    const log = weekLogs.find((l) => l.log_date === dateStr);
    const allDone = log
      ? log.resistance_training && log.meditated && log.omega3_food
      : false;
    const isToday = dateStr === today.toISOString().slice(0, 10);
    const isFuture = d > today;
    return { day: dayNames[i], dateStr, allDone, isToday, isFuture, log };
  });

  return (
    <div className="space-y-5 pb-4">
      {/* BDNF Score */}
      <div className="rounded-xl border border-border bg-white p-5 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
          <Zap className="h-7 w-7 text-amber-500" />
        </div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Weekly BDNF Score
        </p>
        <p className="mt-1 text-4xl font-bold text-foreground">{bdnfScore}%</p>
        <p className="text-sm text-muted">
          {perfectDays} of 7 days with all 3 habits
        </p>

        {/* Week dots */}
        <div className="mt-4 flex justify-center gap-2">
          {weekDays.map((wd) => (
            <div key={wd.dateStr} className="text-center">
              <p className="mb-1 text-[10px] text-muted">{wd.day}</p>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition ${
                  wd.allDone
                    ? "bg-accent text-white"
                    : wd.isToday
                      ? "border-2 border-accent bg-accent-light text-accent"
                      : wd.isFuture
                        ? "bg-gray-50 text-gray-300"
                        : wd.log
                          ? "bg-amber-50 text-amber-500"
                          : "bg-gray-100 text-gray-300"
                }`}
              >
                {wd.allDone ? (
                  <Check className="h-4 w-4" />
                ) : wd.log ? (
                  [wd.log.resistance_training, wd.log.meditated, wd.log.omega3_food].filter(Boolean).length
                ) : (
                  "·"
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Today's checklist */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Today&rsquo;s Brain Health Habits
          </p>
          <span className="text-xs text-muted">{todayCount}/3</span>
        </div>

        <div className="space-y-2">
          {HABITS.map((habit) => {
            const checked = todayLog?.[habit.key] ?? false;
            const Icon = habit.icon;

            return (
              <button
                key={habit.key}
                onClick={() => toggleHabit(habit.key)}
                disabled={saving}
                className={`flex w-full items-center gap-3 rounded-xl border bg-white p-4 transition ${
                  checked
                    ? "border-accent/30"
                    : "border-border hover:border-accent/40"
                }`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                    checked
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-white"
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" />}
                </div>
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: habit.iconBg }}
                >
                  <Icon
                    className="h-4 w-4"
                    style={{ color: habit.iconColor }}
                  />
                </div>
                <p
                  className={`text-sm text-left font-medium ${
                    checked ? "text-accent" : "text-foreground"
                  }`}
                >
                  {habit.label}
                </p>
              </button>
            );
          })}
        </div>

        {todayComplete && (
          <div className="mt-3 rounded-lg bg-accent-light px-4 py-2.5 text-center text-sm text-accent font-medium">
            All 3 habits complete — your brain thanks you!
          </div>
        )}
      </div>

      {/* BDNF explainer */}
      <div className="rounded-xl border border-border bg-white p-4">
        <div className="mb-2 flex items-center gap-2">
          <Zap className="h-4 w-4 text-amber-500" />
          <p className="text-sm font-semibold text-foreground">
            What is BDNF?
          </p>
        </div>
        <p className="text-sm leading-relaxed text-muted">
          BDNF (Brain-Derived Neurotrophic Factor) is a protein that acts like
          fertilizer for your brain — it promotes the growth of new neurons,
          strengthens existing connections, and protects against cognitive
          decline. Three habits have the strongest evidence for boosting BDNF
          naturally: <strong>resistance training</strong> triggers the largest
          acute BDNF release of any exercise type,{" "}
          <strong>meditation</strong> increases baseline BDNF levels over time
          and reduces cortisol that suppresses it, and{" "}
          <strong>omega-3 fatty acids</strong> (especially DHA from fish)
          provide the building blocks BDNF needs to build new neural pathways.
          Done together consistently, these three habits compound to
          meaningfully support brain health, reduce fog, and sharpen focus.
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Loader2, ChevronDown } from "lucide-react";

// ── Program structure ──────────────────────────────────────────────

interface Phase {
  number: number;
  name: string;
  weeks: [number, number];
  goal: string;
  color: string;
}

const PHASES: Phase[] = [
  {
    number: 1,
    name: "Foundation",
    weeks: [1, 5],
    goal: "Build movement habits, learn proper form, establish baseline strength with back-safe exercises",
    color: "#4a7c59",
  },
  {
    number: 2,
    name: "Building",
    weeks: [6, 10],
    goal: "Progressive overload, increase weights, add compound movements, improve endurance",
    color: "#3b82f6",
  },
  {
    number: 3,
    name: "Intensify",
    weeks: [11, 15],
    goal: "Higher volume, supersets, HIIT integration, push strength gains while staying back-safe",
    color: "#8b5cf6",
  },
  {
    number: 4,
    name: "Peak & Maintain",
    weeks: [16, 20],
    goal: "Peak performance, wedding-ready conditioning, maintain gains, taper before event",
    color: "#f59e0b",
  },
];

interface WeekPlan {
  week: number;
  days: { label: string; type: "resistance" | "cardio" | "recovery" | "rest" }[];
}

function generateWeekPlan(week: number): WeekPlan {
  // Placeholder: 3 resistance + 1 cardio/recovery + 3 rest
  const phase = PHASES.find(
    (p) => week >= p.weeks[0] && week <= p.weeks[1]
  );
  const phaseNum = phase?.number ?? 1;

  const days: WeekPlan["days"] = [
    { label: "Resistance A", type: "resistance" },
    { label: "Rest", type: "rest" },
    { label: "Resistance B", type: "resistance" },
    { label: "Rest", type: "rest" },
    {
      label: phaseNum >= 3 ? "HIIT" : "Resistance C",
      type: phaseNum >= 3 ? "cardio" : "resistance",
    },
    {
      label: phaseNum >= 2 ? "Light Cardio" : "Active Recovery",
      type: phaseNum >= 2 ? "cardio" : "recovery",
    },
    { label: "Rest", type: "rest" },
  ];

  return { week, days };
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TYPE_STYLES: Record<string, string> = {
  resistance: "bg-accent-light text-accent",
  cardio: "bg-blue-50 text-blue-600",
  recovery: "bg-amber-50 text-amber-600",
  rest: "bg-gray-50 text-gray-400",
};

export default function ProgramPage() {
  const [currentWeek, setCurrentWeek] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expandedPhase, setExpandedPhase] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data?.current_week) setCurrentWeek(data.current_week);
        // Auto-expand current phase
        const phase = PHASES.find(
          (p) =>
            (data?.current_week ?? 1) >= p.weeks[0] &&
            (data?.current_week ?? 1) <= p.weeks[1]
        );
        if (phase) setExpandedPhase(phase.number);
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

  // Progress bar
  const progressPct = Math.round((currentWeek / 20) * 100);

  return (
    <div className="space-y-5 pb-4">
      {/* Overall progress */}
      <div className="rounded-xl border border-border bg-white p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-sm font-semibold text-foreground">
            20-Week Program
          </p>
          <p className="text-sm text-muted">
            Week {currentWeek} of 20
          </p>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted">{progressPct}% complete</p>
      </div>

      {/* Phases */}
      {PHASES.map((phase) => {
        const isExpanded = expandedPhase === phase.number;
        const isCurrent =
          currentWeek >= phase.weeks[0] && currentWeek <= phase.weeks[1];
        const isPast = currentWeek > phase.weeks[1];
        const weeks = [];
        for (let w = phase.weeks[0]; w <= phase.weeks[1]; w++) {
          weeks.push(generateWeekPlan(w));
        }

        return (
          <div
            key={phase.number}
            className={`rounded-xl border bg-white transition ${
              isCurrent ? "border-accent" : "border-border"
            }`}
          >
            {/* Phase header */}
            <button
              onClick={() =>
                setExpandedPhase(isExpanded ? null : phase.number)
              }
              className="flex w-full items-center gap-3 p-4"
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: phase.color }}
              >
                {phase.number}
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {phase.name}
                  </p>
                  {isCurrent && (
                    <span className="rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-medium text-accent">
                      Current
                    </span>
                  )}
                  {isPast && (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-muted">
                      Complete
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted">
                  Weeks {phase.weeks[0]}–{phase.weeks[1]}
                </p>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-muted transition ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Expanded weeks */}
            {isExpanded && (
              <div className="border-t border-border px-4 pb-4 pt-3">
                <p className="mb-3 text-xs text-muted">{phase.goal}</p>

                <div className="space-y-2">
                  {weeks.map((wp) => {
                    const isCurrentWeek = wp.week === currentWeek;
                    return (
                      <div
                        key={wp.week}
                        className={`rounded-lg border p-3 ${
                          isCurrentWeek
                            ? "border-accent bg-accent-light/30"
                            : wp.week < currentWeek
                              ? "border-border bg-gray-50/50"
                              : "border-border"
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <p
                            className={`text-xs font-semibold ${
                              isCurrentWeek ? "text-accent" : "text-foreground"
                            }`}
                          >
                            Week {wp.week}
                            {isCurrentWeek && " ← You are here"}
                          </p>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {wp.days.map((day, i) => (
                            <div key={i} className="text-center">
                              <p className="mb-1 text-[10px] text-muted">
                                {DAY_LABELS[i]}
                              </p>
                              <div
                                className={`rounded-md px-1 py-1.5 text-[10px] font-medium leading-tight ${
                                  TYPE_STYLES[day.type]
                                }`}
                              >
                                {day.type === "rest"
                                  ? "Rest"
                                  : day.label.split(" ").map((w, j) => (
                                      <span key={j} className="block">
                                        {w}
                                      </span>
                                    ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-muted italic">
                  Detailed workouts for each day will be generated by AI based
                  on your profile, equipment, and progress.
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

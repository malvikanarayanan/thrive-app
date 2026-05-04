// ── Shared workout schedule logic ──────────────────────────────────

export interface Phase {
  number: number;
  name: string;
  weeks: [number, number];
  goal: string;
  color: string;
}

export const PHASES: Phase[] = [
  {
    number: 1,
    name: "Foundation",
    weeks: [1, 5],
    goal: "Build movement patterns, fix lower back weakness, establish consistency",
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

export interface DayPlan {
  label: string;
  type: "resistance" | "cardio" | "recovery" | "rest";
  dayType: string; // API parameter: resistance_a, resistance_b, hiit, etc.
}

export interface WeekPlan {
  week: number;
  days: DayPlan[];
}

export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function generateWeekPlan(week: number): WeekPlan {
  const phase = PHASES.find((p) => week >= p.weeks[0] && week <= p.weeks[1]);
  const phaseNum = phase?.number ?? 1;

  const days: DayPlan[] = [
    { label: "Resistance A", type: "resistance", dayType: "resistance_a" },
    { label: "Rest", type: "rest", dayType: "rest" },
    { label: "Resistance B", type: "resistance", dayType: "resistance_b" },
    { label: "Rest", type: "rest", dayType: "rest" },
    phaseNum >= 3
      ? { label: "HIIT", type: "cardio", dayType: "hiit" }
      : { label: "Resistance C", type: "resistance", dayType: "resistance_c" },
    phaseNum >= 2
      ? { label: "Light Cardio", type: "cardio", dayType: "cardio" }
      : { label: "Active Recovery", type: "recovery", dayType: "recovery" },
    { label: "Rest", type: "rest", dayType: "rest" },
  ];

  return { week, days };
}

export const TYPE_STYLES: Record<string, string> = {
  resistance: "bg-accent-light text-accent",
  cardio: "bg-blue-50 text-blue-600",
  recovery: "bg-amber-50 text-amber-600",
  rest: "bg-gray-50 text-gray-400",
};

export function getPhaseForWeek(week: number): Phase | undefined {
  return PHASES.find((p) => week >= p.weeks[0] && week <= p.weeks[1]);
}

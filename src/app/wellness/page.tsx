"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Brain,
  Heart,
  Scan,
  Play,
  Square,
  Check,
  Loader2,
  Trophy,
  X,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────

interface MeditationLog {
  id: string;
  completed_at: string;
  meditation_type: string;
  duration_min: number;
}

interface MeditationType {
  key: string;
  label: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  benefit: string;
}

const TYPES: MeditationType[] = [
  {
    key: "mindfulness",
    label: "Mindfulness",
    icon: Brain,
    iconColor: "#8b5cf6",
    iconBg: "#f5f3ff",
    benefit:
      "Increases gray matter density in the prefrontal cortex, improving focus, decision-making, and reducing brain fog.",
  },
  {
    key: "loving_kindness",
    label: "Loving-Kindness",
    icon: Heart,
    iconColor: "#ec4899",
    iconBg: "#fdf2f8",
    benefit:
      "Activates brain regions linked to empathy and emotional regulation, reducing stress hormones that damage neural pathways.",
  },
  {
    key: "body_scan",
    label: "Body Scan",
    icon: Scan,
    iconColor: "#06b6d4",
    iconBg: "#ecfeff",
    benefit:
      "Strengthens the mind-body connection and reduces chronic pain perception — especially helpful for managing lower back awareness.",
  },
];

// ── Helpers ────────────────────────────────────────────────────────

function calculateStreak(logs: MeditationLog[]): number {
  if (logs.length === 0) return 0;
  const dates = new Set(
    logs.map((l) => l.completed_at.slice(0, 10))
  );
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const str = d.toISOString().slice(0, 10);
    if (dates.has(str)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ── Full-Screen Timer ──────────────────────────────────────────────

function MeditationTimer({
  type,
  onComplete,
  onCancel,
}: {
  type: MeditationType;
  onComplete: (durationSec: number) => void;
  onCancel: () => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const stop = () => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setFinished(true);
  };

  // Breathing guide cycle: 4s in, 4s hold, 6s out = 14s cycle
  const cycle = seconds % 14;
  let breathPhase: string;
  let breathProgress: number;
  if (cycle < 4) {
    breathPhase = "Breathe in";
    breathProgress = cycle / 4;
  } else if (cycle < 8) {
    breathPhase = "Hold";
    breathProgress = 1;
  } else {
    breathPhase = "Breathe out";
    breathProgress = 1 - (cycle - 8) / 6;
  }

  // Pulse scale for the circle
  const scale = 0.7 + breathProgress * 0.3;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gray-50">
      {/* Close button */}
      {!finished && (
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-muted shadow-sm"
        >
          <X className="h-5 w-5" />
        </button>
      )}

      {!finished ? (
        <>
          {/* Breathing circle */}
          <div
            className="mb-8 flex h-48 w-48 items-center justify-center rounded-full transition-transform duration-1000 ease-in-out"
            style={{
              backgroundColor: type.iconBg,
              transform: `scale(${scale})`,
            }}
          >
            <div className="text-center">
              <p className="text-4xl font-light text-foreground">
                {formatDuration(seconds)}
              </p>
              <p className="mt-1 text-sm text-muted">{breathPhase}</p>
            </div>
          </div>

          <p className="mb-2 text-lg font-medium text-foreground">
            {type.label}
          </p>
          <p className="mb-8 text-sm text-muted">
            Focus on your breath. Let thoughts pass.
          </p>

          <button
            onClick={stop}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-white shadow-lg transition hover:bg-foreground/80"
          >
            <Square className="h-6 w-6" fill="currentColor" />
          </button>
          <p className="mt-3 text-xs text-muted">Tap to finish</p>
        </>
      ) : (
        /* Completion screen */
        <div className="text-center px-8">
          <div
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full"
            style={{ backgroundColor: type.iconBg }}
          >
            <Check className="h-10 w-10" style={{ color: type.iconColor }} />
          </div>
          <h2 className="mb-1 text-2xl font-bold text-foreground">
            Well done
          </h2>
          <p className="mb-1 text-lg text-muted">
            {formatDuration(seconds)} of {type.label.toLowerCase()}
          </p>
          <p className="mb-8 text-sm text-muted">
            Every minute of stillness strengthens your brain.
          </p>

          <div className="flex gap-3 justify-center">
            <button
              onClick={onCancel}
              className="rounded-xl border border-border px-5 py-3 text-sm font-medium text-muted"
            >
              Discard
            </button>
            <button
              onClick={() => onComplete(seconds)}
              className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm"
            >
              Log Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────

export default function MeditationPage() {
  const [logs, setLogs] = useState<MeditationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<MeditationType | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/wellness/meditation-logs")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setLogs(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const logSession = useCallback(
    async (type: MeditationType, durationSec: number) => {
      setSaving(true);
      const durationMin = Math.max(1, Math.round(durationSec / 60));

      try {
        const res = await fetch("/api/wellness/meditation-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            completed_at: new Date().toISOString(),
            meditation_type: type.key,
            duration_min: durationMin,
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setLogs((prev) => [data, ...prev]);
      } catch (e) {
        alert(e instanceof Error ? e.message : "Failed to save");
      } finally {
        setSaving(false);
        setActiveType(null);
      }
    },
    []
  );

  if (activeType) {
    return (
      <MeditationTimer
        type={activeType}
        onComplete={(sec) => logSession(activeType, sec)}
        onCancel={() => setActiveType(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  const streak = calculateStreak(logs);
  const totalMin = logs.reduce((s, l) => s + l.duration_min, 0);
  const todayLogged = logs.some(
    (l) =>
      l.completed_at.slice(0, 10) === new Date().toISOString().slice(0, 10)
  );

  return (
    <div className="space-y-5 pb-4">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-white p-3 text-center">
          <Trophy className="mx-auto mb-1 h-4 w-4 text-amber-500" />
          <p className="text-xl font-bold text-foreground">{streak}</p>
          <p className="text-[10px] text-muted">day streak</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 text-center">
          <Brain className="mx-auto mb-1 h-4 w-4 text-violet-500" />
          <p className="text-xl font-bold text-foreground">{logs.length}</p>
          <p className="text-[10px] text-muted">sessions</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 text-center">
          <Play className="mx-auto mb-1 h-4 w-4 text-accent" />
          <p className="text-xl font-bold text-foreground">{totalMin}</p>
          <p className="text-[10px] text-muted">total min</p>
        </div>
      </div>

      {todayLogged && (
        <div className="rounded-lg bg-accent-light px-4 py-2.5 text-center text-sm text-accent">
          You&rsquo;ve meditated today — great work!
        </div>
      )}

      {/* Meditation type cards */}
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Choose a Practice
      </p>

      {TYPES.map((type) => {
        const Icon = type.icon;
        return (
          <button
            key={type.key}
            onClick={() => setActiveType(type)}
            disabled={saving}
            className="flex w-full items-start gap-4 rounded-xl border border-border bg-white p-4 text-left transition hover:border-accent hover:shadow-sm disabled:opacity-50"
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: type.iconBg }}
            >
              <Icon className="h-6 w-6" style={{ color: type.iconColor }} />
            </div>
            <div className="flex-1">
              <p className="mb-0.5 text-sm font-semibold text-foreground">
                {type.label}
              </p>
              <p className="text-xs leading-relaxed text-muted">
                {type.benefit}
              </p>
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-accent">
                <Play className="h-3 w-3" />
                Start session
              </p>
            </div>
          </button>
        );
      })}

      {/* Recent sessions */}
      {logs.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
            Recent Sessions
          </p>
          <div className="space-y-2">
            {logs.slice(0, 5).map((log) => {
              const type = TYPES.find((t) => t.key === log.meditation_type);
              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-lg"
                      style={{ backgroundColor: type?.iconBg ?? "#f3f4f6" }}
                    >
                      {type && (
                        <type.icon
                          className="h-3.5 w-3.5"
                          style={{ color: type.iconColor }}
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {type?.label ?? log.meditation_type}
                      </p>
                      <p className="text-xs text-muted">
                        {new Date(log.completed_at).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" }
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-muted">
                    {log.duration_min} min
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Check,
  ChevronDown,
  Loader2,
  SkipForward,
  Timer,
  AlertTriangle,
} from "lucide-react";

// ── Workout types ──────────────────────────────────────────────────

interface WorkoutData {
  type?: string;
  estimated_duration_min?: number;
  warmup: { name: string; duration_sec: number; instructions: string; back_care_note?: string | null }[];
  exercises: {
    id: string;
    name: string;
    sets: number;
    reps: string;
    rest_sec: number;
    tempo?: string;
    weight_suggestion: string;
    instructions: string;
    back_care_cue: string | null;
    superset_with?: string | null;
    swap_exercise?: string | null;
    muscle_groups: string[];
  }[];
  cooldown: { name: string; duration_sec: number; instructions: string }[];
  coaching_note: string;
}

const SKIP_REASONS = [
  "Not feeling well",
  "Back pain flare-up",
  "Too tired",
  "No time today",
  "Taking a rest day",
  "Other",
];

// ── Rest Timer Component ───────────────────────────────────────────

function RestTimer({ seconds }: { seconds: number }) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimeLeft(seconds);
    setRunning(false);
  }, [seconds]);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, timeLeft]);

  const pct = ((seconds - timeLeft) / seconds) * 100;
  const done = timeLeft === 0;

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-8 flex-1 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`absolute inset-y-0 left-0 transition-all duration-1000 rounded-full ${
            done ? "bg-accent/30" : "bg-accent/20"
          }`}
          style={{ width: `${pct}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-foreground">
          {done ? (
            <span className="text-accent">Rest complete!</span>
          ) : (
            <span className="flex items-center gap-1">
              <Timer className="h-3 w-3" />
              {timeLeft}s
            </span>
          )}
        </div>
      </div>
      {!running && !done && (
        <button
          onClick={() => setRunning(true)}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white"
        >
          <Play className="h-3.5 w-3.5 ml-0.5" />
        </button>
      )}
      {running && (
        <button
          onClick={() => setRunning(false)}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-foreground"
        >
          <Pause className="h-3.5 w-3.5" />
        </button>
      )}
      {(done || (!running && timeLeft < seconds)) && (
        <button
          onClick={reset}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

// ── Exercise Card ──────────────────────────────────────────────────

function ExerciseCard({
  exercise,
  index,
  completed,
  onToggle,
}: {
  exercise: WorkoutData["exercises"][0];
  index: number;
  completed: boolean;
  onToggle: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border bg-white transition ${
        completed ? "border-accent/30 bg-accent-light/30" : "border-border"
      }`}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-light text-xs font-semibold text-accent">
          {index + 1}
        </span>
        <div className="flex-1 text-left">
          <p
            className={`text-sm font-medium ${
              completed ? "text-accent line-through" : "text-foreground"
            }`}
          >
            {exercise.name}
          </p>
          <p className="text-xs text-muted">
            {exercise.sets} sets × {exercise.reps} · Rest {exercise.rest_sec}s
          </p>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted transition ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3">
          <div className="mb-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-gray-50 py-1.5">
              <p className="text-xs text-muted">Sets</p>
              <p className="text-sm font-semibold">{exercise.sets}</p>
            </div>
            <div className="rounded-lg bg-gray-50 py-1.5">
              <p className="text-xs text-muted">Reps</p>
              <p className="text-sm font-semibold">{exercise.reps}</p>
            </div>
            <div className="rounded-lg bg-gray-50 py-1.5">
              <p className="text-xs text-muted">Weight</p>
              <p className="text-sm font-semibold">{exercise.weight_suggestion}</p>
            </div>
          </div>

          <p className="mb-2 text-sm text-foreground">
            {exercise.instructions}
          </p>

          {exercise.back_care_cue && (
            <div className="mb-3 flex gap-2 rounded-lg bg-amber-50 px-3 py-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <p className="text-xs text-amber-700">{exercise.back_care_cue}</p>
            </div>
          )}

          <div className="mb-3 flex flex-wrap gap-1">
            {exercise.muscle_groups.map((g) => (
              <span
                key={g}
                className="rounded-full bg-accent-light px-2 py-0.5 text-xs text-accent"
              >
                {g}
              </span>
            ))}
          </div>

          {/* Rest timer */}
          <p className="mb-1.5 text-xs font-medium text-muted">Rest Timer</p>
          <RestTimer seconds={exercise.rest_sec} />

          {/* Complete toggle */}
          <button
            onClick={onToggle}
            className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition ${
              completed
                ? "bg-accent/10 text-accent"
                : "bg-gray-50 text-muted hover:bg-accent-light hover:text-accent"
            }`}
          >
            <Check className="h-4 w-4" />
            {completed ? "Completed" : "Mark Complete"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────

export default function TodayWorkout() {
  const [workout, setWorkout] = useState<WorkoutData | null>(null);
  const [workoutType, setWorkoutType] = useState("Resistance A");
  const [loadingWorkout, setLoadingWorkout] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(
    new Set()
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [skipReason, setSkipReason] = useState("");
  const [skipping, setSkipping] = useState(false);
  const [startTime] = useState(() => new Date());

  const generateWorkout = async (dayType?: string) => {
    setLoadingWorkout(true);
    try {
      const res = await fetch("/api/ai/generate-workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day_type: dayType || "resistance_a" }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setWorkout(data.workout_data);
      setWorkoutType(data.workout_type || "Resistance A");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to generate workout");
    } finally {
      setLoadingWorkout(false);
    }
  };

  const toggleExercise = (id: string) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allDone = workout ? completedExercises.size === workout.exercises.length : false;

  const completeWorkout = async () => {
    setSaving(true);
    const durationMin = Math.round(
      (Date.now() - startTime.getTime()) / 60000
    );

    const body = {
      completed_at: new Date().toISOString(),
      phase_number: 1,
      week_number: 1,
      duration_min: Math.max(1, durationMin),
      completed: true,
      skipped: false,
      exercises_log: (workout?.exercises ?? []).map((ex) => ({
        exercise_id: ex.id,
        name: ex.name,
        sets_completed: completedExercises.has(ex.id) ? ex.sets : 0,
        completed: completedExercises.has(ex.id),
      })),
      perceived_effort: null,
      mood_after: null,
    };

    try {
      const res = await fetch("/api/fitness/workout-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSaved(true);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save workout");
    } finally {
      setSaving(false);
    }
  };

  const skipWorkout = async () => {
    if (!skipReason) return;
    setSkipping(true);

    const body = {
      completed_at: new Date().toISOString(),
      phase_number: 1,
      week_number: 1,
      duration_min: 0,
      completed: false,
      skipped: true,
      skip_reason: skipReason,
      exercises_log: null,
    };

    try {
      const res = await fetch("/api/fitness/workout-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSaved(true);
      setShowSkip(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSkipping(false);
    }
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light">
          <Check className="h-8 w-8 text-accent" />
        </div>
        <h2 className="mb-1 text-xl font-bold text-foreground">
          Workout Logged!
        </h2>
        <p className="text-sm text-muted">Great work today. Keep it up!</p>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light">
          <Play className="h-8 w-8 text-accent" />
        </div>
        <h2 className="mb-1 text-lg font-bold text-foreground">
          Ready to train?
        </h2>
        <p className="mb-6 text-sm text-muted">
          Generate a personalized workout based on your current phase and goals.
        </p>
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
          {["resistance_a", "resistance_b", "resistance_c", "hiit", "recovery"].map((t) => (
            <button
              key={t}
              onClick={() => generateWorkout(t)}
              disabled={loadingWorkout}
              className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-muted transition hover:border-accent hover:text-accent disabled:opacity-50"
            >
              {t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </button>
          ))}
        </div>
        {loadingWorkout && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-accent" />
            Generating your workout...
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Workout header */}
      <div className="rounded-xl border border-border bg-white p-4">
        <p className="text-xs font-medium text-accent uppercase tracking-wide">
          Today&rsquo;s Workout
        </p>
        <h2 className="mt-1 text-lg font-bold text-foreground">
          {workout.type || workoutType}
        </h2>
        <p className="text-sm text-muted">
          ~{workout.estimated_duration_min || 25} min ·{" "}
          {completedExercises.size}/{workout.exercises.length} exercises done
        </p>
        {workout.coaching_note && (
          <p className="mt-2 rounded-lg bg-accent-light/50 px-3 py-2 text-xs text-accent italic">
            &ldquo;{workout.coaching_note}&rdquo;
          </p>
        )}
      </div>

      {/* Warm-up */}
      <div>
        <p className="mb-2 text-xs font-medium text-muted uppercase tracking-wide">
          Warm-Up
        </p>
        <div className="space-y-2">
          {workout.warmup.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-xl border border-border bg-white px-4 py-3"
            >
              <span className="mt-0.5 text-xs font-medium text-muted">
                {item.duration_sec}s
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.name}
                </p>
                <p className="text-xs text-muted">{item.instructions}</p>
                {item.back_care_note && (
                  <p className="mt-1 text-xs text-amber-600">
                    {item.back_care_note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exercises */}
      <div>
        <p className="mb-2 text-xs font-medium text-muted uppercase tracking-wide">
          Exercises
        </p>
        <div className="space-y-2">
          {workout.exercises.map((ex, i) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              index={i}
              completed={completedExercises.has(ex.id)}
              onToggle={() => toggleExercise(ex.id)}
            />
          ))}
        </div>
      </div>

      {/* Cool-down */}
      <div>
        <p className="mb-2 text-xs font-medium text-muted uppercase tracking-wide">
          Cool-Down
        </p>
        <div className="space-y-2">
          {workout.cooldown.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-xl border border-border bg-white px-4 py-3"
            >
              <span className="mt-0.5 text-xs font-medium text-muted">
                {item.duration_sec}s
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.name}
                </p>
                <p className="text-xs text-muted">{item.instructions}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 pt-2">
        <button
          onClick={completeWorkout}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {saving ? "Saving…" : allDone ? "Complete Workout" : "Complete Workout (partial)"}
        </button>

        {!showSkip ? (
          <button
            onClick={() => setShowSkip(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-sm font-medium text-muted transition hover:border-accent hover:text-foreground"
          >
            <SkipForward className="h-4 w-4" />
            Skip Today
          </button>
        ) : (
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="mb-2 text-sm font-medium text-foreground">
              Why are you skipping?
            </p>
            <div className="mb-3 flex flex-wrap gap-2">
              {SKIP_REASONS.map((reason) => (
                <button
                  key={reason}
                  onClick={() => setSkipReason(reason)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    skipReason === reason
                      ? "border-accent bg-accent-light text-accent"
                      : "border-border text-muted hover:border-accent/40"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowSkip(false);
                  setSkipReason("");
                }}
                className="flex-1 rounded-lg border border-border py-2 text-sm text-muted"
              >
                Cancel
              </button>
              <button
                onClick={skipWorkout}
                disabled={!skipReason || skipping}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-100 py-2 text-sm font-medium text-foreground disabled:opacity-50"
              >
                {skipping && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {skipping ? "Saving…" : "Skip & Log"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

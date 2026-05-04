"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Snowflake,
  Play,
  Pause,
  RotateCcw,
  Check,
  Loader2,
  Trophy,
} from "lucide-react";

interface ColdLog {
  id: string;
  completed_at: string;
  week_number: number;
  duration_sec: number;
  target_sec: number;
  completed_target: boolean;
}

// Target: week 1 = 10s, +5s each week, max 120s
function targetForWeek(week: number): number {
  return Math.min(10 + (week - 1) * 5, 120);
}

function calculateStreak(logs: ColdLog[]): number {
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

export default function ColdShowerPage() {
  const [logs, setLogs] = useState<ColdLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(1);

  // Timer state
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const target = targetForWeek(currentWeek);

  useEffect(() => {
    Promise.all([
      fetch("/api/fitness/cold-logs").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ])
      .then(([logsData, profile]) => {
        if (Array.isArray(logsData)) setLogs(logsData);
        if (profile?.current_week) setCurrentWeek(profile.current_week);
      })
      .finally(() => setLoading(false));
  }, []);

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

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setSeconds(0);
    setSaved(false);
  }, []);

  const logSession = async () => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSaving(true);

    const body = {
      completed_at: new Date().toISOString(),
      week_number: currentWeek,
      duration_sec: seconds,
      target_sec: target,
      completed_target: seconds >= target,
    };

    try {
      const res = await fetch("/api/fitness/cold-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setLogs((prev) => [data, ...prev]);
      setSaved(true);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  const streak = calculateStreak(logs);
  const hitTarget = seconds >= target;
  const pct = Math.min((seconds / target) * 100, 100);
  const todayLogged = logs.some(
    (l) => l.completed_at.slice(0, 10) === new Date().toISOString().slice(0, 10)
  );

  return (
    <div className="space-y-5 pb-4">
      {/* Target card */}
      <div className="rounded-xl border border-border bg-white p-5 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
          <Snowflake className="h-6 w-6 text-blue-500" />
        </div>
        <p className="text-xs font-medium text-muted uppercase tracking-wide">
          Week {currentWeek} Target
        </p>
        <p className="mt-1 text-3xl font-bold text-foreground">{target}s</p>
        <p className="text-sm text-muted">cold exposure</p>
      </div>

      {/* Timer */}
      <div className="rounded-xl border border-border bg-white p-5">
        {/* Progress ring */}
        <div className="relative mx-auto mb-4 flex h-40 w-40 items-center justify-center">
          <svg className="absolute inset-0" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="8"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={hitTarget ? "#4a7c59" : "#3b82f6"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 70}`}
              strokeDashoffset={`${2 * Math.PI * 70 * (1 - pct / 100)}`}
              transform="rotate(-90 80 80)"
              className="transition-all duration-500"
            />
          </svg>
          <div className="text-center">
            <p className="text-4xl font-bold text-foreground">{seconds}</p>
            <p className="text-xs text-muted">seconds</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          {!saved && (
            <>
              {!running ? (
                <button
                  onClick={() => setRunning(true)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-sm"
                >
                  <Play className="h-5 w-5 ml-0.5" />
                </button>
              ) : (
                <button
                  onClick={() => setRunning(false)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-foreground"
                >
                  <Pause className="h-5 w-5" />
                </button>
              )}
              {seconds > 0 && !running && (
                <>
                  <button
                    onClick={reset}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-muted"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={logSession}
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    Log
                  </button>
                </>
              )}
            </>
          )}
          {saved && (
            <div className="text-center">
              <p className="mb-2 text-sm font-medium text-accent">
                {hitTarget ? "Target hit!" : "Session logged!"}
              </p>
              <button
                onClick={reset}
                className="text-sm text-muted underline underline-offset-2"
              >
                Log another
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Streak + stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-white p-4 text-center">
          <Trophy className="mx-auto mb-1 h-5 w-5 text-amber-500" />
          <p className="text-2xl font-bold text-foreground">{streak}</p>
          <p className="text-xs text-muted">day streak</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 text-center">
          <Snowflake className="mx-auto mb-1 h-5 w-5 text-blue-400" />
          <p className="text-2xl font-bold text-foreground">{logs.length}</p>
          <p className="text-xs text-muted">total sessions</p>
        </div>
      </div>

      {/* Today status */}
      {todayLogged && !saved && (
        <div className="rounded-lg bg-accent-light px-4 py-2.5 text-center text-sm text-accent">
          You&rsquo;ve already logged cold exposure today
        </div>
      )}

      {/* Science */}
      <div className="rounded-xl border border-border bg-white p-4">
        <p className="mb-1 text-sm font-semibold text-foreground">
          Why Cold Exposure?
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Brief cold exposure triggers a release of norepinephrine, a
          neurotransmitter that sharpens focus, lifts mood, and reduces
          inflammation. Studies show regular cold exposure can increase brown
          fat activation (improving metabolism), boost immune function, and
          build mental resilience. Start with short durations and gradually
          increase — consistency matters more than intensity.
        </p>
      </div>

      {/* Recent logs */}
      {logs.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-muted uppercase tracking-wide">
            Recent Sessions
          </p>
          <div className="space-y-2">
            {logs.slice(0, 7).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {log.duration_sec}s
                    {log.completed_target && (
                      <span className="ml-1.5 text-xs text-accent">
                        target hit
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(log.completed_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · Week {log.week_number}
                  </p>
                </div>
                <span className="text-xs text-muted">
                  / {log.target_sec}s target
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

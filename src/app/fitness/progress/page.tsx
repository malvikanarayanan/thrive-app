"use client";

import { useState, useEffect } from "react";
import { Check, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ── Types ──────────────────────────────────────────────────────────

interface Checkin {
  id: string;
  week_number: number;
  energy_score: number | null;
  strength_score: number | null;
  back_pain_score: number | null;
  brain_fog_score: number | null;
  cold_sensitivity_score: number | null;
  mood_score: number | null;
  sleep_score: number | null;
  stress_score: number | null;
  motivation_score: number | null;
  weight_kg: number | null;
  notes: string | null;
}

const METRICS = [
  { key: "energy_score", label: "Energy", color: "#f59e0b" },
  { key: "strength_score", label: "Strength", color: "#ef4444" },
  { key: "back_pain_score", label: "Back Pain", color: "#8b5cf6", inverted: true },
  { key: "brain_fog_score", label: "Brain Fog", color: "#6366f1", inverted: true },
  { key: "cold_sensitivity_score", label: "Cold Sensitivity", color: "#06b6d4", inverted: true },
  { key: "mood_score", label: "Mood", color: "#10b981" },
  { key: "sleep_score", label: "Sleep", color: "#3b82f6" },
  { key: "stress_score", label: "Stress", color: "#f97316", inverted: true },
  { key: "motivation_score", label: "Motivation", color: "#4a7c59" },
] as const;

// ── Score picker (button row, supports null/unselected) ────────────

function ScorePicker({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number | null;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className={`text-sm font-semibold ${value !== null ? "text-accent" : "text-muted"}`}>
          {value !== null ? `${value}/10` : "—"}
        </span>
      </div>
      {hint && <p className="mb-1.5 text-xs text-muted">{hint}</p>}
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
              value === n
                ? "bg-accent text-white"
                : "bg-gray-100 text-muted hover:bg-accent-light hover:text-accent"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Chart component ────────────────────────────────────────────────

function MetricChart({
  data,
  metricKey,
  label,
  color,
}: {
  data: Checkin[];
  metricKey: string;
  label: string;
  color: string;
}) {
  const chartData = data
    .filter((d) => d[metricKey as keyof Checkin] != null)
    .map((d) => ({
      week: `W${d.week_number}`,
      value: d[metricKey as keyof Checkin] as number,
    }));

  if (chartData.length < 1) return null;

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <p className="mb-2 text-sm font-medium text-foreground">{label}</p>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[1, 10]}
            ticks={[1, 5, 10]}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            width={24}
          />
          <Tooltip
            contentStyle={{
              fontSize: 12,
              borderRadius: 8,
              border: "1px solid #e2e8f0",
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 3, fill: color }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────

export default function ProgressPage() {
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form state — all null by default (user must actively set each score)
  const [energy, setEnergy] = useState<number | null>(null);
  const [strength, setStrength] = useState<number | null>(null);
  const [backPain, setBackPain] = useState<number | null>(null);
  const [brainFog, setBrainFog] = useState<number | null>(null);
  const [coldSensitivity, setColdSensitivity] = useState<number | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [sleep, setSleep] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [motivation, setMotivation] = useState<number | null>(null);
  const [weightLbs, setWeightLbs] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetch("/api/fitness/checkins")
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        setCheckins(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const submit = async () => {
    setSaving(true);
    const nextWeek =
      checkins.length > 0
        ? Math.max(...checkins.map((c) => c.week_number)) + 1
        : 1;

    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

    const body = {
      week_number: nextWeek,
      week_start_date: monday.toISOString().slice(0, 10),
      energy_score: energy,
      strength_score: strength,
      back_pain_score: backPain,
      brain_fog_score: brainFog,
      cold_sensitivity_score: coldSensitivity,
      mood_score: mood,
      sleep_score: sleep,
      stress_score: stress,
      motivation_score: motivation,
      weight_kg: weightLbs ? Math.round(Number(weightLbs) * 0.453592 * 10) / 10 : null,
      notes: notes || null,
    };

    try {
      const res = await fetch("/api/fitness/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCheckins((prev) => [...prev, data]);
      setSaved(true);
      setShowForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save check-in");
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

  return (
    <div className="space-y-6 pb-4">
      {/* ── Check-In Form ──────────────────────────────── */}
      <div className="rounded-xl border border-border bg-white">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex w-full items-center justify-between p-4"
        >
          <div>
            <p className="text-sm font-semibold text-foreground">
              Weekly Check-In
            </p>
            <p className="text-xs text-muted">
              {saved ? "Submitted this week" : "How are you feeling?"}
            </p>
          </div>
          {showForm ? (
            <ChevronUp className="h-4 w-4 text-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted" />
          )}
        </button>

        {showForm && !saved && (
          <div className="border-t border-border px-4 pb-4 pt-3">
            <div className="space-y-5">
              <ScorePicker label="Energy" value={energy} onChange={setEnergy} />
              <ScorePicker label="Strength" value={strength} onChange={setStrength} />
              <ScorePicker
                label="Back Pain"
                value={backPain}
                onChange={setBackPain}
                hint="1 = no pain, 10 = severe"
              />
              <ScorePicker
                label="Brain Fog"
                value={brainFog}
                onChange={setBrainFog}
                hint="1 = clear, 10 = heavy fog"
              />
              <ScorePicker
                label="Cold Sensitivity"
                value={coldSensitivity}
                onChange={setColdSensitivity}
                hint="1 = not cold, 10 = very cold"
              />
              <ScorePicker label="Mood" value={mood} onChange={setMood} />
              <ScorePicker label="Sleep Quality" value={sleep} onChange={setSleep} />
              <ScorePicker
                label="Stress"
                value={stress}
                onChange={setStress}
                hint="1 = calm, 10 = overwhelmed"
              />
              <ScorePicker
                label="Motivation"
                value={motivation}
                onChange={setMotivation}
              />

              {/* Weight */}
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Weight (lbs) — optional
                </label>
                <input
                  type="number"
                  placeholder="e.g. 99"
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Notes — optional
                </label>
                <textarea
                  rows={2}
                  placeholder="Anything to note this week?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <button
                onClick={submit}
                disabled={saving || ![energy, strength, backPain, brainFog, coldSensitivity, mood, sleep, stress, motivation].some(v => v !== null)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {saving ? "Saving…" : "Submit Check-In"}
              </button>
            </div>
          </div>
        )}

        {saved && (
          <div className="border-t border-border px-4 py-3 text-center">
            <p className="text-sm text-accent font-medium">
              Check-in submitted!
            </p>
          </div>
        )}
      </div>

      {/* ── Progress Charts ────────────────────────────── */}
      {checkins.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-medium text-muted uppercase tracking-wide">
            Progress Over Time
          </p>
          <div className="space-y-3">
            {METRICS.map((m) => (
              <MetricChart
                key={m.key}
                data={checkins}
                metricKey={m.key}
                label={m.label}
                color={m.color}
              />
            ))}
          </div>
        </div>
      )}

      {checkins.length === 0 && !showForm && (
        <div className="py-8 text-center">
          <p className="text-sm text-muted">
            No check-ins yet. Submit your first one above!
          </p>
        </div>
      )}
    </div>
  );
}

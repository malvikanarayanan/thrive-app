"use client";

import { useState, useEffect } from "react";
import {
  Droplets,
  Plus,
  Minus,
  Pill,
  Loader2,
  AlertTriangle,
} from "lucide-react";

interface HydrationLog {
  id: string;
  log_date: string;
  oz_consumed: number;
  target_oz: number;
  creatine_taken: boolean;
  hit_target: boolean;
}

function getStatusColor(oz: number): { fill: string; text: string; bg: string; label: string } {
  if (oz >= 60) return { fill: "#4a7c59", text: "text-green-700", bg: "bg-green-50", label: "On track!" };
  if (oz >= 30) return { fill: "#eab308", text: "text-yellow-700", bg: "bg-yellow-50", label: "Keep going" };
  return { fill: "#ef4444", text: "text-red-700", bg: "bg-red-50", label: "Drink up!" };
}

export default function HydrationPage() {
  const [log, setLog] = useState<HydrationLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const target = 80;
  const oz = log?.oz_consumed ?? 0;
  const pct = Math.min((oz / target) * 100, 100);
  const status = getStatusColor(oz);
  const glasses = Math.floor(oz / 8);

  useEffect(() => {
    fetch("/api/wellness/hydration-logs")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.id) setLog(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const addWater = async (amount: number) => {
    setSaving(true);
    const newOz = Math.max(0, oz + amount);

    try {
      const res = await fetch("/api/wellness/hydration-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oz_consumed: newOz,
          target_oz: target,
          creatine_taken: log?.creatine_taken ?? false,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setLog(data);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const toggleCreatine = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/wellness/hydration-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oz_consumed: oz,
          target_oz: target,
          creatine_taken: !(log?.creatine_taken ?? false),
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setLog(data);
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

  return (
    <div className="space-y-5 pb-4">
      {/* Water bottle visual */}
      <div className="rounded-xl border border-border bg-white p-6">
        <div className="mx-auto flex max-w-[200px] flex-col items-center">
          {/* Bottle */}
          <div className="relative mb-4 w-28">
            {/* Bottle cap */}
            <div className="mx-auto mb-0.5 h-3 w-12 rounded-t-lg bg-gray-200" />
            <div className="mx-auto mb-0 h-2 w-16 rounded-t-sm bg-gray-200" />
            {/* Bottle body */}
            <div className="relative h-56 w-full overflow-hidden rounded-b-2xl rounded-t-sm border-2 border-gray-200 bg-gray-50">
              {/* Water fill */}
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out rounded-b-xl"
                style={{
                  height: `${pct}%`,
                  backgroundColor: status.fill,
                  opacity: 0.25,
                }}
              />
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out rounded-b-xl"
                style={{
                  height: `${pct}%`,
                  background: `linear-gradient(180deg, ${status.fill}40, ${status.fill}60)`,
                }}
              />
              {/* Wave effect at top of water */}
              {pct > 0 && pct < 100 && (
                <div
                  className="absolute inset-x-0 h-3 transition-all duration-700"
                  style={{
                    bottom: `${pct}%`,
                    background: `radial-gradient(ellipse at 50% 100%, ${status.fill}30, transparent)`,
                    transform: "translateY(50%)",
                  }}
                />
              )}
              {/* Target line */}
              <div className="absolute inset-x-2 border-t-2 border-dashed border-gray-300" style={{ bottom: "100%" }}>
              </div>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Droplets className="mb-1 h-6 w-6" style={{ color: status.fill }} />
                <p className="text-3xl font-bold text-foreground">{oz}</p>
                <p className="text-xs text-muted">of {target} oz</p>
              </div>
            </div>
          </div>

          {/* Status label */}
          <div className={`rounded-full px-3 py-1 text-xs font-medium ${status.bg} ${status.text}`}>
            {oz >= target ? "Target reached!" : status.label}
          </div>
        </div>

        {/* Glasses indicator */}
        <div className="mt-4 flex justify-center gap-1">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`h-2 w-2 rounded-full transition ${
                i < glasses ? "bg-accent" : "bg-gray-200"
              }`}
              title={`Glass ${i + 1}`}
            />
          ))}
        </div>
        <p className="mt-1 text-center text-xs text-muted">
          {glasses} of 10 glasses
        </p>
      </div>

      {/* Add / Remove buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => addWater(-8)}
          disabled={saving || oz <= 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-white py-3.5 text-sm font-medium text-muted transition hover:border-accent disabled:opacity-30"
        >
          <Minus className="h-4 w-4" />
          -8 oz
        </button>
        <button
          onClick={() => addWater(8)}
          disabled={saving}
          className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          +8 oz (1 glass)
        </button>
      </div>

      {/* Quick add */}
      <div className="flex gap-2">
        {[4, 12, 16, 20].map((amount) => (
          <button
            key={amount}
            onClick={() => addWater(amount)}
            disabled={saving}
            className="flex-1 rounded-lg border border-border bg-white py-2 text-center text-xs font-medium text-muted transition hover:border-accent hover:text-accent disabled:opacity-50"
          >
            +{amount} oz
          </button>
        ))}
      </div>

      {/* Creatine checkbox */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-white px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50">
            <Pill className="h-4 w-4 text-violet-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Took creatine today
            </p>
            <p className="text-xs text-muted">5g daily dose</p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={log?.creatine_taken ?? false}
          onClick={toggleCreatine}
          disabled={saving}
          className={`relative h-6 w-10 rounded-full transition ${
            log?.creatine_taken ? "bg-accent" : "bg-gray-200"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              log?.creatine_taken ? "translate-x-4" : ""
            }`}
          />
        </button>
      </label>

      {/* Creatine warning */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="mb-1 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <p className="text-sm font-semibold text-amber-800">
            Hydration Reminder
          </p>
        </div>
        <p className="text-sm leading-relaxed text-amber-700">
          You take creatine daily — your water target is 80oz minimum.
          Headaches are a sign of underhydration. Creatine pulls water into
          your muscles, so staying well-hydrated is essential.
        </p>
      </div>
    </div>
  );
}

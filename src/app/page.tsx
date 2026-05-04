"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Beef,
  Droplets,
  CalendarHeart,
  Trophy,
  UtensilsCrossed,
  ClipboardList,
  Play,
  User,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────

interface DashboardData {
  profile: {
    first_name: string | null;
    primary_goal: string | null;
    event_date: string | null;
    calorie_target: number | null;
    protein_target_g: number | null;
    water_target_oz: number | null;
    current_phase: number | null;
    current_week: number | null;
  };
  streak: number;
}

// ── Helpers ────────────────────────────────────────────────────────

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + "T00:00:00");
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

const PHASE_NAMES: Record<number, string> = {
  1: "Foundation",
  2: "Building",
  3: "Intensify",
  4: "Peak & Maintain",
};

// ── Skeleton components ────────────────────────────────────────────

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-white ${className}`}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-8">
      <SkeletonBlock className="mb-2 h-9 w-64" />
      <SkeletonBlock className="mb-6 h-5 w-48" />
      <div className="mb-6 grid grid-cols-2 gap-3">
        <SkeletonBlock className="h-28" />
        <SkeletonBlock className="h-28" />
      </div>
      <SkeletonBlock className="mb-6 h-24" />
      <div className="grid grid-cols-2 gap-3">
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const profile = data?.profile;
  const streak = data?.streak ?? 0;
  const name = profile?.first_name ?? "there";
  const today = new Date();
  const countdown =
    profile?.event_date ? daysUntil(profile.event_date) : null;
  const phase = profile?.current_phase ?? 1;
  const week = profile?.current_week ?? 1;

  return (
    <div className="mx-auto max-w-lg px-4 pt-8">
      {/* ── Greeting ──────────────────────────────────── */}
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">
          {getGreeting()}, {name}
        </h1>
        <Link
          href="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white transition hover:border-accent"
        >
          <User className="h-4 w-4 text-muted" />
        </Link>
      </div>
      <p className="mb-6 text-sm text-muted">
        {formatDate(today)} &middot; Phase {phase}{" "}
        <span className="text-muted/60">({PHASE_NAMES[phase] ?? ""})</span>{" "}
        &middot; Week {week}
      </p>

      {/* ── Countdown & Streak ────────────────────────── */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        {/* Wedding countdown */}
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-2 flex items-center gap-2">
            <CalendarHeart className="h-4 w-4 text-accent" />
            <span className="text-xs font-medium text-muted">
              Wedding
            </span>
          </div>
          {countdown !== null ? (
            <>
              <p className="text-3xl font-bold text-foreground">{countdown}</p>
              <p className="text-xs text-muted">days to go</p>
            </>
          ) : (
            <p className="text-sm text-muted">No event set</p>
          )}
        </div>

        {/* Streak */}
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-2 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-medium text-muted">
              Weekly Streak
            </span>
          </div>
          <p className="text-3xl font-bold text-foreground">{streak}</p>
          <p className="text-xs text-muted">
            {streak === 1 ? "day" : "days"} in a row
          </p>
        </div>
      </div>

      {/* ── Today's Targets ───────────────────────────── */}
      <div className="mb-5 rounded-xl border border-border bg-white p-4">
        <p className="mb-3 text-xs font-medium text-muted uppercase tracking-wide">
          Today&rsquo;s Targets
        </p>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-orange-50">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
            <p className="text-lg font-bold text-foreground">
              {profile?.calorie_target ?? "—"}
            </p>
            <p className="text-xs text-muted">calories</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
              <Beef className="h-5 w-5 text-red-400" />
            </div>
            <p className="text-lg font-bold text-foreground">
              {profile?.protein_target_g ? `${profile.protein_target_g}g` : "—"}
            </p>
            <p className="text-xs text-muted">protein</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
              <Droplets className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-lg font-bold text-foreground">
              {profile?.water_target_oz ? `${profile.water_target_oz}oz` : "—"}
            </p>
            <p className="text-xs text-muted">water</p>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ─────────────────────────────── */}
      <p className="mb-3 text-xs font-medium text-muted uppercase tracking-wide">
        Quick Actions
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/nutrition/log"
          className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition hover:border-accent hover:shadow-sm"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-light">
            <UtensilsCrossed className="h-4 w-4 text-accent" />
          </div>
          <span className="text-sm font-medium text-foreground">
            Log Meal
          </span>
        </Link>

        <Link
          href="/fitness/log"
          className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition hover:border-accent hover:shadow-sm"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-light">
            <ClipboardList className="h-4 w-4 text-accent" />
          </div>
          <span className="text-sm font-medium text-foreground">
            Log Workout
          </span>
        </Link>

        <Link
          href="/nutrition"
          className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition hover:border-accent hover:shadow-sm"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50">
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <span className="text-sm font-medium text-foreground">
            Meal Plan
          </span>
        </Link>

        <Link
          href="/fitness"
          className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition hover:border-accent hover:shadow-sm"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
            <Play className="h-4 w-4 text-blue-500" />
          </div>
          <span className="text-sm font-medium text-foreground">
            Today&rsquo;s Workout
          </span>
        </Link>
      </div>
    </div>
  );
}

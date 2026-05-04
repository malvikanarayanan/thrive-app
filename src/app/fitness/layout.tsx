"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ChatPanel from "@/components/ChatPanel";

const tabs = [
  { href: "/fitness", label: "Today" },
  { href: "/fitness/progress", label: "Progress" },
  { href: "/fitness/cold", label: "Cold" },
  { href: "/fitness/program", label: "Program" },
];

const FITNESS_STARTERS = [
  "Give me today's full workout",
  "My lower back hurts — modify my workout",
  "I only have 15 minutes, give me something quick",
  "What cardio should I do today?",
];

export default function FitnessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <h1 className="mb-4 text-2xl font-bold text-foreground">Fitness</h1>

      <div className="mb-6 flex gap-1 rounded-xl bg-white border border-border p-1">
        {tabs.map((tab) => {
          const active =
            tab.href === "/fitness"
              ? pathname === "/fitness" || pathname === "/fitness/today"
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 rounded-lg py-2 text-center text-sm font-medium transition ${
                active
                  ? "bg-accent text-white shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {children}
      <ChatPanel module="fitness" starters={FITNESS_STARTERS} />
    </div>
  );
}

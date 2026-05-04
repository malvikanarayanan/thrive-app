"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ChatPanel from "@/components/ChatPanel";

const tabs = [
  { href: "/nutrition", label: "Meal Plan" },
  { href: "/nutrition/grocery", label: "Grocery" },
  { href: "/nutrition/pantry", label: "Pantry" },
  { href: "/nutrition/targets", label: "Targets" },
];

const NUTRITION_STARTERS = [
  "Generate my meal plan for this week",
  "What should I eat today for brain health?",
  "Give me a quick high-protein pescatarian lunch idea",
  "Am I hitting my protein target?",
];

export default function NutritionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLogPage = pathname === "/nutrition/log";

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      {!isLogPage && (
        <>
          <h1 className="mb-4 text-2xl font-bold text-foreground">
            Nutrition
          </h1>
          <div className="mb-6 flex gap-1 rounded-xl border border-border bg-white p-1">
            {tabs.map((tab) => {
              const active =
                tab.href === "/nutrition"
                  ? pathname === "/nutrition" ||
                    pathname === "/nutrition/plan"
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
        </>
      )}
      {children}
      {!isLogPage && (
        <ChatPanel module="nutrition" starters={NUTRITION_STARTERS} />
      )}
    </div>
  );
}

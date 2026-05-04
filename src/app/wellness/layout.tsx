"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/wellness", label: "Hydration" },
  { href: "/wellness/meditation", label: "Meditation" },
  { href: "/wellness/brain", label: "Brain Health" },
];

export default function WellnessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <h1 className="mb-4 text-2xl font-bold text-foreground">Wellness</h1>
      <div className="mb-6 flex gap-1 rounded-xl border border-border bg-white p-1">
        {tabs.map((tab) => {
          const active =
            tab.href === "/wellness"
              ? pathname === "/wellness" ||
                pathname === "/wellness/hydration"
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
    </div>
  );
}

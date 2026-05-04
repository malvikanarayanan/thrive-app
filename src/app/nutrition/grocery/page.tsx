"use client";

import { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Sparkles,
  Loader2,
  RefreshCw,
  Check,
  DollarSign,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────

interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  estimated_cost: number;
  checked: boolean;
  store_brand_swap: string | null;
  bulk_buy: boolean;
  frozen_ok: boolean;
}

interface GrocerySection {
  name: string;
  items: GroceryItem[];
}

interface ListData {
  sections: GrocerySection[];
  estimated_total: number;
  monthly_savings_estimate: number;
  pantry_staples_needed: string[];
}

interface GroceryList {
  id: string;
  list_data: ListData;
  estimated_total: number;
  week_start_date: string;
}

// ── Placeholder generator ──────────────────────────────────────────

// (Placeholder generator removed — AI generation via /api/ai/generate-grocery-list)

// ── Main Page ──────────────────────────────────────────────────────

export default function GroceryPage() {
  const [list, setList] = useState<GroceryList | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchList = () => {
    setLoading(true);
    fetch("/api/nutrition/grocery-lists")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.id) setList(data);
        else setList(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, []);

  const generateList = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-grocery-list", { method: "POST" });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          res.status === 504
            ? "Request timed out. Try again in a moment."
            : `Server returned invalid response (${res.status})`
        );
      }
      if (data.error) throw new Error(data.error);
      setList(data);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to generate list");
    } finally {
      setGenerating(false);
    }
  };

  const toggleItem = (sectionIdx: number, itemIdx: number) => {
    if (!list) return;

    const updated = { ...list };
    const newListData = JSON.parse(JSON.stringify(updated.list_data)) as ListData;
    newListData.sections[sectionIdx].items[itemIdx].checked =
      !newListData.sections[sectionIdx].items[itemIdx].checked;
    updated.list_data = newListData;
    setList(updated);

    // Debounced save
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      fetch("/api/nutrition/grocery-lists", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: list.id, list_data: newListData }),
      });
    }, 500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light">
          <ShoppingCart className="h-8 w-8 text-accent" />
        </div>
        <h2 className="mb-1 text-lg font-bold text-foreground">
          No grocery list yet
        </h2>
        <p className="mb-6 text-sm text-muted">
          Generate a grocery list based on your meal plan.
        </p>
        <button
          onClick={generateList}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {generating ? "Generating…" : "Generate Grocery List"}
        </button>
      </div>
    );
  }

  const listData = list.list_data;
  const totalItems = listData.sections.reduce(
    (s, sec) => s + sec.items.length,
    0
  );
  const checkedItems = listData.sections.reduce(
    (s, sec) => s + sec.items.filter((i) => i.checked).length,
    0
  );

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted">
            {checkedItems}/{totalItems} items checked
          </p>
          <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{
                width: `${totalItems > 0 ? (checkedItems / totalItems) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
        <button
          onClick={generateList}
          disabled={generating}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          Regenerate
        </button>
      </div>

      {/* Cost summary */}
      <div className="flex gap-3">
        <div className="flex-1 rounded-xl border border-border bg-white p-3 text-center">
          <DollarSign className="mx-auto mb-1 h-4 w-4 text-accent" />
          <p className="text-lg font-bold text-foreground">
            ${listData.estimated_total.toFixed(0)}
          </p>
          <p className="text-xs text-muted">est. weekly</p>
        </div>
        <div className="flex-1 rounded-xl border border-border bg-white p-3 text-center">
          <DollarSign className="mx-auto mb-1 h-4 w-4 text-green-500" />
          <p className="text-lg font-bold text-green-600">
            ${listData.monthly_savings_estimate}/mo
          </p>
          <p className="text-xs text-muted">potential savings</p>
        </div>
      </div>

      {/* Sections */}
      {listData.sections.map((section, sIdx) => {
        const sectionChecked = section.items.filter((i) => i.checked).length;
        const allChecked = sectionChecked === section.items.length;

        return (
          <div
            key={section.name}
            className="rounded-xl border border-border bg-white"
          >
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-sm font-semibold text-foreground">
                {section.name}
              </p>
              <span
                className={`text-xs ${
                  allChecked ? "text-accent" : "text-muted"
                }`}
              >
                {sectionChecked}/{section.items.length}
              </span>
            </div>
            <div className="border-t border-border">
              {section.items.map((item, iIdx) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition hover:bg-gray-50 ${
                    iIdx > 0 ? "border-t border-border/50" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(sIdx, iIdx)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                      item.checked
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-white"
                    }`}
                  >
                    {item.checked && <Check className="h-3 w-3" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${
                        item.checked
                          ? "text-muted line-through"
                          : "text-foreground"
                      }`}
                    >
                      {item.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span>
                        {item.quantity} {item.unit}
                      </span>
                      {item.store_brand_swap && (
                        <span className="text-accent">
                          {item.store_brand_swap}
                        </span>
                      )}
                      {item.bulk_buy && (
                        <span className="rounded bg-blue-50 px-1 py-0.5 text-[10px] text-blue-500">
                          Bulk
                        </span>
                      )}
                      {item.frozen_ok && (
                        <span className="rounded bg-cyan-50 px-1 py-0.5 text-[10px] text-cyan-500">
                          Frozen OK
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-muted">
                    ${item.estimated_cost.toFixed(2)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        );
      })}

      {/* Pantry staples */}
      {listData.pantry_staples_needed.length > 0 && (
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="mb-2 text-sm font-semibold text-foreground">
            Pantry Staples to Check
          </p>
          <p className="text-xs text-muted">
            Make sure you have: {listData.pantry_staples_needed.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}

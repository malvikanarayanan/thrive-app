"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Loader2, Package } from "lucide-react";

interface PantryItem {
  id: string;
  name: string;
  quantity: string | null;
  unit: string | null;
}

const COMMON_UNITS = ["lbs", "oz", "cups", "bags", "cans", "pieces", "bunch", "dozen", "box"];

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function PantryPage() {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");

  useEffect(() => {
    fetch("/api/nutrition/pantry")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const addItem = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/nutrition/pantry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          quantity: quantity.trim() || null,
          unit: unit.trim() || null,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setItems((prev) => [data, ...prev]);
      setName("");
      setQuantity("");
      setUnit("");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to add item");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/nutrition/pantry?id=${id}`, { method: "DELETE" });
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
      {/* Add item form */}
      <div className="rounded-xl border border-border bg-white p-4">
        <p className="mb-3 text-sm font-semibold text-foreground">
          Add an ingredient you have at home
        </p>
        <div className="space-y-3">
          <input
            className={inputClass}
            placeholder="Ingredient name (e.g. Salmon)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
          />
          <div className="flex gap-2">
            <input
              className={inputClass}
              placeholder="Qty (e.g. 2)"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              style={{ flex: 1 }}
            />
            <select
              className={inputClass}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              style={{ flex: 1 }}
            >
              <option value="">Unit</option>
              {COMMON_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={addItem}
            disabled={!name.trim() || saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {saving ? "Adding..." : "Add to Pantry"}
          </button>
        </div>
      </div>

      {/* Info note */}
      <p className="rounded-lg bg-accent-light/40 px-4 py-2.5 text-xs text-accent">
        These ingredients are sent to the AI when generating meal plans and
        grocery lists — it will prioritize using what you have and exclude
        them from your shopping list.
      </p>

      {/* Items list */}
      {items.length === 0 ? (
        <div className="py-12 text-center">
          <Package className="mx-auto mb-2 h-8 w-8 text-muted" />
          <p className="text-sm font-medium text-foreground">
            Your pantry is empty
          </p>
          <p className="text-xs text-muted">
            Add ingredients you have at home to get smarter meal plans
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
            {items.length} item{items.length !== 1 ? "s" : ""} in pantry
          </p>
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {item.name}
                  </p>
                  {(item.quantity || item.unit) && (
                    <p className="text-xs text-muted">
                      {[item.quantity, item.unit].filter(Boolean).join(" ")}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

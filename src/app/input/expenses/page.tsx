"use client";

import { useEffect, useState, useCallback } from "react";
import type { Store, ExpenseEntry } from "@/lib/types";
import { EXPENSE_CATEGORIES } from "@/lib/expenseCategories";
import { formatKRW, todayStr } from "@/lib/format";

export default function ExpensesInputPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [entries, setEntries] = useState<ExpenseEntry[]>([]);
  const [storeId, setStoreId] = useState("");
  const [date, setDate] = useState(todayStr());
  const [vendor, setVendor] = useState("");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const res = await fetch("/api/expenses?limit=30");
    setEntries(await res.json());
  }, []);

  useEffect(() => {
    fetch("/api/stores")
      .then((r) => r.json())
      .then((data: Store[]) => {
        setStores(data);
        if (data.length > 0) setStoreId(String(data[0].id));
      });
    loadEntries();
  }, [loadEntries]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: Number(storeId),
          date,
          vendor,
          category,
          amount: Number(amount || 0),
          memo,
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "저장에 실패했습니다.");
      }
      setVendor("");
      setAmount("");
      setMemo("");
      await loadEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    await loadEntries();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">지출 입력 (거래처별)</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg border border-neutral-200 p-5 grid gap-4 sm:grid-cols-2"
      >
        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">매장</label>
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            required
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">날짜</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">거래처명</label>
          <input
            type="text"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            placeholder="예: OO식자재, OO부동산"
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">지출 항목</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">금액 (원)</label>
          <input
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            placeholder="0"
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">메모 (선택)</label>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            placeholder="특이사항"
          />
        </div>

        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={submitting || stores.length === 0}
            className="bg-neutral-900 text-white rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            {submitting ? "저장 중..." : "지출 저장"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-neutral-500">
              <th className="px-4 py-2 font-medium">날짜</th>
              <th className="px-4 py-2 font-medium">매장</th>
              <th className="px-4 py-2 font-medium">거래처</th>
              <th className="px-4 py-2 font-medium">항목</th>
              <th className="px-4 py-2 font-medium text-right">금액</th>
              <th className="px-4 py-2 font-medium">메모</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-2 whitespace-nowrap">{e.date.slice(0, 10)}</td>
                <td className="px-4 py-2 whitespace-nowrap">{e.store.name}</td>
                <td className="px-4 py-2 whitespace-nowrap">{e.vendor}</td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <span className="inline-block rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                    {e.category}
                  </span>
                </td>
                <td className="px-4 py-2 text-right whitespace-nowrap font-medium">
                  {formatKRW(e.amount)}
                </td>
                <td className="px-4 py-2 text-neutral-500">{e.memo}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="text-neutral-400 hover:text-red-600 text-xs"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-400">
                  입력된 지출이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

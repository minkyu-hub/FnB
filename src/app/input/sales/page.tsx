"use client";

import { useEffect, useState, useCallback } from "react";
import type { Store, SalesEntry } from "@/lib/types";
import { formatKRW, todayStr } from "@/lib/format";

export default function SalesInputPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [entries, setEntries] = useState<SalesEntry[]>([]);
  const [storeId, setStoreId] = useState("");
  const [date, setDate] = useState(todayStr());
  const [cashSales, setCashSales] = useState("");
  const [cardSales, setCardSales] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const res = await fetch("/api/sales?limit=30");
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
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: Number(storeId),
          date,
          cashSales: Number(cashSales || 0),
          cardSales: Number(cardSales || 0),
          memo,
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "저장에 실패했습니다.");
      }
      setCashSales("");
      setCardSales("");
      setMemo("");
      await loadEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/sales/${id}`, { method: "DELETE" });
    await loadEntries();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">매출 입력</h1>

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
          <label className="text-sm text-neutral-600">현금매출 (원)</label>
          <input
            type="number"
            min="0"
            value={cashSales}
            onChange={(e) => setCashSales(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            placeholder="0"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-neutral-600">카드매출 (원)</label>
          <input
            type="number"
            min="0"
            value={cardSales}
            onChange={(e) => setCardSales(e.target.value)}
            className="border border-neutral-300 rounded-md px-3 py-2"
            placeholder="0"
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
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
            {submitting ? "저장 중..." : "매출 저장"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-neutral-500">
              <th className="px-4 py-2 font-medium">날짜</th>
              <th className="px-4 py-2 font-medium">매장</th>
              <th className="px-4 py-2 font-medium text-right">현금매출</th>
              <th className="px-4 py-2 font-medium text-right">카드매출</th>
              <th className="px-4 py-2 font-medium text-right">합계</th>
              <th className="px-4 py-2 font-medium">메모</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-2 whitespace-nowrap">{e.date.slice(0, 10)}</td>
                <td className="px-4 py-2 whitespace-nowrap">{e.store.name}</td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {formatKRW(e.cashSales)}
                </td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {formatKRW(e.cardSales)}
                </td>
                <td className="px-4 py-2 text-right whitespace-nowrap font-medium">
                  {formatKRW(e.cashSales + e.cardSales)}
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
                  입력된 매출이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

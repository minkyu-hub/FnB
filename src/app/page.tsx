"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { SummaryResponse } from "@/lib/summaryTypes";
import { formatKRW, todayStr, daysAgoStr } from "@/lib/format";

const COLORS = [
  "#0f766e",
  "#2563eb",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#059669",
  "#db2777",
  "#4b5563",
];

const PRESETS = [
  { label: "오늘", from: () => todayStr(), to: () => todayStr() },
  { label: "최근 7일", from: () => daysAgoStr(6), to: () => todayStr() },
  { label: "최근 30일", from: () => daysAgoStr(29), to: () => todayStr() },
  {
    label: "이번 달",
    from: () => {
      const d = new Date();
      return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
    },
    to: () => todayStr(),
  },
];

function SummaryCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "positive" | "negative";
}) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-red-600"
        : "text-neutral-900";
  return (
    <div className="bg-white rounded-lg border border-neutral-200 px-4 py-3">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`text-lg font-semibold ${toneClass}`}>{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [from, setFrom] = useState(daysAgoStr(29));
  const [to, setTo] = useState(todayStr());
  const [storeId, setStoreId] = useState<string>("all");
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ from, to });
    if (storeId !== "all") params.set("storeId", storeId);
    fetch(`/api/summary?${params.toString()}`)
      .then((r) => r.json())
      .then((d: SummaryResponse) => setData(d))
      .finally(() => setLoading(false));
  }, [from, to, storeId]);

  const totals = useMemo(() => {
    if (!data) return null;
    const rows = data.byStore;
    const totalSales = rows.reduce((sum, r) => sum + r.totalSales, 0);
    const totalExpense = rows.reduce((sum, r) => sum + r.totalExpense, 0);
    const totalLabor = rows.reduce((sum, r) => sum + r.totalLabor, 0);
    const profit = totalSales - totalExpense - totalLabor;
    const marginPct = totalSales > 0 ? (profit / totalSales) * 100 : 0;
    return { totalSales, totalExpense, totalLabor, profit, marginPct };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-xl font-semibold">매장 정산 대시보드</h1>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setFrom(p.from());
                setTo(p.to());
              }}
              className="text-xs rounded-full border border-neutral-300 px-3 py-1 text-neutral-600 hover:bg-neutral-100"
            >
              {p.label}
            </button>
          ))}
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border border-neutral-300 rounded-md px-2 py-1 text-sm"
          />
          <span className="text-neutral-400 text-sm">~</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border border-neutral-300 rounded-md px-2 py-1 text-sm"
          />
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            className="border border-neutral-300 rounded-md px-2 py-1 text-sm"
          >
            <option value="all">전체 매장</option>
            {data?.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-neutral-400">불러오는 중...</p>}

      {!loading && data && totals && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <SummaryCard label="총매출" value={formatKRW(totals.totalSales)} />
            <SummaryCard label="총지출" value={formatKRW(totals.totalExpense)} />
            <SummaryCard label="인건비" value={formatKRW(totals.totalLabor)} />
            <SummaryCard
              label="영업이익"
              value={formatKRW(totals.profit)}
              tone={totals.profit >= 0 ? "positive" : "negative"}
            />
            <SummaryCard
              label="이익률"
              value={`${totals.marginPct.toFixed(1)}%`}
              tone={totals.profit >= 0 ? "positive" : "negative"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="bg-white rounded-lg border border-neutral-200 p-4">
              <h2 className="text-sm font-medium text-neutral-700 mb-3">
                일별 매출·이익 추이
              </h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data.dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `${Math.round(v / 10000)}만`}
                  />
                  <Tooltip formatter={(v) => formatKRW(Number(v))} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="totalSales"
                    name="매출"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    name="영업이익"
                    stroke="#0f766e"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              {data.dailyTrend.length === 0 && (
                <p className="text-center text-sm text-neutral-400 mt-4">
                  선택한 기간에 데이터가 없습니다.
                </p>
              )}
            </div>

            <div className="bg-white rounded-lg border border-neutral-200 p-4">
              <h2 className="text-sm font-medium text-neutral-700 mb-3">
                지출 항목 구성
              </h2>
              {data.expenseByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={data.expenseByCategory}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={(entry) => entry.name}
                    >
                      {data.expenseByCategory.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatKRW(Number(v))} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-sm text-neutral-400 py-16">
                  선택한 기간에 지출 데이터가 없습니다.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-neutral-200 p-4">
            <h2 className="text-sm font-medium text-neutral-700 mb-3">
              매장별 매출·이익 비교
            </h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.byStore}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="storeName" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 10000)}만`}
                />
                <Tooltip formatter={(v) => formatKRW(Number(v))} />
                <Legend />
                <Bar dataKey="totalSales" name="매출" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="totalExpense" name="지출" fill="#d97706" radius={[4, 4, 0, 0]} />
                <Bar dataKey="totalLabor" name="인건비" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="영업이익" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-left text-neutral-500">
                  <th className="px-4 py-2 font-medium">매장</th>
                  <th className="px-4 py-2 font-medium text-right">현금매출</th>
                  <th className="px-4 py-2 font-medium text-right">카드매출</th>
                  <th className="px-4 py-2 font-medium text-right">총매출</th>
                  <th className="px-4 py-2 font-medium text-right">지출</th>
                  <th className="px-4 py-2 font-medium text-right">인건비</th>
                  <th className="px-4 py-2 font-medium text-right">영업이익</th>
                  <th className="px-4 py-2 font-medium text-right">이익률</th>
                </tr>
              </thead>
              <tbody>
                {data.byStore.map((s) => (
                  <tr key={s.storeId} className="border-b border-neutral-100 last:border-0">
                    <td className="px-4 py-2 whitespace-nowrap font-medium">
                      {s.storeName}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      {formatKRW(s.cashSales)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      {formatKRW(s.cardSales)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      {formatKRW(s.totalSales)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      {formatKRW(s.totalExpense)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      {formatKRW(s.totalLabor)}
                    </td>
                    <td
                      className={`px-4 py-2 text-right whitespace-nowrap font-medium ${
                        s.profit >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {formatKRW(s.profit)}
                    </td>
                    <td
                      className={`px-4 py-2 text-right whitespace-nowrap ${
                        s.profit >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {s.marginPct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

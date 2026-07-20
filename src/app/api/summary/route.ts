import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!from || !to) {
    return NextResponse.json({ error: "from, to 날짜가 필요합니다." }, { status: 400 });
  }

  const dateFilter = { gte: new Date(from), lte: new Date(`${to}T23:59:59.999`) };
  const storeFilter = storeId ? { storeId: Number(storeId) } : {};

  const [stores, sales, expenses, labor] = await Promise.all([
    prisma.store.findMany({ orderBy: { id: "asc" } }),
    prisma.salesEntry.findMany({ where: { date: dateFilter, ...storeFilter } }),
    prisma.expenseEntry.findMany({ where: { date: dateFilter, ...storeFilter } }),
    prisma.laborEntry.findMany({ where: { date: dateFilter, ...storeFilter } }),
  ]);

  const byStoreMap = new Map<
    number,
    { cashSales: number; cardSales: number; totalExpense: number; totalLabor: number }
  >();
  const ensure = (id: number) => {
    if (!byStoreMap.has(id)) {
      byStoreMap.set(id, { cashSales: 0, cardSales: 0, totalExpense: 0, totalLabor: 0 });
    }
    return byStoreMap.get(id)!;
  };

  for (const s of sales) {
    const acc = ensure(s.storeId);
    acc.cashSales += s.cashSales;
    acc.cardSales += s.cardSales;
  }
  for (const e of expenses) {
    ensure(e.storeId).totalExpense += e.amount;
  }
  for (const l of labor) {
    ensure(l.storeId).totalLabor += l.amount;
  }

  const byStore = stores
    .filter((store) => !storeId || store.id === Number(storeId))
    .map((store) => {
      const acc = byStoreMap.get(store.id) ?? {
        cashSales: 0,
        cardSales: 0,
        totalExpense: 0,
        totalLabor: 0,
      };
      const totalSales = acc.cashSales + acc.cardSales;
      const profit = totalSales - acc.totalExpense - acc.totalLabor;
      const marginPct = totalSales > 0 ? (profit / totalSales) * 100 : 0;
      return {
        storeId: store.id,
        storeName: store.name,
        cashSales: acc.cashSales,
        cardSales: acc.cardSales,
        totalSales,
        totalExpense: acc.totalExpense,
        totalLabor: acc.totalLabor,
        profit,
        marginPct,
      };
    });

  const dailyMap = new Map<
    string,
    { totalSales: number; totalExpense: number; totalLabor: number }
  >();
  const ensureDay = (key: string) => {
    if (!dailyMap.has(key)) {
      dailyMap.set(key, { totalSales: 0, totalExpense: 0, totalLabor: 0 });
    }
    return dailyMap.get(key)!;
  };
  for (const s of sales) {
    const acc = ensureDay(dayKey(s.date));
    acc.totalSales += s.cashSales + s.cardSales;
  }
  for (const e of expenses) {
    ensureDay(dayKey(e.date)).totalExpense += e.amount;
  }
  for (const l of labor) {
    ensureDay(dayKey(l.date)).totalLabor += l.amount;
  }
  const dailyTrend = Array.from(dailyMap.entries())
    .map(([date, acc]) => ({
      date,
      totalSales: acc.totalSales,
      totalExpense: acc.totalExpense,
      totalLabor: acc.totalLabor,
      profit: acc.totalSales - acc.totalExpense - acc.totalLabor,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const categoryMap = new Map<string, number>();
  for (const e of expenses) {
    categoryMap.set(e.category, (categoryMap.get(e.category) ?? 0) + e.amount);
  }
  const expenseByCategory = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return NextResponse.json({
    range: { from, to },
    stores: stores.map((s) => ({ id: s.id, name: s.name })),
    byStore,
    dailyTrend,
    expenseByCategory,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EXPENSE_CATEGORIES } from "@/lib/expenseCategories";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = Number(searchParams.get("limit") ?? 50);

  const entries = await prisma.expenseEntry.findMany({
    where: {
      storeId: storeId ? Number(storeId) : undefined,
      date: {
        gte: from ? new Date(from) : undefined,
        lte: to ? new Date(to) : undefined,
      },
    },
    include: { store: true },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    take: limit,
  });
  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const storeId = Number(body.storeId);
  const date = body.date ? new Date(body.date) : null;
  const vendor = String(body.vendor ?? "").trim();
  const category = String(body.category ?? "").trim();
  const amount = Number(body.amount);
  const memo = body.memo ? String(body.memo) : null;

  if (!storeId || !date || Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "매장과 날짜를 확인해주세요." }, { status: 400 });
  }
  if (!vendor) {
    return NextResponse.json({ error: "거래처명을 입력해주세요." }, { status: 400 });
  }
  if (!EXPENSE_CATEGORIES.includes(category as (typeof EXPENSE_CATEGORIES)[number])) {
    return NextResponse.json({ error: "지출 항목을 선택해주세요." }, { status: 400 });
  }
  if (!(amount > 0)) {
    return NextResponse.json({ error: "지출 금액은 0보다 커야 합니다." }, { status: 400 });
  }

  const entry = await prisma.expenseEntry.create({
    data: { storeId, date, vendor, category, amount, memo },
  });
  return NextResponse.json(entry, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = Number(searchParams.get("limit") ?? 50);

  const entries = await prisma.salesEntry.findMany({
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
  const cashSales = Number(body.cashSales ?? 0);
  const cardSales = Number(body.cardSales ?? 0);
  const memo = body.memo ? String(body.memo) : null;

  if (!storeId || !date || Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "매장과 날짜를 확인해주세요." }, { status: 400 });
  }
  if (cashSales < 0 || cardSales < 0) {
    return NextResponse.json({ error: "매출은 0 이상이어야 합니다." }, { status: 400 });
  }

  const entry = await prisma.salesEntry.create({
    data: { storeId, date, cashSales, cardSales, memo },
  });
  return NextResponse.json(entry, { status: 201 });
}

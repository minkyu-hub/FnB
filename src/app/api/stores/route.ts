import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const stores = await prisma.store.findMany({ orderBy: { id: "asc" } });
  return NextResponse.json(stores);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "매장명을 입력해주세요." }, { status: 400 });
  }
  const store = await prisma.store.create({ data: { name } });
  return NextResponse.json(store, { status: 201 });
}

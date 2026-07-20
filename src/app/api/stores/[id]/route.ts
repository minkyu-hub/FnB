import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "매장명을 입력해주세요." }, { status: 400 });
  }
  const store = await prisma.store.update({
    where: { id: Number(id) },
    data: { name },
  });
  return NextResponse.json(store);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.store.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}

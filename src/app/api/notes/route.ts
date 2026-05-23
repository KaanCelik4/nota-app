import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const notes = await prisma.note.findMany({
    where: {
      userId: session.userId,
      ...(search && { OR: [{ title: { contains: search } }, { summary: { contains: search } }] }),
    },
    include: { _count: { select: { flashcards: true, concepts: true, quizSessions: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(notes);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID gerekli" }, { status: 400 });
  await prisma.note.deleteMany({ where: { id, userId: session.userId } });
  return NextResponse.json({ success: true });
}

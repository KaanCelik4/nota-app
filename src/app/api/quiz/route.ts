import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { noteId, questions, answers, score } = await req.json();
  const s = await prisma.quizSession.create({
    data: { userId: session.userId, noteId: noteId || null, score, totalQ: questions.length, questions: JSON.stringify(questions), answers: JSON.stringify(answers), completed: true },
  });
  return NextResponse.json(s);
}

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const sessions = await prisma.quizSession.findMany({
    where: { userId: session.userId },
    include: { note: { select: { title: true, subject: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(sessions);
}

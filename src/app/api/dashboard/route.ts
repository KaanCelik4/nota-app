import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const uid = session.userId;
  const [totalNotes, totalFlashcards, totalConcepts, totalQuizzes, quizzes, recentNotes] = await Promise.all([
    prisma.note.count({ where: { userId: uid } }),
    prisma.flashcard.count({ where: { note: { userId: uid } } }),
    prisma.concept.count({ where: { note: { userId: uid } } }),
    prisma.quizSession.count({ where: { userId: uid, completed: true } }),
    prisma.quizSession.findMany({ where: { userId: uid, completed: true }, select: { score: true, totalQ: true } }),
    prisma.note.findMany({ where: { userId: uid }, take: 5, orderBy: { createdAt: "desc" }, include: { _count: { select: { flashcards: true, concepts: true } } } }),
  ]);
  const avgQuizScore = quizzes.length
    ? Math.round(quizzes.reduce((a, q) => a + (q.totalQ > 0 ? (q.score / q.totalQ) * 100 : 0), 0) / quizzes.length) : 0;
  return NextResponse.json({ totalNotes, totalFlashcards, totalConcepts, totalQuizzes, avgQuizScore, recentNotes });
}

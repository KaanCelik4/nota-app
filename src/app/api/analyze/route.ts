import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { analyzeText } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  text: z.string().min(50).max(15000),
  title: z.string().min(1).max(200),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  options: z.array(z.string()).default(["notes", "flashcards", "concepts"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.userId) {
      return NextResponse.json({ error: "Giriş yapınız" }, { status: 401 });
    }
    const body = await req.json();
    const { text, title, difficulty, options } = schema.parse(body);
    const result = await analyzeText(text, difficulty, options);
    const note = await prisma.note.create({
      data: {
        title, rawText: text, summary: result.summary, difficulty,
        subject: result.subject, tags: JSON.stringify(result.tags || []),
        userId: session.userId,
        flashcards: { create: result.flashcards.map(fc => ({ question: fc.question, answer: fc.answer, difficulty: fc.difficulty })) },
        concepts: { create: result.concepts.map(c => ({ term: c.term, definition: c.definition, category: c.category })) },
      },
      include: { flashcards: true, concepts: true },
    });
    return NextResponse.json({ note, quizQuestions: result.quizQuestions });
  } catch (err) {
    console.error(err);
    if (err instanceof z.ZodError) return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Analiz başarısız" }, { status: 500 });
  }
}

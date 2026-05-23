import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const note = await prisma.note.findFirst({
    where: { id: params.id, userId: session.userId },
    include: { flashcards: true, concepts: true },
  });
  if (!note) return NextResponse.json({ error: "Not bulunamadı" }, { status: 404 });
  return NextResponse.json(note);
}

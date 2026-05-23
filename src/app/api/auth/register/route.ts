import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = schema.parse(await req.json());
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "Bu e-posta zaten kullanılıyor" }, { status: 400 });
    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { name, email, password: hashed } });
    return NextResponse.json({ id: user.id, email: user.email });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: "Geçersiz veriler" }, { status: 400 });
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

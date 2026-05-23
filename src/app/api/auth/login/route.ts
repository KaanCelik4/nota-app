import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { SessionData } from "@/lib/auth";

const sessionOptions = {
  password: process.env.SESSION_SECRET || "nota-app-secret-key-min-32-chars!!",
  cookieName: "nota-session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true },
};

export async function POST(req: NextRequest) {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }).parse(await req.json());

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) {
      return NextResponse.json({ error: "E-posta veya şifre hatalı" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "E-posta veya şifre hatalı" }, { status: 401 });
    }

    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    session.userId = user.id;
    session.name = user.name || "";
    session.email = user.email;
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Giriş başarısız" }, { status: 500 });
  }
}

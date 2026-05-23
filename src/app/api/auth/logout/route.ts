import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { SessionData } from "@/lib/auth";

const sessionOptions = {
  password: process.env.SESSION_SECRET || "nota-app-secret-key-min-32-chars!!",
  cookieName: "nota-session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true },
};

export async function POST() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  session.destroy();
  return NextResponse.json({ success: true });
}

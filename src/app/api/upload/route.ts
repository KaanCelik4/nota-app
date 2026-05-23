import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "Dosya bulunamadı" }, { status: 400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Dosya 10MB sınırını aşıyor" }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  let text = "";
  if (file.type === "application/pdf") {
    try {
      const pdfParse = (await import("pdf-parse")).default;
      const data = await pdfParse(buffer);
      text = data.text;
    } catch { return NextResponse.json({ error: "PDF okunamadı" }, { status: 400 }); }
  } else {
    text = buffer.toString("utf-8");
  }
  if (text.trim().length < 50) return NextResponse.json({ error: "Dosya yeterli içerik barındırmıyor" }, { status: 400 });
  return NextResponse.json({ text: text.slice(0, 15000), filename: file.name, size: file.size });
}

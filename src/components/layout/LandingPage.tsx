import Link from "next/link";
import { GraduationCap, Sparkles, BookOpen, Brain, Upload, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f0" }}>
      <header style={{ borderBottom: "1px solid #e5e7eb", background: "rgba(255,255,255,0.8)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1152, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 32, height: 32, background: "#15803d", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <GraduationCap style={{ width: 20, height: 20, color: "white" }} />
            </div>
            <span style={{ fontSize: 20, fontWeight: 600 }}>Nota</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/auth/login" style={{ fontSize: 14, color: "#4b5563", fontWeight: 500, padding: "8px 16px", textDecoration: "none" }}>Giriş Yap</Link>
            <Link href="/auth/register" style={{ fontSize: 14, background: "#15803d", color: "white", padding: "8px 16px", borderRadius: 8, fontWeight: 500, textDecoration: "none" }}>Başla</Link>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ padding: "80px 0", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#dcfce7", color: "#15803d", fontSize: 14, fontWeight: 500, padding: "6px 16px", borderRadius: 999, marginBottom: 24, border: "1px solid #bbf7d0" }}>
            <Sparkles style={{ width: 14, height: 14 }} />
            Yapay Zeka Destekli
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 700, color: "#111827", lineHeight: 1.2, marginBottom: 24 }}>
            Daha Akıllı Öğren,<br />
            <span style={{ color: "#15803d" }}>Daha Hızlı Tekrar Et</span>
          </h1>
          <p style={{ fontSize: 20, color: "#6b7280", maxWidth: 640, margin: "0 auto 40px", lineHeight: 1.6 }}>
            Ders notlarını yapay zeka ile analiz et. Otomatik flashcard, kavram haritası ve quiz oluştur.
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <Link href="/auth/register" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#15803d", color: "white", padding: "14px 32px", borderRadius: 12, fontWeight: 500, fontSize: 16, textDecoration: "none" }}>
              Ücretsiz Başla <ArrowRight style={{ width: 16, height: 16 }} />
            </Link>
            <Link href="/auth/login" style={{ padding: "14px 32px", border: "1px solid #d1d5db", borderRadius: 12, fontWeight: 500, color: "#374151", fontSize: 16, textDecoration: "none", background: "white" }}>
              Giriş Yap
            </Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, paddingBottom: 80 }}>
          {[
            { icon: Upload, title: "PDF veya Metin Yükle", desc: "Ders notlarını, kitap sayfalarını veya herhangi bir metni sisteme ekle" },
            { icon: Sparkles, title: "AI ile Analiz Et", desc: "Gemini AI metni analiz eder, özetler, flashcard ve quiz soruları oluşturur" },
            { icon: Brain, title: "Quiz ile Sına", desc: "Çoktan seçmeli sorularla bilgini test et, skorunu takip et" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 }}>
              <div style={{ width: 40, height: 40, background: "#dcfce7", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                <Icon style={{ width: 20, height: 20, color: "#15803d" }} />
              </div>
              <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
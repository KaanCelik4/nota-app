"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Upload, FileText, Loader2, Sparkles, X, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Temel", desc: "Lise seviyesi" },
  { value: "medium", label: "Orta", desc: "Üniversite" },
  { value: "hard", label: "İleri", desc: "Uzman seviyesi" },
];

export default function UploadClient() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState("");

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setUploadLoading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setText(data.text);
      setFileName(data.filename);
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
      toast.success("Dosya başarıyla okundu!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Dosya okunamadı";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploadLoading(false);
    }
  }, [title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"], "text/plain": [".txt"], "text/markdown": [".md"] },
    maxFiles: 1,
  });

  async function handleAnalyze() {
    if (!text.trim()) { toast.error("Lütfen metin girin veya dosya yükleyin"); return; }
    if (!title.trim()) { toast.error("Lütfen bir başlık girin"); return; }
    if (text.trim().length < 50) { toast.error("Metin çok kısa (en az 50 karakter)"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, title, difficulty }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Not başarıyla oluşturuldu!");
      router.push(`/notes/${data.note.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Analiz başarısız";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 600, color: "#111827" }}>Yeni Not Oluştur</h1>
          <p style={{ color: "#6b7280", marginTop: 4, fontSize: 14 }}>Metin gir veya dosya yükle, AI analiz etsin</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#374151", marginBottom: 8 }}>Not Başlığı</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)}
              style={{ width: "100%", padding: "10px 16px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
              placeholder="örn: Biyoloji - Hücre Bölünmesi" />
          </div>

          <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#374151", marginBottom: 12 }}>Dosya Yükle (PDF, TXT, MD)</label>
            <div {...getRootProps()} style={{ border: `2px dashed ${isDragActive ? "#15803d" : "#e5e7eb"}`, borderRadius: 8, padding: 32, textAlign: "center", cursor: "pointer", background: isDragActive ? "#f0fdf4" : "transparent" }}>
              <input {...getInputProps()} />
              {uploadLoading ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <Loader2 className="animate-spin" style={{ color: "#15803d", width: 32, height: 32 }} />
                  <span style={{ fontSize: 14, color: "#6b7280" }}>Dosya okunuyor...</span>
                </div>
              ) : fileName ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                  <FileText style={{ color: "#15803d", width: 20, height: 20 }} />
                  <span style={{ fontSize: 14, fontWeight: 500, color: "#374151" }}>{fileName}</span>
                  <button onClick={(e) => { e.stopPropagation(); setFileName(""); setText(""); }}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af" }}>
                    <X style={{ width: 16, height: 16 }} />
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <Upload style={{ color: "#d1d5db", width: 32, height: 32 }} />
                  <span style={{ fontSize: 14, color: "#6b7280" }}>{isDragActive ? "Dosyayı bırak" : "Dosya sürükle veya tıkla"}</span>
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>PDF, TXT veya MD (max 10MB)</span>
                </div>
              )}
            </div>
          </div>

          <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#374151", marginBottom: 8 }}>
              Ders İçeriği <span style={{ color: "#9ca3af", fontWeight: 400 }}>({text.length} karakter)</span>
            </label>
            <textarea value={text} onChange={(e) => setText(e.target.value)}
              style={{ width: "100%", minHeight: 200, padding: "12px 16px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, resize: "vertical", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
              placeholder="Ders notlarını buraya yapıştırın..." />
          </div>

          <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#374151", marginBottom: 12 }}>Zorluk Seviyesi</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button key={opt.value} onClick={() => setDifficulty(opt.value)}
                  style={{ padding: 12, borderRadius: 8, textAlign: "left", cursor: "pointer", border: difficulty === opt.value ? "2px solid #15803d" : "1px solid #e5e7eb", background: difficulty === opt.value ? "#f0fdf4" : "white", transition: "all 0.15s" }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: difficulty === opt.value ? "#15803d" : "#374151" }}>{opt.label}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 16, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, color: "#dc2626", fontSize: 14 }}>
              <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} />
              {error}
            </div>
          )}

          <button onClick={handleAnalyze} disabled={loading || !text.trim()}
            style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: loading || !text.trim() ? "not-allowed" : "pointer", background: loading || !text.trim() ? "#9ca3af" : "#15803d", color: "white", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {loading
              ? <><Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> Analiz ediliyor...</>
              : <><Sparkles style={{ width: 16, height: 16 }} /> AI ile Analiz Et</>}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
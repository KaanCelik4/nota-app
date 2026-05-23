"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Brain, CheckCircle, XCircle, Trophy, RefreshCw, Play, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";

interface Note { id: string; title: string; subject?: string | null; }
interface Question { question: string; options: string[]; correct: number; explanation: string; difficulty: string; }
interface QuizHistory { id: string; score: number; totalQ: number; createdAt: string; note?: { title: string } | null; }

type Phase = "select" | "quiz" | "result" | "history";

export default function QuizClient() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("select");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<QuizHistory[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    fetch("/api/notes").then(r => r.json()).then(d => setNotes(Array.isArray(d) ? d : []));
    fetch("/api/quiz").then(r => r.json()).then(d => setHistory(Array.isArray(d) ? d : []));
  }, []);

  async function startQuiz(note: Note) {
    setLoading(true);
    setSelectedNote(note);
    try {
      const noteRes = await fetch(`/api/notes/${note.id}`);
      const noteData = await noteRes.json();
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: noteData.rawText, title: note.title, difficulty: noteData.difficulty, options: ["quiz"] }),
      });
      const data = await res.json();
      const qs = data.quizQuestions;
      if (!qs?.length) throw new Error("Soru üretilemedi");
      setQuestions(qs);
      setCurrentQ(0);
      setAnswers([]);
      setSelected(null);
      setShowExplanation(false);
      setPhase("quiz");
    } catch {
      toast.error("Quiz başlatılamadı");
    } finally {
      setLoading(false);
    }
  }

  function handleAnswer(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
  }

  function nextQuestion() {
    const newAnswers = [...answers, selected ?? -1];
    setAnswers(newAnswers);
    if (currentQ + 1 >= questions.length) {
      finishQuiz(newAnswers);
    } else {
      setCurrentQ(q => q + 1);
      setSelected(null);
      setShowExplanation(false);
    }
  }

  async function finishQuiz(finalAnswers: number[]) {
    const score = finalAnswers.filter((a, i) => a === questions[i].correct).length;
    setPhase("result");
    try {
      await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId: selectedNote?.id, questions, answers: finalAnswers, score }),
      });
      const h = await fetch("/api/quiz").then(r => r.json());
      setHistory(Array.isArray(h) ? h : []);
    } catch {}
  }

  const score = answers.filter((a, i) => a === questions[i]?.correct).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <AppLayout>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: "#111827" }}>Quiz Modu</h1>
            <p style={{ color: "#6b7280", marginTop: 4, fontSize: 14 }}>Notlarından sınav ol</p>
          </div>
          <button onClick={() => setPhase(phase === "history" ? "select" : "history")}
            style={{ fontSize: 14, color: "#15803d", fontWeight: 500, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            <Trophy style={{ width: 16, height: 16 }} />
            {phase === "history" ? "Yeni Quiz" : "Geçmiş"}
          </button>
        </div>

        {phase === "select" && (
          <div>
            <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 16 }}>Hangi nottan quiz başlatmak istiyorsunuz?</p>
            {notes.length === 0 && <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af", fontSize: 14 }}>Henüz notunuz yok.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {notes.map((note) => (
                <button key={note.id} onClick={() => startQuiz(note)} disabled={loading}
                  style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, textAlign: "left", cursor: loading ? "not-allowed" : "pointer", opacity: loading && selectedNote?.id === note.id ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    {note.subject && <div style={{ fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>{note.subject}</div>}
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#111827" }}>{note.title}</div>
                  </div>
                  {loading && selectedNote?.id === note.id
                    ? <div style={{ width: 16, height: 16, border: "2px solid #15803d", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                    : <Play style={{ width: 16, height: 16, color: "#9ca3af" }} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === "quiz" && questions.length > 0 && (
          <div>
            {/* Progress */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>
                <span>Soru {currentQ + 1} / {questions.length}</span>
                <span style={{ color: questions[currentQ].difficulty === "easy" ? "#16a34a" : questions[currentQ].difficulty === "hard" ? "#dc2626" : "#d97706", fontWeight: 500 }}>
                  {questions[currentQ].difficulty === "easy" ? "Kolay" : questions[currentQ].difficulty === "hard" ? "Zor" : "Orta"}
                </span>
              </div>
              <div style={{ width: "100%", height: 6, background: "#e5e7eb", borderRadius: 999 }}>
                <div style={{ height: "100%", background: "#15803d", borderRadius: 999, transition: "width 0.3s", width: `${(currentQ / questions.length) * 100}%` }} />
              </div>
            </div>

            <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24, marginBottom: 16 }}>
              <p style={{ fontSize: 16, color: "#111827", lineHeight: 1.6, margin: 0 }}>{questions[currentQ].question}</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {questions[currentQ].options.map((opt, i) => {
                const isCorrect = i === questions[currentQ].correct;
                const isSelected = selected === i;
                const revealed = selected !== null;
                let bg = "white", border = "1px solid #e5e7eb", color = "#111827";
                if (revealed) {
                  if (isCorrect) { bg = "#f0fdf4"; border = "2px solid #16a34a"; color = "#15803d"; }
                  else if (isSelected) { bg = "#fef2f2"; border = "2px solid #dc2626"; color = "#dc2626"; }
                  else { color = "#9ca3af"; }
                }
                return (
                  <button key={i} onClick={() => handleAnswer(i)}
                    style={{ padding: 16, borderRadius: 12, border, background: bg, textAlign: "left", cursor: selected !== null ? "default" : "pointer", display: "flex", alignItems: "center", gap: 12, transition: "all 0.15s" }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", border: revealed && isCorrect ? "1px solid #16a34a" : revealed && isSelected ? "1px solid #dc2626" : "1px solid #d1d5db", background: revealed && isCorrect ? "#16a34a" : revealed && isSelected ? "#dc2626" : "transparent", color: revealed && (isCorrect || isSelected) ? "white" : "#6b7280", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span style={{ fontSize: 14, color }}>{opt}</span>
                    {revealed && isCorrect && <CheckCircle style={{ width: 16, height: 16, color: "#16a34a", marginLeft: "auto" }} />}
                    {revealed && isSelected && !isCorrect && <XCircle style={{ width: 16, height: 16, color: "#dc2626", marginLeft: "auto" }} />}
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 12, padding: 16, marginBottom: 16 }}>
                <p style={{ fontSize: 14, color: "#1d4ed8", lineHeight: 1.6, margin: 0 }}>
                  <span style={{ fontWeight: 600 }}>Açıklama: </span>{questions[currentQ].explanation}
                </p>
              </div>
            )}

            {selected !== null && (
              <button onClick={nextQuestion}
                style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: "pointer", background: "#15803d", color: "white", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {currentQ + 1 >= questions.length ? "Sonucu Gör" : "Sonraki Soru"}
                <ChevronRight style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>
        )}

        {phase === "result" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", background: pct >= 80 ? "#dcfce7" : pct >= 50 ? "#fef9c3" : "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
              <Trophy style={{ width: 40, height: 40, color: pct >= 80 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626" }} />
            </div>
            <div style={{ fontSize: 48, fontWeight: 700, color: "#111827", marginBottom: 8 }}>%{pct}</div>
            <p style={{ color: "#6b7280", marginBottom: 8 }}>{score} / {questions.length} doğru</p>
            <p style={{ fontSize: 14, color: "#9ca3af", marginBottom: 32 }}>
              {pct >= 80 ? "Mükemmel! Konuya hakim görünüyorsun." : pct >= 50 ? "İyi bir başlangıç! Biraz daha çalışabilirsin." : "Konuyu tekrar gözden geçirmen önerilir."}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => { setPhase("select"); setSelectedNote(null); }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 24px", background: "#15803d", color: "white", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                <RefreshCw style={{ width: 16, height: 16 }} /> Yeni Quiz
              </button>
              <button onClick={() => selectedNote && startQuiz(selectedNote)}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 24px", background: "white", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                <Play style={{ width: 16, height: 16 }} /> Tekrar
              </button>
            </div>
          </div>
        )}

        {phase === "history" && (
          <div>
            <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 16 }}>Son quiz sonuçların</p>
            {history.length === 0 && <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af", fontSize: 14 }}>Henüz quiz yapılmadı.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {history.map((h) => {
                const p = Math.round((h.score / h.totalQ) * 100);
                return (
                  <div key={h.id} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: "#111827" }}>{h.note?.title || "Bilinmeyen Not"}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{new Date(h.createdAt).toLocaleDateString("tr-TR")}</div>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: p >= 80 ? "#16a34a" : p >= 50 ? "#d97706" : "#dc2626" }}>%{p}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </AppLayout>
  );
}
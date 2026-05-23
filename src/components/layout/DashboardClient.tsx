"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "./AppLayout";
import { FileText, BookOpen, Brain, Trophy, Clock, ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { formatDate, getDifficultyColor, getDifficultyLabel, truncate } from "@/lib/utils";

interface Stats {
  totalNotes: number; totalFlashcards: number; totalConcepts: number;
  totalQuizzes: number; avgQuizScore: number;
  recentNotes: Array<{ id: string; title: string; subject?: string | null; difficulty: string; createdAt: string; _count: { flashcards: number; concepts: number }; }>;
}

export default function DashboardClient({ user: _ }: { user: object }) {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then(r => {
      if (!r.ok) { router.push("/auth/login"); return null; }
      return r.json();
    }).then(d => { if (d) setUserName(d.name || ""); });

    fetch("/api/dashboard").then(r => r.json()).then(setStats);
  }, [router]);

  const statCards = [
    { icon: FileText, label: "Toplam Not", value: stats?.totalNotes ?? "—", color: "text-blue-600 bg-blue-50" },
    { icon: BookOpen, label: "Flashcard", value: stats?.totalFlashcards ?? "—", color: "text-green-600 bg-green-50" },
    { icon: Brain, label: "Kavram", value: stats?.totalConcepts ?? "—", color: "text-purple-600 bg-purple-50" },
    { icon: Trophy, label: "Ortalama Quiz", value: stats ? `%${stats.avgQuizScore}` : "—", color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <AppLayout userName={userName}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900">
            Merhaba, {userName?.split(" ")[0] || "Öğrenci"} 👋
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Öğrenme yolculuğuna devam et</p>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {statCards.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-semibold text-gray-900">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <Link href="/upload" className="col-span-1 bg-green-700 text-white rounded-xl p-6 hover:bg-green-800 transition-colors group">
            <Sparkles className="w-6 h-6 mb-3 opacity-80" />
            <div className="font-semibold text-lg mb-1">Yeni Not Oluştur</div>
            <div className="text-sm opacity-70">Metin gir veya PDF yükle</div>
            <ChevronRight className="w-4 h-4 mt-3 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/quiz" className="bg-white border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-colors group">
            <Brain className="w-6 h-6 mb-3 text-green-700" />
            <div className="font-semibold text-gray-900 mb-1">Quiz Başlat</div>
            <div className="text-sm text-gray-500">Notlarından sınav ol</div>
            <ChevronRight className="w-4 h-4 mt-3 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/notes" className="bg-white border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-colors group">
            <BookOpen className="w-6 h-6 mb-3 text-green-700" />
            <div className="font-semibold text-gray-900 mb-1">Flashcard Çalış</div>
            <div className="text-sm text-gray-500">Kartları tekrar et</div>
            <ChevronRight className="w-4 h-4 mt-3 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-900 text-sm">Son Notlar</span>
            </div>
            <Link href="/notes" className="text-xs text-green-700 hover:underline font-medium">Tümünü gör</Link>
          </div>
          {stats?.recentNotes.length === 0 && (
            <div className="p-12 text-center text-gray-400 text-sm">Henüz not yok. İlk notunu oluştur!</div>
          )}
          {stats?.recentNotes.map((note) => (
            <Link key={note.id} href={`/notes/${note.id}`}
              className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{truncate(note.title, 50)}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {note.subject && <span className="mr-2">{note.subject} ·</span>}
                    {note._count.flashcards} kart · {formatDate(note.createdAt)}
                  </div>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${getDifficultyColor(note.difficulty)}`}>
                {getDifficultyLabel(note.difficulty)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

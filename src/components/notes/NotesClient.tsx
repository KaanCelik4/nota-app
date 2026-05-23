"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import Link from "next/link";
import { FileText, Search, Trash2, Plus, BookOpen, Brain } from "lucide-react";
import { formatDate, getDifficultyColor, getDifficultyLabel, truncate } from "@/lib/utils";
import toast from "react-hot-toast";

interface Note {
  id: string; title: string; subject?: string | null; difficulty: string;
  summary?: string | null; tags: string; createdAt: string;
  _count: { flashcards: number; concepts: number; quizSessions: number };
}

export default function NotesClient() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadNotes() {
    setLoading(true);
    const res = await fetch(`/api/notes?search=${search}`);
    const data = await res.json();
    setNotes(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => { loadNotes(); }, [search]);

  async function deleteNote(id: string, e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm("Bu notu silmek istediğinize emin misiniz?")) return;
    const res = await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Not silindi"); setNotes(n => n.filter(x => x.id !== id)); }
    else toast.error("Silme başarısız");
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-gray-900">Notlarım</h1>
            <p className="text-gray-500 mt-1 text-sm">{notes.length} not</p>
          </div>
          <Link href="/upload" className="flex items-center gap-2 bg-brand-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors">
            <Plus className="w-4 h-4" /> Yeni Not
          </Link>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Not ara..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-500 transition-colors" />
        </div>

        {loading && <div className="text-center py-12 text-gray-400 text-sm">Yükleniyor...</div>}

        {!loading && notes.length === 0 && (
          <div className="text-center py-20">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{search ? "Sonuç bulunamadı" : "Henüz notunuz yok"}</p>
            <Link href="/upload" className="text-brand-500 text-sm font-medium hover:underline">İlk notunu oluştur</Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3">
          {notes.map((note) => {
            let tags: string[] = [];
            try { tags = JSON.parse(note.tags); } catch {}
            return (
              <Link key={note.id} href={`/notes/${note.id}`}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:border-brand-300 transition-colors group block">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {note.subject && <span className="text-xs font-mono text-gray-400 uppercase tracking-wide">{note.subject}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(note.difficulty)}`}>
                        {getDifficultyLabel(note.difficulty)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">{truncate(note.title, 80)}</h3>
                    {note.summary && <p className="text-sm text-gray-500 leading-relaxed">{truncate(note.summary, 120)}</p>}
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {note._count.flashcards} kart</span>
                      <span className="flex items-center gap-1"><Brain className="w-3 h-3" /> {note._count.concepts} kavram</span>
                      <span>{formatDate(note.createdAt)}</span>
                    </div>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {tags.slice(0, 4).map(t => (
                          <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={(e) => deleteNote(note.id, e)}
                    className="opacity-0 group-hover:opacity-100 ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}

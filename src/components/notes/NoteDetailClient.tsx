"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { ArrowLeft, BookOpen, Brain, Eye, EyeOff, ChevronDown, ChevronUp, Tag } from "lucide-react";
import Link from "next/link";
import { getDifficultyColor, getDifficultyLabel, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Flashcard { id: string; question: string; answer: string; difficulty: string; }
interface Concept { id: string; term: string; definition: string; category?: string | null; }
interface Note {
  id: string; title: string; summary?: string | null; rawText: string;
  difficulty: string; subject?: string | null; tags: string; createdAt: string;
  flashcards: Flashcard[]; concepts: Concept[];
}

export default function NoteDetailClient({ noteId }: { noteId: string }) {
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"summary" | "flashcards" | "concepts">("summary");
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`/api/notes/${noteId}`).then(r => r.json()).then(data => {
      setNote(data);
      setLoading(false);
    });
  }, [noteId]);

  function toggleCard(id: string) {
    setRevealedCards(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  function toggleCat(cat: string) {
    setExpandedCats(prev => { const n = new Set(prev); n.has(cat) ? n.delete(cat) : n.add(cat); return n; });
  }

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">Yükleniyor...</div></AppLayout>;
  if (!note) return <AppLayout><div className="text-center py-20 text-gray-400">Not bulunamadı</div></AppLayout>;

  let tags: string[] = [];
  try { tags = JSON.parse(note.tags); } catch {}

  const conceptsByCategory = note.concepts.reduce((acc, c) => {
    const cat = c.category || "Genel";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(c);
    return acc;
  }, {} as Record<string, Concept[]>);

  const tabs = [
    { id: "summary", label: "Özet & Notlar", icon: BookOpen },
    { id: "flashcards", label: `Flashcard (${note.flashcards.length})`, icon: Brain },
    { id: "concepts", label: `Kavramlar (${note.concepts.length})`, icon: Tag },
  ];

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <Link href="/notes" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Notlara Dön
        </Link>

        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              {note.subject && <div className="font-mono text-xs text-gray-400 uppercase tracking-wider mb-1">{note.subject}</div>}
              <h1 className="font-display text-2xl font-semibold text-gray-900">{note.title}</h1>
            </div>
            <span className={cn("text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ml-4", getDifficultyColor(note.difficulty))}>
              {getDifficultyLabel(note.difficulty)}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>{formatDate(note.createdAt)}</span>
            <span>{note.flashcards.length} flashcard</span>
            <span>{note.concepts.length} kavram</span>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {tags.map(t => <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t}</span>)}
            </div>
          )}
        </div>

        <div className="flex border-b border-gray-200 mb-6 bg-white rounded-t-xl overflow-hidden border border-b-0">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id as typeof activeTab)}
              className={cn("flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors flex-1 justify-center",
                activeTab === id ? "border-brand-500 text-brand-700 bg-brand-50/50" : "border-transparent text-gray-500 hover:text-gray-700")}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {activeTab === "summary" && (
          <div className="space-y-4">
            {note.summary && (
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3">Özet</h3>
                <p className="font-display text-base leading-relaxed text-gray-800">{note.summary}</p>
              </div>
            )}
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3">Ham Metin</h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{note.rawText.slice(0, 2000)}{note.rawText.length > 2000 ? "..." : ""}</p>
            </div>
          </div>
        )}

        {activeTab === "flashcards" && (
          <div className="space-y-3">
            <p className="text-xs text-gray-400 font-mono mb-4">Cevabı görmek için kartı tıkla</p>
            {note.flashcards.map((fc) => (
              <div key={fc.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => toggleCard(fc.id)} className="w-full p-5 text-left">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", getDifficultyColor(fc.difficulty))}>
                          {getDifficultyLabel(fc.difficulty)}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900 text-sm">{fc.question}</p>
                    </div>
                    {revealedCards.has(fc.id) ? <EyeOff className="w-4 h-4 text-gray-400 shrink-0 ml-3" /> : <Eye className="w-4 h-4 text-gray-400 shrink-0 ml-3" />}
                  </div>
                </button>
                {revealedCards.has(fc.id) && (
                  <div className="px-5 pb-5 pt-0">
                    <div className="border-t border-gray-100 pt-4">
                      <p className="text-sm text-gray-600 leading-relaxed">{fc.answer}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === "concepts" && (
          <div className="space-y-3">
            {Object.entries(conceptsByCategory).map(([cat, items]) => (
              <div key={cat} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => toggleCat(cat)} className="w-full flex items-center justify-between p-4 text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 text-sm">{cat}</span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{items.length}</span>
                  </div>
                  {expandedCats.has(cat) ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>
                {(expandedCats.has(cat) || Object.keys(conceptsByCategory).length === 1) && (
                  <div className="border-t border-gray-100">
                    {items.map((c, i) => (
                      <div key={c.id} className={cn("px-4 py-3.5", i < items.length - 1 && "border-b border-gray-50")}>
                        <div className="font-medium text-gray-900 text-sm mb-1">{c.term}</div>
                        <div className="text-sm text-gray-500 leading-relaxed">{c.definition}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

// ─── Subjects Store ────────────────────────────────────────────────────────────
export const useSubjectStore = create(
  persist(
    (set, get) => ({
      subjects: [],

      addSubject: (name, color = '#c8a96e', icon = '📚') => {
        const subject = {
          id: uuidv4(),
          name,
          color,
          icon,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ subjects: [...s.subjects, subject] }));
        return subject.id;
      },

      updateSubject: (id, updates) =>
        set((s) => ({
          subjects: s.subjects.map((sub) =>
            sub.id === id ? { ...sub, ...updates } : sub
          ),
        })),

      deleteSubject: (id) =>
        set((s) => ({
          subjects: s.subjects.filter((sub) => sub.id !== id),
        })),

      getSubject: (id) => get().subjects.find((s) => s.id === id),
    }),
    { name: 'nota-subjects' }
  )
);

// ─── Notes Store ───────────────────────────────────────────────────────────────
export const useNoteStore = create(
  persist(
    (set, get) => ({
      notes: [],

      addNote: (note) => {
        const newNote = {
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          title: 'İsimsiz Not',
          rawText: '',
          summary: '',
          keyPoints: [],
          flashcards: [],
          concepts: [],
          mindmap: '',
          tags: [],
          subjectId: null,
          difficulty: 'medium',
          studyCount: 0,
          isFavorite: false,
          ...note,
        };
        set((s) => ({ notes: [newNote, ...s.notes] }));
        return newNote.id;
      },

      updateNote: (id, updates) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, ...updates, updatedAt: new Date().toISOString() }
              : n
          ),
        })),

      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      toggleFavorite: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, isFavorite: !n.isFavorite } : n
          ),
        })),

      incrementStudyCount: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, studyCount: (n.studyCount || 0) + 1 } : n
          ),
        })),

      getNote: (id) => get().notes.find((n) => n.id === id),

      getNotesBySubject: (subjectId) =>
        get().notes.filter((n) => n.subjectId === subjectId),

      getFavorites: () => get().notes.filter((n) => n.isFavorite),

      searchNotes: (query) => {
        const q = query.toLowerCase();
        return get().notes.filter(
          (n) =>
            n.title?.toLowerCase().includes(q) ||
            n.rawText?.toLowerCase().includes(q) ||
            n.summary?.toLowerCase().includes(q) ||
            n.tags?.some((t) => t.toLowerCase().includes(q))
        );
      },
    }),
    { name: 'nota-notes' }
  )
);

// ─── UI Store ──────────────────────────────────────────────────────────────────
export const useUIStore = create((set) => ({
  sidebarOpen: true,
  activeView: 'dashboard',       // dashboard | notes | analyze | flashcards | settings
  activeNoteId: null,
  searchQuery: '',
  isAnalyzing: false,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setActiveView: (view) => set({ activeView: view }),
  setActiveNoteId: (id) => set({ activeNoteId: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
}));

// ─── Settings Store ────────────────────────────────────────────────────────────
export const useSettingsStore = create(
  persist(
    (set) => ({
      apiKey: '',
      model: 'claude-sonnet-4-20250514',
      defaultDifficulty: 'medium',
      defaultOutputs: ['notes', 'flashcards', 'concepts'],
      language: 'tr',
      autoSave: true,

      setApiKey: (key) => set({ apiKey: key }),
      setModel: (model) => set({ model }),
      setDefaultDifficulty: (d) => set({ defaultDifficulty: d }),
      setDefaultOutputs: (o) => set({ defaultOutputs: o }),
      setLanguage: (l) => set({ language: l }),
      setAutoSave: (v) => set({ autoSave: v }),
    }),
    { name: 'nota-settings' }
  )
);

export interface Note {
  id: string;
  title: string;
  rawText: string;
  summary?: string | null;
  difficulty: string;
  subject?: string | null;
  tags: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  flashcards?: Flashcard[];
  concepts?: Concept[];
  _count?: { flashcards: number; concepts: number; quizSessions: number };
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  difficulty: string;
  noteId: string;
  createdAt: Date;
}

export interface Concept {
  id: string;
  term: string;
  definition: string;
  category?: string | null;
  noteId: string;
  createdAt: Date;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface QuizSession {
  id: string;
  userId: string;
  noteId?: string | null;
  score: number;
  totalQ: number;
  questions: string;
  answers: string;
  completed: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  totalNotes: number;
  totalFlashcards: number;
  totalConcepts: number;
  totalQuizzes: number;
  avgQuizScore: number;
  recentNotes: Note[];
}

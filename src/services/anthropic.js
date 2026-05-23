// ─── Anthropic API Service ─────────────────────────────────────────────────────

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

const DIFFICULTY_LABELS = {
  easy:   'temel ve erişilebilir (lise seviyesi)',
  medium: 'orta düzey (üniversite seviyesi)',
  hard:   'ileri düzey (uzman / akademik)',
};

/**
 * Analyzes educational text and returns structured notes, flashcards, concepts.
 * @param {string} text - The raw text to analyze
 * @param {object} options - { difficulty, outputs, language, apiKey }
 * @returns {Promise<object>} Parsed analysis result
 */
export async function analyzeText(text, options = {}) {
  const {
    difficulty = 'medium',
    outputs = ['notes', 'flashcards', 'concepts'],
    language = 'tr',
    apiKey = '',
  } = options;

  const diffLabel = DIFFICULTY_LABELS[difficulty] || DIFFICULTY_LABELS.medium;

  const systemPrompt = `Sen bir eğitim asistanısın. Verilen metni analiz ederek öğrencilerin öğrenmesine yardımcı olacak yapılandırılmış içerik üretiyorsun. Zorluk seviyesi: ${diffLabel}. Yanıt DİLİ: ${language === 'tr' ? 'Türkçe' : 'İngilizce'}. SADECE JSON döndür, başka hiçbir şey yazma.`;

  const userPrompt = `Aşağıdaki eğitim metnini analiz et ve şu JSON yapısını döndür:

{
  "title": "kısa ve açıklayıcı başlık (en fazla 6 kelime)",
  "summary": "3-4 cümlelik kapsamlı özet",
  "keyPoints": [
    {
      "heading": "başlık",
      "detail": "ayrıntılı açıklama (2-3 cümle)",
      "importance": "high | medium | low"
    }
  ],
  "flashcards": [
    {
      "question": "soru",
      "answer": "cevap",
      "difficulty": "easy | medium | hard",
      "hint": "ipucu (opsiyonel)"
    }
  ],
  "concepts": [
    {
      "term": "kavram adı",
      "definition": "tanım",
      "category": "kategori",
      "relatedTerms": ["ilgili kavram 1", "ilgili kavram 2"]
    }
  ],
  "mindmap": {
    "root": "ana konu",
    "branches": [
      {
        "label": "dal",
        "children": ["alt dal 1", "alt dal 2"]
      }
    ]
  },
  "tags": ["etiket1", "etiket2", "etiket3"],
  "estimatedReadTime": 5,
  "difficulty": "easy | medium | hard"
}

Kurallar:
- keyPoints: 5-8 adet
- flashcards: 6-10 adet  
- concepts: 6-12 adet
- tags: 3-6 adet
- İstenen çıktılar: ${outputs.join(', ')}
- Tüm alanları doldur, boş bırakma

METİN:
${text}`;

  const headers = {
    'Content-Type': 'application/json',
    'anthropic-dangerous-direct-browser-access': 'true',
  };

  if (apiKey) {
    headers['x-api-key'] = apiKey;
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API Hatası: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.content?.map((b) => b.text || '').join('');
  const clean = raw.replace(/```json\n?|```\n?/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    throw new Error('API yanıtı işlenemedi. Lütfen tekrar deneyin.');
  }
}

/**
 * Generates a quiz from existing flashcards
 */
export async function generateQuiz(flashcards, count = 5, apiKey = '') {
  const prompt = `Bu flashcard'lardan ${count} adet çoktan seçmeli soru oluştur.
Her soru için 4 şık ver, doğru cevabı işaretle.
SADECE JSON döndür:
{
  "questions": [
    {
      "question": "soru",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctIndex": 0,
      "explanation": "açıklama"
    }
  ]
}

Flashcard'lar:
${JSON.stringify(flashcards, null, 2)}`;

  const headers = {
    'Content-Type': 'application/json',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (apiKey) headers['x-api-key'] = apiKey;

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) throw new Error('Quiz oluşturulamadı');

  const data = await response.json();
  const raw = data.content?.map((b) => b.text || '').join('');
  const clean = raw.replace(/```json\n?|```\n?/g, '').trim();
  return JSON.parse(clean);
}

/**
 * Chat with the AI about a note
 */
export async function chatWithNote(noteContext, userMessage, history = [], apiKey = '') {
  const systemPrompt = `Sen bir öğretmen asistanısın. Öğrencinin ders notları hakkında sorularını cevaplıyorsun.
Ders konusu: ${noteContext.title}
Özet: ${noteContext.summary}
Anahtar noktalar: ${noteContext.keyPoints?.map((k) => k.heading).join(', ')}

Kısa, net ve öğrenciye yardımcı olacak cevaplar ver. Türkçe konuş.`;

  const messages = [
    ...history,
    { role: 'user', content: userMessage },
  ];

  const headers = {
    'Content-Type': 'application/json',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (apiKey) headers['x-api-key'] = apiKey;

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 800,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) throw new Error('Yanıt alınamadı');

  const data = await response.json();
  return data.content?.[0]?.text || '';
}

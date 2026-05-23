export interface AnalysisResult {
  summary: string;
  notes: Array<{ title: string; content: string; importance: "high" | "medium" | "low" }>;
  flashcards: Array<{ question: string; answer: string; difficulty: "easy" | "medium" | "hard" }>;
  concepts: Array<{ term: string; definition: string; category: string }>;
  tags: string[];
  subject: string;
  quizQuestions: Array<{
    question: string;
    options: string[];
    correct: number;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
  }>;
}

export async function analyzeText(
  text: string,
  difficulty: string = "medium",
  _options: string[] = ["notes", "flashcards", "concepts"]
): Promise<AnalysisResult> {
  const diffMap: Record<string, string> = {
    easy: "basic high school level",
    medium: "university level",
    hard: "expert academic level",
  };

  const prompt = `Analyze the following educational text and return ONLY a valid JSON object. No markdown, no code blocks, no extra text before or after the JSON.

TEXT:
${text.slice(0, 6000)}

Difficulty: ${diffMap[difficulty] || diffMap.medium}

Return this exact JSON structure with all text values in Turkish:
{"subject":"topic in 1-3 words","summary":"3-4 sentence summary","tags":["tag1","tag2","tag3"],"notes":[{"title":"title","content":"content","importance":"high"}],"flashcards":[{"question":"question","answer":"answer","difficulty":"medium"}],"concepts":[{"term":"term","definition":"definition","category":"category"}],"quizQuestions":[{"question":"question","options":["A","B","C","D"],"correct":0,"explanation":"explanation","difficulty":"medium"}]}

Rules:
- Generate 4-6 notes, 5-8 flashcards, 6-10 concepts, 4-6 quizQuestions
- All text values must be in Turkish
- Keep each text value SHORT (max 100 characters per field)
- Do NOT use quotes inside text values, use single quotes instead
- Return ONLY the JSON, nothing else`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY tanimlanmamis");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 3000,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API hatasi: ${err}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const clean = raw.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(clean) as AnalysisResult;
  } catch {
    // Try to extract JSON from response
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as AnalysisResult;
    throw new Error(`JSON parse basarisiz. Ham yanit: ${clean.slice(0, 500)}`);
  }
}
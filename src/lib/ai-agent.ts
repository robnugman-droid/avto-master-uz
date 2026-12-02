import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";
import type { AIProvider, QAEntry, ServiceItem, ContactsContent } from "./types";
import { formatUZS, normalizeQuestion } from "./formatters";

const STOP_WORDS = new Set([
  "как",
  "что",
  "где",
  "когда",
  "сколько",
  "ли",
  "вы",
  "у",
  "вас",
  "в",
  "на",
  "и",
  "или",
  "по",
  "за",
  "для",
  "из",
  "до",
  "от",
  "это",
  "мне",
  "можно",
  "есть",
  "ли",
  "стоит",
]);

function tokenize(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * Ищет релевантный ответ в базе знаний админки (qa_entries).
 */
export function findMatchingQaEntry(
  question: string,
  entries: QAEntry[]
): QAEntry | null {
  const active = entries.filter((e) => e.is_active);
  const normQuery = normalizeQuestion(question);
  if (!normQuery) return null;

  // 1. Точное совпадение нормализованного вопроса
  const exact = active.find(
    (e) => normalizeQuestion(e.question) === normQuery
  );
  if (exact) return exact;

  // 2. Оценка по токенам вопроса и ключевым словам
  const queryTokens = tokenize(question);
  let bestEntry: QAEntry | null = null;
  let bestScore = 0;

  for (const entry of active) {
    const entryNorm = normalizeQuestion(entry.question);
    const entryTokens = tokenize(entry.question);
    const keywordList = entry.keywords.map((k) => normalizeQuestion(k));

    let score = 0;

    if (entryNorm.includes(normQuery) || normQuery.includes(entryNorm)) {
      score += 0.85;
    }

    if (queryTokens.length > 0 && entryTokens.length > 0) {
      const overlap = queryTokens.filter((qt) =>
        entryTokens.some((et) => et.includes(qt) || qt.includes(et))
      ).length;
      const ratio = overlap / Math.max(queryTokens.length, entryTokens.length);
      score = Math.max(score, ratio);
    }

    if (keywordList.length > 0) {
      const kwMatches = keywordList.filter((kw) =>
        normQuery.includes(kw)
      ).length;
      if (kwMatches >= 2 || (kwMatches === 1 && queryTokens.length <= 2)) {
        score = Math.max(score, 0.72 + kwMatches * 0.08);
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestScore >= 0.65 ? bestEntry : null;
}

function buildSystemInstruction(
  services: ServiceItem[],
  contacts: ContactsContent
): string {
  const priceLines = services
    .map(
      (s) => `- ${s.title} (${s.category}): от ${formatUZS(s.price_uzs)}, ${s.duration}`
    )
    .join("\n");

  return [
    `Ты — опытный мастер-консультант автосервиса "${contacts.brandName}" в Ташкенте (Узбекистан).`,
    `Адрес: ${contacts.address}. График: ${contacts.workHours}. Телефон: ${contacts.phonePrimary}.`,
    "Отвечай кратко, по делу, на русском языке, без воды и восклицательных знаков.",
    "Все цены указывай только в узбекских сумах (например: 250 000 сум), телефоны в формате +998 (XX) XXX-XX-XX.",
    "Актуальный прайс-лист сервиса:",
    priceLines,
    "Если точной стоимости узла нет в прайсе, назови ориентир по опыту в Ташкенте в сумах и предложи бесплатное уточнение после осмотра или запись по номеру +998.",
  ].join("\n");
}

export interface AgentReplyResult {
  answer: string;
  provider: "gemini" | "groq";
  model: string;
  keywords: string[];
}

async function callGemini(
  question: string,
  systemInstruction: string
): Promise<AgentReplyResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY missing");
  }
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: question,
    config: {
      systemInstruction,
      temperature: 0.35,
      maxOutputTokens: 450,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Empty Gemini response");
  }

  return {
    answer: text,
    provider: "gemini",
    model,
    keywords: tokenize(question).slice(0, 5),
  };
}

async function callGroq(
  question: string,
  systemInstruction: string
): Promise<AgentReplyResult> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GROQ_API_KEY missing");
  }
  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const groq = new Groq({ apiKey });

  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.35,
    max_tokens: 450,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: question },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Empty Groq response");
  }

  return {
    answer: text,
    provider: "groq",
    model,
    keywords: tokenize(question).slice(0, 5),
  };
}

/**
 * Вызывает выбранного AI-агента (Gemini 3.1 Flash Lite или Groq) с автоматическим fallback.
 */
export async function askExternalAIAgent(
  question: string,
  preferredProvider: AIProvider,
  services: ServiceItem[],
  contacts: ContactsContent
): Promise<AgentReplyResult> {
  const systemInstruction = buildSystemInstruction(services, contacts);

  const primaryCall = preferredProvider === "groq" ? callGroq : callGemini;
  const secondaryCall = preferredProvider === "groq" ? callGemini : callGroq;

  try {
    return await primaryCall(question, systemInstruction);
  } catch {
    try {
      return await secondaryCall(question, systemInstruction);
    } catch {
      // Graceful offline/unconfigured-key fallback so the Q&A record pipeline still functions cleanly
      return {
        answer: `Спасибо за вопрос. Точную стоимость работ по вашему запросу (${question}) мастер подтвердит при диагностике на посту (${contacts.address}, тел. ${contacts.phonePrimary}). Ориентировочно базовая диагностика стоит от 180 000 сум.`,
        provider: preferredProvider,
        model:
          preferredProvider === "groq"
            ? "llama-3.3-70b-versatile (fallback)"
            : "gemini-3.1-flash-lite (fallback)",
        keywords: tokenize(question).slice(0, 5),
      };
    }
  }
}

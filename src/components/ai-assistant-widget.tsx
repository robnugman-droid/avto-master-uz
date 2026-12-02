"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  X,
  Send,
  Pencil,
  Trash2,
  Check,
  Database,
  Bot,
  Loader2,
} from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { DEFAULT_QA_ENTRIES } from "@/lib/default-data";
import { normalizeQuestion } from "@/lib/formatters";
import { WORKSHOP_EASE } from "./motion-primitives";

const QUICK_PROMPTS = [
  "Сколько стоит замена масла в двигателе?",
  "Делаете ли вы диагностику гибридов BYD и Toyota?",
  "Сколько стоит 3D развал-схождение?",
  "Где вы находитесь и какой график работы?",
];

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr-session";
  const key = "avtomaster_chat_session_id";
  let existing = window.localStorage.getItem(key);
  if (!existing) {
    existing = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(key, existing);
  }
  return existing;
}

function sourceLabel(source: ChatMessage["source"]): string {
  switch (source) {
    case "database":
      return "База знаний";
    case "gemini":
      return "Gemini 3.1 Flash Lite";
    case "groq":
      return "Groq";
    default:
      return "Вы";
  }
}

export function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const sessionIdRef = useRef<string>("");
  const nextTempIdRef = useRef<number>(-1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    sessionIdRef.current = sid;

    fetch(`/api/chat/messages?sessionId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.messages && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      })
      .catch(() => {
        // Ignore if DB API is not connected yet
      });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, loading]);

  const askAssistant = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const sid = sessionIdRef.current || getOrCreateSessionId();
    sessionIdRef.current = sid;
    setInput("");
    setLoading(true);

    const tempUserId = nextTempIdRef.current--;
    const nowIso = new Date().toISOString();
    const optimisticUser: ChatMessage = {
      id: tempUserId,
      session_id: sid,
      role: "user",
      content: trimmed,
      source: "user",
      qa_entry_id: null,
      is_edited: false,
      created_at: nowIso,
      updated_at: nowIso,
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const response = await fetch("/api/assistant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, question: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Assistant API unavailable");
      }

      const data = await response.json();
      if (data.userMessage && data.assistantMessage) {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempUserId),
          data.userMessage,
          data.assistantMessage,
        ]);
      }
    } catch {
      // Visual-stage fallback against local seed Q&A
      const norm = normalizeQuestion(trimmed);
      const localMatch = DEFAULT_QA_ENTRIES.find((entry) => {
        const qNorm = normalizeQuestion(entry.question);
        if (qNorm.includes(norm) || norm.includes(qNorm)) return true;
        return entry.keywords.some((kw) => norm.includes(normalizeQuestion(kw)));
      });

      const replyIso = new Date().toISOString();
      const assistantReply: ChatMessage = {
        id: nextTempIdRef.current--,
        session_id: sid,
        role: "assistant",
        content: localMatch
          ? localMatch.answer
          : "По этому вопросу мастер уточнит стоимость после осмотра или запуска AI-агента. Вы также можете оставить номер +998 в форме записи ниже — ответим за 10 минут.",
        source: localMatch ? "database" : "gemini",
        qa_entry_id: localMatch ? localMatch.id : null,
        is_edited: false,
        created_at: replyIso,
        updated_at: replyIso,
      };
      setMessages((prev) => [...prev, assistantReply]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askAssistant(input);
  };

  const startEdit = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditingText(msg.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const saveEdit = async (msg: ChatMessage) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id ? { ...m, content: trimmed, is_edited: true } : m
      )
    );
    setEditingId(null);
    setEditingText("");

    try {
      const res = await fetch(`/api/chat/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: trimmed,
          sessionId: msg.session_id,
          regenerate: msg.role === "user",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      }
    } catch {
      // Visual fallback keeps optimistic edit
    }
  };

  const deleteMessage = async (msgId: number) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    try {
      await fetch(`/api/chat/messages/${msgId}`, {
        method: "DELETE",
      });
    } catch {
      // Visual fallback keeps optimistic removal
    }
  };

  return (
    <div
      data-testid="ai-assistant-root"
      className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.section
            data-testid="ai-assistant-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: WORKSHOP_EASE }}
            style={{ transformOrigin: "bottom right" }}
            className="mb-3 flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[rgba(239,236,230,0.14)] bg-[#161614] shadow-[0_20px_50px_rgba(0,0,0,0.55)] sm:w-[400px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[rgba(239,236,230,0.09)] bg-[#111110] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(229,133,45,0.35)] bg-[#1d1c19] text-[#e5852d]">
                  <Bot className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <div>
                  <div className="flex items-center gap-2 text-[14px] font-medium text-[#efece6]">
                    AI-консультант сервиса
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />
                  </div>
                  <div className="font-mono text-[11px] text-[#7d776c]">
                    База знаний + Gemini / Groq
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Закрыть ассистента"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#a8a296] transition-colors hover:bg-[#262420] hover:text-[#efece6]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-3.5 text-[13px] leading-relaxed text-[#a8a296]">
                    Спросите о ценах в сумах, ремонте гибридов, диагностике или
                    графике работы. Сначала проверяю базу ответов сервиса, а
                    если ответа нет — подключаю ИИ-агента и сохраняю ответ.
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] text-[#7d776c]">
                      Частые вопросы
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void askAssistant(q)}
                          className="cursor-pointer rounded-lg border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] px-3 py-2 text-left text-[12px] text-[#efece6] transition-colors duration-150 hover:border-[#e5852d]/60 hover:bg-[#262420]"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const isEditing = editingId === msg.id;

                  return (
                    <motion.div
                      key={msg.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: WORKSHOP_EASE }}
                      data-testid={`chat-message-${msg.role}`}
                      className={`group flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isUser
                            ? "bg-[#262420] text-[#efece6] border border-[rgba(229,133,45,0.3)]"
                            : "bg-[#1d1c19] text-[#efece6] border border-[rgba(239,236,230,0.08)]"
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7d776c]">
                            {msg.source === "database" ? (
                              <Database
                                className="h-3 w-3 text-[#4cc38a]"
                                strokeWidth={1.5}
                              />
                            ) : !isUser ? (
                              <Bot
                                className="h-3 w-3 text-[#e5852d]"
                                strokeWidth={1.5}
                              />
                            ) : null}
                            {sourceLabel(msg.source)}
                            {msg.is_edited && " · ред."}
                          </span>

                          {!isEditing && (
                            <span className="flex items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
                              <button
                                type="button"
                                aria-label="Редактировать сообщение"
                                onClick={() => startEdit(msg)}
                                className="cursor-pointer rounded p-0.5 text-[#7d776c] hover:bg-[#111110] hover:text-[#efece6]"
                              >
                                <Pencil className="h-3 w-3" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                aria-label="Удалить сообщение"
                                onClick={() => void deleteMessage(msg.id)}
                                className="cursor-pointer rounded p-0.5 text-[#7d776c] hover:bg-[#111110] hover:text-[#e5484d]"
                              >
                                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                              </button>
                            </span>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="mt-1 space-y-2">
                            <textarea
                              rows={2}
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              aria-label="Текст редактирования"
                              className="w-full rounded-lg border border-[rgba(239,236,230,0.16)] bg-[#111110] p-2 text-[13px] text-[#efece6] focus:border-[#e5852d] focus:outline-none"
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="cursor-pointer rounded px-2 py-1 text-[11px] text-[#a8a296] hover:bg-[#111110]"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() => void saveEdit(msg)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#e5852d] px-2.5 py-1 text-[11px] font-medium text-[#111110]"
                              >
                                <Check className="h-3 w-3" strokeWidth={1.8} />
                                Сохранить
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {loading && (
                <div className="flex items-center gap-2 text-[12px] text-[#a8a296]">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-[#e5852d]"
                    strokeWidth={1.5}
                  />
                  <span>Проверяю базу и формирую ответ...</span>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[rgba(239,236,230,0.09)] bg-[#111110] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задайте вопрос по ремонту..."
                aria-label="Сообщение ассистенту"
                className="h-10 flex-1 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] px-3 text-[13px] text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
              />
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Отправить вопрос"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#e5852d] text-[#111110] transition-colors hover:bg-[#f0953e] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" strokeWidth={1.7} />
              </motion.button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Trigger button fixed bottom-right */}
      <div className="flex justify-end">
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          data-testid="ai-assistant-toggle"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-[rgba(229,133,45,0.45)] bg-[#1d1c19] px-4 text-[14px] font-medium text-[#efece6] shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-colors duration-150 hover:border-[#e5852d] hover:bg-[#262420]"
        >
          <span className="relative flex h-2 w-2">
            <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
          </span>
          <MessageSquare className="h-4 w-4 text-[#e5852d]" strokeWidth={1.6} />
          <span>{isOpen ? "Свернуть чат" : "AI-мастер"}</span>
        </motion.button>
      </div>
    </div>
  );
}

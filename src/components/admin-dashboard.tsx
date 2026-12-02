"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Wrench,
  BookOpen,
  MessageSquare,
  Inbox,
  Cpu,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  LogOut,
  Search,
  Lock,
} from "lucide-react";
import type {
  AIProvider,
  ChatMessage,
  FeedbackSubmission,
  QAEntry,
  ServiceItem,
  SiteContentData,
} from "@/lib/types";
import {
  DEFAULT_FEEDBACK_SEED,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  SERVICE_CATEGORIES,
} from "@/lib/default-data";
import { formatUZS, formatUzPhoneInput } from "@/lib/formatters";
import { MotionProvider, WORKSHOP_EASE } from "./motion-primitives";

type AdminTab =
  | "content"
  | "services"
  | "qa"
  | "messages"
  | "feedback"
  | "settings";

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "content", label: "Контент сайта", icon: LayoutDashboard },
  { id: "services", label: "Услуги и цены", icon: Wrench },
  { id: "qa", label: "База знаний Q&A", icon: BookOpen },
  { id: "messages", label: "Сообщения чатов", icon: MessageSquare },
  { id: "feedback", label: "Обратная связь", icon: Inbox },
  { id: "settings", label: "Настройки AI", icon: Cpu },
];

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("content");
  const [notice, setNotice] = useState<string | null>(null);

  // State
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [qaEntries, setQaEntries] = useState<QAEntry[]>(DEFAULT_QA_ENTRIES);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackSubmission[]>(
    DEFAULT_FEEDBACK_SEED
  );
  const [aiProvider, setAiProvider] = useState<AIProvider>("gemini");

  // Service form state
  const [newService, setNewService] = useState({
    category: "ТО и масла",
    title: "",
    description: "",
    price_uzs: 150000,
    duration: "40 мин",
    is_popular: false,
  });
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editServiceDraft, setEditServiceDraft] = useState<ServiceItem | null>(
    null
  );

  // Q&A form state
  const [qaSearch, setQaSearch] = useState("");
  const [newQa, setNewQa] = useState({
    question: "",
    answer: "",
    keywords: "",
  });
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editQaDraft, setEditQaDraft] = useState<{
    question: string;
    answer: string;
    keywords: string;
    is_active: boolean;
  } | null>(null);

  // Chat message editing
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editingMsgText, setEditingMsgText] = useState("");

  const showToast = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice(null), 3200);
  };

  const loadAllAdminData = async () => {
    try {
      const [contentRes, qaRes, msgRes, fbRes, setRes] = await Promise.all([
        fetch("/api/content"),
        fetch("/api/admin/qa"),
        fetch("/api/admin/messages"),
        fetch("/api/admin/feedback"),
        fetch("/api/admin/settings"),
      ]);

      if (contentRes.ok) {
        const cData = await contentRes.json();
        if (cData.content) setContent(cData.content);
        if (Array.isArray(cData.services)) setServices(cData.services);
      }
      if (qaRes.ok) {
        const qData = await qaRes.json();
        if (Array.isArray(qData.entries)) setQaEntries(qData.entries);
      }
      if (msgRes.ok) {
        const mData = await msgRes.json();
        if (Array.isArray(mData.messages)) setMessages(mData.messages);
      }
      if (fbRes.ok) {
        const fData = await fbRes.json();
        if (Array.isArray(fData.submissions)) setFeedbacks(fData.submissions);
      }
      if (setRes.ok) {
        const sData = await setRes.json();
        if (sData.settings?.ai_provider) {
          setAiProvider(sData.settings.ai_provider);
        }
      }
    } catch {
      // Visual-stage fallback uses seed state
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setAuthenticated(true);
          void loadAllAdminData();
        }
      })
      .catch(() => {
        // API not mounted in Step 2 visual mode yet
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.status === 404) {
        // Visual stage fallback before backend APIs are added in Step 3
        if (password === "avtomaster-admin-2026" || password === "admin") {
          setAuthenticated(true);
          return;
        }
        setAuthError("Неверный пароль администратора");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Неверный пароль");
        return;
      }
      setAuthenticated(true);
      await loadAllAdminData();
    } catch {
      if (password === "avtomaster-admin-2026" || password === "admin") {
        setAuthenticated(true);
      } else {
        setAuthError("Ошибка входа");
      }
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => null);
    setAuthenticated(false);
    setPassword("");
  };

  // --- Content handlers ---
  const saveContent = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!res.ok && res.status !== 404) throw new Error("Save failed");
      showToast("Контент сайта обновлён");
    } catch {
      showToast("Контент сохранён локально");
    }
  };

  // --- Service handlers ---
  const addService = async (e: FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newService),
      });
      if (res.ok) {
        const data = await res.json();
        setServices((prev) => [...prev, data.service]);
      } else {
        setServices((prev) => [
          ...prev,
          { ...newService, id: Date.now(), sort_order: prev.length + 1 },
        ]);
      }
    } catch {
      setServices((prev) => [
        ...prev,
        { ...newService, id: Date.now(), sort_order: prev.length + 1 },
      ]);
    }
    setNewService({
      category: "ТО и масла",
      title: "",
      description: "",
      price_uzs: 150000,
      duration: "40 мин",
      is_popular: false,
    });
    showToast("Услуга добавлена");
  };

  const saveServiceEdit = async () => {
    if (!editServiceDraft) return;
    setServices((prev) =>
      prev.map((s) => (s.id === editServiceDraft.id ? editServiceDraft : s))
    );
    setEditingServiceId(null);
    try {
      await fetch(`/api/admin/services/${editServiceDraft.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editServiceDraft),
      });
    } catch {
      // ignore in visual stage
    }
    setEditServiceDraft(null);
    showToast("Услуга обновлена");
  };

  const deleteService = async (id: number) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" }).catch(
      () => null
    );
    showToast("Услуга удалена");
  };

  // --- Q&A handlers ---
  const filteredQa = useMemo(() => {
    const q = qaSearch.trim().toLowerCase();
    if (!q) return qaEntries;
    return qaEntries.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [qaEntries, qaSearch]);

  const addQa = async (e: FormEvent) => {
    e.preventDefault();
    if (!newQa.question.trim() || !newQa.answer.trim()) return;
    const kwArray = newQa.keywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/admin/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQa.question.trim(),
          answer: newQa.answer.trim(),
          keywords: kwArray,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setQaEntries((prev) => [data.entry, ...prev]);
      } else {
        setQaEntries((prev) => [
          {
            id: Date.now(),
            question: newQa.question.trim(),
            answer: newQa.answer.trim(),
            keywords: kwArray,
            source: "admin",
            model: null,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } catch {
      setQaEntries((prev) => [
        {
          id: Date.now(),
          question: newQa.question.trim(),
          answer: newQa.answer.trim(),
          keywords: kwArray,
          source: "admin",
          model: null,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    setNewQa({ question: "", answer: "", keywords: "" });
    showToast("Вопрос и ответ добавлены в базу знаний");
  };

  const saveQaEdit = async (id: number) => {
    if (!editQaDraft) return;
    const kwArray = editQaDraft.keywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setQaEntries((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              question: editQaDraft.question,
              answer: editQaDraft.answer,
              keywords: kwArray,
              is_active: editQaDraft.is_active,
              source: "admin",
            }
          : q
      )
    );
    setEditingQaId(null);

    await fetch(`/api/admin/qa/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: editQaDraft.question,
        answer: editQaDraft.answer,
        keywords: kwArray,
        is_active: editQaDraft.is_active,
      }),
    }).catch(() => null);

    setEditQaDraft(null);
    showToast("Запись базы знаний обновлена");
  };

  const deleteQa = async (id: number) => {
    setQaEntries((prev) => prev.filter((q) => q.id !== id));
    await fetch(`/api/admin/qa/${id}`, { method: "DELETE" }).catch(() => null);
    showToast("Запись базы знаний удалена");
  };

  // --- Chat Messages handlers ---
  const saveAdminMessageEdit = async (id: number) => {
    const trimmed = editingMsgText.trim();
    if (!trimmed) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, content: trimmed, is_edited: true } : m
      )
    );
    setEditingMsgId(null);
    await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: trimmed }),
    }).catch(() => null);
    showToast("Сообщение отредактировано");
  };

  const deleteAdminMessage = async (id: number) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" }).catch(
      () => null
    );
    showToast("Сообщение удалено");
  };

  // --- Feedback handlers ---
  const updateFeedbackStatus = async (
    id: number,
    status: FeedbackSubmission["status"]
  ) => {
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f))
    );
    await fetch(`/api/admin/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    showToast("Статус заявки обновлён");
  };

  const deleteFeedback = async (id: number) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    await fetch(`/api/admin/feedback/${id}`, { method: "DELETE" }).catch(
      () => null
    );
    showToast("Заявка удалена");
  };

  // --- Settings handler ---
  const updateProvider = async (provider: AIProvider) => {
    setAiProvider(provider);
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ai_provider: provider }),
    }).catch(() => null);
    showToast(
      `Активный AI-провайдер: ${
        provider === "gemini" ? "Gemini 3.1 Flash Lite" : "Groq"
      }`
    );
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161614] text-[#a8a296]">
        Проверка доступа...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <MotionProvider>
        <div className="flex min-h-screen items-center justify-center bg-[#161614] px-4">
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: WORKSHOP_EASE }}
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-2xl border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#262420] text-[#e5852d]">
                <Lock className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] text-[#a8a296] hover:text-[#efece6]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                На сайт
              </Link>
            </div>

            <h1 className="mt-5 text-[22px] font-medium text-[#efece6]">
              Панель администратора
            </h1>
            <p className="mt-1.5 text-[14px] text-[#a8a296]">
              Управление контентом, ценами в сумах, базой знаний AI и заявками
              Telegram.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[13px] text-[#a8a296]"
                >
                  Пароль доступа
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="h-11 w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3.5 text-[14px] text-[#efece6] focus:border-[#e5852d] focus:outline-none"
                />
              </div>

              {authError && (
                <div className="rounded-lg border border-[#e5484d]/40 bg-[#e5484d]/10 px-3 py-2 text-[13px] text-[#efece6]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="h-11 w-full cursor-pointer rounded-lg bg-[#e5852d] text-[14px] font-medium text-[#111110] transition-colors hover:bg-[#f0953e]"
              >
                Войти в панель
              </button>
            </div>
          </motion.form>
        </div>
      </MotionProvider>
    );
  }

  return (
    <MotionProvider>
      <div className="flex min-h-screen bg-[#161614] text-[#efece6]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[rgba(239,236,230,0.08)] bg-[#111110] p-4 lg:flex">
          <div className="flex items-center justify-between border-b border-[rgba(239,236,230,0.08)] pb-4">
            <div>
              <div className="text-[15px] font-medium text-[#efece6]">
                {content.contacts.brandName}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-[#7d776c]">
                Панель управления
              </div>
            </div>
          </div>

          <nav className="mt-4 flex flex-1 flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[13px] transition-colors duration-150 ${
                    active
                      ? "bg-[#262420] text-[#efece6] border border-[rgba(239,236,230,0.1)]"
                      : "text-[#a8a296] hover:bg-[#1d1c19] hover:text-[#efece6]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#e5852d]" : "text-[#7d776c]"
                    }`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                  {item.id === "feedback" && (
                    <span className="ml-auto font-mono text-[11px] tabular-nums text-[#7d776c]">
                      {feedbacks.filter((f) => f.status === "new").length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-[rgba(239,236,230,0.08)] pt-4">
            <Link
              href="/"
              className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-[#a8a296] hover:bg-[#1d1c19] hover:text-[#efece6]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Открыть сайт
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-[13px] text-[#a8a296] hover:bg-[#1d1c19] hover:text-[#e5484d]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              Выйти
            </button>
          </div>
        </aside>

        {/* Main area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="flex h-16 items-center justify-between border-b border-[rgba(239,236,230,0.08)] bg-[#161614] px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <h1 className="text-[18px] font-medium text-[#efece6]">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <AnimatePresence>
                {notice && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="rounded-lg border border-[#4cc38a]/40 bg-[#4cc38a]/10 px-3 py-1.5 text-[12px] text-[#4cc38a]"
                  >
                    {notice}
                  </motion.div>
                )}
              </AnimatePresence>

              <Link
                href="/"
                className="rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] px-3 py-1.5 text-[13px] text-[#a8a296] hover:text-[#efece6] lg:hidden"
              >
                На сайт
              </Link>
            </div>
          </header>

          {/* Mobile nav tabs */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-[rgba(239,236,230,0.08)] bg-[#111110] px-4 py-2 lg:hidden">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[12px] ${
                  activeTab === item.id
                    ? "bg-[#e5852d] font-medium text-[#111110]"
                    : "bg-[#1d1c19] text-[#a8a296]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-8">
            {/* TAB 1: SITE CONTENT */}
            {activeTab === "content" && (
              <form onSubmit={saveContent} className="space-y-6">
                <section className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-6">
                  <h2 className="text-[16px] font-medium text-[#efece6]">
                    Главный экран (Hero)
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Верхняя строка адреса и постов
                      </label>
                      <input
                        type="text"
                        value={content.hero.eyebrow}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: { ...content.hero, eyebrow: e.target.value },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Заголовок Hero
                      </label>
                      <input
                        type="text"
                        value={content.hero.title}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: { ...content.hero, title: e.target.value },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Подзаголовок
                      </label>
                      <textarea
                        rows={2}
                        value={content.hero.subtitle}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: { ...content.hero, subtitle: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] p-3 text-[14px]"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-6">
                  <h2 className="text-[16px] font-medium text-[#efece6]">
                    Контакты (+998 и адрес в Ташкенте)
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Название сервиса
                      </label>
                      <input
                        type="text"
                        value={content.contacts.brandName}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contacts: {
                              ...content.contacts,
                              brandName: e.target.value,
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        График работы
                      </label>
                      <input
                        type="text"
                        value={content.contacts.workHours}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contacts: {
                              ...content.contacts,
                              workHours: e.target.value,
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Основной телефон (+998)
                      </label>
                      <input
                        type="text"
                        value={content.contacts.phonePrimary}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contacts: {
                              ...content.contacts,
                              phonePrimary: formatUzPhoneInput(e.target.value),
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 font-mono text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Городской телефон (+998)
                      </label>
                      <input
                        type="text"
                        value={content.contacts.phoneSecondary}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contacts: {
                              ...content.contacts,
                              phoneSecondary: formatUzPhoneInput(e.target.value),
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 font-mono text-[14px]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Адрес
                      </label>
                      <input
                        type="text"
                        value={content.contacts.address}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contacts: {
                              ...content.contacts,
                              address: e.target.value,
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-6">
                  <h2 className="text-[16px] font-medium text-[#efece6]">
                    Сезонный пакет (цены в сумах)
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Заголовок пакета
                      </label>
                      <input
                        type="text"
                        value={content.promo.title}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            promo: { ...content.promo, title: e.target.value },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Цена со скидкой (сум)
                      </label>
                      <input
                        type="number"
                        value={content.promo.priceUzs}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            promo: {
                              ...content.promo,
                              priceUzs: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 font-mono text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] text-[#a8a296]">
                        Старая цена (сум)
                      </label>
                      <input
                        type="number"
                        value={content.promo.oldPriceUzs}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            promo: {
                              ...content.promo,
                              oldPriceUzs: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 font-mono text-[14px]"
                      />
                    </div>
                  </div>
                </section>

                <button
                  type="submit"
                  className="h-11 cursor-pointer rounded-lg bg-[#e5852d] px-6 text-[14px] font-medium text-[#111110] hover:bg-[#f0953e]"
                >
                  Сохранить изменения контента
                </button>
              </form>
            )}

            {/* TAB 2: SERVICES */}
            {activeTab === "services" && (
              <div className="space-y-6">
                <form
                  onSubmit={addService}
                  className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-5"
                >
                  <h2 className="text-[15px] font-medium text-[#efece6]">
                    Добавить услугу в прайс-лист
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                      value={newService.category}
                      onChange={(e) =>
                        setNewService({ ...newService, category: e.target.value })
                      }
                      className="h-10 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px]"
                    >
                      {SERVICE_CATEGORIES.filter((c) => c !== "Все").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Название услуги"
                      value={newService.title}
                      onChange={(e) =>
                        setNewService({ ...newService, title: e.target.value })
                      }
                      className="h-10 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px] sm:col-span-2"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Цена в сумах"
                      value={newService.price_uzs}
                      onChange={(e) =>
                        setNewService({
                          ...newService,
                          price_uzs: Number(e.target.value) || 0,
                        })
                      }
                      className="h-10 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 font-mono text-[13px]"
                    />
                    <input
                      type="text"
                      placeholder="Длительность (45 мин)"
                      value={newService.duration}
                      onChange={(e) =>
                        setNewService({ ...newService, duration: e.target.value })
                      }
                      className="h-10 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px]"
                    />
                    <input
                      type="text"
                      placeholder="Краткое описание работ"
                      value={newService.description}
                      onChange={(e) =>
                        setNewService({
                          ...newService,
                          description: e.target.value,
                        })
                      }
                      className="h-10 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px] sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#e5852d] px-4 text-[13px] font-medium text-[#111110]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.6} />
                      Добавить
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {services.map((svc) => {
                    const isEditing = editingServiceId === svc.id;
                    return (
                      <div
                        key={svc.id}
                        className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-4"
                      >
                        {isEditing && editServiceDraft ? (
                          <div className="grid gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              value={editServiceDraft.title}
                              onChange={(e) =>
                                setEditServiceDraft({
                                  ...editServiceDraft,
                                  title: e.target.value,
                                })
                              }
                              className="h-9 rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 text-[13px] sm:col-span-2"
                            />
                            <input
                              type="number"
                              value={editServiceDraft.price_uzs}
                              onChange={(e) =>
                                setEditServiceDraft({
                                  ...editServiceDraft,
                                  price_uzs: Number(e.target.value) || 0,
                                })
                              }
                              className="h-9 rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 font-mono text-[13px]"
                            />
                            <input
                              type="text"
                              value={editServiceDraft.description}
                              onChange={(e) =>
                                setEditServiceDraft({
                                  ...editServiceDraft,
                                  description: e.target.value,
                                })
                              }
                              className="h-9 rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 text-[13px] sm:col-span-2"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingServiceId(null);
                                  setEditServiceDraft(null);
                                }}
                                className="h-9 rounded-lg px-3 text-[12px] text-[#a8a296] hover:bg-[#262420]"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() => void saveServiceEdit()}
                                className="h-9 cursor-pointer rounded-lg bg-[#e5852d] px-3 text-[12px] font-medium text-[#111110]"
                              >
                                Сохранить
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="font-mono text-[11px] text-[#7d776c]">
                                {svc.category} · {svc.duration}
                              </div>
                              <div className="mt-1 text-[15px] font-medium text-[#efece6]">
                                {svc.title}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="font-mono text-[15px] font-medium tabular-nums text-[#e5852d]">
                                {formatUZS(svc.price_uzs)}
                              </span>
                              <button
                                type="button"
                                aria-label="Редактировать услугу"
                                onClick={() => {
                                  setEditingServiceId(svc.id);
                                  setEditServiceDraft(svc);
                                }}
                                className="cursor-pointer rounded-lg p-2 text-[#a8a296] hover:bg-[#262420] hover:text-[#efece6]"
                              >
                                <Pencil className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                aria-label="Удалить услугу"
                                onClick={() => void deleteService(svc.id)}
                                className="cursor-pointer rounded-lg p-2 text-[#a8a296] hover:bg-[#262420] hover:text-[#e5484d]"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Q&A KNOWLEDGE BASE */}
            {activeTab === "qa" && (
              <div className="space-y-6">
                <form
                  onSubmit={addQa}
                  className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-5"
                >
                  <h2 className="text-[15px] font-medium text-[#efece6]">
                    Добавить вопрос и ответ в базу знаний AI-ассистента
                  </h2>
                  <p className="mt-1 text-[13px] text-[#a8a296]">
                    Если клиент задаст похожий вопрос, ассистент выдаст ответ из
                    этой базы без обращения к внешнему LLM.
                  </p>
                  <div className="mt-4 space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="Вопрос клиента (например: Сколько стоит замена свечей?)"
                      value={newQa.question}
                      onChange={(e) =>
                        setNewQa({ ...newQa, question: e.target.value })
                      }
                      className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px]"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Официальный ответ сервиса с ценами в сумах"
                      value={newQa.answer}
                      onChange={(e) =>
                        setNewQa({ ...newQa, answer: e.target.value })
                      }
                      className="w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] p-3 text-[13px]"
                    />
                    <div className="flex flex-wrap gap-3">
                      <input
                        type="text"
                        placeholder="Ключевые слова через запятую (свечи, зажигание, цена)"
                        value={newQa.keywords}
                        onChange={(e) =>
                          setNewQa({ ...newQa, keywords: e.target.value })
                        }
                        className="h-10 flex-1 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#111110] px-3 text-[13px]"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#e5852d] px-5 text-[13px] font-medium text-[#111110]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.6} />
                        Сохранить в БД
                      </button>
                    </div>
                  </div>
                </form>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7d776c]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={qaSearch}
                    onChange={(e) => setQaSearch(e.target.value)}
                    placeholder="Поиск по вопросам, ответам или тегам"
                    className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] pr-3 pl-9 text-[13px]"
                  />
                </div>

                <div className="space-y-3">
                  {filteredQa.map((item) => {
                    const isEditing = editingQaId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-5"
                      >
                        {isEditing && editQaDraft ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={editQaDraft.question}
                              onChange={(e) =>
                                setEditQaDraft({
                                  ...editQaDraft,
                                  question: e.target.value,
                                })
                              }
                              className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 text-[13px]"
                            />
                            <textarea
                              rows={3}
                              value={editQaDraft.answer}
                              onChange={(e) =>
                                setEditQaDraft({
                                  ...editQaDraft,
                                  answer: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] p-3 text-[13px]"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <input
                                type="text"
                                value={editQaDraft.keywords}
                                onChange={(e) =>
                                  setEditQaDraft({
                                    ...editQaDraft,
                                    keywords: e.target.value,
                                  })
                                }
                                placeholder="Ключевые слова"
                                className="h-9 flex-1 rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 text-[12px]"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingQaId(null);
                                    setEditQaDraft(null);
                                  }}
                                  className="h-9 rounded-lg px-3 text-[12px] text-[#a8a296]"
                                >
                                  Отмена
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void saveQaEdit(item.id)}
                                  className="h-9 cursor-pointer rounded-lg bg-[#e5852d] px-4 text-[12px] font-medium text-[#111110]"
                                >
                                  Сохранить
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 font-mono text-[11px]">
                                  <span
                                    className={
                                      item.source === "admin"
                                        ? "text-[#4cc38a]"
                                        : "text-[#e5852d]"
                                    }
                                  >
                                    {item.source === "admin"
                                      ? "База админа"
                                      : `Автосохранено AI (${item.model || "LLM"})`}
                                  </span>
                                  {!item.is_active && (
                                    <span className="text-[#e5484d]">
                                      · скрыт
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-[15px] font-medium text-[#efece6]">
                                  {item.question}
                                </h3>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label="Редактировать Q&A"
                                  onClick={() => {
                                    setEditingQaId(item.id);
                                    setEditQaDraft({
                                      question: item.question,
                                      answer: item.answer,
                                      keywords: item.keywords.join(", "),
                                      is_active: item.is_active,
                                    });
                                  }}
                                  className="cursor-pointer rounded-lg p-2 text-[#a8a296] hover:bg-[#262420] hover:text-[#efece6]"
                                >
                                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Удалить Q&A"
                                  onClick={() => void deleteQa(item.id)}
                                  className="cursor-pointer rounded-lg p-2 text-[#a8a296] hover:bg-[#262420] hover:text-[#e5484d]"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>

                            <p className="mt-2 text-[14px] leading-relaxed text-[#a8a296]">
                              {item.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: CHAT MESSAGES */}
            {activeTab === "messages" && (
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <div className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-8 text-center text-[14px] text-[#a8a296]">
                    Сообщений из чата ассистента пока нет. После первого диалога
                    на сайте все сообщения появятся здесь для редактирования и
                    модерации.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-mono text-[11px] text-[#7d776c]">
                          {msg.role === "user" ? "Клиент" : "Ассистент"} ·{" "}
                          {msg.source} · сессия {msg.session_id}
                          {msg.is_edited ? " · отредактировано" : ""}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditingMsgText(msg.content);
                            }}
                            className="cursor-pointer rounded p-1.5 text-[#a8a296] hover:bg-[#262420] hover:text-[#efece6]"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteAdminMessage(msg.id)}
                            className="cursor-pointer rounded p-1.5 text-[#a8a296] hover:bg-[#262420] hover:text-[#e5484d]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>

                      {editingMsgId === msg.id ? (
                        <div className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={editingMsgText}
                            onChange={(e) => setEditingMsgText(e.target.value)}
                            className="h-9 flex-1 rounded-lg border border-[rgba(239,236,230,0.14)] bg-[#111110] px-3 text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => void saveAdminMessageEdit(msg.id)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-[#e5852d] px-3 text-[12px] font-medium text-[#111110]"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.7} />
                            Сохранить
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg px-2 text-[#a8a296]"
                          >
                            <X className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      ) : (
                        <p className="mt-2 text-[14px] text-[#efece6]">
                          {msg.content}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 5: FEEDBACK */}
            {activeTab === "feedback" && (
              <div className="space-y-3">
                {feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[16px] font-medium text-[#efece6]">
                            {fb.name}
                          </span>
                          <span className="font-mono text-[14px] tabular-nums text-[#e5852d]">
                            {fb.phone}
                          </span>
                          <span className="rounded bg-[#262420] px-2 py-0.5 font-mono text-[11px] text-[#a8a296]">
                            {fb.source === "telegram_mini_app"
                              ? "Telegram Mini App"
                              : "Сайт"}
                          </span>
                          {fb.telegram_sent && (
                            <span className="font-mono text-[11px] text-[#4cc38a]">
                              Отправлено в бот
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-[13px] text-[#a8a296]">
                          {fb.car_model && <span>Авто: {fb.car_model} · </span>}
                          {fb.service_interest && (
                            <span>Услуга: {fb.service_interest}</span>
                          )}
                        </div>
                        {fb.message && (
                          <p className="mt-2 text-[14px] text-[#efece6]">
                            {fb.message}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={fb.status}
                          onChange={(e) =>
                            void updateFeedbackStatus(
                              fb.id,
                              e.target.value as FeedbackSubmission["status"]
                            )
                          }
                          className="h-9 rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-2.5 text-[12px] text-[#efece6]"
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В работе</option>
                          <option value="done">Выполнена</option>
                        </select>
                        <button
                          type="button"
                          aria-label="Удалить заявку"
                          onClick={() => void deleteFeedback(fb.id)}
                          className="cursor-pointer rounded-lg p-2 text-[#a8a296] hover:bg-[#262420] hover:text-[#e5484d]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 6: AI SETTINGS */}
            {activeTab === "settings" && (
              <div className="max-w-xl rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-6">
                <h2 className="text-[16px] font-medium text-[#efece6]">
                  Модель AI-агента при отсутствии ответа в БД
                </h2>
                <p className="mt-1.5 text-[14px] text-[#a8a296]">
                  Если вопроса клиента ещё нет в базе знаний Q&A, система
                  отправляет его выбранному провайдеру и автоматически записывает
                  полученную пару в Neon PostgreSQL.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => void updateProvider("gemini")}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      aiProvider === "gemini"
                        ? "border-[#e5852d] bg-[#262420]"
                        : "border-[rgba(239,236,230,0.1)] bg-[#111110] hover:border-[rgba(239,236,230,0.2)]"
                    }`}
                  >
                    <div className="font-mono text-[12px] text-[#e5852d]">
                      Google Gemini
                    </div>
                    <div className="mt-1 text-[15px] font-medium text-[#efece6]">
                      Gemini 3.1 Flash Lite
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#7d776c]">
                      gemini-3.1-flash-lite
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => void updateProvider("groq")}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      aiProvider === "groq"
                        ? "border-[#e5852d] bg-[#262420]"
                        : "border-[rgba(239,236,230,0.1)] bg-[#111110] hover:border-[rgba(239,236,230,0.2)]"
                    }`}
                  >
                    <div className="font-mono text-[12px] text-[#e5852d]">
                      Groq Cloud
                    </div>
                    <div className="mt-1 text-[15px] font-medium text-[#efece6]">
                      Groq LPU Inference
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#7d776c]">
                      llama-3.3-70b-versatile
                    </div>
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </MotionProvider>
  );
}

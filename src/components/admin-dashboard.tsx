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

  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [qaEntries, setQaEntries] = useState<QAEntry[]>(DEFAULT_QA_ENTRIES);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackSubmission[]>(
    DEFAULT_FEEDBACK_SEED
  );
  const [aiProvider, setAiProvider] = useState<AIProvider>("gemini");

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
      // Fallback uses seed state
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
      .catch(() => null)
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

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Неверный пароль");
        return;
      }
      setAuthenticated(true);
      await loadAllAdminData();
    } catch {
      setAuthError("Ошибка входа");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => null);
    setAuthenticated(false);
    setPassword("");
  };

  const saveContent = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!res.ok) throw new Error("Save failed");
      showToast("Контент сайта обновлён");
    } catch {
      showToast("Не удалось сохранить контент");
    }
  };

  const addService = async (e: FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newService),
    });
    if (res.ok) {
      const data = await res.json();
      setServices((prev) => [...prev, data.service]);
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
    await fetch(`/api/admin/services/${editServiceDraft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editServiceDraft),
    }).catch(() => null);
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
      <div className="flex min-h-screen items-center justify-center bg-[#ecece8] text-[#48505e]">
        Проверка доступа...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <MotionProvider>
        <div className="flex min-h-screen items-center justify-center bg-[#ecece8] px-4">
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: WORKSHOP_EASE }}
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-2xl border border-[rgba(20,23,28,0.1)] bg-white p-6 shadow-[0_10px_30px_rgba(20,23,28,0.06)] sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#121417] text-white">
                <Lock className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] text-[#48505e] hover:text-[#121417]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                На сайт
              </Link>
            </div>

            <h1 className="mt-5 text-[22px] font-semibold text-[#121417]">
              Панель администратора
            </h1>
            <p className="mt-1.5 text-[14px] text-[#48505e]">
              Управление контентом, ценами в сумах, базой знаний AI и заявками
              Telegram.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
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
                  className="h-11 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 text-[14px] text-[#121417] focus:border-[#e84a27] focus:outline-none"
                />
              </div>

              {authError && (
                <div className="rounded-lg border border-[#b91c1c]/30 bg-[#b91c1c]/5 px-3 py-2 text-[13px] text-[#b91c1c]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="h-11 w-full cursor-pointer rounded-lg bg-[#121417] text-[14px] font-medium text-white transition-colors hover:bg-[#272c35]"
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
      <div className="flex min-h-screen bg-[#ecece8] text-[#121417]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[rgba(20,23,28,0.09)] bg-white p-4 lg:flex">
          <div className="border-b border-[rgba(20,23,28,0.08)] pb-4">
            <div className="text-[15px] font-semibold text-[#121417]">
              {content.contacts.brandName}
            </div>
            <div className="mt-0.5 text-[12px] text-[#6c7483]">
              Панель управления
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
                      ? "bg-[#121417] font-medium text-white"
                      : "text-[#48505e] hover:bg-[#ecece8] hover:text-[#121417]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#e84a27]" : "text-[#6c7483]"
                    }`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                  {item.id === "feedback" && (
                    <span
                      className={`ml-auto text-[12px] tabular-nums ${
                        active ? "text-[#d1d5db]" : "text-[#6c7483]"
                      }`}
                    >
                      {feedbacks.filter((f) => f.status === "new").length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-1 border-t border-[rgba(20,23,28,0.08)] pt-4">
            <Link
              href="/"
              className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-[#48505e] hover:bg-[#ecece8] hover:text-[#121417]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Открыть сайт
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-[13px] text-[#48505e] hover:bg-[#ecece8] hover:text-[#b91c1c]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              Выйти
            </button>
          </div>
        </aside>

        {/* Main area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-[rgba(20,23,28,0.09)] bg-white px-4 sm:px-8">
            <h1 className="text-[18px] font-semibold text-[#121417]">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>

            <div className="flex items-center gap-3">
              <AnimatePresence>
                {notice && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="rounded-lg border border-[#15803d]/30 bg-[#15803d]/10 px-3 py-1.5 text-[12px] font-medium text-[#15803d]"
                  >
                    {notice}
                  </motion.div>
                )}
              </AnimatePresence>

              <Link
                href="/"
                className="rounded-lg border border-[rgba(20,23,28,0.12)] bg-white px-3 py-1.5 text-[13px] text-[#48505e] hover:text-[#121417] lg:hidden"
              >
                На сайт
              </Link>
            </div>
          </header>

          {/* Mobile nav tabs */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-[rgba(20,23,28,0.08)] bg-white px-4 py-2 lg:hidden">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[12px] ${
                  activeTab === item.id
                    ? "bg-[#121417] font-medium text-white"
                    : "bg-[#ecece8] text-[#48505e]"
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
                <section className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-6">
                  <h2 className="text-[16px] font-semibold text-[#121417]">
                    Главный экран
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
                        Заголовок главной страницы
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white p-3 text-[14px]"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-6">
                  <h2 className="text-[16px] font-semibold text-[#121417]">
                    Контакты (+998 и адрес в Ташкенте)
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px] tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px]"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-6">
                  <h2 className="text-[16px] font-semibold text-[#121417]">
                    Сезонный пакет (цены в сумах)
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#48505e]">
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
                        className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px] tabular-nums"
                      />
                    </div>
                  </div>
                </section>

                <button
                  type="submit"
                  className="h-11 cursor-pointer rounded-lg bg-[#e84a27] px-6 text-[14px] font-medium text-white hover:bg-[#cf3d1d]"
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
                  className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-5"
                >
                  <h2 className="text-[15px] font-semibold text-[#121417]">
                    Добавить услугу в прайс-лист
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                      value={newService.category}
                      onChange={(e) =>
                        setNewService({ ...newService, category: e.target.value })
                      }
                      className="h-10 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px]"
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
                      className="h-10 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px] sm:col-span-2"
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
                      className="h-10 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px] tabular-nums"
                    />
                    <input
                      type="text"
                      placeholder="Длительность (45 мин)"
                      value={newService.duration}
                      onChange={(e) =>
                        setNewService({ ...newService, duration: e.target.value })
                      }
                      className="h-10 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px]"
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
                      className="h-10 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px] sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#e84a27] px-4 text-[13px] font-medium text-white hover:bg-[#cf3d1d]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.6} />
                      Добавить
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-[rgba(20,23,28,0.08)] overflow-hidden rounded-xl border border-[rgba(20,23,28,0.09)] bg-white">
                  {services.map((svc) => {
                    const isEditing = editingServiceId === svc.id;
                    return (
                      <div key={svc.id} className="p-4">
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
                              className="h-9 rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[13px] sm:col-span-2"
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
                              className="h-9 rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[13px] tabular-nums"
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
                              className="h-9 rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[13px] sm:col-span-2"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingServiceId(null);
                                  setEditServiceDraft(null);
                                }}
                                className="h-9 rounded-lg px-3 text-[12px] text-[#48505e]"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() => void saveServiceEdit()}
                                className="h-9 cursor-pointer rounded-lg bg-[#121417] px-3 text-[12px] font-medium text-white"
                              >
                                Сохранить
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="text-[12px] text-[#6c7483]">
                                {svc.category}, {svc.duration}
                              </div>
                              <div className="mt-0.5 text-[15px] font-medium text-[#121417]">
                                {svc.title}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[15px] font-semibold tabular-nums text-[#121417]">
                                {formatUZS(svc.price_uzs)}
                              </span>
                              <button
                                type="button"
                                aria-label="Редактировать услугу"
                                onClick={() => {
                                  setEditingServiceId(svc.id);
                                  setEditServiceDraft(svc);
                                }}
                                className="cursor-pointer rounded-lg p-2 text-[#48505e] hover:bg-[#ecece8] hover:text-[#121417]"
                              >
                                <Pencil className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                aria-label="Удалить услугу"
                                onClick={() => void deleteService(svc.id)}
                                className="cursor-pointer rounded-lg p-2 text-[#48505e] hover:bg-[#ecece8] hover:text-[#b91c1c]"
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
                  className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-5"
                >
                  <h2 className="text-[15px] font-semibold text-[#121417]">
                    Добавить вопрос и ответ в базу знаний AI-ассистента
                  </h2>
                  <p className="mt-1 text-[13px] text-[#48505e]">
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
                      className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px]"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Официальный ответ сервиса с ценами в сумах"
                      value={newQa.answer}
                      onChange={(e) =>
                        setNewQa({ ...newQa, answer: e.target.value })
                      }
                      className="w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white p-3 text-[13px]"
                    />
                    <div className="flex flex-wrap gap-3">
                      <input
                        type="text"
                        placeholder="Ключевые слова через запятую (свечи, зажигание, цена)"
                        value={newQa.keywords}
                        onChange={(e) =>
                          setNewQa({ ...newQa, keywords: e.target.value })
                        }
                        className="h-10 flex-1 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[13px]"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#e84a27] px-5 text-[13px] font-medium text-white hover:bg-[#cf3d1d]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.6} />
                        Сохранить в БД
                      </button>
                    </div>
                  </div>
                </form>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6c7483]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={qaSearch}
                    onChange={(e) => setQaSearch(e.target.value)}
                    placeholder="Поиск по вопросам, ответам или тегам"
                    className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white pr-3 pl-9 text-[13px]"
                  />
                </div>

                <div className="space-y-3">
                  {filteredQa.map((item) => {
                    const isEditing = editingQaId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-5"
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
                              className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[13px]"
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
                              className="w-full rounded-lg border border-[rgba(20,23,28,0.18)] bg-white p-3 text-[13px]"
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
                                className="h-9 flex-1 rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[12px]"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingQaId(null);
                                    setEditQaDraft(null);
                                  }}
                                  className="h-9 rounded-lg px-3 text-[12px] text-[#48505e]"
                                >
                                  Отмена
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void saveQaEdit(item.id)}
                                  className="h-9 cursor-pointer rounded-lg bg-[#121417] px-4 text-[12px] font-medium text-white"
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
                                <div className="text-[12px]">
                                  <span
                                    className={
                                      item.source === "admin"
                                        ? "font-medium text-[#15803d]"
                                        : "font-medium text-[#e84a27]"
                                    }
                                  >
                                    {item.source === "admin"
                                      ? "База админа"
                                      : `Автосохранено AI (${item.model || "LLM"})`}
                                  </span>
                                  {!item.is_active && (
                                    <span className="ml-2 text-[#b91c1c]">
                                      скрыт
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-[15px] font-medium text-[#121417]">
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
                                  className="cursor-pointer rounded-lg p-2 text-[#48505e] hover:bg-[#ecece8] hover:text-[#121417]"
                                >
                                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Удалить Q&A"
                                  onClick={() => void deleteQa(item.id)}
                                  className="cursor-pointer rounded-lg p-2 text-[#48505e] hover:bg-[#ecece8] hover:text-[#b91c1c]"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>

                            <p className="mt-2 text-[14px] leading-relaxed text-[#48505e]">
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
                  <div className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-8 text-center text-[14px] text-[#48505e]">
                    Сообщений из чата ассистента пока нет. После первого диалога
                    на сайте все сообщения появятся здесь для редактирования и
                    модерации.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-[12px] text-[#6c7483]">
                          {msg.role === "user" ? "Клиент" : "Ассистент"} (
                          {msg.source}) — сессия {msg.session_id}
                          {msg.is_edited ? " (изменено)" : ""}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditingMsgText(msg.content);
                            }}
                            className="cursor-pointer rounded p-1.5 text-[#48505e] hover:bg-[#ecece8] hover:text-[#121417]"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteAdminMessage(msg.id)}
                            className="cursor-pointer rounded p-1.5 text-[#48505e] hover:bg-[#ecece8] hover:text-[#b91c1c]"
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
                            className="h-9 flex-1 rounded-lg border border-[rgba(20,23,28,0.18)] bg-white px-3 text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => void saveAdminMessageEdit(msg.id)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-[#121417] px-3 text-[12px] font-medium text-white"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.7} />
                            Сохранить
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg px-2 text-[#6c7483]"
                          >
                            <X className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      ) : (
                        <p className="mt-2 text-[14px] text-[#121417]">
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
                    className="rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[16px] font-semibold text-[#121417]">
                            {fb.name}
                          </span>
                          <span className="text-[14px] font-medium tabular-nums text-[#e84a27]">
                            {fb.phone}
                          </span>
                          <span className="rounded bg-[#ecece8] px-2 py-0.5 text-[11px] font-medium text-[#48505e]">
                            {fb.source === "telegram_mini_app"
                              ? "Telegram Mini App"
                              : "Сайт"}
                          </span>
                          {fb.telegram_sent && (
                            <span className="text-[12px] text-[#15803d]">
                              Доставлено в бот
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-[13px] text-[#48505e]">
                          {fb.car_model && <span>Авто: {fb.car_model}</span>}
                          {fb.car_model && fb.service_interest && <span> — </span>}
                          {fb.service_interest && (
                            <span>{fb.service_interest}</span>
                          )}
                        </div>
                        {fb.message && (
                          <p className="mt-2 text-[14px] text-[#121417]">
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
                          className="h-9 rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-2.5 text-[12px] text-[#121417]"
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В работе</option>
                          <option value="done">Выполнена</option>
                        </select>
                        <button
                          type="button"
                          aria-label="Удалить заявку"
                          onClick={() => void deleteFeedback(fb.id)}
                          className="cursor-pointer rounded-lg p-2 text-[#48505e] hover:bg-[#ecece8] hover:text-[#b91c1c]"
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
              <div className="max-w-xl rounded-xl border border-[rgba(20,23,28,0.09)] bg-white p-6">
                <h2 className="text-[16px] font-semibold text-[#121417]">
                  Модель AI-агента при отсутствии ответа в БД
                </h2>
                <p className="mt-1.5 text-[14px] text-[#48505e]">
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
                        ? "border-[#e84a27] bg-[#e84a27]/5"
                        : "border-[rgba(20,23,28,0.12)] bg-white hover:border-[#121417]"
                    }`}
                  >
                    <div className="text-[12px] font-medium text-[#e84a27]">
                      Google Gemini
                    </div>
                    <div className="mt-1 text-[15px] font-semibold text-[#121417]">
                      Gemini 3.1 Flash Lite
                    </div>
                    <div className="mt-1 text-[12px] text-[#6c7483]">
                      gemini-3.1-flash-lite
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => void updateProvider("groq")}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      aiProvider === "groq"
                        ? "border-[#e84a27] bg-[#e84a27]/5"
                        : "border-[rgba(20,23,28,0.12)] bg-white hover:border-[#121417]"
                    }`}
                  >
                    <div className="text-[12px] font-medium text-[#e84a27]">
                      Groq Cloud
                    </div>
                    <div className="mt-1 text-[15px] font-semibold text-[#121417]">
                      Groq LPU Inference
                    </div>
                    <div className="mt-1 text-[12px] text-[#6c7483]">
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

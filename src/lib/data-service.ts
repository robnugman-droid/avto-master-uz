import { getSql, hasDatabaseUrl } from "./db";
import { ensureSchemaAndSeed } from "./schema";
import {
  DEFAULT_FEEDBACK_SEED,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "./default-data";
import { normalizeQuestion } from "./formatters";
import type {
  AIProvider,
  ChatMessage,
  FeedbackSubmission,
  QAEntry,
  ServiceItem,
  SiteContentData,
} from "./types";

// In-memory store fallback when DATABASE_URL is absent (e.g. before Neon setup)
const memStore = {
  content: structuredClone(DEFAULT_SITE_CONTENT),
  services: structuredClone(DEFAULT_SERVICES),
  qaEntries: structuredClone(DEFAULT_QA_ENTRIES),
  messages: [] as ChatMessage[],
  feedbacks: structuredClone(DEFAULT_FEEDBACK_SEED),
  aiProvider: (process.env.AI_PROVIDER === "groq" ? "groq" : "gemini") as AIProvider,
  nextId: 1000,
};

export async function getSiteContent(): Promise<SiteContentData> {
  if (!hasDatabaseUrl()) {
    return memStore.content;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    SELECT key, data FROM site_content
  `) as { key: string; data: unknown }[];

  const result: SiteContentData = structuredClone(DEFAULT_SITE_CONTENT);
  for (const row of rows) {
    if (row.key === "hero" && row.data) {
      result.hero = row.data as SiteContentData["hero"];
    } else if (row.key === "contacts" && row.data) {
      result.contacts = row.data as SiteContentData["contacts"];
    } else if (row.key === "promo" && row.data) {
      result.promo = row.data as SiteContentData["promo"];
    }
  }
  return result;
}

export async function saveSiteContent(data: SiteContentData): Promise<SiteContentData> {
  if (!hasDatabaseUrl()) {
    memStore.content = data;
    return data;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`
    INSERT INTO site_content (key, data, updated_at)
    VALUES
      ('hero', ${JSON.stringify(data.hero)}::jsonb, NOW()),
      ('contacts', ${JSON.stringify(data.contacts)}::jsonb, NOW()),
      ('promo', ${JSON.stringify(data.promo)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE
      SET data = EXCLUDED.data, updated_at = NOW()
  `;
  return data;
}

export async function getServices(): Promise<ServiceItem[]> {
  if (!hasDatabaseUrl()) {
    return memStore.services;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, category, title, description, price_uzs, duration, is_popular, sort_order
    FROM services
    ORDER BY sort_order ASC, id ASC
  `) as ServiceItem[];
  return rows;
}

export async function createService(
  input: Omit<ServiceItem, "id" | "sort_order">
): Promise<ServiceItem> {
  if (!hasDatabaseUrl()) {
    const created: ServiceItem = {
      ...input,
      id: memStore.nextId++,
      sort_order: memStore.services.length + 1,
    };
    memStore.services.push(created);
    return created;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO services (category, title, description, price_uzs, duration, is_popular, sort_order)
    VALUES (
      ${input.category},
      ${input.title},
      ${input.description},
      ${Math.round(input.price_uzs)},
      ${input.duration},
      ${Boolean(input.is_popular)},
      COALESCE((SELECT MAX(sort_order) + 1 FROM services), 1)
    )
    RETURNING id, category, title, description, price_uzs, duration, is_popular, sort_order
  `) as ServiceItem[];
  return rows[0];
}

export async function updateService(
  id: number,
  patch: Partial<Omit<ServiceItem, "id">>
): Promise<ServiceItem | null> {
  if (!hasDatabaseUrl()) {
    const idx = memStore.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    memStore.services[idx] = { ...memStore.services[idx], ...patch };
    return memStore.services[idx];
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    UPDATE services
    SET
      category = COALESCE(${patch.category ?? null}, category),
      title = COALESCE(${patch.title ?? null}, title),
      description = COALESCE(${patch.description ?? null}, description),
      price_uzs = COALESCE(${patch.price_uzs !== undefined ? Math.round(patch.price_uzs) : null}, price_uzs),
      duration = COALESCE(${patch.duration ?? null}, duration),
      is_popular = COALESCE(${patch.is_popular ?? null}, is_popular),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, category, title, description, price_uzs, duration, is_popular, sort_order
  `) as ServiceItem[];
  return rows[0] ?? null;
}

export async function deleteServiceById(id: number): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    memStore.services = memStore.services.filter((s) => s.id !== id);
    return true;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM services WHERE id = ${id}`;
  return true;
}

export async function getQaEntries(): Promise<QAEntry[]> {
  if (!hasDatabaseUrl()) {
    return memStore.qaEntries;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, question, answer, keywords, source, model, is_active, created_at, updated_at
    FROM qa_entries
    ORDER BY id DESC
  `) as QAEntry[];
  return rows;
}

export async function createQaEntry(input: {
  question: string;
  answer: string;
  keywords?: string[];
  source?: "admin" | "ai";
  model?: string | null;
  is_active?: boolean;
}): Promise<QAEntry> {
  const keywords = input.keywords ?? [];
  const source = input.source ?? "admin";
  const isActive = input.is_active ?? true;

  if (!hasDatabaseUrl()) {
    const entry: QAEntry = {
      id: memStore.nextId++,
      question: input.question,
      answer: input.answer,
      keywords,
      source,
      model: input.model ?? null,
      is_active: isActive,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    memStore.qaEntries.unshift(entry);
    return entry;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO qa_entries (question, normalized_question, answer, keywords, source, model, is_active)
    VALUES (
      ${input.question},
      ${normalizeQuestion(input.question)},
      ${input.answer},
      ${keywords},
      ${source},
      ${input.model ?? null},
      ${isActive}
    )
    RETURNING id, question, answer, keywords, source, model, is_active, created_at, updated_at
  `) as QAEntry[];
  return rows[0];
}

export async function updateQaEntry(
  id: number,
  patch: {
    question?: string;
    answer?: string;
    keywords?: string[];
    is_active?: boolean;
  }
): Promise<QAEntry | null> {
  if (!hasDatabaseUrl()) {
    const idx = memStore.qaEntries.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    memStore.qaEntries[idx] = {
      ...memStore.qaEntries[idx],
      ...patch,
      source: "admin",
      updated_at: new Date().toISOString(),
    };
    return memStore.qaEntries[idx];
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    UPDATE qa_entries
    SET
      question = COALESCE(${patch.question ?? null}, question),
      normalized_question = COALESCE(${patch.question ? normalizeQuestion(patch.question) : null}, normalized_question),
      answer = COALESCE(${patch.answer ?? null}, answer),
      keywords = COALESCE(${patch.keywords ?? null}, keywords),
      is_active = COALESCE(${patch.is_active ?? null}, is_active),
      source = 'admin',
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, question, answer, keywords, source, model, is_active, created_at, updated_at
  `) as QAEntry[];
  return rows[0] ?? null;
}

export async function deleteQaEntry(id: number): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    memStore.qaEntries = memStore.qaEntries.filter((q) => q.id !== id);
    return true;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM qa_entries WHERE id = ${id}`;
  return true;
}

export async function getChatMessages(sessionId?: string): Promise<ChatMessage[]> {
  if (!hasDatabaseUrl()) {
    return sessionId
      ? memStore.messages.filter((m) => m.session_id === sessionId)
      : memStore.messages;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  if (sessionId) {
    return (await sql`
      SELECT id, session_id, role, content, source, qa_entry_id, is_edited, created_at, updated_at
      FROM chat_messages
      WHERE session_id = ${sessionId}
      ORDER BY id ASC
    `) as ChatMessage[];
  }
  return (await sql`
    SELECT id, session_id, role, content, source, qa_entry_id, is_edited, created_at, updated_at
    FROM chat_messages
    ORDER BY id DESC
    LIMIT 200
  `) as ChatMessage[];
}

export async function createChatMessage(input: {
  session_id: string;
  role: "user" | "assistant";
  content: string;
  source: ChatMessage["source"];
  qa_entry_id?: number | null;
}): Promise<ChatMessage> {
  if (!hasDatabaseUrl()) {
    const msg: ChatMessage = {
      id: memStore.nextId++,
      session_id: input.session_id,
      role: input.role,
      content: input.content,
      source: input.source,
      qa_entry_id: input.qa_entry_id ?? null,
      is_edited: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    memStore.messages.push(msg);
    return msg;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO chat_messages (session_id, role, content, source, qa_entry_id)
    VALUES (${input.session_id}, ${input.role}, ${input.content}, ${input.source}, ${input.qa_entry_id ?? null})
    RETURNING id, session_id, role, content, source, qa_entry_id, is_edited, created_at, updated_at
  `) as ChatMessage[];
  return rows[0];
}

export async function getChatMessageById(id: number): Promise<ChatMessage | null> {
  if (!hasDatabaseUrl()) {
    return memStore.messages.find((m) => m.id === id) ?? null;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, session_id, role, content, source, qa_entry_id, is_edited, created_at, updated_at
    FROM chat_messages
    WHERE id = ${id}
  `) as ChatMessage[];
  return rows[0] ?? null;
}

export async function updateChatMessage(
  id: number,
  content: string,
  extra?: { source?: ChatMessage["source"]; qa_entry_id?: number | null }
): Promise<ChatMessage | null> {
  if (!hasDatabaseUrl()) {
    const idx = memStore.messages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    memStore.messages[idx] = {
      ...memStore.messages[idx],
      content,
      source: extra?.source ?? memStore.messages[idx].source,
      qa_entry_id:
        extra?.qa_entry_id !== undefined
          ? extra.qa_entry_id
          : memStore.messages[idx].qa_entry_id,
      is_edited: true,
      updated_at: new Date().toISOString(),
    };
    return memStore.messages[idx];
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    UPDATE chat_messages
    SET
      content = ${content},
      source = COALESCE(${extra?.source ?? null}, source),
      qa_entry_id = COALESCE(${extra?.qa_entry_id ?? null}, qa_entry_id),
      is_edited = TRUE,
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, session_id, role, content, source, qa_entry_id, is_edited, created_at, updated_at
  `) as ChatMessage[];
  return rows[0] ?? null;
}

export async function deleteChatMessage(id: number): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    memStore.messages = memStore.messages.filter((m) => m.id !== id);
    return true;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM chat_messages WHERE id = ${id}`;
  return true;
}

export async function getFeedbackSubmissions(): Promise<FeedbackSubmission[]> {
  if (!hasDatabaseUrl()) {
    return memStore.feedbacks;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  return (await sql`
    SELECT id, name, phone, car_model, service_interest, message, source, telegram_user_id, telegram_sent, status, created_at
    FROM feedback_submissions
    ORDER BY id DESC
  `) as FeedbackSubmission[];
}

export async function createFeedbackSubmission(input: {
  name: string;
  phone: string;
  car_model?: string | null;
  service_interest?: string | null;
  message?: string | null;
  source?: "web" | "telegram_mini_app";
  telegram_user_id?: string | null;
}): Promise<FeedbackSubmission> {
  const source = input.source ?? "web";
  if (!hasDatabaseUrl()) {
    const fb: FeedbackSubmission = {
      id: memStore.nextId++,
      name: input.name,
      phone: input.phone,
      car_model: input.car_model ?? null,
      service_interest: input.service_interest ?? null,
      message: input.message ?? null,
      source,
      telegram_user_id: input.telegram_user_id ?? null,
      telegram_sent: false,
      status: "new",
      created_at: new Date().toISOString(),
    };
    memStore.feedbacks.unshift(fb);
    return fb;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO feedback_submissions (name, phone, car_model, service_interest, message, source, telegram_user_id)
    VALUES (
      ${input.name},
      ${input.phone},
      ${input.car_model ?? null},
      ${input.service_interest ?? null},
      ${input.message ?? null},
      ${source},
      ${input.telegram_user_id ?? null}
    )
    RETURNING id, name, phone, car_model, service_interest, message, source, telegram_user_id, telegram_sent, status, created_at
  `) as FeedbackSubmission[];
  return rows[0];
}

export async function markFeedbackTelegramSent(id: number, sent: boolean): Promise<void> {
  if (!hasDatabaseUrl()) {
    const item = memStore.feedbacks.find((f) => f.id === id);
    if (item) item.telegram_sent = sent;
    return;
  }
  const sql = getSql();
  await sql`
    UPDATE feedback_submissions SET telegram_sent = ${sent} WHERE id = ${id}
  `;
}

export async function updateFeedbackStatus(
  id: number,
  status: FeedbackSubmission["status"]
): Promise<FeedbackSubmission | null> {
  if (!hasDatabaseUrl()) {
    const item = memStore.feedbacks.find((f) => f.id === id);
    if (!item) return null;
    item.status = status;
    return item;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    UPDATE feedback_submissions
    SET status = ${status}
    WHERE id = ${id}
    RETURNING id, name, phone, car_model, service_interest, message, source, telegram_user_id, telegram_sent, status, created_at
  `) as FeedbackSubmission[];
  return rows[0] ?? null;
}

export async function deleteFeedbackSubmission(id: number): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    memStore.feedbacks = memStore.feedbacks.filter((f) => f.id !== id);
    return true;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM feedback_submissions WHERE id = ${id}`;
  return true;
}

export async function getAiProviderSetting(): Promise<AIProvider> {
  if (!hasDatabaseUrl()) {
    return memStore.aiProvider;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = (await sql`
    SELECT value FROM app_settings WHERE key = 'ai_provider'
  `) as { value: string }[];
  return rows[0]?.value === "groq" ? "groq" : "gemini";
}

export async function setAiProviderSetting(provider: AIProvider): Promise<AIProvider> {
  if (!hasDatabaseUrl()) {
    memStore.aiProvider = provider;
    return provider;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`
    INSERT INTO app_settings (key, value, updated_at)
    VALUES ('ai_provider', ${provider}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
  return provider;
}

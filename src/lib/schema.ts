import { getSql, hasDatabaseUrl } from "./db";
import {
  DEFAULT_FEEDBACK_SEED,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "./default-data";
import { normalizeQuestion } from "./formatters";

let schemaInitialized = false;

export async function ensureSchemaAndSeed() {
  if (!hasDatabaseUrl() || schemaInitialized) return;

  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      price_uzs INTEGER NOT NULL,
      duration TEXT NOT NULL,
      is_popular BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS qa_entries (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      normalized_question TEXT NOT NULL,
      answer TEXT NOT NULL,
      keywords TEXT[] NOT NULL DEFAULT '{}',
      source TEXT NOT NULL DEFAULT 'admin',
      model TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id SERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'user',
      qa_entry_id INTEGER REFERENCES qa_entries(id) ON DELETE SET NULL,
      is_edited BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS feedback_submissions (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      car_model TEXT,
      service_interest TEXT,
      message TEXT,
      source TEXT NOT NULL DEFAULT 'web',
      telegram_user_id TEXT,
      telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Seed default content if empty
  const existingContent = (await sql`
    SELECT COUNT(*)::int AS cnt FROM site_content
  `) as { cnt: number }[];
  if ((existingContent[0]?.cnt ?? 0) === 0) {
    await sql`
      INSERT INTO site_content (key, data)
      VALUES
        ('hero', ${JSON.stringify(DEFAULT_SITE_CONTENT.hero)}::jsonb),
        ('contacts', ${JSON.stringify(DEFAULT_SITE_CONTENT.contacts)}::jsonb),
        ('promo', ${JSON.stringify(DEFAULT_SITE_CONTENT.promo)}::jsonb)
      ON CONFLICT (key) DO NOTHING
    `;
  }

  const existingServices = (await sql`
    SELECT COUNT(*)::int AS cnt FROM services
  `) as { cnt: number }[];
  if ((existingServices[0]?.cnt ?? 0) === 0) {
    for (const svc of DEFAULT_SERVICES) {
      await sql`
        INSERT INTO services (category, title, description, price_uzs, duration, is_popular, sort_order)
        VALUES (${svc.category}, ${svc.title}, ${svc.description}, ${svc.price_uzs}, ${svc.duration}, ${svc.is_popular}, ${svc.sort_order})
      `;
    }
  }

  const existingQa = (await sql`
    SELECT COUNT(*)::int AS cnt FROM qa_entries
  `) as { cnt: number }[];
  if ((existingQa[0]?.cnt ?? 0) === 0) {
    for (const qa of DEFAULT_QA_ENTRIES) {
      await sql`
        INSERT INTO qa_entries (question, normalized_question, answer, keywords, source, model, is_active)
        VALUES (
          ${qa.question},
          ${normalizeQuestion(qa.question)},
          ${qa.answer},
          ${qa.keywords},
          ${qa.source},
          ${qa.model},
          ${qa.is_active}
        )
      `;
    }
  }

  const existingFeedback = (await sql`
    SELECT COUNT(*)::int AS cnt FROM feedback_submissions
  `) as { cnt: number }[];
  if ((existingFeedback[0]?.cnt ?? 0) === 0) {
    for (const fb of DEFAULT_FEEDBACK_SEED) {
      await sql`
        INSERT INTO feedback_submissions (name, phone, car_model, service_interest, message, source, telegram_user_id, telegram_sent, status)
        VALUES (${fb.name}, ${fb.phone}, ${fb.car_model}, ${fb.service_interest}, ${fb.message}, ${fb.source}, ${fb.telegram_user_id}, ${fb.telegram_sent}, ${fb.status})
      `;
    }
  }

  await sql`
    INSERT INTO app_settings (key, value)
    VALUES ('ai_provider', ${process.env.AI_PROVIDER === "groq" ? "groq" : "gemini"})
    ON CONFLICT (key) DO NOTHING
  `;

  schemaInitialized = true;
}

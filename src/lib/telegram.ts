import crypto from "crypto";
import type { FeedbackSubmission } from "./types";

export interface TelegramSendResult {
  sent: boolean;
  reason?: string;
}

/**
 * Отправляет заявку обратной связи в единый Telegram-бот сервиса.
 */
export async function sendFeedbackToTelegram(
  submission: FeedbackSubmission
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    return { sent: false, reason: "TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID missing" };
  }

  const lines = [
    `<b>Новая заявка #${submission.id} — AVTOMASTER PRO</b>`,
    `Источник: ${submission.source === "telegram_mini_app" ? "Telegram Mini App" : "Сайт"}`,
    `Имя: ${escapeHtml(submission.name)}`,
    `Телефон: <code>${escapeHtml(submission.phone)}</code>`,
  ];

  if (submission.car_model) {
    lines.push(`Автомобиль: ${escapeHtml(submission.car_model)}`);
  }
  if (submission.service_interest) {
    lines.push(`Услуга: ${escapeHtml(submission.service_interest)}`);
  }
  if (submission.message) {
    lines.push(`Комментарий: ${escapeHtml(submission.message)}`);
  }
  if (submission.telegram_user_id) {
    lines.push(`Telegram ID: <code>${escapeHtml(submission.telegram_user_id)}</code>`);
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML",
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, reason: errText };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Telegram API error",
    };
  }
}

export async function sendTelegramBotReply(
  chatId: number | string,
  text: string,
  webAppUrl?: string
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return false;

  const body: Record<string, unknown> = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
  };

  if (webAppUrl) {
    body.reply_markup = {
      inline_keyboard: [
        [
          {
            text: "Открыть AVTOMASTER PRO",
            web_app: { url: webAppUrl },
          },
        ],
      ],
    };
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);

  return Boolean(res?.ok);
}

/**
 * Проверяет подпись Telegram WebApp initData через HMAC-SHA256.
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string
): { valid: boolean; userId: string | null } {
  if (!initData || !botToken) {
    return { valid: false, userId: null };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return { valid: false, userId: null };

  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const expectedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  let valid = false;
  try {
    valid = crypto.timingSafeEqual(
      Buffer.from(hash, "hex"),
      Buffer.from(expectedHash, "hex")
    );
  } catch {
    valid = false;
  }

  let userId: string | null = null;
  const userJson = params.get("user");
  if (userJson) {
    try {
      const parsed = JSON.parse(userJson) as { id?: number | string };
      if (parsed.id !== undefined) {
        userId = String(parsed.id);
      }
    } catch {
      userId = null;
    }
  }

  return { valid, userId };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

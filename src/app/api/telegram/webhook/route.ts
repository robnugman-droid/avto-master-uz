import { NextResponse } from "next/server";
import { sendTelegramBotReply, verifyTelegramInitData } from "@/lib/telegram";

export async function POST(request: Request) {
  const update = (await request.json().catch(() => null)) as {
    message?: {
      chat?: { id?: number };
      text?: string;
      from?: { first_name?: string };
    };
  } | null;

  const chatId = update?.message?.chat?.id;
  const text = update?.message?.text?.trim() || "";

  if (chatId && text.startsWith("/start")) {
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      "https://avtomaster-uz.example";
    const miniAppUrl = `${appUrl}/tg`;

    await sendTelegramBotReply(
      chatId,
      "<b>AVTOMASTER PRO · Ташкент</b>\nОткройте Mini App для расчёта стоимости в сумах, записи на сервис и общения с AI-мастером.",
      miniAppUrl
    );
  }

  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    initData?: string;
  };
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  if (!botToken || !body.initData) {
    return NextResponse.json({ valid: false, userId: null });
  }
  const verified = verifyTelegramInitData(body.initData, botToken);
  return NextResponse.json(verified);
}

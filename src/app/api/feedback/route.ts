import { NextResponse } from "next/server";
import {
  createFeedbackSubmission,
  markFeedbackTelegramSent,
} from "@/lib/data-service";
import { isValidUzPhone } from "@/lib/formatters";
import { sendFeedbackToTelegram } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      car_model?: string | null;
      service_interest?: string | null;
      message?: string | null;
      source?: "web" | "telegram_mini_app";
      telegram_user_id?: string | null;
    };

    const name = body.name?.trim();
    const phone = body.phone?.trim() || "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Укажите ваше имя (минимум 2 символа)" },
        { status: 400 }
      );
    }

    if (!isValidUzPhone(phone)) {
      return NextResponse.json(
        {
          error:
            "Укажите корректный номер Узбекистана в формате +998 (XX) XXX-XX-XX",
        },
        { status: 400 }
      );
    }

    const submission = await createFeedbackSubmission({
      name,
      phone,
      car_model: body.car_model?.trim() || null,
      service_interest: body.service_interest?.trim() || null,
      message: body.message?.trim() || null,
      source:
        body.source === "telegram_mini_app" ? "telegram_mini_app" : "web",
      telegram_user_id: body.telegram_user_id || null,
    });

    const tgResult = await sendFeedbackToTelegram(submission);
    if (tgResult.sent) {
      await markFeedbackTelegramSent(submission.id, true);
      submission.telegram_sent = true;
    }

    return NextResponse.json({
      submission,
      telegramSent: tgResult.sent,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Не удалось сохранить заявку обратной связи",
      },
      { status: 500 }
    );
  }
}

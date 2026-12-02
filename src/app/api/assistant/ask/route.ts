import { NextResponse } from "next/server";
import {
  createChatMessage,
  createQaEntry,
  getAiProviderSetting,
  getQaEntries,
  getServices,
  getSiteContent,
} from "@/lib/data-service";
import { askExternalAIAgent, findMatchingQaEntry } from "@/lib/ai-agent";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      question?: string;
    };

    const sessionId = body.sessionId?.trim();
    const question = body.question?.trim();

    if (!sessionId || !question) {
      return NextResponse.json(
        { error: "Не указан sessionId или текст вопроса" },
        { status: 400 }
      );
    }

    const userMessage = await createChatMessage({
      session_id: sessionId,
      role: "user",
      content: question,
      source: "user",
    });

    const qaEntries = await getQaEntries();
    const matched = findMatchingQaEntry(question, qaEntries);

    if (matched) {
      const assistantMessage = await createChatMessage({
        session_id: sessionId,
        role: "assistant",
        content: matched.answer,
        source: "database",
        qa_entry_id: matched.id,
      });

      return NextResponse.json({
        userMessage,
        assistantMessage,
        matchedFromDb: true,
      });
    }

    // Если ответа нет в базе знаний — отправляем вопрос AI-агенту и сохраняем пару в БД
    const [provider, services, content] = await Promise.all([
      getAiProviderSetting(),
      getServices(),
      getSiteContent(),
    ]);

    const aiReply = await askExternalAIAgent(
      question,
      provider,
      services,
      content.contacts
    );

    const savedQa = await createQaEntry({
      question,
      answer: aiReply.answer,
      keywords: aiReply.keywords,
      source: "ai",
      model: aiReply.model,
      is_active: true,
    });

    const assistantMessage = await createChatMessage({
      session_id: sessionId,
      role: "assistant",
      content: aiReply.answer,
      source: aiReply.provider,
      qa_entry_id: savedQa.id,
    });

    return NextResponse.json({
      userMessage,
      assistantMessage,
      matchedFromDb: false,
      savedQaId: savedQa.id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Ошибка обработки вопроса ассистентом",
      },
      { status: 500 }
    );
  }
}

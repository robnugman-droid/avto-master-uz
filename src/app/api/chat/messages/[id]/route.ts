import { NextResponse } from "next/server";
import {
  createQaEntry,
  deleteChatMessage,
  getAiProviderSetting,
  getChatMessageById,
  getChatMessages,
  getQaEntries,
  getServices,
  getSiteContent,
  updateChatMessage,
} from "@/lib/data-service";
import { askExternalAIAgent, findMatchingQaEntry } from "@/lib/ai-agent";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const messageId = Number(id);
  if (!Number.isFinite(messageId)) {
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  const body = (await request.json()) as {
    content?: string;
    regenerate?: boolean;
  };
  const newContent = body.content?.trim();
  if (!newContent) {
    return NextResponse.json(
      { error: "Текст сообщения не может быть пустым" },
      { status: 400 }
    );
  }

  const existing = await getChatMessageById(messageId);
  if (!existing) {
    return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
  }

  const updated = await updateChatMessage(messageId, newContent);

  if (existing.role === "user" && body.regenerate) {
    const sessionMessages = await getChatMessages(existing.session_id);
    const currentIdx = sessionMessages.findIndex((m) => m.id === messageId);
    const nextMessage =
      currentIdx !== -1 ? sessionMessages[currentIdx + 1] : undefined;

    if (nextMessage && nextMessage.role === "assistant") {
      const qaEntries = await getQaEntries();
      const matched = findMatchingQaEntry(newContent, qaEntries);
      if (matched) {
        await updateChatMessage(nextMessage.id, matched.answer, {
          source: "database",
          qa_entry_id: matched.id,
        });
      } else {
        const [provider, services, content] = await Promise.all([
          getAiProviderSetting(),
          getServices(),
          getSiteContent(),
        ]);
        const aiReply = await askExternalAIAgent(
          newContent,
          provider,
          services,
          content.contacts
        );
        const savedQa = await createQaEntry({
          question: newContent,
          answer: aiReply.answer,
          keywords: aiReply.keywords,
          source: "ai",
          model: aiReply.model,
        });
        await updateChatMessage(nextMessage.id, aiReply.answer, {
          source: aiReply.provider,
          qa_entry_id: savedQa.id,
        });
      }
    }
  }

  const messages = await getChatMessages(existing.session_id);
  return NextResponse.json({ message: updated, messages });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const messageId = Number(id);
  if (!Number.isFinite(messageId)) {
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  await deleteChatMessage(messageId);
  return NextResponse.json({ ok: true });
}

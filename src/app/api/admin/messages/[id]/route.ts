import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteChatMessage, updateChatMessage } from "@/lib/data-service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as { content?: string };
  if (!body.content?.trim()) {
    return NextResponse.json({ error: "Пустой текст" }, { status: 400 });
  }
  const updated = await updateChatMessage(Number(id), body.content.trim());
  if (!updated) {
    return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
  }
  return NextResponse.json({ message: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await deleteChatMessage(Number(id));
  return NextResponse.json({ ok: true });
}

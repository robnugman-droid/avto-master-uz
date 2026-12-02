import { NextResponse } from "next/server";
import { getChatMessages } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId")?.trim();
  if (!sessionId) {
    return NextResponse.json({ messages: [] });
  }
  const messages = await getChatMessages(sessionId);
  return NextResponse.json({ messages });
}

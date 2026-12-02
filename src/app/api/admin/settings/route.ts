import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getAiProviderSetting,
  setAiProviderSetting,
} from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const ai_provider = await getAiProviderSetting();
  return NextResponse.json({ settings: { ai_provider } });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { ai_provider?: string };
  const provider = body.ai_provider === "groq" ? "groq" : "gemini";
  await setAiProviderSetting(provider);
  return NextResponse.json({ settings: { ai_provider: provider } });
}

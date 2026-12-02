import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createQaEntry, getQaEntries } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const entries = await getQaEntries();
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as {
    question?: string;
    answer?: string;
    keywords?: string[];
  };
  if (!body.question?.trim() || !body.answer?.trim()) {
    return NextResponse.json(
      { error: "Укажите вопрос и ответ" },
      { status: 400 }
    );
  }
  const entry = await createQaEntry({
    question: body.question.trim(),
    answer: body.answer.trim(),
    keywords: Array.isArray(body.keywords) ? body.keywords : [],
    source: "admin",
  });
  return NextResponse.json({ entry });
}

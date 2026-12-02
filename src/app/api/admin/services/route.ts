import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createService } from "@/lib/data-service";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as {
    category: string;
    title: string;
    description: string;
    price_uzs: number;
    duration: string;
    is_popular?: boolean;
  };

  if (!body.title?.trim()) {
    return NextResponse.json(
      { error: "Название услуги обязательно" },
      { status: 400 }
    );
  }

  const service = await createService({
    category: body.category || "ТО и масла",
    title: body.title.trim(),
    description: body.description?.trim() || "",
    price_uzs: Number(body.price_uzs) || 0,
    duration: body.duration?.trim() || "40 мин",
    is_popular: Boolean(body.is_popular),
  });
  return NextResponse.json({ service });
}

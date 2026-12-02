import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { saveSiteContent } from "@/lib/data-service";
import type { SiteContentData } from "@/lib/types";

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as SiteContentData;
  const saved = await saveSiteContent(body);
  return NextResponse.json({ content: saved });
}

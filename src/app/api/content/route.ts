import { NextResponse } from "next/server";
import { getServices, getSiteContent } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const [content, services] = await Promise.all([
    getSiteContent(),
    getServices(),
  ]);
  return NextResponse.json({ content, services });
}

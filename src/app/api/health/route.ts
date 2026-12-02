import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/lib/db";
import { ensureSchemaAndSeed } from "@/lib/schema";

export async function GET() {
  let dbConnected = false;
  if (hasDatabaseUrl()) {
    try {
      await ensureSchemaAndSeed();
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    ok: true,
    database: dbConnected ? "neon" : "memory_fallback",
    timestamp: new Date().toISOString(),
  });
}

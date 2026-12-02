import { TelegramMiniAppClient } from "@/components/telegram-mini-app";
import { getServices, getSiteContent } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function TelegramMiniAppPage() {
  const [content, services] = await Promise.all([
    getSiteContent(),
    getServices(),
  ]);

  return <TelegramMiniAppClient content={content} services={services} />;
}

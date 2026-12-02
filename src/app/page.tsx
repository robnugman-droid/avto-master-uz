import { HomeClient } from "@/components/home-client";
import { getServices, getSiteContent } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, services] = await Promise.all([
    getSiteContent(),
    getServices(),
  ]);

  return (
    <HomeClient initialContent={content} initialServices={services} />
  );
}

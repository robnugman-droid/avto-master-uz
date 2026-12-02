import { HomeClient } from "@/components/home-client";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/lib/default-data";

export default function HomePage() {
  return (
    <HomeClient
      initialContent={DEFAULT_SITE_CONTENT}
      initialServices={DEFAULT_SERVICES}
    />
  );
}

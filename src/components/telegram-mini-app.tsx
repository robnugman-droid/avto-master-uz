"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { motion } from "motion/react";
import { Wrench, ArrowLeft } from "lucide-react";
import type { ServiceItem, SiteContentData } from "@/lib/types";
import { formatUZS } from "@/lib/formatters";
import { MotionProvider, WORKSHOP_EASE } from "./motion-primitives";
import { BookingFeedbackSection } from "./workshop-sections";
import { AIAssistantWidget } from "./ai-assistant-widget";

interface TelegramWebApp {
  ready?: () => void;
  expand?: () => void;
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      username?: string;
    };
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function TelegramMiniAppClient({
  content,
  services,
}: {
  content: SiteContentData;
  services: ServiceItem[];
}) {
  const [tgUserName, setTgUserName] = useState<string | null>(null);
  const [tgUserId, setTgUserId] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<string>("");

  const initTelegram = () => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp) return;

    webApp.ready?.();
    webApp.expand?.();

    const user = webApp.initDataUnsafe?.user;
    if (user?.first_name) {
      setTgUserName(user.first_name);
    }
    if (user?.id) {
      setTgUserId(String(user.id));
    }

    if (webApp.initData) {
      fetch("/api/telegram/webhook", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: webApp.initData }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.valid && data.userId) {
            setTgUserId(String(data.userId));
          }
        })
        .catch(() => null);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      initTelegram();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MotionProvider>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={initTelegram}
      />

      <div className="min-h-screen bg-[#ecece8] pb-24 text-[#121417]">
        <header className="sticky top-0 z-30 border-b border-[rgba(18,20,23,0.1)] bg-[#f8f8f6]/95 px-4 py-3 backdrop-blur-sm">
          <div className="mx-auto flex max-w-2xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#e84a27] text-white">
                <Wrench className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <div>
                <div className="text-[14px] font-semibold text-[#121417]">
                  {content.contacts.brandName}
                </div>
                <div className="text-[12px] text-[#6c7483]">
                  Telegram Mini App {tgUserName ? `— ${tgUserName}` : ""}
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-[rgba(20,23,28,0.12)] bg-white px-2.5 py-1.5 text-[12px] text-[#48505e] hover:text-[#121417]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Сайт
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-2xl space-y-6 px-4 pt-5">
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: WORKSHOP_EASE }}
            className="rounded-2xl border border-[rgba(20,23,28,0.1)] bg-white p-5"
          >
            <h1 className="text-[20px] font-semibold text-[#121417]">
              Быстрая запись и прайс в сумах
            </h1>
            <div className="mt-2.5 space-y-1 text-[13px] text-[#48505e]">
              <div>{content.contacts.address}</div>
              <div className="font-medium tabular-nums text-[#121417]">
                {content.contacts.phonePrimary}
              </div>
            </div>
          </motion.section>

          <section className="space-y-2.5">
            <h2 className="text-[15px] font-semibold text-[#121417]">
              Популярные работы
            </h2>
            <div className="divide-y divide-[rgba(20,23,28,0.08)] overflow-hidden rounded-xl border border-[rgba(20,23,28,0.1)] bg-white">
              {services.slice(0, 6).map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => {
                    setSelectedService(svc.title);
                    document
                      .getElementById("booking")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#ecece8]"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#121417]">
                      {svc.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#6c7483]">
                      {svc.category}, {svc.duration}
                    </div>
                  </div>
                  <div className="shrink-0 text-[14px] font-semibold tabular-nums text-[#e84a27]">
                    от {formatUZS(svc.price_uzs)}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <BookingFeedbackSection
            contacts={content.contacts}
            services={services}
            preselectedService={selectedService}
            onServiceChange={setSelectedService}
            source="telegram_mini_app"
            telegramUserId={tgUserId}
          />
        </main>

        <AIAssistantWidget />
      </div>
    </MotionProvider>
  );
}

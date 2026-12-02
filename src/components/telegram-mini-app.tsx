"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { motion } from "motion/react";
import { Wrench, Phone, MapPin, ArrowLeft, Clock } from "lucide-react";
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

      <div className="min-h-screen bg-[#161614] pb-24 text-[#efece6]">
        <header className="sticky top-0 z-30 border-b border-[rgba(239,236,230,0.08)] bg-[#111110]/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-2xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#1d1c19] text-[#e5852d]">
                <Wrench className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <div>
                <div className="text-[14px] font-medium text-[#efece6]">
                  {content.contacts.brandName}
                </div>
                <div className="font-mono text-[11px] text-[#7d776c]">
                  Telegram Mini App {tgUserName ? `· ${tgUserName}` : ""}
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] px-2.5 py-1.5 text-[12px] text-[#a8a296] hover:text-[#efece6]"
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
            transition={{ duration: 0.3, ease: WORKSHOP_EASE }}
            className="rounded-2xl border border-[rgba(239,236,230,0.09)] bg-[#1d1c19] p-5"
          >
            <h1 className="text-[20px] font-medium text-[#efece6]">
              Быстрая запись и прайс в сумах
            </h1>
            <div className="mt-3 space-y-1.5 text-[13px] text-[#a8a296]">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#e5852d]" strokeWidth={1.5} />
                <span>{content.contacts.address}</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#e5852d]" strokeWidth={1.5} />
                <span>{content.contacts.phonePrimary}</span>
              </div>
            </div>
          </motion.section>

          <section className="space-y-2.5">
            <h2 className="text-[15px] font-medium text-[#efece6]">
              Популярные работы
            </h2>
            <div className="space-y-2">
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
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-3.5 text-left transition-colors hover:border-[#e5852d]/60"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#efece6]">
                      {svc.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-[#7d776c]">
                      <span>{svc.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" strokeWidth={1.5} />
                        {svc.duration}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 font-mono text-[14px] font-medium tabular-nums text-[#e5852d]">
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

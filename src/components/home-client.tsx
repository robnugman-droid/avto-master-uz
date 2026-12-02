"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, ShieldCheck, CheckCircle } from "lucide-react";
import type { SiteContentData, ServiceItem } from "@/lib/types";
import { MotionProvider, WORKSHOP_EASE } from "./motion-primitives";
import { SiteHeader } from "./site-header";
import { HeroConsole } from "./hero-console";
import { ServicesCatalog } from "./services-catalog";
import {
  EquipmentSection,
  PromoSection,
  BookingFeedbackSection,
} from "./workshop-sections";
import { SiteFooter } from "./site-footer";
import { AIAssistantWidget } from "./ai-assistant-widget";

interface HomeClientProps {
  initialContent: SiteContentData;
  initialServices: ServiceItem[];
}

export function HomeClient({
  initialContent,
  initialServices,
}: HomeClientProps) {
  const [preselectedService, setPreselectedService] = useState("");
  const { hero, contacts, promo } = initialContent;

  const scrollToBookingWithService = (serviceTitle?: string) => {
    if (serviceTitle) {
      setPreselectedService(serviceTitle);
    }
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col bg-[#161614] text-[#efece6]">
        <SiteHeader
          contacts={contacts}
          onBookClick={() => scrollToBookingWithService()}
        />

        <main className="flex-1">
          {/* Asymmetric Hero Split */}
          <section className="border-b border-[rgba(239,236,230,0.08)]">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: WORKSHOP_EASE }}
                className="space-y-6"
              >
                <div className="inline-flex items-center gap-2 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] px-3 py-1.5 font-mono text-[12px] text-[#a8a296]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />
                  <span>{hero.eyebrow}</span>
                </div>

                <h1 className="text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[#efece6] sm:text-[48px] lg:text-[52px]">
                  {hero.title}
                </h1>

                <p className="max-w-xl text-[16px] leading-[1.6] text-[#a8a296] sm:text-[18px]">
                  {hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => scrollToBookingWithService()}
                    className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-lg bg-[#e5852d] px-6 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#f0953e]"
                  >
                    {hero.primaryCta}
                    <ArrowDownRight className="h-4 w-4" strokeWidth={1.7} />
                  </motion.button>

                  <a
                    href="#services"
                    className="inline-flex h-12 items-center rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#1d1c19] px-5 text-[14px] font-medium text-[#efece6] transition-colors duration-150 hover:border-[rgba(239,236,230,0.24)] hover:bg-[#262420]"
                  >
                    {hero.secondaryCta}
                  </a>
                </div>

                {/* Key workshop metrics */}
                <div className="grid grid-cols-3 gap-4 border-t border-[rgba(239,236,230,0.08)] pt-6">
                  <div>
                    <div className="font-mono text-[24px] font-medium tabular-nums text-[#efece6] sm:text-[28px]">
                      {hero.statCarsServiced}
                    </div>
                    <div className="mt-1 text-[12px] text-[#7d776c]">
                      Авто обслужено в Ташкенте
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[24px] font-medium tabular-nums text-[#efece6] sm:text-[28px]">
                      {hero.statWarrantyMonths}
                    </div>
                    <div className="mt-1 text-[12px] text-[#7d776c]">
                      Гарантия по заказ-наряду
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[24px] font-medium tabular-nums text-[#e5852d] sm:text-[28px]">
                      {hero.statAvgDiagnostic}
                    </div>
                    <div className="mt-1 text-[12px] text-[#7d776c]">
                      Экспресс-диагностика ЭБУ
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-[13px] text-[#7d776c]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#4cc38a]" strokeWidth={1.5} />
                    Оплата в сумах (UZS) / Uzcard / Humo
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-[#e5852d]" strokeWidth={1.5} />
                    Запись по номеру +998
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.08, ease: WORKSHOP_EASE }}
              >
                <HeroConsole
                  onSelectService={(label) => scrollToBookingWithService(label)}
                />
              </motion.div>
            </div>
          </section>

          <ServicesCatalog
            services={initialServices}
            onPickService={(title) => scrollToBookingWithService(title)}
          />

          <EquipmentSection />

          <PromoSection
            promo={promo}
            onSelectPromo={(title) => scrollToBookingWithService(title)}
          />

          <BookingFeedbackSection
            contacts={contacts}
            services={initialServices}
            preselectedService={preselectedService}
            onServiceChange={setPreselectedService}
          />
        </main>

        <SiteFooter contacts={contacts} />
        <AIAssistantWidget />
      </div>
    </MotionProvider>
  );
}

"use client";

import { useState } from "react";
import { motion } from "motion/react";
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
      <div className="flex min-h-screen flex-col bg-[#f3f4f6] text-[#14171c]">
        <SiteHeader
          contacts={contacts}
          onBookClick={() => scrollToBookingWithService()}
        />

        <main className="flex-1">
          {/* Asymmetric Hero Split */}
          <section className="border-b border-[rgba(20,23,28,0.09)] bg-[#f3f4f6]">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: WORKSHOP_EASE }}
                className="space-y-6"
              >
                <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14171c] sm:text-[48px] lg:text-[52px]">
                  {hero.title}
                </h1>

                <p className="max-w-lg text-[16px] leading-[1.6] text-[#48505e] sm:text-[18px]">
                  {hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => scrollToBookingWithService()}
                    className="inline-flex h-12 cursor-pointer items-center rounded-lg bg-[#c43129] px-6 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#a82620]"
                  >
                    {hero.primaryCta}
                  </motion.button>

                  <a
                    href="#services"
                    className="inline-flex h-12 items-center rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-5 text-[14px] font-medium text-[#14171c] transition-colors duration-150 hover:border-[#14171c]"
                  >
                    {hero.secondaryCta}
                  </a>
                </div>

                <p className="pt-2 text-[13px] text-[#6c7483]">
                  {contacts.address} — {contacts.workHours}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.06, ease: WORKSHOP_EASE }}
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

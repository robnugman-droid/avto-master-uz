"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { SiteContentData, ServiceItem } from "@/lib/types";
import { EASE } from "@/lib/motion-tokens";
import { MotionProvider } from "./motion-primitives";
import {
  ScrollProgressBar,
  SweepActionButton,
  VehiclePlatformsMarquee,
} from "./interactive-ui";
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
      <div className="flex min-h-screen flex-col bg-[#ecece8] text-[#121417]">
        <ScrollProgressBar />

        <SiteHeader
          contacts={contacts}
          onBookClick={() => scrollToBookingWithService()}
        />

        <main className="flex-1">
          {/* Asymmetric Industrial Hero + Interactive Vehicle Workbench */}
          <section className="border-b border-[rgba(18,20,23,0.1)] bg-[#ecece8]">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[0.98fr_1.08fr] lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE.enter }}
                className="space-y-6"
              >
                <h1 className="text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#121417] sm:text-[48px] lg:text-[52px]">
                  {hero.title}
                </h1>

                <p className="max-w-lg text-[16px] leading-[1.6] text-[#434954] sm:text-[18px]">
                  {hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <SweepActionButton
                    onClick={() => scrollToBookingWithService()}
                    className="h-12"
                  >
                    {hero.primaryCta}
                  </SweepActionButton>

                  <a
                    href="#services"
                    className="btn-press inline-flex h-12 items-center rounded-lg border border-[rgba(18,20,23,0.16)] bg-[#f8f8f6] px-5 text-[14px] font-medium text-[#121417] hover:border-[#121417]"
                  >
                    {hero.secondaryCta}
                  </a>
                </div>

                <p className="pt-1 text-[13px] text-[#6c727d]">
                  {contacts.address} — {contacts.workHours}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.06, ease: EASE.enter }}
              >
                <HeroConsole
                  onSelectService={(label) => scrollToBookingWithService(label)}
                />
              </motion.div>
            </div>
          </section>

          <VehiclePlatformsMarquee />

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

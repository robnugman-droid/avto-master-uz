"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Menu, X, Wrench, ShieldCheck } from "lucide-react";
import type { ContactsContent } from "@/lib/types";
import { WORKSHOP_EASE } from "./motion-primitives";

interface SiteHeaderProps {
  contacts: ContactsContent;
  onBookClick?: () => void;
}

export function SiteHeader({ contacts, onBookClick }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#services", label: "Услуги и цены" },
    { href: "#equipment", label: "Оборудование" },
    { href: "#promo", label: "Пакеты" },
    { href: "#booking", label: "Запись" },
  ];

  const handleBook = () => {
    setMobileOpen(false);
    if (onBookClick) {
      onBookClick();
    } else {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(239,236,230,0.09)] bg-[#161614]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-[#efece6] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#1d1c19] text-[#e5852d]">
            <Wrench className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[16px] font-medium tracking-tight text-[#efece6]">
              {contacts.brandName}
            </span>
            <span className="mt-1 font-mono text-[11px] text-[#7d776c]">
              {contacts.city} · Bosch / Hunter
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] text-[#a8a296] transition-colors duration-150 hover:text-[#efece6]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${contacts.phonePrimary.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2 font-mono text-[13px] tabular-nums text-[#a8a296] transition-colors duration-150 hover:text-[#efece6]"
          >
            <Phone className="h-3.5 w-3.5 text-[#e5852d]" strokeWidth={1.5} />
            {contacts.phonePrimary}
          </a>

          <Link
            href="/admin"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] px-3 text-[13px] text-[#a8a296] transition-colors duration-150 hover:border-[rgba(239,236,230,0.2)] hover:text-[#efece6]"
          >
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            Админка
          </Link>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleBook}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-[#e5852d] px-4 text-[13px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#f0953e]"
          >
            Записаться
          </motion.button>
        </div>

        <button
          type="button"
          aria-label="Открыть меню"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] text-[#efece6] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: WORKSHOP_EASE }}
            className="border-t border-[rgba(239,236,230,0.09)] bg-[#111110] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-[15px] text-[#a8a296] hover:text-[#efece6]"
                >
                  {item.label}
                </a>
              ))}
              <div className="my-1 h-px bg-[rgba(239,236,230,0.08)]" />
              <a
                href={`tel:${contacts.phonePrimary.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 font-mono text-[14px] tabular-nums text-[#efece6]"
              >
                <Phone className="h-4 w-4 text-[#e5852d]" strokeWidth={1.5} />
                {contacts.phonePrimary}
              </a>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBook}
                  className="h-10 flex-1 rounded-lg bg-[#e5852d] px-4 text-[14px] font-medium text-[#111110]"
                >
                  Записаться на пост
                </button>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#1d1c19] px-4 text-[14px] text-[#a8a296]"
                >
                  Админка
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

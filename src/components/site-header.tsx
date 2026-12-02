"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Menu, X, Wrench } from "lucide-react";
import type { ContactsContent } from "@/lib/types";
import { EASE } from "@/lib/motion-tokens";

interface SiteHeaderProps {
  contacts: ContactsContent;
  onBookClick?: () => void;
}

export function SiteHeader({ contacts, onBookClick }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#services", label: "Услуги и цены" },
    { href: "#equipment", label: "Оснащение" },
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
    <header className="sticky top-0 z-40 border-b border-[rgba(18,20,23,0.1)] bg-[#f8f8f6]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#121417] transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#e84a27] text-white">
            <Wrench className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <span className="text-[16px] font-semibold tracking-tight text-[#121417]">
            {contacts.brandName}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="link-draw py-1 text-[14px] text-[#434954] transition-colors duration-150 hover:text-[#121417]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${contacts.phonePrimary.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-1.5 font-mono text-[13px] font-medium tabular-nums text-[#121417] transition-colors duration-150 hover:text-[#e84a27]"
          >
            <Phone className="h-3.5 w-3.5 text-[#e84a27]" strokeWidth={1.6} />
            {contacts.phonePrimary}
          </a>

          <Link
            href="/admin"
            className="link-draw py-1 text-[13px] text-[#6c727d] transition-colors duration-150 hover:text-[#121417]"
          >
            Админка
          </Link>

          <button
            type="button"
            onClick={handleBook}
            className="btn-press inline-flex h-9 cursor-pointer items-center rounded-lg bg-[#121417] px-4 text-[13px] font-medium text-white hover:bg-[#23272e]"
          >
            Записаться
          </button>
        </div>

        <button
          type="button"
          aria-label="Открыть меню"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="btn-press flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(18,20,23,0.14)] bg-white text-[#121417] md:hidden"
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
            transition={{ duration: 0.18, ease: EASE.enter }}
            className="border-t border-[rgba(18,20,23,0.08)] bg-[#f8f8f6] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-[15px] text-[#434954] hover:text-[#121417]"
                >
                  {item.label}
                </a>
              ))}
              <div className="my-1 h-px bg-[rgba(18,20,23,0.08)]" />
              <a
                href={`tel:${contacts.phonePrimary.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 font-mono text-[14px] font-medium tabular-nums text-[#121417]"
              >
                <Phone className="h-4 w-4 text-[#e84a27]" strokeWidth={1.5} />
                {contacts.phonePrimary}
              </a>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBook}
                  className="btn-press h-10 flex-1 rounded-lg bg-[#e84a27] px-4 text-[14px] font-medium text-white"
                >
                  Записаться на пост
                </button>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[rgba(18,20,23,0.14)] bg-white px-4 text-[14px] text-[#434954]"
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

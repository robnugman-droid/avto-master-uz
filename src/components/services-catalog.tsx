"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { SERVICE_CATEGORIES } from "@/lib/default-data";
import { formatUZS } from "@/lib/formatters";
import { WORKSHOP_EASE } from "./motion-primitives";

interface ServicesCatalogProps {
  services: ServiceItem[];
  onPickService: (serviceTitle: string) => void;
}

export function ServicesCatalog({
  services,
  onPickService,
}: ServicesCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Все");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((item) => {
      const catMatch =
        selectedCategory === "Все" || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, selectedCategory, query]);

  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <h2 className="text-[28px] font-semibold tracking-tight text-[#14171c] sm:text-[34px]">
            Услуги и стоимость работ в сумах
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#48505e]">
            Базовые тарифы на работы без скрытых доплат. Итоговую смету мастер
            согласует после первичного осмотра.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6c7483]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск услуги"
            aria-label="Поиск услуги"
            className="h-10 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white pr-3 pl-9 text-[14px] text-[#14171c] placeholder:text-[#6c7483] focus:border-[#c43129] focus:outline-none"
          />
        </div>
      </div>

      {/* Category underline tabs */}
      <div className="mt-8 flex flex-wrap gap-1 border-b border-[rgba(20,23,28,0.1)]">
        {SERVICE_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`relative cursor-pointer px-3.5 py-2.5 text-[14px] transition-colors duration-150 ${
                active
                  ? "font-medium text-[#14171c]"
                  : "text-[#6c7483] hover:text-[#14171c]"
              }`}
            >
              <span>{category}</span>
              {active && (
                <motion.span
                  layoutId="service-category-underline"
                  transition={{ duration: 0.22, ease: WORKSHOP_EASE }}
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#c43129]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Structured Workshop Price Ledger */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[rgba(20,23,28,0.1)] bg-white">
        <div className="hidden grid-cols-[1.8fr_0.9fr_0.7fr_auto] gap-4 border-b border-[rgba(20,23,28,0.08)] bg-[#e8ebef]/60 px-6 py-3 text-[12px] font-medium text-[#48505e] md:grid">
          <span>Наименование операции</span>
          <span>Направление</span>
          <span className="text-right">Стоимость</span>
          <span className="w-24 text-right">Действие</span>
        </div>

        <div className="divide-y divide-[rgba(20,23,28,0.08)]">
          <AnimatePresence initial={false}>
            {filtered.map((service) => (
              <motion.div
                layout
                key={service.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: WORKSHOP_EASE }}
                className="grid items-center gap-3 px-5 py-4 transition-colors duration-150 hover:bg-[#f3f4f6]/60 md:grid-cols-[1.8fr_0.9fr_0.7fr_auto] md:gap-4 md:px-6"
              >
                <div>
                  <h3 className="text-[15px] font-medium text-[#14171c]">
                    {service.title}
                  </h3>
                  <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-[#48505e]">
                    {service.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#48505e] md:block">
                  <div>{service.category}</div>
                  <div className="text-[12px] text-[#6c7483]">
                    {service.duration}
                  </div>
                </div>

                <div className="text-[16px] font-semibold tabular-nums text-[#14171c] md:text-right">
                  от {formatUZS(service.price_uzs)}
                </div>

                <div className="flex md:w-24 md:justify-end">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onPickService(service.title)}
                    className="h-9 cursor-pointer rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 text-[13px] font-medium text-[#14171c] transition-colors duration-150 hover:border-[#c43129] hover:text-[#c43129]"
                  >
                    Выбрать
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="p-8 text-center text-[14px] text-[#48505e]">
            По запросу «{query}» услуги не найдены. Спросите у консультанта в
            правом нижнем углу экрана.
          </div>
        )}
      </div>
    </section>
  );
}

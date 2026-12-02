"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Clock, Search, ArrowRight } from "lucide-react";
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
          <p className="text-[13px] text-[#e5852d]">Прозрачный прайс в Ташкенте</p>
          <h2 className="mt-2 text-[28px] font-medium tracking-tight text-[#efece6] sm:text-[34px]">
            Услуги и стоимость работ в сумах
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#a8a296]">
            Базовые тарифы на работы без скрытых доплат. Итоговую смету мастер
            согласует с вами после диагностики.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7d776c]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск услуги"
            aria-label="Поиск услуги"
            className="h-10 w-full rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] pr-3 pl-9 text-[14px] text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[rgba(239,236,230,0.08)] pb-4">
        {SERVICE_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                active
                  ? "text-[#111110]"
                  : "bg-[#1d1c19] text-[#a8a296] hover:bg-[#262420] hover:text-[#efece6]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="service-category-tab"
                  transition={{ duration: 0.22, ease: WORKSHOP_EASE }}
                  className="absolute inset-0 rounded-lg bg-[#e5852d]"
                />
              )}
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>

      {/* Services list */}
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((service) => (
            <motion.article
              layout
              key={service.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.24, ease: WORKSHOP_EASE }}
              className="flex flex-col justify-between rounded-xl border border-[rgba(239,236,230,0.09)] bg-[#1d1c19] p-5 transition-colors duration-150 hover:border-[rgba(239,236,230,0.18)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] text-[#7d776c]">
                    {service.category}
                  </span>
                  {service.is_popular && (
                    <span className="rounded bg-[#262420] px-2 py-0.5 font-mono text-[11px] text-[#e5852d]">
                      Частый запрос
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-[17px] font-medium leading-snug text-[#efece6]">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#a8a296]">
                  {service.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 border-t border-[rgba(239,236,230,0.07)] pt-4">
                <div>
                  <div className="font-mono text-[20px] font-medium tabular-nums text-[#efece6]">
                    от {formatUZS(service.price_uzs)}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[12px] text-[#7d776c]">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {service.duration}
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onPickService(service.title)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#262420] px-3.5 text-[13px] font-medium text-[#efece6] transition-colors duration-150 hover:border-[#e5852d] hover:text-[#e5852d]"
                >
                  Выбрать
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </motion.button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-8 text-center text-[14px] text-[#a8a296]">
          По запросу «{query}» услуги не найдены. Попробуйте спросить у
          консультанта в правом нижнем углу.
        </div>
      )}
    </section>
  );
}

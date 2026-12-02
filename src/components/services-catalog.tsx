"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Plus, Check, X } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { SERVICE_CATEGORIES } from "@/lib/default-data";
import { formatUZS } from "@/lib/formatters";
import { EASE, SPRING_SNAPPY } from "@/lib/motion-tokens";
import { AnimatedUzsCounter } from "./interactive-ui";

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
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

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

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const totalEstimateUzs = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price_uzs, 0),
    [selectedServices]
  );

  const toggleCalculatorItem = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyEstimateToBooking = () => {
    if (selectedServices.length === 0) return;
    const summary = selectedServices
      .map((s) => `${s.title} (${formatUZS(s.price_uzs)})`)
      .join(", ");
    onPickService(
      selectedServices.length === 1
        ? selectedServices[0].title
        : `Комплекс (${selectedServices.length} поз., от ${formatUZS(totalEstimateUzs)}): ${summary}`
    );
  };

  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <h2 className="text-[28px] font-semibold tracking-tight text-[#121417] sm:text-[36px]">
            Прайс-лист и калькулятор в сумах
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#434954]">
            Отмечайте нужные работы кнопкой «В расчёт», чтобы сразу увидеть
            ориентировочную сумму в сумах и передать список мастеру.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6c727d]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск услуги"
            aria-label="Поиск услуги"
            className="h-10 w-full rounded-lg border border-[rgba(18,20,23,0.14)] bg-[#f8f8f6] pr-3 pl-9 text-[14px] text-[#121417] placeholder:text-[#6c727d] focus:border-[#e84a27] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Category underline tabs */}
      <div className="mt-8 flex flex-wrap gap-1 border-b border-[rgba(18,20,23,0.11)]">
        {SERVICE_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`relative cursor-pointer px-3.5 py-2.5 text-[14px] transition-colors duration-150 ${
                active
                  ? "font-medium text-[#121417]"
                  : "text-[#6c727d] hover:text-[#121417]"
              }`}
            >
              <span>{category}</span>
              {active && (
                <motion.span
                  layoutId="service-category-underline"
                  transition={SPRING_SNAPPY}
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#e84a27]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Live Interactive Estimator Summary Bar */}
      <AnimatePresence>
        {selectedServices.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE.enter }}
            className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e84a27]/40 bg-[#121417] px-5 py-4 text-white"
          >
            <div>
              <div className="font-mono text-[11px] text-[#9ca3af]">
                ВЫБРАНО ОПЕРАЦИЙ: {selectedServices.length}
              </div>
              <div className="mt-0.5 text-[22px] font-semibold text-white">
                Предварительный расчёт:{" "}
                <span className="text-[#e84a27]">
                  <AnimatedUzsCounter value={totalEstimateUzs} />
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                aria-label="Сбросить расчёт"
                className="btn-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3 text-[13px] text-[#d1d5db] hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                Сбросить
              </button>
              <button
                type="button"
                onClick={applyEstimateToBooking}
                className="btn-press inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#e84a27] px-4 text-[13px] font-medium text-white hover:bg-[#cf3d1d]"
              >
                Перенести в запись
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Structured Workshop Price Ledger */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[rgba(18,20,23,0.12)] bg-[#f8f8f6]">
        <div className="hidden grid-cols-[1.7fr_0.85fr_0.75fr_auto] gap-4 border-b border-[rgba(18,20,23,0.09)] bg-[#e1e1dc]/65 px-6 py-3 text-[12px] font-medium text-[#434954] md:grid">
          <span>Наименование операции</span>
          <span>Направление</span>
          <span className="text-right">Стоимость</span>
          <span className="w-56 text-right">Калькулятор и запись</span>
        </div>

        <div className="divide-y divide-[rgba(18,20,23,0.09)] bg-white">
          <AnimatePresence initial={false}>
            {filtered.map((service) => {
              const inCalc = selectedIds.includes(service.id);
              return (
                <motion.div
                  layout
                  key={service.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE.enter }}
                  className={`grid items-center gap-3 px-5 py-4 transition-colors duration-150 md:grid-cols-[1.7fr_0.85fr_0.75fr_auto] md:gap-4 md:px-6 ${
                    inCalc ? "bg-[#e84a27]/[0.04]" : "hover:bg-[#f8f8f6]"
                  }`}
                >
                  <div>
                    <h3 className="text-[15px] font-medium text-[#121417]">
                      {service.title}
                    </h3>
                    <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-[#434954]">
                      {service.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#434954] md:block">
                    <div>{service.category}</div>
                    <div className="font-mono text-[12px] text-[#6c727d]">
                      {service.duration}
                    </div>
                  </div>

                  <div className="font-mono text-[15px] font-semibold tabular-nums text-[#121417] md:text-right">
                    от {formatUZS(service.price_uzs)}
                  </div>

                  <div className="flex items-center gap-2 md:w-56 md:justify-end">
                    <button
                      type="button"
                      onClick={() => toggleCalculatorItem(service.id)}
                      className={`btn-press inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 text-[12px] font-medium transition-colors ${
                        inCalc
                          ? "border-[#e84a27] bg-[#e84a27] text-white"
                          : "border-[rgba(18,20,23,0.14)] bg-white text-[#434954] hover:border-[#121417] hover:text-[#121417]"
                      }`}
                    >
                      {inCalc ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                          В расчёте
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                          В расчёт
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onPickService(service.title)}
                      className="btn-press h-9 cursor-pointer rounded-lg border border-[rgba(18,20,23,0.14)] bg-[#f8f8f6] px-3 text-[12px] font-medium text-[#121417] hover:border-[#e84a27] hover:text-[#e84a27]"
                    >
                      Выбрать
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="bg-white p-8 text-center text-[14px] text-[#434954]">
            По запросу «{query}» услуги не найдены. Спросите у консультанта в
            правом нижнем углу экрана.
          </div>
        )}
      </div>
    </section>
  );
}

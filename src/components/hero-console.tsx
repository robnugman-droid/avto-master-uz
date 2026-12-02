"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Activity, Cpu, Gauge, BatteryCharging, ArrowUpRight } from "lucide-react";
import { formatUZS } from "@/lib/formatters";
import { WORKSHOP_EASE } from "./motion-primitives";

interface BaySpec {
  id: string;
  bayNumber: string;
  label: string;
  shortTitle: string;
  status: string;
  vehicleExample: string;
  priceFrom: number;
  duration: string;
  metrics: {
    label: string;
    value: string;
    loadPercent: number;
  }[];
  checklist: string[];
  icon: "engine" | "suspension" | "hybrid" | "electric";
}

const BAY_SPECS: BaySpec[] = [
  {
    id: "engine",
    bayNumber: "Пост 01",
    label: "Двигатель и ГРМ",
    shortTitle: "ДВС и трансмиссия",
    status: "Свободен сегодня в 15:30",
    vehicleExample: "Kia K5 2.5 GDI · 78 400 км",
    priceFrom: 180000,
    duration: "35–90 мин",
    metrics: [
      { label: "Компрессия цилиндров", value: "12.4 бар", loadPercent: 86 },
      { label: "Коррекция топлива LTFT", value: "+1.2 %", loadPercent: 72 },
      { label: "Давление масла (ХХ)", value: "2.1 бар", loadPercent: 80 },
    ],
    checklist: [
      "Эндоскопия стенок цилиндров HD-зондом",
      "Проверка меток ГРМ и давления топливной рампы",
      "Смета в сумах фиксируется до разборки",
    ],
    icon: "engine",
  },
  {
    id: "suspension",
    bayNumber: "Пост 02",
    label: "Ходовая и Hunter 3D",
    shortTitle: "Геометрия и тормоза",
    status: "Свободен через 20 мин",
    vehicleExample: "Chevrolet Tracker · 54 100 км",
    priceFrom: 220000,
    duration: "45 мин",
    metrics: [
      { label: "Схождение передней оси", value: "+0.04°", loadPercent: 92 },
      { label: "Остаток передних колодок", value: "6.5 мм", loadPercent: 65 },
      { label: "Эффективность амортизаторов", value: "84 %", loadPercent: 84 },
    ],
    checklist: [
      "3D калибровка углов установки колёс на стенде Hunter",
      "Дефектовка сайлентблоков, шаровых и рулевых тяг",
      "Проточка тормозных дисков без снятия ступицы",
    ],
    icon: "suspension",
  },
  {
    id: "hybrid",
    bayNumber: "Пост 03",
    label: "Гибриды и ВВБ",
    shortTitle: "BYD · Toyota · Li Auto",
    status: "Запись на сегодня открыта",
    vehicleExample: "BYD Song Plus DM-i · 41 200 км",
    priceFrom: 260000,
    duration: "40 мин",
    metrics: [
      { label: "Остаточная ёмкость SOH", value: "96.4 %", loadPercent: 96 },
      { label: "Разброс ячеек (ΔV)", value: "0.011 В", loadPercent: 90 },
      { label: "Температура инвертора", value: "38 °C", loadPercent: 62 },
    ],
    checklist: [
      "Поэлементная проверка ячеек высоковольтной батареи",
      "Диагностика теплового насоса и контура охлаждения",
      "Обслуживание редукторов и замена масла DM-i / E-CVT",
    ],
    icon: "hybrid",
  },
  {
    id: "electric",
    bayNumber: "Пост 04",
    label: "Автоэлектрика",
    shortTitle: "CAN-шина и ЭБУ",
    status: "Мастер на месте",
    vehicleExample: "Hyundai Tucson · 91 000 км",
    priceFrom: 250000,
    duration: "60 мин",
    metrics: [
      { label: "Ток утечки в покое", value: "0.02 А", loadPercent: 88 },
      { label: "Напряжение генератора", value: "14.3 В", loadPercent: 91 },
      { label: "Активных ошибок CAN", value: "0 DTC", loadPercent: 100 },
    ],
    checklist: [
      "Осциллографическая проверка датчиков коленвала и CAN",
      "Тепловизионный поиск утечек и окисления разъёмов",
      "Заправка и тест герметичности автокондиционера",
    ],
    icon: "electric",
  },
];

function renderIcon(kind: BaySpec["icon"]) {
  switch (kind) {
    case "engine":
      return <Gauge className="h-4 w-4" strokeWidth={1.5} />;
    case "suspension":
      return <Activity className="h-4 w-4" strokeWidth={1.5} />;
    case "hybrid":
      return <BatteryCharging className="h-4 w-4" strokeWidth={1.5} />;
    case "electric":
      return <Cpu className="h-4 w-4" strokeWidth={1.5} />;
  }
}

export function HeroConsole({
  onSelectService,
}: {
  onSelectService: (categoryTitle: string) => void;
}) {
  const [activeId, setActiveId] = useState<string>("engine");
  const activeBay = BAY_SPECS.find((b) => b.id === activeId) ?? BAY_SPECS[0];

  return (
    <div className="rounded-2xl border border-[rgba(239,236,230,0.1)] bg-[#1d1c19] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(239,236,230,0.08)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#4cc38a]" />
          <span className="font-mono text-[12px] text-[#a8a296]">
            Консоль постов диагностики
          </span>
        </div>
        <span className="font-mono text-[12px] tabular-nums text-[#7d776c]">
          OBD-II / CAN / Hunter 3D
        </span>
      </div>

      {/* Selector tabs */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BAY_SPECS.map((bay) => {
          const isActive = bay.id === activeBay.id;
          return (
            <button
              key={bay.id}
              type="button"
              onClick={() => setActiveId(bay.id)}
              className={`relative cursor-pointer rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                isActive
                  ? "text-[#efece6]"
                  : "bg-[#161614]/70 text-[#a8a296] hover:bg-[#262420]/70 hover:text-[#efece6]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-bay-pill"
                  transition={{ duration: 0.24, ease: WORKSHOP_EASE }}
                  className="absolute inset-0 rounded-xl border border-[rgba(229,133,45,0.45)] bg-[#262420]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <span className={isActive ? "text-[#e5852d]" : "text-[#7d776c]"}>
                  {renderIcon(bay.icon)}
                </span>
                <span className="font-mono text-[11px] text-[#7d776c]">
                  {bay.bayNumber}
                </span>
              </span>
              <span className="relative z-10 mt-1.5 block text-[13px] font-medium leading-snug">
                {bay.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Console details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBay.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: WORKSHOP_EASE }}
          className="mt-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#111110] p-4">
            <div>
              <div className="font-mono text-[12px] text-[#7d776c]">
                {activeBay.vehicleExample}
              </div>
              <div className="mt-1 text-[16px] font-medium text-[#efece6]">
                {activeBay.shortTitle}
              </div>
              <div className="mt-1 text-[12px] text-[#4cc38a]">
                {activeBay.status}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[12px] text-[#7d776c]">
                Проверка от
              </div>
              <div className="mt-0.5 font-mono text-[22px] font-medium tabular-nums text-[#e5852d]">
                {formatUZS(activeBay.priceFrom)}
              </div>
              <div className="font-mono text-[12px] text-[#a8a296]">
                {activeBay.duration}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {activeBay.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#a8a296]">{metric.label}</span>
                  <span className="font-mono tabular-nums text-[#efece6]">
                    {metric.value}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#262420]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.loadPercent}%` }}
                    transition={{ duration: 0.45, ease: WORKSHOP_EASE }}
                    className="h-full rounded-full bg-[#e5852d]"
                  />
                </div>
              </div>
            ))}
          </div>

          <ul className="space-y-2 border-t border-[rgba(239,236,230,0.08)] pt-4">
            {activeBay.checklist.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#a8a296]"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#e5852d]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onSelectService(activeBay.label)}
            className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-[rgba(239,236,230,0.12)] bg-[#262420] px-4 text-[13px] font-medium text-[#efece6] transition-colors duration-150 hover:border-[#e5852d]/60 hover:bg-[#2c2924]"
          >
            <span>Записаться на {activeBay.bayNumber.toLowerCase()}</span>
            <ArrowUpRight className="h-4 w-4 text-[#e5852d]" strokeWidth={1.5} />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

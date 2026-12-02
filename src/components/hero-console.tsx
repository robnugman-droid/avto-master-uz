"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Activity, Cpu, Gauge, BatteryCharging } from "lucide-react";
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
    bayNumber: "Пост 1",
    label: "Двигатель и ГРМ",
    shortTitle: "Диагностика ДВС и трансмиссии",
    status: "Окно сегодня в 15:30",
    vehicleExample: "Kia K5 2.5 GDI, пробег 78 400 км",
    priceFrom: 180000,
    duration: "35–90 мин",
    metrics: [
      { label: "Компрессия цилиндров", value: "12.4 бар", loadPercent: 86 },
      { label: "Коррекция топлива LTFT", value: "+1.2 %", loadPercent: 72 },
      { label: "Давление масла на холостом ходу", value: "2.1 бар", loadPercent: 80 },
    ],
    checklist: [
      "Эндоскопия стенок цилиндров",
      "Проверка меток ГРМ и давления топливной рампы",
      "Смета в сумах фиксируется до начала работ",
    ],
    icon: "engine",
  },
  {
    id: "suspension",
    bayNumber: "Пост 2",
    label: "Ходовая и Hunter 3D",
    shortTitle: "Геометрия колёс и тормозная система",
    status: "Свободен через 20 мин",
    vehicleExample: "Chevrolet Tracker, пробег 54 100 км",
    priceFrom: 220000,
    duration: "45 мин",
    metrics: [
      { label: "Схождение передней оси", value: "+0.04°", loadPercent: 92 },
      { label: "Остаток передних колодок", value: "6.5 мм", loadPercent: 65 },
      { label: "Эффективность амортизаторов", value: "84 %", loadPercent: 84 },
    ],
    checklist: [
      "Калибровка углов на 3D-стенде Hunter",
      "Дефектовка сайлентблоков, шаровых и рулевых тяг",
      "Проточка тормозных дисков без снятия ступицы",
    ],
    icon: "suspension",
  },
  {
    id: "hybrid",
    bayNumber: "Пост 3",
    label: "Гибриды и ВВБ",
    shortTitle: "Обслуживание BYD, Toyota и Li Auto",
    status: "Запись на сегодня открыта",
    vehicleExample: "BYD Song Plus DM-i, пробег 41 200 км",
    priceFrom: 260000,
    duration: "40 мин",
    metrics: [
      { label: "Остаточная ёмкость SOH", value: "96.4 %", loadPercent: 96 },
      { label: "Разброс ячеек (ΔV)", value: "0.011 В", loadPercent: 90 },
      { label: "Температура инвертора", value: "38 °C", loadPercent: 62 },
    ],
    checklist: [
      "Поэлементная проверка высоковольтной батареи",
      "Диагностика теплового насоса и контура охлаждения",
      "Замена масла редукторов DM-i и E-CVT",
    ],
    icon: "hybrid",
  },
  {
    id: "electric",
    bayNumber: "Пост 4",
    label: "Автоэлектрика",
    shortTitle: "Шина CAN и электрооборудование",
    status: "Мастер на месте",
    vehicleExample: "Hyundai Tucson, пробег 91 000 км",
    priceFrom: 250000,
    duration: "60 мин",
    metrics: [
      { label: "Ток утечки в покое", value: "0.02 А", loadPercent: 88 },
      { label: "Напряжение генератора", value: "14.3 В", loadPercent: 91 },
      { label: "Активных ошибок CAN", value: "0 DTC", loadPercent: 100 },
    ],
    checklist: [
      "Осциллография датчиков коленвала и линий CAN",
      "Тепловизионный поиск утечек тока",
      "Заправка и проверка герметичности кондиционера",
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
    <div className="rounded-2xl border border-[rgba(20,23,28,0.1)] bg-white p-5 shadow-[0_6px_24px_rgba(20,23,28,0.05)] sm:p-6">
      <div className="flex items-center justify-between border-b border-[rgba(20,23,28,0.08)] pb-4">
        <span className="text-[13px] font-medium text-[#14171c]">
          Карта приёмки постов
        </span>
        <span className="text-[12px] text-[#6c7483]">{activeBay.bayNumber}</span>
      </div>

      {/* Selector tabs */}
      <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {BAY_SPECS.map((bay) => {
          const isActive = bay.id === activeBay.id;
          return (
            <button
              key={bay.id}
              type="button"
              onClick={() => setActiveId(bay.id)}
              className={`relative cursor-pointer rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ${
                isActive
                  ? "text-[#14171c]"
                  : "bg-[#f3f4f6] text-[#48505e] hover:bg-[#e8ebef] hover:text-[#14171c]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-bay-pill"
                  transition={{ duration: 0.22, ease: WORKSHOP_EASE }}
                  className="absolute inset-0 rounded-lg border border-[#c43129] bg-white"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <span className={isActive ? "text-[#c43129]" : "text-[#6c7483]"}>
                  {renderIcon(bay.icon)}
                </span>
                <span className="text-[12px] text-[#6c7483]">
                  {bay.bayNumber}
                </span>
              </span>
              <span className="relative z-10 mt-1 block text-[13px] font-medium leading-snug">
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
          transition={{ duration: 0.2, ease: WORKSHOP_EASE }}
          className="mt-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-[#f3f4f6] p-4">
            <div>
              <div className="text-[12px] text-[#6c7483]">
                {activeBay.vehicleExample}
              </div>
              <div className="mt-1 text-[16px] font-medium text-[#14171c]">
                {activeBay.shortTitle}
              </div>
              <div className="mt-1 text-[13px] text-[#15803d]">
                {activeBay.status}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-[#6c7483]">Проверка от</div>
              <div className="mt-0.5 text-[22px] font-semibold tabular-nums text-[#14171c]">
                {formatUZS(activeBay.priceFrom)}
              </div>
              <div className="text-[12px] text-[#48505e]">
                {activeBay.duration}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {activeBay.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#48505e]">{metric.label}</span>
                  <span className="font-medium tabular-nums text-[#14171c]">
                    {metric.value}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e8ebef]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.loadPercent}%` }}
                    transition={{ duration: 0.4, ease: WORKSHOP_EASE }}
                    className="h-full rounded-full bg-[#c43129]"
                  />
                </div>
              </div>
            ))}
          </div>

          <ul className="space-y-1.5 border-t border-[rgba(20,23,28,0.08)] pt-4">
            {activeBay.checklist.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#48505e]"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#c43129]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onSelectService(activeBay.label)}
            className="flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-4 text-[13px] font-medium text-[#14171c] transition-colors duration-150 hover:border-[#14171c] hover:bg-[#f3f4f6]"
          >
            Выбрать {activeBay.bayNumber.toLowerCase()} для записи
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

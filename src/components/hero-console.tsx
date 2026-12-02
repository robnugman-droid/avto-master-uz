"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Activity, Cpu, Gauge, BatteryCharging, ArrowUpRight } from "lucide-react";
import { formatUZS } from "@/lib/formatters";
import { EASE, SPRING_SNAPPY } from "@/lib/motion-tokens";

interface BaySpec {
  id: "engine" | "suspension" | "hybrid" | "electric";
  bayNumber: string;
  obdCode: string;
  label: string;
  shortTitle: string;
  status: string;
  vehicleExample: string;
  priceFrom: number;
  duration: string;
  hotspotPos: { left: string; top: string };
  metrics: {
    label: string;
    value: string;
    loadPercent: number;
  }[];
  checklist: string[];
}

const BAY_SPECS: BaySpec[] = [
  {
    id: "engine",
    bayNumber: "ПОСТ 01",
    obdCode: "SYS-ENG",
    label: "Двигатель и ГРМ",
    shortTitle: "Диагностика ДВС и трансмиссии",
    status: "Окно сегодня в 15:30",
    vehicleExample: "Kia K5 2.5 GDI — 78 400 км",
    priceFrom: 180000,
    duration: "35–90 мин",
    hotspotPos: { left: "22%", top: "50%" },
    metrics: [
      { label: "Компрессия цилиндров", value: "12.4 бар", loadPercent: 86 },
      { label: "Коррекция топлива LTFT", value: "+1.2 %", loadPercent: 72 },
      { label: "Давление масла (ХХ)", value: "2.1 бар", loadPercent: 80 },
    ],
    checklist: [
      "Эндоскопия цилиндров HD-зондом",
      "Контроль фаз ГРМ и топливной рампы",
    ],
  },
  {
    id: "suspension",
    bayNumber: "ПОСТ 02",
    obdCode: "SYS-SUS",
    label: "Ходовая и Hunter 3D",
    shortTitle: "Геометрия колёс и тормозная система",
    status: "Свободен через 20 мин",
    vehicleExample: "Chevrolet Tracker — 54 100 км",
    priceFrom: 220000,
    duration: "45 мин",
    hotspotPos: { left: "78%", top: "24%" },
    metrics: [
      { label: "Схождение передней оси", value: "+0.04°", loadPercent: 92 },
      { label: "Остаток передних колодок", value: "6.5 мм", loadPercent: 65 },
      { label: "Эффективность стоек", value: "84 %", loadPercent: 84 },
    ],
    checklist: [
      "3D-калибровка на стенде Hunter HawkEye",
      "Дефектовка рычагов, шаровых и суппортов",
    ],
  },
  {
    id: "hybrid",
    bayNumber: "ПОСТ 03",
    obdCode: "SYS-HVB",
    label: "Гибриды и ВВБ",
    shortTitle: "Обслуживание BYD, Toyota и Li Auto",
    status: "Запись на сегодня открыта",
    vehicleExample: "BYD Song Plus DM-i — 41 200 км",
    priceFrom: 260000,
    duration: "40 мин",
    hotspotPos: { left: "54%", top: "50%" },
    metrics: [
      { label: "Остаточная ёмкость SOH", value: "96.4 %", loadPercent: 96 },
      { label: "Разброс ячеек (ΔV)", value: "0.011 В", loadPercent: 90 },
      { label: "Температура инвертора", value: "38 °C", loadPercent: 62 },
    ],
    checklist: [
      "Поэлементный тест высоковольтной батареи",
      "Проверка теплового насоса и инвертора",
    ],
  },
  {
    id: "electric",
    bayNumber: "ПОСТ 04",
    obdCode: "SYS-ECU",
    label: "Автоэлектрика",
    shortTitle: "Шина CAN и электрооборудование",
    status: "Мастер на месте",
    vehicleExample: "Hyundai Tucson — 91 000 км",
    priceFrom: 250000,
    duration: "60 мин",
    hotspotPos: { left: "39%", top: "30%" },
    metrics: [
      { label: "Ток утечки в покое", value: "0.02 А", loadPercent: 88 },
      { label: "Напряжение генератора", value: "14.3 В", loadPercent: 91 },
      { label: "Активных ошибок CAN", value: "0 DTC", loadPercent: 100 },
    ],
    checklist: [
      "Осциллография датчиков и линий CAN",
      "Поиск утечек тока и заправка R134a",
    ],
  },
];

function renderIcon(kind: BaySpec["id"]) {
  switch (kind) {
    case "engine":
      return <Gauge className="h-4 w-4" strokeWidth={1.6} />;
    case "suspension":
      return <Activity className="h-4 w-4" strokeWidth={1.6} />;
    case "hybrid":
      return <BatteryCharging className="h-4 w-4" strokeWidth={1.6} />;
    case "electric":
      return <Cpu className="h-4 w-4" strokeWidth={1.6} />;
  }
}

export function HeroConsole({
  onSelectService,
}: {
  onSelectService: (categoryTitle: string) => void;
}) {
  const [activeId, setActiveId] = useState<BaySpec["id"]>("engine");
  const activeBay = BAY_SPECS.find((b) => b.id === activeId) ?? BAY_SPECS[0];

  return (
    <div className="rounded-2xl border border-[rgba(18,20,23,0.14)] bg-[#f8f8f6] p-4 shadow-[0_14px_38px_rgba(18,20,23,0.08)] sm:p-6">
      {/* Top engineering bar */}
      <div className="flex items-center justify-between border-b border-[rgba(18,20,23,0.09)] pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#15803d]" />
          <span className="font-mono text-[11px] font-medium text-[#121417]">
            ИНТЕРАКТИВНЫЙ СТЕНД УЗЛОВ
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#6c727d]">
          {activeBay.bayNumber} [{activeBay.obdCode}]
        </span>
      </div>

      {/* Interactive Vehicle Blueprint Schematic */}
      <div className="workshop-dot-grid relative mt-4 h-44 overflow-hidden rounded-xl border border-[rgba(18,20,23,0.1)] bg-white">
        <svg
          viewBox="0 0 440 160"
          className="h-full w-full"
          aria-label="Интерактивная схема узлов автомобиля"
        >
          {/* Chassis outer contour */}
          <rect
            x="48"
            y="26"
            width="344"
            height="108"
            rx="34"
            fill="none"
            stroke="#121417"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          {/* Windshield & cabin glass */}
          <path
            d="M142 36 L278 36 L305 50 L305 110 L278 124 L142 124 L120 108 L120 52 Z"
            fill="#ecece8"
            fillOpacity="0.55"
            stroke="#121417"
            strokeOpacity="0.2"
            strokeWidth="1.2"
          />
          {/* Front & rear axles */}
          <line
            x1="108"
            y1="16"
            x2="108"
            y2="144"
            stroke="#121417"
            strokeOpacity="0.2"
            strokeDasharray="3 3"
          />
          <line
            x1="332"
            y1="16"
            x2="332"
            y2="144"
            stroke="#121417"
            strokeOpacity="0.2"
            strokeDasharray="3 3"
          />
          {/* 4 wheels */}
          <rect x="92" y="14" width="32" height="12" rx="3" fill="#121417" fillOpacity="0.75" />
          <rect x="92" y="134" width="32" height="12" rx="3" fill="#121417" fillOpacity="0.75" />
          <rect x="316" y="14" width="32" height="12" rx="3" fill="#121417" fillOpacity="0.75" />
          <rect x="316" y="134" width="32" height="12" rx="3" fill="#121417" fillOpacity="0.75" />

          {/* Active subsystem highlight */}
          {activeId === "engine" && (
            <motion.rect
              initial={{ opacity: 0, pathLength: 0 }}
              animate={{ opacity: 1, pathLength: 1 }}
              transition={{ duration: 0.35, ease: EASE.enter }}
              x="70"
              y="54"
              width="52"
              height="52"
              rx="8"
              fill="#e84a27"
              fillOpacity="0.14"
              stroke="#e84a27"
              strokeWidth="2"
            />
          )}
          {activeId === "suspension" && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, ease: EASE.enter }}
            >
              <line x1="108" y1="26" x2="108" y2="134" stroke="#e84a27" strokeWidth="2.5" />
              <line x1="332" y1="26" x2="332" y2="134" stroke="#e84a27" strokeWidth="2.5" />
              <line x1="108" y1="80" x2="332" y2="80" stroke="#e84a27" strokeOpacity="0.5" strokeWidth="1.5" />
            </motion.g>
          )}
          {activeId === "hybrid" && (
            <motion.rect
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, ease: EASE.enter }}
              x="166"
              y="50"
              width="126"
              height="60"
              rx="8"
              fill="#e84a27"
              fillOpacity="0.15"
              stroke="#e84a27"
              strokeWidth="2"
            />
          )}
          {activeId === "electric" && (
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, ease: EASE.enter }}
              d="M96 80 L158 50 L270 50 M158 50 L158 110 L270 110"
              fill="none"
              stroke="#e84a27"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Interactive Clickable Hotspots on Vehicle */}
        {BAY_SPECS.map((bay) => {
          const isSelected = bay.id === activeId;
          return (
            <button
              key={bay.id}
              type="button"
              aria-label={`Выбрать узел: ${bay.label}`}
              onClick={() => setActiveId(bay.id)}
              style={{ left: bay.hotspotPos.left, top: bay.hotspotPos.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-1.5 focus:outline-none"
            >
              <span
                className={`relative flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? "border-[#e84a27] bg-[#e84a27] text-white"
                    : "border-[#121417]/30 bg-white text-[#121417] hover:border-[#e84a27]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="chassis-reticle"
                    transition={SPRING_SNAPPY}
                    className="absolute -inset-1.5 rounded-full border border-[#e84a27]/50"
                  />
                )}
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            </button>
          );
        })}

        <div className="pointer-events-none absolute bottom-2 left-3 font-mono text-[10px] text-[#6c727d]">
          Нажмите на узел схемы или вкладку ниже
        </div>
      </div>

      {/* Selector tabs */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {BAY_SPECS.map((bay) => {
          const isActive = bay.id === activeBay.id;
          return (
            <button
              key={bay.id}
              type="button"
              onClick={() => setActiveId(bay.id)}
              className={`btn-press relative cursor-pointer rounded-lg px-2.5 py-2 text-left transition-colors ${
                isActive
                  ? "text-white"
                  : "bg-white text-[#434954] border border-[rgba(18,20,23,0.08)] hover:border-[rgba(18,20,23,0.2)] hover:text-[#121417]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-bay-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-[#121417]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <span className={isActive ? "text-[#e84a27]" : "text-[#6c727d]"}>
                  {renderIcon(bay.id)}
                </span>
                <span className="font-mono text-[10px] opacity-80">
                  {bay.bayNumber}
                </span>
              </span>
              <span className="relative z-10 mt-1 block text-[12px] font-medium leading-snug">
                {bay.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Telemetry details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBay.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: EASE.enter }}
          className="mt-4 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[rgba(18,20,23,0.09)] bg-white p-4">
            <div>
              <div className="font-mono text-[11px] text-[#6c727d]">
                {activeBay.vehicleExample}
              </div>
              <div className="mt-1 text-[15px] font-semibold text-[#121417]">
                {activeBay.shortTitle}
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#15803d]">
                {activeBay.status}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#6c727d]">Проверка от</div>
              <div className="mt-0.5 font-mono text-[20px] font-semibold tabular-nums text-[#e84a27]">
                {formatUZS(activeBay.priceFrom)}
              </div>
              <div className="text-[12px] text-[#434954]">
                {activeBay.duration}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {activeBay.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-[#434954]">{metric.label}</span>
                  <span className="font-mono font-medium tabular-nums text-[#121417]">
                    {metric.value}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e1e1dc]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.loadPercent}%` }}
                    transition={{ duration: 0.38, ease: EASE.enter }}
                    className="h-full rounded-full bg-[#e84a27]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(18,20,23,0.09)] pt-3">
            <div className="space-y-0.5 text-[12px] text-[#434954]">
              {activeBay.checklist.map((c) => (
                <div key={c}>— {c}</div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSelectService(activeBay.label)}
              className="btn-press inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#121417] px-4 text-[13px] font-medium text-white hover:bg-[#23272e]"
            >
              Записаться на пост
              <ArrowUpRight className="h-3.5 w-3.5 text-[#e84a27]" strokeWidth={1.7} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

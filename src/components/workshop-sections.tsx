"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { PromoContent, ContactsContent, ServiceItem } from "@/lib/types";
import {
  formatUZS,
  formatUzPhoneInput,
  isValidUzPhone,
} from "@/lib/formatters";
import { RevealBlock, WORKSHOP_EASE } from "./motion-primitives";

const WORKSHOP_STANDARDS = [
  {
    title: "Стенд Hunter HawkEye Elite 3D",
    detail:
      "Точность измерения углов колёс до 0.01° без контакта с диском — подходит для низкопрофильной резины и кроссоверов.",
  },
  {
    title: "Дилерские сканеры Bosch KTS и Launch X431",
    detail:
      "Чтение заводских протоколов Chevrolet, Kia, Hyundai, Toyota, BYD и Li Auto, калибровка радаров и блоков ЭБУ.",
  },
  {
    title: "Гарантия на работы 12 месяцев",
    detail:
      "Фиксируем выполненные операции в заказ-наряде с привязкой к VIN автомобиля.",
  },
  {
    title: "Согласование сметы до разборки",
    detail:
      "Если при осмотре найден изношенный узел, мастер звонит с фото и стоимостью в сумах до замены детали.",
  },
];

export function EquipmentSection() {
  return (
    <section
      id="equipment"
      className="border-y border-[rgba(20,23,28,0.09)] bg-white py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.3fr] lg:gap-16">
        <RevealBlock className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-[28px] font-semibold tracking-tight text-[#14171c] sm:text-[34px]">
            Оборудование и регламент приёмки
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#48505e]">
            Каждый пост оснащён калиброванным измерительным инструментом. Мы не
            называем примерную цену по телефону как окончательную — сперва
            фиксируем фактическое состояние узлов и показываем расчёт в сумах.
          </p>
        </RevealBlock>

        <div className="divide-y divide-[rgba(20,23,28,0.09)] border-y border-[rgba(20,23,28,0.09)]">
          {WORKSHOP_STANDARDS.map((item) => (
            <div key={item.title} className="py-6 first:pt-5 last:pb-5">
              <h3 className="text-[17px] font-medium text-[#14171c]">
                {item.title}
              </h3>
              <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-[#48505e]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PromoSection({
  promo,
  onSelectPromo,
}: {
  promo: PromoContent;
  onSelectPromo: (serviceTitle: string) => void;
}) {
  const savings = Math.max(0, promo.oldPriceUzs - promo.priceUzs);

  return (
    <section id="promo" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <RevealBlock className="overflow-hidden rounded-2xl border border-[rgba(20,23,28,0.1)] bg-white">
        <div className="grid items-center gap-8 border-l-4 border-[#c43129] p-6 sm:p-10 lg:grid-cols-[1.45fr_1fr]">
          <div>
            <span className="text-[13px] font-medium text-[#c43129]">
              {promo.badgeText}
            </span>
            <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-[#14171c] sm:text-[30px]">
              {promo.title}
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#48505e]">
              {promo.description}
            </p>
          </div>

          <div className="rounded-xl bg-[#f3f4f6] p-6">
            <div className="text-[13px] text-[#48505e]">
              Фиксированная стоимость комплекса
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-[30px] font-semibold tabular-nums text-[#14171c]">
                {formatUZS(promo.priceUzs)}
              </span>
              {promo.oldPriceUzs > promo.priceUzs && (
                <span className="text-[15px] tabular-nums text-[#6c7483] line-through">
                  {formatUZS(promo.oldPriceUzs)}
                </span>
              )}
            </div>
            {savings > 0 && (
              <div className="mt-1 text-[13px] font-medium text-[#15803d]">
                Выгода {formatUZS(savings)}
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onSelectPromo(promo.badgeText)}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#c43129] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#a82620]"
            >
              Забронировать диагностику
            </motion.button>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
}

interface BookingFeedbackSectionProps {
  contacts: ContactsContent;
  services: ServiceItem[];
  preselectedService?: string;
  onServiceChange?: (value: string) => void;
  source?: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
}

export function BookingFeedbackSection({
  contacts,
  services,
  preselectedService = "",
  onServiceChange,
  source = "web",
  telegramUserId = null,
}: BookingFeedbackSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [localServiceInterest, setLocalServiceInterest] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    id?: number;
    telegramSent?: boolean;
  } | null>(null);

  const serviceInterest = onServiceChange
    ? preselectedService
    : localServiceInterest || preselectedService;

  const setServiceInterest = (val: string) => {
    if (onServiceChange) {
      onServiceChange(val);
    } else {
      setLocalServiceInterest(val);
    }
  };

  const handlePhoneChange = (value: string) => {
    setPhone(formatUzPhoneInput(value));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Укажите ваше имя (минимум 2 символа)");
      return;
    }

    if (!isValidUzPhone(phone)) {
      setError("Введите номер Узбекистана в формате +998 (XX) XXX-XX-XX");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone,
          car_model: carModel.trim() || null,
          service_interest: serviceInterest || null,
          message: message.trim() || null,
          source,
          telegram_user_id: telegramUserId,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.error || "Не удалось отправить заявку");
      }

      setSubmittedRecord({
        id: payload?.submission?.id,
        telegramSent: payload?.telegramSent,
      });
      setName("");
      setPhone("+998 ");
      setCarModel("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ошибка при отправке заявки, попробуйте снова"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="grid gap-10 rounded-2xl border border-[rgba(20,23,28,0.1)] bg-white p-6 sm:p-10 lg:grid-cols-[0.95fr_1.15fr]">
        <div className="flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-[28px] font-semibold tracking-tight text-[#14171c] sm:text-[32px]">
              Запись на сервис
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#48505e]">
              Заявка сразу попадает в журнал мастера и отправляется в наш
              Telegram-бот — перезвоним в течение 10 минут и закрепим удобное
              время.
            </p>
          </div>

          <dl className="divide-y divide-[rgba(20,23,28,0.08)] rounded-xl bg-[#f3f4f6] px-5 py-2 text-[13px]">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[#6c7483]">Адрес</dt>
              <dd className="text-right font-medium text-[#14171c]">
                {contacts.address}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[#6c7483]">Телефон приёмки</dt>
              <dd className="font-medium tabular-nums text-[#14171c]">
                {contacts.phonePrimary}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[#6c7483]">Городской номер</dt>
              <dd className="tabular-nums text-[#48505e]">
                {contacts.phoneSecondary}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[#6c7483]">График работы</dt>
              <dd className="text-[#48505e]">{contacts.workHours}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-name"
                className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
              >
                Ваше имя
              </label>
              <input
                id="booking-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Тимур"
                className="h-11 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 text-[14px] text-[#14171c] placeholder:text-[#6c7483] focus:border-[#c43129] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-phone"
                className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
              >
                Телефон
              </label>
              <input
                id="booking-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="+998 (90) 123-45-67"
                className="h-11 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 text-[14px] tabular-nums text-[#14171c] placeholder:text-[#6c7483] focus:border-[#c43129] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-car"
                className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
              >
                Марка и модель автомобиля
              </label>
              <input
                id="booking-car"
                name="car_model"
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="Chevrolet Malibu 2 или BYD Song"
                className="h-11 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 text-[14px] text-[#14171c] placeholder:text-[#6c7483] focus:border-[#c43129] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
              >
                Услуга
              </label>
              <select
                id="booking-service"
                name="service_interest"
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value)}
                className="h-11 w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3 text-[14px] text-[#14171c] focus:border-[#c43129] focus:outline-none"
              >
                <option value="">Выбрать с мастером на месте</option>
                <option value="Сезонный пакет">
                  Комплексная проверка ({formatUZS(290000)})
                </option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.title}>
                    {svc.title} — от {formatUZS(svc.price_uzs)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="booking-message"
              className="mb-1.5 block text-[13px] font-medium text-[#48505e]"
            >
              Комментарий
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Опишите задачу или симптомы"
              className="w-full rounded-lg border border-[rgba(20,23,28,0.14)] bg-white px-3.5 py-2.5 text-[14px] text-[#14171c] placeholder:text-[#6c7483] focus:border-[#c43129] focus:outline-none"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: WORKSHOP_EASE }}
                className="flex items-center gap-2 rounded-lg border border-[#b91c1c]/30 bg-[#b91c1c]/5 px-3.5 py-2.5 text-[13px] text-[#b91c1c]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </motion.div>
            )}

            {submittedRecord && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: WORKSHOP_EASE }}
                className="flex items-start gap-2.5 rounded-lg border border-[#15803d]/30 bg-[#15803d]/5 px-3.5 py-3 text-[13px] text-[#14171c]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="font-medium">
                    Заявка #{submittedRecord.id} принята
                  </div>
                  <div className="mt-0.5 text-[#48505e]">
                    Сохранена в журнале сервиса
                    {submittedRecord.telegramSent
                      ? " и отправлена мастеру в Telegram-бот."
                      : "."}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#14171c] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#272c35] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Отправляем заявку..." : "Отправить заявку мастеру"}
          </motion.button>
        </form>
      </div>
    </section>
  );
}

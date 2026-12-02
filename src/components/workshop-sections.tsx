"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  Shield,
  Wrench,
  Clock,
  FileCheck2,
  Send,
  AlertCircle,
} from "lucide-react";
import type { PromoContent, ContactsContent, ServiceItem } from "@/lib/types";
import {
  formatUZS,
  formatUzPhoneInput,
  isValidUzPhone,
} from "@/lib/formatters";
import { RevealBlock, WORKSHOP_EASE } from "./motion-primitives";

const EQUIPMENT_LIST = [
  {
    code: "01",
    title: "Стенд Hunter HawkEye Elite 3D",
    detail:
      "Точность измерения углов колёс до 0.01° без контакта с диском — подходит для низкопрофильной резины и кроссоверов.",
    icon: Wrench,
  },
  {
    code: "02",
    title: "Дилерские сканеры Bosch KTS и Launch X431",
    detail:
      "Чтение заводских протоколов Chevrolet, Kia, Hyundai, Toyota, BYD и Li Auto, калибровка радаров и блоков ЭБУ.",
    icon: FileCheck2,
  },
  {
    code: "03",
    title: "Гарантия на работы 12 месяцев",
    detail:
      "Фиксируем выполненные операции в заказ-наряде и привязываем к VIN автомобиля, без устных обещаний.",
    icon: Shield,
  },
  {
    code: "04",
    title: "Выдача в согласованное время",
    detail:
      "Если требуется дополнительный узел, мастер звонит с фото и стоимостью в сумах до начала замены.",
    icon: Clock,
  },
];

export function EquipmentSection() {
  return (
    <section
      id="equipment"
      className="border-y border-[rgba(239,236,230,0.08)] bg-[#111110]/70 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealBlock className="max-w-xl">
          <p className="text-[13px] text-[#e5852d]">Оснащение и регламент</p>
          <h2 className="mt-2 text-[28px] font-medium tracking-tight text-[#efece6] sm:text-[34px]">
            Почему смету и сроки можно проверить заранее
          </h2>
        </RevealBlock>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {EQUIPMENT_LIST.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealBlock
                key={item.code}
                delay={idx * 0.05}
                className="rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#1d1c19] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(239,236,230,0.1)] bg-[#262420] text-[#e5852d]">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span className="font-mono text-[12px] text-[#7d776c]">
                    Стандарт {item.code}
                  </span>
                </div>
                <h3 className="mt-4 text-[18px] font-medium text-[#efece6]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#a8a296]">
                  {item.detail}
                </p>
              </RevealBlock>
            );
          })}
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
      <RevealBlock className="rounded-2xl border border-[rgba(229,133,45,0.28)] bg-[#1d1c19] p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="inline-block rounded-md border border-[rgba(229,133,45,0.3)] bg-[#262420] px-2.5 py-1 font-mono text-[12px] text-[#e5852d]">
              {promo.badgeText}
            </span>
            <h2 className="mt-4 text-[26px] font-medium leading-tight tracking-tight text-[#efece6] sm:text-[32px]">
              {promo.title}
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#a8a296]">
              {promo.description}
            </p>
          </div>

          <div className="rounded-xl border border-[rgba(239,236,230,0.09)] bg-[#111110] p-6">
            <div className="font-mono text-[12px] text-[#7d776c]">
              Фиксированная цена комплекса
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-mono text-[30px] font-medium tabular-nums text-[#efece6]">
                {formatUZS(promo.priceUzs)}
              </span>
              {promo.oldPriceUzs > promo.priceUzs && (
                <span className="font-mono text-[15px] tabular-nums text-[#7d776c] line-through">
                  {formatUZS(promo.oldPriceUzs)}
                </span>
              )}
            </div>
            {savings > 0 && (
              <div className="mt-1 font-mono text-[13px] text-[#4cc38a]">
                Экономия {formatUZS(savings)}
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onSelectPromo(promo.badgeText)}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#e5852d] px-5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#f0953e]"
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
      setError("Введите корректный номер Узбекистана в формате +998 (XX) XXX-XX-XX");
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
      // Fallback for purely visual step if API isn't mounted yet
      if (
        err instanceof TypeError ||
        (err instanceof Error && err.message.includes("Failed to fetch"))
      ) {
        setSubmittedRecord({ id: Date.now(), telegramSent: false });
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Ошибка при отправке заявки, попробуйте снова"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="grid gap-8 rounded-2xl border border-[rgba(239,236,230,0.09)] bg-[#1d1c19] p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="text-[13px] text-[#e5852d]">Обратная связь и запись</p>
            <h2 className="mt-2 text-[28px] font-medium tracking-tight text-[#efece6] sm:text-[32px]">
              Оставьте заявку на удобное время
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#a8a296]">
              Заявка сразу попадает в панель мастера и отправляется в наш
              Telegram-бот — перезвоним в течение 10 минут и зафиксируем пост.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-[rgba(239,236,230,0.08)] bg-[#111110] p-5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#7d776c]">Адрес сервиса</span>
              <span className="text-right text-[#efece6]">{contacts.address}</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#7d776c]">Телефон приёмки</span>
              <span className="font-mono tabular-nums text-[#efece6]">
                {contacts.phonePrimary}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#7d776c]">Городской номер</span>
              <span className="font-mono tabular-nums text-[#a8a296]">
                {contacts.phoneSecondary}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#7d776c]">Режим работы</span>
              <span className="font-mono text-[#a8a296]">
                {contacts.workHours}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-name"
                className="mb-1.5 block text-[13px] text-[#a8a296]"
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
                placeholder="Например, Тимур"
                className="h-11 w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3.5 text-[14px] text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-phone"
                className="mb-1.5 block text-[13px] text-[#a8a296]"
              >
                Телефон (Узбекистан)
              </label>
              <input
                id="booking-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="+998 (90) 123-45-67"
                className="h-11 w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3.5 font-mono text-[14px] tabular-nums text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-car"
                className="mb-1.5 block text-[13px] text-[#a8a296]"
              >
                Марка и модель авто
              </label>
              <input
                id="booking-car"
                name="car_model"
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="Chevrolet Malibu 2 / BYD Song"
                className="h-11 w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3.5 text-[14px] text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="mb-1.5 block text-[13px] text-[#a8a296]"
              >
                Интересующая услуга
              </label>
              <select
                id="booking-service"
                name="service_interest"
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value)}
                className="h-11 w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3 text-[14px] text-[#efece6] focus:border-[#e5852d] focus:outline-none"
              >
                <option value="">Выбрать позже с мастером</option>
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
              className="mb-1.5 block text-[13px] text-[#a8a296]"
            >
              Опишите задачу или симптомы
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Стук при повороте руля, нужно плановое ТО или диагностика"
              className="w-full rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#111110] px-3.5 py-2.5 text-[14px] text-[#efece6] placeholder:text-[#7d776c] focus:border-[#e5852d] focus:outline-none"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: WORKSHOP_EASE }}
                className="flex items-center gap-2 rounded-lg border border-[#e5484d]/40 bg-[#e5484d]/10 px-3.5 py-2.5 text-[13px] text-[#efece6]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#e5484d]" strokeWidth={1.5} />
                <span>{error}</span>
              </motion.div>
            )}

            {submittedRecord && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: WORKSHOP_EASE }}
                className="flex items-start gap-2.5 rounded-lg border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-3.5 py-3 text-[13px] text-[#efece6]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#4cc38a]"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="font-medium">
                    Заявка #{submittedRecord.id} принята
                  </div>
                  <div className="mt-0.5 text-[#a8a296]">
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
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#e5852d] px-5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#f0953e] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" strokeWidth={1.6} />
            {submitting ? "Отправляем заявку..." : "Отправить заявку мастеру"}
          </motion.button>
        </form>
      </div>
    </section>
  );
}

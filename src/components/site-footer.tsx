import Link from "next/link";
import { MapPin, Phone, Clock, Send } from "lucide-react";
import type { ContactsContent } from "@/lib/types";

export function SiteFooter({ contacts }: { contacts: ContactsContent }) {
  return (
    <footer className="mt-auto border-t border-[rgba(239,236,230,0.08)] bg-[#111110]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="text-[16px] font-medium text-[#efece6]">
            {contacts.brandName}
          </div>
          <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-[#a8a296]">
            Сервисный центр и компьютерная диагностика в Ташкенте. Все расчёты
            прозрачно в узбекских сумах.
          </p>
        </div>

        <div className="space-y-2.5 text-[14px] text-[#a8a296]">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#e5852d]"
              strokeWidth={1.5}
            />
            <span>{contacts.address}</span>
          </div>
          <div className="flex items-center gap-2.5 font-mono tabular-nums">
            <Phone className="h-4 w-4 shrink-0 text-[#e5852d]" strokeWidth={1.5} />
            <span>{contacts.phonePrimary}</span>
          </div>
          <div className="flex items-center gap-2.5 font-mono">
            <Clock className="h-4 w-4 shrink-0 text-[#e5852d]" strokeWidth={1.5} />
            <span>{contacts.workHours}</span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2.5 md:items-end">
          <Link
            href="/tg"
            className="inline-flex items-center gap-2 rounded-lg border border-[rgba(239,236,230,0.12)] bg-[#1d1c19] px-3.5 py-2 text-[13px] text-[#efece6] transition-colors duration-150 hover:border-[#e5852d]"
          >
            <Send className="h-3.5 w-3.5 text-[#e5852d]" strokeWidth={1.5} />
            Открыть Telegram Mini App
          </Link>
          <div className="flex items-center gap-4 pt-2 text-[13px] text-[#7d776c]">
            <Link href="/admin" className="hover:text-[#efece6]">
              Панель администратора
            </Link>
            <span className="font-mono">{contacts.telegramHandle}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import type { ContactsContent } from "@/lib/types";

export function SiteFooter({ contacts }: { contacts: ContactsContent }) {
  return (
    <footer className="mt-auto bg-[#121417] text-[#e5e7eb]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="text-[16px] font-semibold text-white">
            {contacts.brandName}
          </div>
          <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-[#9ca3af]">
            Сервисный центр и компьютерная диагностика в Ташкенте. Все расчёты
            в узбекских сумах.
          </p>
        </div>

        <div className="space-y-2 text-[14px] text-[#d1d5db]">
          <div>{contacts.address}</div>
          <div className="font-medium tabular-nums text-white">
            {contacts.phonePrimary}
          </div>
          <div className="text-[#9ca3af]">{contacts.workHours}</div>
        </div>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <Link
            href="/tg"
            className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-white/10"
          >
            Открыть Telegram Mini App
          </Link>
          <div className="flex items-center gap-4 pt-1 text-[13px] text-[#9ca3af]">
            <Link href="/admin" className="hover:text-white">
              Панель администратора
            </Link>
            <span>{contacts.telegramHandle}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

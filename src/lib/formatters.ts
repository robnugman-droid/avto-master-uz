/**
 * Форматирует сумму в узбекских сумах с пробелами между разрядами.
 * Пример: 350000 -> "350 000 сум"
 */
export function formatUZS(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = safeAmount
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${formatted} сум`;
}

/**
 * Применяет маску узбекского телефона: +998 (XX) XXX-XX-XX
 */
export function formatUzPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  let local = digits;

  if (local.startsWith("998")) {
    local = local.slice(3);
  } else if (local.startsWith("8") && local.length > 9) {
    local = local.slice(1);
  }

  local = local.slice(0, 9);

  if (local.length === 0) {
    return "+998 ";
  }
  if (local.length <= 2) {
    return `+998 (${local}`;
  }
  if (local.length <= 5) {
    return `+998 (${local.slice(0, 2)}) ${local.slice(2)}`;
  }
  if (local.length <= 7) {
    return `+998 (${local.slice(0, 2)}) ${local.slice(2, 5)}-${local.slice(5)}`;
  }
  return `+998 (${local.slice(0, 2)}) ${local.slice(2, 5)}-${local.slice(5, 7)}-${local.slice(7, 9)}`;
}

/**
 * Проверяет корректность номера телефона Узбекистана (+998 и 9 локальных цифр).
 */
export function isValidUzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("998");
}

/**
 * Нормализует вопрос для поиска в базе знаний Q&A.
 */
export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

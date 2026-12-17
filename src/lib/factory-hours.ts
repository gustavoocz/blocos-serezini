export type FactoryStatus = {
  isOpen: boolean;
  label: string;
};

/**
 * Evaluates Blocos Serezini operating status in Cachoeiro de Itapemirim - ES (America/Sao_Paulo):
 * Mon-Fri: 07:00 - 17:00 | Sat: 07:00 - 11:00 | Sun: Closed.
 */
export function getFactoryStatus(now: Date = new Date()): FactoryStatus {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const totalMinutes = hour * 60 + minute;

  const isWeekday = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(weekday);
  const isSaturday = weekday === "Sat";

  if (isWeekday && totalMinutes >= 7 * 60 && totalMinutes < 17 * 60) {
    return { isOpen: true, label: "Aberta agora · hoje até 17h" };
  }

  if (isSaturday && totalMinutes >= 7 * 60 && totalMinutes < 11 * 60) {
    return { isOpen: true, label: "Aberta agora · sábado até 11h" };
  }

  if (isWeekday && totalMinutes < 7 * 60) {
    return { isOpen: false, label: "Fechada agora · abre hoje às 7h" };
  }

  if (weekday === "Fri" && totalMinutes >= 17 * 60) {
    return { isOpen: false, label: "Fechada agora · abre sábado às 7h" };
  }

  if (isSaturday && totalMinutes < 7 * 60) {
    return { isOpen: false, label: "Fechada agora · abre hoje às 7h" };
  }

  if (isSaturday || weekday === "Sun") {
    return { isOpen: false, label: "Fechada agora · abre segunda às 7h" };
  }

  return { isOpen: false, label: "Fechada agora · abre amanhã às 7h" };
}

/**
 * Formats Brazilian landline (10 digits) and mobile (11 digits) numbers as user types.
 */
export function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) {
    return digits.length ? `(${digits}` : "";
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

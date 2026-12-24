/**
 * Личные кредиты владельца: даты, суммы и тексты напоминаний.
 *
 * Здесь только чистая логика без сети — её гоняют tests/credits.test.ts.
 * Банки и суммы живут в Redis (lib/credits-bot.ts), в код и git не попадают.
 */

export type Credit = {
  id: string;
  bank: string;
  /** Сумма в тенге; 0 — напоминание без суммы. */
  amount: number;
  /** Ближайший срок, YYYY-MM-DD по Алматы. */
  due: string;
  /** Число месяца по договору: 31-е в феврале станет 28-м, а в марте снова 31-м. */
  day: number;
  monthly: boolean;
  /** Банк списывает сам — деньги должны лежать на счёте. */
  auto?: boolean;
  note?: string;
  /** Сумма перенесена с прошлого месяца и ещё не сверена. */
  verify?: boolean;
  /** Разовый платёж закрыт. */
  done?: boolean;
};

export type Slot = "morning" | "day" | "evening";

const DAY_MS = 86_400_000;
/** Казахстан круглый год UTC+5. */
const ALMATY_MS = 5 * 3_600_000;
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

const pad = (n: number) => String(n).padStart(2, "0");

export function almatyNow(now: Date): { today: string; hour: number } {
  const d = new Date(now.getTime() + ALMATY_MS);
  return { today: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
}

/** До восьми утра не будим. */
export function slotFor(hour: number): Slot | null {
  if (hour < 8) return null;
  if (hour < 13) return "morning";
  if (hour < 19) return "day";
  return "evening";
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

export function nextMonth(due: string, day: number): string {
  const [y, m] = due.split("-").map(Number);
  const year = m === 12 ? y + 1 : y;
  const month = m === 12 ? 1 : m + 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${pad(month)}-${pad(Math.min(day, last))}`;
}

export function money(amount: number): string {
  const [int, frac] = amount.toFixed(2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${grouped}${frac === "00" ? "" : `,${frac}`} ₸`;
}

export function dateLabel(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function whenLabel(left: number): string {
  if (left === 0) return "сегодня";
  if (left === 1) return "завтра";
  const n = Math.abs(left);
  const word = n % 10 === 1 && n % 100 !== 11 ? "день"
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней";
  return left > 0 ? `через ${n} ${word}` : `просрочено на ${n} ${word}`;
}

/**
 * Метка напоминания, которое пора послать, или null. По метке отсекаются
 * повторы: «за 3 дня» и «за день» — один раз, в день срока — трижды,
 * после срока — утром и вечером, пока не отмечено «Оплатил».
 */
export function reminderKey(c: Credit, today: string, slot: Slot): string | null {
  if (c.done) return null;
  const left = daysBetween(today, c.due);
  if (left === 3 || left === 1) return `${c.id}:${c.due}:before${left}`;
  if (left === 0 || (left < 0 && slot !== "day")) return `${c.id}:${c.due}:${today}:${slot}`;
  return null;
}

export function reminderText(c: Credit, today: string): string {
  const left = daysBetween(today, c.due);
  const mark = left < 0 ? "🔴" : left === 0 ? "🟠" : "💳";
  return [
    `${mark} ${c.bank}${c.amount ? `: ${money(c.amount)}` : ""}`,
    `${c.auto ? "Спишется" : "Срок —"} ${dateLabel(c.due)} (${whenLabel(left)})`,
    ...(c.auto ? ["Проверьте, что деньги лежат на счёте."] : []),
    ...(c.note ? [c.note] : []),
    ...(c.verify ? [`Сумма с прошлого месяца, сверьте в приложении. Исправить: /set ${c.bank} 100000`] : []),
  ].join("\n");
}

export function active(list: Credit[]): Credit[] {
  return list.filter((c) => !c.done).sort((a, b) => a.due.localeCompare(b.due));
}

export function listText(list: Credit[], today: string): string {
  const items = active(list);
  if (!items.length) return "Активных платежей нет.";
  const rows = items.map((c) =>
    `• ${dateLabel(c.due)} — ${c.bank}${c.amount ? `: ${money(c.amount)}` : ""} (${whenLabel(daysBetween(today, c.due))})${c.verify ? " · сверить" : ""}`);
  const total = items.filter((c) => daysBetween(today, c.due) <= 30).reduce((sum, c) => sum + c.amount, 0);
  return [
    "Платежи по кредитам:", ...rows, "", `Нужно на ближайшие 30 дней: ${money(total)}`, "",
    "/paid Kaspi — отметить оплату\n/set Kaspi 100000 — изменить сумму\n/set Kaspi 05.02 — изменить дату\n/del Kaspi — больше не напоминать",
  ].join("\n");
}

/** После оплаты: ежемесячный переезжает на месяц вперёд, разовый закрывается. */
export function markPaid(c: Credit): Credit {
  return c.monthly
    ? { ...c, due: nextMonth(c.due, c.day), verify: c.amount > 0 }
    : { ...c, done: true };
}

export function findCredit(list: Credit[], query: string): Credit | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const items = active(list);
  const exact = items.find((c) => c.id === q || c.bank.toLowerCase() === q);
  if (exact) return exact;
  const starts = items.filter((c) => c.bank.toLowerCase().startsWith(q));
  return starts.length === 1 ? starts[0] : null;
}

/** «Kaspi 100 000 05.02» → имя, сумма и дата; null — если менять нечего. */
export function parseSet(text: string, today: string): { name: string; amount?: number; due?: string } | null {
  let rest = text.trim();
  let due: string | undefined;
  const date = rest.match(/(?:^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?(?=\s|$)/);
  if (date) {
    const [d, m] = [Number(date[1]), Number(date[2])];
    const iso = (y: number) => `${y}-${pad(m)}-${pad(d)}`;
    const thisYear = Number(today.slice(0, 4));
    due = iso(date[3] ? Number(date[3]) : iso(thisYear) >= today ? thisYear : thisYear + 1);
    const parsed = new Date(`${due}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== due) return null;
    rest = rest.replace(date[0], " ").trim();
  }
  let amount: number | undefined;
  const sum = rest.match(/\s(\d[\d\s]*(?:[.,]\d{1,2})?)\s*₸?$/);
  if (sum) {
    amount = Number(sum[1].replace(/\s/g, "").replace(",", "."));
    rest = rest.slice(0, sum.index).trim();
  }
  if (!rest || (amount === undefined && !due)) return null;
  return { name: rest, amount, due };
}

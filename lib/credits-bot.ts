/**
 * Напоминания о личных кредитах в @avron_orders_bot — только владельцу.
 *
 * К боту подключены сотрудники, поэтому здесь нигде нет broadcast():
 * всё уходит строго в OWNER_CHAT_ID. Данные — хэш credits:items в Redis,
 * в /admin не показываются: пароль от него есть не только у владельца.
 */
import {
  active, almatyNow, dateLabel, findCredit, listText, markPaid, money,
  parseSet, reminderKey, reminderText, slotFor, type Credit,
} from "@/lib/credits";
import { redis } from "@/lib/redis";
import { answerCallback, editMessage, OWNER_CHAT_ID, sendMessage, type Buttons } from "@/lib/telegram";

const ITEMS = "credits:items";
const SENT = "credits:sent:";
const SENT_TTL = 60 * 86_400;

async function load(): Promise<Credit[]> {
  const raw = await redis<string[]>(["HGETALL", ITEMS]);
  if (!raw) throw new Error("Redis не ответил");
  return raw.filter((_, i) => i % 2 === 1).map((v) => JSON.parse(v) as Credit);
}

async function save(c: Credit): Promise<void> {
  if ((await redis<number>(["HSET", ITEMS, c.id, JSON.stringify(c)])) === null) throw new Error("Redis не сохранил");
}

const paidButton = (c: Credit): Buttons => [[{ text: "✅ Оплатил", callback_data: `cr:paid:${c.id}:${c.due}` }]];
const undoButton = (c: Credit): Buttons => [[{ text: "↩️ Отменить", callback_data: `cr:undo:${c.id}:${c.due}` }]];

/** Рассылает то, что пора; повторный вызов в тот же слот ничего не шлёт. */
export async function sendDueReminders(now = new Date()): Promise<void> {
  const { today, hour } = almatyNow(now);
  const slot = slotFor(hour);
  if (!slot) return;
  for (const c of active(await load())) {
    const key = reminderKey(c, today, slot);
    if (!key) continue;
    if ((await redis<string>(["SET", SENT + key, "1", "NX", "EX", SENT_TTL])) !== "OK") continue;
    try {
      await sendMessage(OWNER_CHAT_ID, reminderText(c, today), paidButton(c));
    } catch (e) {
      // Снимаем отметку, чтобы следующий запуск попробовал ещё раз.
      await redis(["DEL", SENT + key]);
      console.error("[credits] напоминание не ушло", c.id, e);
    }
  }
}

function paidText(before: Credit, after: Credit): string {
  const head = `✅ ${before.bank}${before.amount ? `: ${money(before.amount)}` : ""} — оплачено`;
  if (after.done) return head;
  return `${head}\nСледующий платёж — ${dateLabel(after.due)}. Сверьте сумму в приложении; изменить: /set ${after.bank} 100000`;
}

/** Команды владельца. false — команда не про кредиты. */
export async function handleCreditCommand(text: string): Promise<boolean> {
  const [cmd] = text.split(/\s+/, 1);
  if (!["/credits", "/paid", "/set", "/del"].includes(cmd)) return false;
  const arg = text.slice(cmd.length).trim();
  const say = (t: string, buttons?: Buttons) => sendMessage(OWNER_CHAT_ID, t, buttons);

  try {
    const list = await load();
    const { today } = almatyNow(new Date());
    if (cmd === "/credits") {
      await say(listText(list, today));
      return true;
    }
    const change = cmd === "/set" ? parseSet(arg, today) : null;
    if (cmd === "/set" && !change) {
      await say("Не понял. Примеры:\n/set Kaspi 100000\n/set Kaspi 05.02");
      return true;
    }
    const credit = findCredit(list, change?.name ?? arg);
    if (!credit) {
      await say(`Не нашёл такой платёж. Есть: ${active(list).map((c) => c.bank).join(", ") || "пусто"}`);
      return true;
    }
    if (cmd === "/paid") {
      const next = markPaid(credit);
      await save(next);
      await say(paidText(credit, next), undoButton(credit));
    } else if (cmd === "/del") {
      await save({ ...credit, done: true });
      await say(`Больше не напоминаю: ${credit.bank}.`, undoButton(credit));
    } else if (change) {
      const next: Credit = { ...credit };
      if (change.amount !== undefined) {
        next.amount = change.amount;
        next.verify = false;
      }
      if (change.due) {
        next.due = change.due;
        next.day = Number(change.due.slice(8));
      }
      await save(next);
      await say(`Записал: ${next.bank}, ${money(next.amount)}, срок ${dateLabel(next.due)}.`);
    }
  } catch (e) {
    console.error("[credits] команда", e);
    await say("Не получилось: база не ответила. Попробуйте ещё раз.");
  }
  return true;
}

export type CallbackQuery = {
  id: string;
  data?: string;
  from?: { id?: number };
  message?: { message_id?: number; chat?: { id?: number } };
};

/** Кнопки «Оплатил» и «Отменить». Чужие нажатия игнорируем. */
export async function handleCreditCallback(q: CallbackQuery): Promise<void> {
  const messageId = q.message?.message_id;
  const [scope, action, id, due] = (q.data ?? "").split(":");
  if (scope !== "cr" || !messageId || String(q.from?.id) !== OWNER_CHAT_ID || String(q.message?.chat?.id) !== OWNER_CHAT_ID) {
    return answerCallback(q.id);
  }
  try {
    const credit = (await load()).find((c) => c.id === id);
    if (!credit) return await answerCallback(q.id, "Этого платежа уже нет");
    const { today } = almatyNow(new Date());

    if (action === "paid") {
      // Срок в кнопке защищает от второго нажатия на старом сообщении.
      if (credit.done || credit.due !== due) return await answerCallback(q.id, "Уже отмечено");
      const next = markPaid(credit);
      await save(next);
      await answerCallback(q.id, "Отметил");
      return await editMessage(OWNER_CHAT_ID, messageId, paidText(credit, next), undoButton(credit));
    }
    if (action === "undo") {
      const undoable = credit.done ? credit.due === due : credit.due === nextDue(credit, due);
      if (!undoable) return await answerCallback(q.id, "Отменить уже нельзя, поправьте через /set");
      const back: Credit = { ...credit, due, done: false, verify: false };
      await save(back);
      await answerCallback(q.id, "Вернул");
      return await editMessage(OWNER_CHAT_ID, messageId, reminderText(back, today), paidButton(back));
    }
    await answerCallback(q.id);
  } catch (e) {
    console.error("[credits] кнопка", e);
    await answerCallback(q.id, "Не получилось, попробуйте ещё раз").catch(() => {});
  }
}

function nextDue(c: Credit, due: string): string {
  return markPaid({ ...c, due, done: false }).due;
}

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  almatyNow, findCredit, listText, markPaid, money, nextMonth, parseSet, reminderKey, reminderText, slotFor, type Credit,
} from "../lib/credits.ts";

const bank: Credit = { id: "test", bank: "Банк", amount: 1000.5, due: "2026-12-31", day: 31, monthly: true };

test("перенос на месяц: год, короткий февраль и возврат к 31-му", () => {
  assert.equal(nextMonth("2026-12-31", 31), "2027-01-31");
  assert.equal(nextMonth("2027-01-31", 31), "2027-02-28");
  assert.equal(nextMonth("2027-02-28", 31), "2027-03-31");
});

test("дата и слот считаются по Алматы", () => {
  assert.deepEqual(almatyNow(new Date("2026-12-24T20:30:00Z")), { today: "2026-12-25", hour: 1 });
  assert.deepEqual([1, 9, 14, 20].map(slotFor), [null, "morning", "day", "evening"]);
});

test("когда напоминать", () => {
  const key = (today: string, slot: "morning" | "day" | "evening" = "morning") => reminderKey(bank, today, slot);
  assert.equal(key("2026-12-27"), null);
  assert.equal(key("2026-12-28"), key("2026-12-28", "evening"));
  assert.equal(key("2026-12-29"), null);
  assert.ok(key("2026-12-30"));
  assert.notEqual(key("2026-12-31"), key("2026-12-31", "day"));
  assert.ok(key("2027-01-02"));
  assert.equal(key("2027-01-02", "day"), null);
  assert.equal(reminderKey({ ...bank, done: true }, "2026-12-31", "morning"), null);
});

test("оплата: ежемесячный переезжает, разовый закрывается", () => {
  const next = markPaid(bank);
  assert.equal(next.due, "2027-01-31");
  assert.equal(next.verify, true);
  assert.equal(markPaid({ ...bank, monthly: false }).done, true);
});

test("разбор /set", () => {
  const today = "2026-12-25";
  assert.deepEqual(parseSet("Банк Два 100 000", today), { name: "Банк Два", amount: 100000, due: undefined });
  assert.deepEqual(parseSet("Банк 123456,33", today), { name: "Банк", amount: 123456.33, due: undefined });
  assert.deepEqual(parseSet("Банк 123456.33", today), { name: "Банк", amount: 123456.33, due: undefined });
  assert.deepEqual(parseSet("Банк 05.02", today), { name: "Банк", amount: undefined, due: "2027-02-05" });
  assert.deepEqual(parseSet("Банк 5000 28.12", today), { name: "Банк", amount: 5000, due: "2026-12-28" });
  assert.equal(parseSet("Банк 31.02", today), null);
  assert.equal(parseSet("Банк", today), null);
});

test("поиск, суммы и тексты", () => {
  assert.equal(money(1000000), "1 000 000 ₸");
  assert.equal(money(1000.5), "1 000,50 ₸");
  assert.equal(findCredit([bank], "бан"), bank);
  assert.equal(findCredit([bank, { ...bank, id: "b", bank: "Банк 2" }], "ба"), null);
  assert.match(reminderText(bank, "2026-12-28"), /31 декабря \(через 3 дня\)/);
  assert.match(reminderText(bank, "2027-01-01"), /просрочено на 1 день/);
  assert.match(listText([bank], "2026-12-25"), /30 дней: 1 000,50 ₸/);
});

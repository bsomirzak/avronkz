/**
 * Проверка сроков по кредитам, запускается по расписанию (vercel.json).
 *
 * Ключа нет намеренно: повторы отсекаются в Redis, ответ ничего не раскрывает,
 * а сообщения уходят только владельцу — лишний вызов ничего не меняет.
 */
import { sendDueReminders } from "@/lib/credits-bot";
import { enabled, ensureWebhook } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!enabled) return Response.json({ ok: false }, { status: 503 });
  try {
    await ensureWebhook().catch((e) => console.error("[telegram] setWebhook", e));
    await sendDueReminders();
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[credits] tick", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}

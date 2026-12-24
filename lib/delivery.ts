/**
 * Условия доставки — единственный источник для страницы /dostavka, карточек
 * товаров и ассистента. Тексты в lib/products.ts (FAQ, SEO) и настройки доставки
 * Google Merchant Center должны им соответствовать.
 */

import { formatPrice, type Product } from "@/lib/products";

/** Панели, которые по Алматы везём бесплатно. */
const LARGE_PANEL_IDS: ReadonlySet<string> = new Set(["avron-lt-65", "avron-lt-75", "avron-lt-86"]);
const SMALL_PANEL_ID = "avron-panel-32";

/** Доставка в любой другой город или регион Казахстана, ₸. */
export const REGION_RATES = { largePanel: 25_000, smallPanel: 15_000, other: 10_000 } as const;

export function deliveryFor(product: Pick<Product, "id">): { freeInAlmaty: boolean; region: number } {
  if (LARGE_PANEL_IDS.has(product.id)) return { freeInAlmaty: true, region: REGION_RATES.largePanel };
  if (product.id === SMALL_PANEL_ID) return { freeInAlmaty: false, region: REGION_RATES.smallPanel };
  return { freeInAlmaty: false, region: REGION_RATES.other };
}

/** Одной строкой, для списка под ценой. */
export function deliveryShort(product: Pick<Product, "id">): string {
  const { freeInAlmaty, region } = deliveryFor(product);
  return freeInAlmaty
    ? `По Алматы бесплатно, в другие города — ${formatPrice(region)}`
    : `По Алматы доставка платная, в другие города — ${formatPrice(region)}`;
}

/** Все условия одним абзацем — для ассистента. */
export const DELIVERY_SUMMARY =
  "По Алматы доставка панелей 65, 75 и 86 дюймов бесплатная, остальных товаров — платная, сумму называет менеджер. " +
  `В любой другой город Казахстана: панели 65, 75 и 86 дюймов — ${formatPrice(REGION_RATES.largePanel)}, ` +
  `панель 32 дюйма — ${formatPrice(REGION_RATES.smallPanel)}, остальные товары — ${formatPrice(REGION_RATES.other)}.`;

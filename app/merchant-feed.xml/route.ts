/**
 * Фид товаров для Google Merchant Center (бесплатные товарные объявления и
 * Shopping). Merchant Center сам забирает его по расписанию: в разделе
 * «Источники данных» добавляется URL https://avron.kz/merchant-feed.xml.
 *
 * Формат — RSS 2.0 со схемой g:, см. «Спецификация данных о товарах»
 * в справке Merchant Center. Цены берём из того же каталога, что и сайт,
 * с правками из /admin: цена в фиде обязана совпадать с ценой на странице,
 * иначе Google отклонит товар.
 */

import { deliveryFor } from "@/lib/delivery";
import { SITE } from "@/lib/site";
import {
  plainDescription,
  pricedCatalog,
  productImages,
  productUrl,
  xml,
  xmlResponse,
  type PricedProduct,
} from "@/lib/feed";

/** Описание товара в Merchant Center — до 5000 символов. */
const DESCRIPTION_LIMIT = 5000;

/**
 * Доставка по товарам: перекрывает общее правило в кабинете Merchant Center,
 * где на всю страну можно задать только одну сумму. Отдельного тарифа для города
 * Алматы у Google в Казахстане нет, поэтому отдаём цену для других городов.
 * Сроки — как в кабинете: сборка 0–1 день, дорога 2–5 дней.
 */
const shipping = (p: PricedProduct) => `      <g:shipping>
        <g:country>KZ</g:country>
        <g:price>${money(deliveryFor(p).region)}</g:price>
        <g:min_handling_time>0</g:min_handling_time>
        <g:max_handling_time>1</g:max_handling_time>
        <g:min_transit_time>2</g:min_transit_time>
        <g:max_transit_time>5</g:max_transit_time>
      </g:shipping>`;

const money = (n: number) => `${n.toFixed(2)} KZT`;

function item(p: PricedProduct): string {
  const images = productImages(p);
  const description = plainDescription(p, DESCRIPTION_LIMIT);
  // Скидка: Google хочет обычную цену в g:price и акционную в g:sale_price —
  // так же, как на странице показаны зачёркнутая и текущая цены.
  const onSale = p.oldPrice !== null && p.oldPrice > p.price;

  const fields: Array<[string, string]> = [
    ["g:id", p.id],
    ["g:title", (p.seoTitle ?? p.name).slice(0, 150)],
    ["g:description", description],
    ["g:link", productUrl(p)],
    ...(images[0] ? [["g:image_link", images[0]] as [string, string]] : []),
    ...images.slice(1, 11).map((src) => ["g:additional_image_link", src] as [string, string]),
    // Товар под заказ: Google требует дату, с которой он снова будет доступен.
    ...(p.preorder
      ? ([
          ["g:availability", "backorder"],
          ["g:availability_date", `${p.preorder.date}T00:00+0500`],
        ] as Array<[string, string]>)
      : ([["g:availability", "in_stock"]] as Array<[string, string]>)),
    ["g:condition", "new"],
    ["g:price", money(onSale ? p.oldPrice! : p.price)],
    ...(onSale ? [["g:sale_price", money(p.price)] as [string, string]] : []),
    ["g:brand", SITE.name],
    // У товаров нет GTIN (штрихкода производителя) — честно говорим об этом,
    // иначе Merchant Center требует его и ограничивает показы.
    ["g:identifier_exists", "no"],
    ["g:product_type", p.cat],
  ];

  const body = fields.map(([tag, value]) => `      <${tag}>${xml(value)}</${tag}>`).join("\n");
  return `    <item>\n${body}\n${shipping(p)}\n    </item>`;
}

export async function GET() {
  // Без цены товар в Merchant Center не примут — такие («цена по запросу») отсеяны.
  const priced = await pricedCatalog();

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${xml(SITE.name)}</title>
    <link>${xml(SITE.url)}</link>
    <description>${xml(SITE.description)}</description>
${priced.map(item).join("\n")}
  </channel>
</rss>
`;

  return xmlResponse(feed);
}

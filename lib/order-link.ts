import { formatPrice, type Product } from "@/lib/products";
import { SITE } from "@/lib/site";

/** Цена так, как её видит покупатель; без цены — пояснение вместо числа. */
export function priceLabel(product: Pick<Product, "price" | "priceNote">): string {
  return product.price !== null ? formatPrice(product.price) : (product.priceNote ?? "Цена по запросу");
}

/** Ссылка в WhatsApp с готовым первым сообщением. */
export function whatsappHref(text: string): string {
  return `${SITE.social.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Первое сообщение в WhatsApp: менеджер сразу видит товар, цену сайта и откуда человек. */
export function whatsappOrderHref(product: Product): string {
  // shortName («LT-75»), а не name: «Хочу заказать Интерактивная панель…» не склоняется.
  return whatsappHref(
    `Здравствуйте! Хочу заказать ${SITE.name} ${product.shortName} за ${priceLabel(product)}. ${SITE.url}/products/${product.id}`,
  );
}

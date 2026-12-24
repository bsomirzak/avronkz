import { OrderForm } from "@/components/OrderForm";
import { WhatsAppIcon } from "@/components/icons";
import { priceLabel, whatsappOrderHref } from "@/lib/order-link";
import type { Product } from "@/lib/products";
import { SITE } from "@/lib/site";

/**
 * Кнопки заказа на карточке товара и на посадочной.
 * WhatsApp первым: форму заполнять лень, а написать в мессенджер — один тап.
 * Kaspi вторым — там цена выше (комиссия и рассрочка), поэтому он не главный.
 * Halyk Market третьим и только у товаров с halykUrl (пока панели).
 * Форма заявки осталась для тех, кто не пользуется WhatsApp.
 */
export function OrderCtas({ product }: { product: Product }) {
  const priceText = priceLabel(product);
  const analytics = {
    "data-analytics-value": product.price ?? undefined,
    "data-analytics-product": product.id,
  };

  return (
    <>
      <a
        href={whatsappOrderHref(product)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-whatsapp"
        {...analytics}
      >
        <WhatsAppIcon />
        Заказать в WhatsApp
      </a>
      <p className="cta-note">Цена {priceText} действует при заказе напрямую у нас.</p>
      <div className="cta-markets">
        <a
          href={product.kaspiUrl ?? SITE.social.kaspi}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-market"
          {...analytics}
        >
          <b>Купить на Kaspi.kz</b>
          <span>Своя цена и рассрочка</span>
        </a>
        {product.halykUrl && (
          <a
            href={product.halykUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-market"
            {...analytics}
          >
            <b>Купить на Halyk Market</b>
            <span>Рассрочка до 12 месяцев</span>
          </a>
        )}
      </div>
      <OrderForm
        productId={product.id}
        productName={product.name}
        price={product.price}
        priceText={priceText}
        compact
      />
    </>
  );
}

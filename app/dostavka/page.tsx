import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { REGION_RATES } from "@/lib/delivery";
import { formatPrice } from "@/lib/products";
import { SITE } from "@/lib/site";

// Суммы — в lib/delivery.ts. Условия здесь, на странице товара и в настройках
// доставки Google Merchant Center должны совпадать — иначе Merchant Center
// считает это искажением фактов.
export const metadata: Metadata = {
  title: "Доставка и оплата",
  description: `Доставка ${SITE.name} по Алматы и всему Казахстану: панели 65–86 дюймов по Алматы бесплатно, стоимость в другие города. Оплата: наличные, перевод, Kaspi QR, счёт для компаний.`,
  alternates: { canonical: "/dostavka" },
};

/** Дата последнего пересмотра условий — обновляйте при изменениях. */
const UPDATED = "25 декабря 2026 года";

export default function DeliveryPage() {
  return (
    <>
      <Header />
      <main className="container legal-page">
        <nav className="breadcrumb" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span className="sep">/</span>
          <span className="current">Доставка и оплата</span>
        </nav>

        <h1>Доставка и оплата</h1>
        <p className="legal-updated">Обновлено {UPDATED}</p>

        <p>Доставляем все товары по Алматы и в любой город Казахстана.</p>

        <h2>По Алматы</h2>
        <ul>
          <li>
            Интерактивные панели 65, 75 и 86 дюймов — <b>бесплатно</b>.
          </li>
          <li>Остальные товары — платно, стоимость менеджер назовёт при оформлении заказа.</li>
        </ul>

        <h2>В другие города и регионы Казахстана</h2>
        <ul>
          <li>
            Интерактивные панели 65, 75 и 86 дюймов — <b>{formatPrice(REGION_RATES.largePanel)}</b>.
          </li>
          <li>
            Интерактивная панель 32 дюйма — <b>{formatPrice(REGION_RATES.smallPanel)}</b>.
          </li>
          <li>
            Остальные товары — <b>{formatPrice(REGION_RATES.other)}</b>.
          </li>
        </ul>

        <h2>При заказе на Kaspi.kz</h2>
        <p>
          Если оформляете заказ в нашем{" "}
          <a href={SITE.social.kaspi} target="_blank" rel="noopener noreferrer">магазине на Kaspi.kz</a>,
          доставку выполняет Kaspi и отвечает за неё; стоимость и срок видны при оформлении заказа.
        </p>

        <h2>Сроки</h2>
        <p>
          Зависят от города и способа доставки. Точный срок менеджер назовёт при оформлении заказа.
        </p>

        <h2>Оплата</h2>
        <p>
          Цены на сайте действуют при заказе у нас напрямую — кнопкой «Заказать» на странице
          товара, по телефону или в WhatsApp. Оплатить можно:
        </p>
        <ul>
          <li><b>наличными</b>;</li>
          <li><b>переводом</b> на карту или Kaspi Gold;</li>
          <li><b>через Kaspi QR</b>;</li>
          <li>
            <b>по счёту</b> — для компаний, безналичный расчёт. Счёт выставляет {SITE.legal.name};
            для счёта нужны название компании и БИН.
          </li>
        </ul>
        <p>Сумму и способ оплаты менеджер подтверждает вместе с заказом.</p>

        <h2>Рассрочка</h2>
        <p>
          Рассрочка оформляется через наш{" "}
          <a href={SITE.social.kaspi} target="_blank" rel="noopener noreferrer">магазин на Kaspi.kz</a>{" "}
          — там своя цена и условия рассрочки.
        </p>

        <h2>Как заказать</h2>
        <p>
          Нажмите «Заказать» на странице товара, позвоните по телефону{" "}
          <a href={`tel:${SITE.phoneRaw}`}>{SITE.phone}</a> или напишите
          в <a href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>:
          назовите товар и город — подскажем стоимость и срок доставки. Условия
          возврата — на странице <Link href="/vozvrat">«Возврат и обмен»</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}

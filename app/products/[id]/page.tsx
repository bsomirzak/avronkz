import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";
import { ProductCard } from "@/components/ProductCard";
import { TrackView } from "@/components/TrackView";
import { OrderCtas } from "@/components/OrderCtas";
import { StarIcon, WhatsAppIcon } from "@/components/icons";
import { PRODUCTS, categoryHref, formatPrice } from "@/lib/products";
import { deliveryFor, deliveryShort } from "@/lib/delivery";
import { priceLabel, whatsappOrderHref } from "@/lib/order-link";
import { getCatalog, getCatalogProduct } from "@/lib/prices";
import {
  formatSnapshotDate,
  getKaspiSnapshot,
  reviewsLabel,
  type KaspiReview,
} from "@/lib/kaspi-reviews";
import { SITE } from "@/lib/site";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLdScript,
  productJsonLd,
} from "@/lib/seo";

/** Сколько отзывов видно сразу; остальные — под «Показать ещё». */
const REVIEWS_SHOWN = 4;

function ReviewList({ reviews }: { reviews: ReadonlyArray<KaspiReview> }) {
  return (
    <ul className="kaspi-reviews-list">
      {reviews.map((r) => (
        <li key={r.id} className="kaspi-review">
          <div className="kaspi-review-top">
            <b>{r.author}</b>
            <span className="kaspi-review-stars" role="img" aria-label={`Оценка ${r.rating} из 5`}>
              {Array.from({ length: r.rating }, (_, i) => (
                <StarIcon key={i} />
              ))}
            </span>
            <span className="kaspi-review-date">{r.date}</span>
          </div>
          {r.text && <p>{r.text}</p>}
          {r.plus && <p><b>Достоинства:</b> {r.plus}</p>}
          {r.minus && <p><b>Недостатки:</b> {r.minus}</p>}
        </li>
      ))}
    </ul>
  );
}

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getCatalogProduct(id);
  if (!product) return {};
  const url = `/products/${product.id}`;
  // Бренд уже есть в названии товара, поэтому без шаблонного « — AVRON» в конце.
  const title = `${product.seoTitle ?? product.name} — цена, купить в ${SITE.city}`;
  const priceText = product.price !== null ? formatPrice(product.price) : (product.priceNote ?? "Цена по запросу");
  const description = `${product.desc} Цена: ${priceText}.`;
  const ogImages = (product.images ?? []).slice(0, 4).map((src) => absoluteUrl(src));
  return {
    title: { absolute: title },
    description,
    keywords: [product.name, product.shortName, product.cat, SITE.name, SITE.city, "купить", "рассрочка Kaspi 0-0-12"],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: SITE.name,
      locale: SITE.locale,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages.slice(0, 1),
    },
    other: {
      ...(product.price !== null
        ? {
            "product:price:amount": String(product.price),
            "product:price:currency": "KZT",
          }
        : {}),
      "product:availability": product.preorder ? "available for order" : "in stock",
      "product:condition": "new",
      "product:brand": SITE.name,
      "product:retailer_item_id": product.shortName,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((p) => p.id === id);
  if (!product) notFound();
  const kaspiSnapshot = await getKaspiSnapshot();
  const kaspi = kaspiSnapshot.products[product.id] ?? null;

  // Сначала товары той же категории — так страницы одной группы ссылаются
  // друг на друга, остальное добираем из каталога.
  const others = catalog.filter((p) => p.id !== id);
  const delivery = deliveryFor(product);
  const similar = [
    ...others.filter((p) => p.catKey === product.catKey),
    ...others.filter((p) => p.catKey !== product.catKey),
  ].slice(0, 4);
  const detailParagraphs = product.details ?? [
    "Прочная металлическая рама выдерживает до 80 кг, а столешница из ламинированного МДФ устойчива к царапинам и легко очищается.",
  ];
  const advantages = product.advantages ?? [
    "Электрический подъёмный механизм с памятью на 3 положения",
    "Бесшумный двигатель — менее 50 дБ",
    "Защита от препятствий и встроенный антиколлизионный датчик",
    "Прочная порошковая покраска рамы",
    "Простая сборка за 30 минут",
  ];

  const breadcrumbs = [
    { name: "Главная", url: absoluteUrl("/") },
    { name: "Каталог", url: absoluteUrl("/#catalog") },
    { name: product.cat, url: absoluteUrl(categoryHref(product.catKey)) },
    { name: product.shortName, url: absoluteUrl(`/products/${product.id}`) },
  ];

  return (
    <>
      <TrackView
        event="view_product"
        props={{ id: product.id, name: product.name, cat: product.cat, price: product.price }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(productJsonLd(product)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(breadcrumbs)) }}
      />
      {product.faq && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd(product.faq)) }}
        />
      )}
      <Header />
      <div className="container">
        <nav className="breadcrumb" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span className="sep">/</span>
          <Link href="/#catalog">Каталог</Link>
          <span className="sep">/</span>
          <Link href={categoryHref(product.catKey)} className="current">{product.cat}</Link>
          <span className="sep">/</span>
          <span className="current">{product.shortName}</span>
        </nav>

        <div className="product-detail">
          <Gallery icon={product.icon} images={product.images} alt={product.name} />

          <div className="detail-info">
            <div className="stock-row">
              {product.preorder ? (
                <span className="stock-dot stock-dot-preorder">{product.preorder.label}</span>
              ) : (
                <span className="stock-dot">В наличии</span>
              )}
              {product.badge === "hit" && <span className="pill-hit">Хит продаж</span>}
            </div>
            <h1 className="detail-name">{product.name}</h1>
            <div className="detail-meta">
              {kaspi && (
                <a href="#reviews" className="kaspi-rating">
                  <StarIcon />
                  {kaspi.rating.toFixed(1)}, {reviewsLabel(kaspi.count)} на Kaspi
                </a>
              )}
              <span>Артикул {product.shortName}</span>
            </div>

            <p className="price-row">
              <span className="price-main">{priceLabel(product)}</span>
              {product.price !== null && product.oldPrice && (
                <s className="price-old">{formatPrice(product.oldPrice)}</s>
              )}
              {product.discount && <span className="price-discount">{product.discount}</span>}
            </p>

            <div className="cta-stack">
              <OrderCtas product={product} />
            </div>

            <ul className="detail-terms">
              <li>{deliveryShort(product)}</li>
              <li>Гарантия 12 месяцев</li>
              <li>Наличные, перевод, Kaspi QR или счёт для компании</li>
            </ul>
          </div>
        </div>

        <nav className="detail-nav" aria-label="Разделы страницы">
          <a href="#about">Описание</a>
          <a href="#specs">Характеристики</a>
          {kaspi ? <a href="#reviews">Отзывы, {kaspi.count}</a> : <Link href="/reviews">Отзывы</Link>}
          {product.faq && <a href="#faq">Вопросы</a>}
          <a href="#delivery">Доставка</a>
        </nav>

        <section className="detail-section" id="about">
          <h2>Описание</h2>
          <div className="detail-text">
            <p className="detail-lead">{product.desc}</p>
            {detailParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className="advantages">
              {advantages.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="detail-section" id="specs">
          <h2>Характеристики</h2>
          <ul className="key-specs-list">
            {product.specs.map(([k, v]) => (
              <li key={k}>
                <span>{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </section>

        {kaspi && (
          <section className="detail-section" id="reviews">
            <h2>Отзывы</h2>
            <div>
              <p className="kaspi-reviews-head">
                <StarIcon />
                <b>{kaspi.rating.toFixed(1)}</b> {reviewsLabel(kaspi.count)} на Kaspi.kz на{" "}
                {formatSnapshotDate(kaspiSnapshot.updatedAt)}
              </p>
              <ReviewList reviews={kaspi.reviews.slice(0, REVIEWS_SHOWN)} />
              {kaspi.reviews.length > REVIEWS_SHOWN && (
                <details className="kaspi-reviews-more">
                  <summary>Показать ещё {reviewsLabel(kaspi.reviews.length - REVIEWS_SHOWN)}</summary>
                  <ReviewList reviews={kaspi.reviews.slice(REVIEWS_SHOWN)} />
                </details>
              )}
              <a href={kaspi.url} target="_blank" rel="noopener noreferrer" className="text-link">
                Все отзывы на Kaspi.kz
              </a>
            </div>
          </section>
        )}

        {product.faq && (
          <section className="detail-section" id="faq">
            <h2>Вопросы</h2>
            <div className="faq">
              {product.faq.map(({ q, a }) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="detail-section" id="delivery">
          <h2>Доставка</h2>
          <div className="detail-text">
            <p>
              По {SITE.city} —{" "}
              {delivery.freeInAlmaty ? "бесплатно" : "платно, стоимость менеджер назовёт при оформлении"}. В
              любой другой город Казахстана — {formatPrice(delivery.region)}. При заказе
              на Kaspi.kz доставляет Kaspi по своим условиям.
            </p>
            <Link href="/dostavka" className="text-link">Подробнее о доставке</Link>
          </div>
        </section>

        <section className="similar-wrap">
          <h2>Похожие товары</h2>
          <div className="grid">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} kaspi={kaspiSnapshot.products[p.id]} />
            ))}
          </div>
        </section>
      </div>
      <div className="buy-bar">
        <div>
          <span>{product.shortName}</span>
          <b>{priceLabel(product)}</b>
        </div>
        <a
          href={whatsappOrderHref(product)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp"
          data-analytics-value={product.price ?? undefined}
          data-analytics-product={product.id}
        >
          <WhatsAppIcon />
          Заказать
        </a>
      </div>
      <Footer />
    </>
  );
}

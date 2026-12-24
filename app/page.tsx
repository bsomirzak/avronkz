import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PanelPicker } from "@/components/PanelPicker";
import { HomeReviews } from "@/components/HomeReviews";
import { CategoryChips } from "@/components/CategoryChips";
import { ProductCard } from "@/components/ProductCard";
import { StarIcon, WhatsAppIcon } from "@/components/icons";
import { categoryHref, countLabel, getCategory, type Product } from "@/lib/products";
import { getCatalog } from "@/lib/prices";
import { getKaspiSnapshot } from "@/lib/kaspi-reviews";
import { whatsappHref } from "@/lib/order-link";
import { panelOptions } from "@/lib/panels";
import { catalogJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE } from "@/lib/site";
import portsPhoto from "@/public/products/smartdisplay-65/7.png";

/** Категории с собственным рядом на главной; всё остальное собирается в «Другую технику». */
const DESK_CATEGORIES = ["desks", "monitors"];

const B2B_HREF = whatsappHref(
  "Здравствуйте! Нужна интерактивная панель для организации. Подскажите, пожалуйста, по диагонали и счёту.",
);

/** Что заменяет панель LT-65 / LT-75 / LT-86. Факты — из характеристик и FAQ в lib/products.ts. */
const REPLACES = [
  ["Проектор", "Изображение яркое при включённом свете. Не нужно затемнять кабинет и менять лампу, а от человека у экрана нет тени."],
  ["Доску", "Пишите пальцем или стилусом. Экран понимает до 40 касаний сразу, поэтому у доски работают несколько человек."],
  ["Ноутбук", "Внутри Windows 10 Pro на Intel Core i7 и отдельный Android 14. Свой ноутбук подключается по HDMI, DisplayPort или USB Type-C."],
] as const;

type SP = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage({ searchParams }: { searchParams: SP }) {
  const query = await searchParams;

  // Категории раньше жили на /?cat=<key>. Такие ссылки остались в индексе
  // Google, рекламе и соцсетях — постоянный редирект переносит их вес на
  // отдельные страницы категорий. Остальные параметры (gclid, utm_*) не
  // теряем, иначе рекламная аналитика перестанет видеть переходы.
  const category = typeof query.cat === "string" ? getCategory(query.cat) : undefined;
  if (category && category.key !== "all") {
    const rest = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (key === "cat" || value === undefined) continue;
      for (const one of [value].flat()) rest.append(key, one);
    }
    const qs = rest.toString();
    const href = categoryHref(category.key);
    permanentRedirect(qs ? `${href}?${qs}` : href);
  }

  // Цены берём из хранилища (их правят на /admin), остальное — из каталога в коде.
  const all = await getCatalog();
  const kaspi = await getKaspiSnapshot();

  const panels = all.filter((p) => p.catKey === "displays");
  const desks = all.filter((p) => DESK_CATEGORIES.includes(p.catKey));
  const rest = all.filter((p) => p.catKey !== "displays" && !DESK_CATEGORIES.includes(p.catKey));
  const card = (p: Product) => <ProductCard key={p.id} product={p} kaspi={kaspi.products[p.id]} />;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(catalogJsonLd(all)) }}
      />
      <Header />
      <main>
        <PanelPicker
          title="Интерактивные панели для класса и переговорной"
          lead="Большой сенсорный экран со встроенным компьютером. Выберите диагональ и сравните её с ростом человека."
          panels={panelOptions(all)}
          initialId="avron-lt-65"
        />

        <div className="container">
          {/* Цифры из профиля магазина на Kaspi (сверено 21.10.2026): рейтинг 4.9,
              «Более 1 000 заказов», «Отзывы (157)». Только то, что можно проверить по
              ссылке, — выдуманные цифры Merchant Center считает искажением фактов. */}
          <a href={SITE.social.kaspi} target="_blank" rel="noopener noreferrer" className="proof">
            <span><StarIcon /><b>4.9</b> рейтинг магазина на Kaspi</span>
            <span><b>1000+</b> заказов</span>
            <span><b>190+</b> отзывов покупателей</span>
          </a>

          <section className="home-section" id="catalog">
            <div className="section-head">
              <h2>Каталог</h2>
              <span>{countLabel(all.length)}</span>
            </div>
            <CategoryChips active="all" />
            <div className="grid">{panels.map(card)}</div>
          </section>

          <section className="home-section replaces">
            <Image
              src={portsPhoto}
              alt="Нижняя рамка панели AVRON с разъёмами USB, HDMI и Type-C"
              sizes="(max-width: 900px) 100vw, 560px"
            />
            <div>
              <h2>Одна панель заменяет</h2>
              <dl>
                {REPLACES.map(([what, how]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{how}</dd>
                  </div>
                ))}
              </dl>
              <p className="replaces-note">Для моделей LT-65, LT-75 и LT-86.</p>
            </div>
          </section>

          <section className="home-section">
            <div className="section-head">
              <h2>Столы и мониторы</h2>
            </div>
            <div className="grid">{desks.map(card)}</div>
          </section>
        </div>

        <section className="b2b">
          <div className="container">
            <div>
              <h2>Школам и компаниям продаём по счёту</h2>
              <div className="b2b-ctas">
                <a href={B2B_HREF} target="_blank" rel="noopener noreferrer" className="btn-accent">
                  <WhatsAppIcon />
                  Подобрать панель
                </a>
                <a href={`tel:${SITE.phoneRaw}`} className="b2b-phone">{SITE.phone}</a>
              </div>
            </div>
            <ol>
              <li>Вы пишете размеры помещения и сколько в нём человек.</li>
              <li>Мы подбираем диагональ, считаем доставку и выставляем счёт с закрывающими документами.</li>
              <li>Привозим панель: от 65 дюймов по Алматы бесплатно, в другие города Казахстана — по фиксированной цене.</li>
            </ol>
          </div>
        </section>

        <div className="container">
          <section className="home-section">
            <div className="section-head">
              <h2>Другая техника AVRON</h2>
            </div>
            <div className="grid-rows">
              {rest.map((p) => (
                <ProductCard key={p.id} product={p} kaspi={kaspi.products[p.id]} variant="row" />
              ))}
            </div>
          </section>

          <HomeReviews catalog={all} kaspi={kaspi} />

          <section className="home-section service" id="warranty" aria-label="Условия покупки">
            <div>
              <h3>Доставка</h3>
              <p>Панели от 65 дюймов по Алматы бесплатно. В другие города Казахстана — от 10 000 ₸.</p>
              <Link href="/dostavka">Условия доставки</Link>
            </div>
            <div>
              <h3>Гарантия 12 месяцев</h3>
              <p>Официальная гарантия на всю технику и мебель AVRON.</p>
              <Link href="/vozvrat">Возврат и обмен</Link>
            </div>
            <div>
              <h3>Рассрочка 0-0-12</h3>
              <p>Оформляется в нашем магазине на Kaspi.kz, цена там своя.</p>
              <a href={SITE.social.kaspi} target="_blank" rel="noopener noreferrer">Открыть Kaspi</a>
            </div>
            <div>
              <h3>На связи 24/7</h3>
              <p>Отвечаем в WhatsApp и по телефону, поможем выбрать.</p>
              <Link href="/contacts">Контакты</Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

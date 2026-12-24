import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OrderCtas } from "@/components/OrderCtas";
import { PanelPicker } from "@/components/PanelPicker";
import { whatsappHref } from "@/lib/order-link";
import { panelOptions } from "@/lib/panels";
import { getCatalog } from "@/lib/prices";
import { formatPrice, type Product } from "@/lib/products";
import { SITE } from "@/lib/site";

/**
 * Посадочная под рекламу в Instagram «Интерактивная панель 65" / 75"».
 * Показывает ровно то, что обещает креатив: две панели, цена, заказ.
 * В поиске ей делать нечего — категория /catalog/interaktivnye-paneli
 * остаётся единственной страницей панелей для Google.
 */
export const metadata: Metadata = {
  title: "Интерактивная панель 65 и 75 дюймов AVRON",
  description:
    "Интерактивные панели AVRON LT-65 и LT-75: 4K, Windows 10 Pro и Android 14 в одном устройстве, 40 касаний. Цена, заказ, доставка по Казахстану, счёт для организаций.",
  robots: { index: false, follow: true },
};

const IDS = ["avron-lt-65", "avron-lt-75"] as const;

/** WhatsApp с заготовленным первым сообщением: менеджер сразу видит, откуда человек. */
const WHATSAPP_HREF = whatsappHref(
  "Здравствуйте! Интересует интерактивная панель 65\" / 75\". Подскажите, пожалуйста.",
);

const HIGHLIGHTS = [
  ["4K Ultra HD", "3840×2160, яркость 450 кд/м² — видно при включённом свете"],
  ["Windows 10 Pro + Android 14", "Intel Core i7, 8 ГБ RAM, 256 ГБ SSD — ноутбук не нужен"],
  ["40 касаний", "Пальцем и стилусом, несколько человек у доски одновременно"],
  ["Гарантия 12 месяцев", "Официальный магазин AVRON в Алматы"],
] as const;

const FAQ = [
  {
    q: "65 или 75 дюймов — что выбрать?",
    a: "Начинка одинаковая, разница только в размере экрана. До 7–8 метров до самого дальнего зрителя — класс, переговорная, кабинет — хватает 65 дюймов. Для конференц-зала, аудитории и зала длиннее 8 метров берите 75.",
  },
  {
    q: "Нужен ли отдельный компьютер?",
    a: "Нет. Внутри уже Windows 10 Pro на Intel Core i7 и отдельная система Android 14. Ноутбук при желании подключается по HDMI, DisplayPort или USB Type-C.",
  },
  {
    q: "Как оплатить и получить документы для организации?",
    a: "Наличными, переводом, по Kaspi QR или по счёту: выставляем счёт на организацию с закрывающими документами — при заказе выберите «Счёт для компании» и укажите название и БИН.",
  },
  {
    q: "Как доставляете?",
    a: "По Алматы бесплатно при заказе от 50 000 ₸. В другие города Казахстана — железной дорогой (до 15 000 ₸) или Jet Logistics от двери до двери. Точную сумму и срок менеджер называет при оформлении.",
  },
  {
    q: "Что в комплекте?",
    a: "У обеих панелей в комплекте настенное крепление и стойка на колёсах, стилус и телескопическая указка. У LT-75 также кабель питания.",
  },
];

function PanelBlock({ product, forRoom }: { product: Product; forRoom: string }) {
  const priceText =
    product.price !== null ? formatPrice(product.price) : (product.priceNote ?? "Цена по запросу");
  return (
    <section className="lp-panel" id={product.id}>
      <div className="lp-panel-media">
        {product.images?.[0] && (
          <Image
            src={product.images[0]}
            alt={product.name}
            width={640}
            height={640}
            sizes="(max-width: 768px) 100vw, 480px"
            style={{ width: "100%", height: "auto" }}
          />
        )}
      </div>
      <div className="lp-panel-info">
        <h2>{product.name}</h2>
        <p className="lp-panel-room">{forRoom}</p>
        <div className="lp-panel-price">{priceText}</div>
        <ul className="key-specs-list lp-panel-specs">
          {product.specs.slice(0, 6).map(([k, v]) => (
            <li key={k}>
              <span>{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
        <div className="cta-stack">
          <OrderCtas product={product} />
          <Link href={`/products/${product.id}`} className="btn-contact">
            Все характеристики и отзывы
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function PanelsLandingPage() {
  const catalog = await getCatalog();
  const panels = IDS.map((id) => catalog.find((p) => p.id === id)).filter(
    (p): p is Product => Boolean(p),
  );

  return (
    <>
      <Header />
      <main className="lp-page">
        <PanelPicker
          title={<>Интерактивная панель 65&quot; и 75&quot;</>}
          lead="Windows 10 Pro и Android 14 в одном устройстве, 4K-экран, 40 касаний, стойка на колёсах. Для школ, учебных центров и переговорных."
          panels={panelOptions(catalog, IDS)}
          initialId={IDS[0]}
        />
        <div className="container">
        <section className="lp-highlights" aria-label="Главное">
          {HIGHLIGHTS.map(([title, text]) => (
            <div key={title} className="lp-highlight">
              <b>{title}</b>
              <span>{text}</span>
            </div>
          ))}
        </section>

        {panels[0] && (
          <PanelBlock
            product={panels[0]}
            forRoom="Для класса на 25–30 человек, переговорной и кабинета — до 8 метров до зрителя"
          />
        )}
        {panels[1] && (
          <PanelBlock
            product={panels[1]}
            forRoom="Для конференц-зала, актового зала и большой аудитории — когда зал длиннее 8 метров"
          />
        )}

        <section className="category-block">
          <h2>Для организаций</h2>
          <p className="lp-text">
            Школам, учебным центрам и компаниям выставляем счёт на организацию с закрывающими
            документами. Поможем подобрать диагональ под помещение: напишите размеры и число
            людей. Доставка по Алматы и всему Казахстану, гарантия 12 месяцев.
          </p>
          <div className="lp-hero-ctas">
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
              Написать в WhatsApp
            </a>
            <a href={`tel:${SITE.phoneRaw}`} className="btn-contact">
              {SITE.phone}
            </a>
          </div>
        </section>

        <section className="category-block">
          <h2>Частые вопросы</h2>
          <div className="faq">
            {FAQ.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

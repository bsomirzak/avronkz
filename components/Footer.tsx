import Image from "next/image";
import Link from "next/link";
import { categoryHref, getCategory } from "@/lib/products";
import { SITE } from "@/lib/site";
import logo from "@/public/brand/logo-light.png";

/** Категории со ссылкой в подвале — внутренние ссылки на них с каждой страницы. */
const FOOTER_CATEGORIES = ["displays", "desks", "monitors"];

export function Footer() {
  return (
    <footer className="footer" id="contacts">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="footer-brand" aria-label={SITE.name}>
              <Image
                src={logo}
                alt={SITE.name}
                sizes="200px"
                className="footer-logo"
              />
            </Link>
            <p className="footer-tagline">{SITE.description}</p>
          </div>
          <div className="footer-col">
            <h2>Магазин</h2>
            <Link href="/#catalog">Каталог</Link>
            {FOOTER_CATEGORIES.map((key) => (
              <Link key={key} href={categoryHref(key)}>{getCategory(key)?.label}</Link>
            ))}
          </div>
          <div className="footer-col">
            <h2>Информация</h2>
            <Link href="/dostavka">Доставка и оплата</Link>
            <Link href="/stati">Статьи</Link>
            <Link href="/reviews">Отзывы</Link>
            <Link href="/#warranty">Гарантия</Link>
            <Link href="/vozvrat">Возврат и обмен</Link>
          </div>
          <div className="footer-col">
            <h2>Контакты</h2>
            <Link href="/contacts">Все контакты</Link>
            <a href={`tel:${SITE.phoneRaw}`} className="footer-phone">{SITE.phone}</a>
            <a href={`tel:${SITE.phoneAltRaw}`} className="footer-phone-alt">{SITE.phoneAlt}</a>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <a href={SITE.social.kaspi} target="_blank" rel="noopener noreferrer">Магазин на Kaspi.kz</a>
            <p>г. {SITE.city}<br />{SITE.hours}</p>
          </div>
        </div>
        <div className="footer-bot">
          <span>
            © {new Date().getFullYear()} {SITE.name}. {SITE.legal.name}, ИИН {SITE.legal.iin}. Все права защищены.
          </span>
          <div className="social">
            <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <path d="M16 11.4a4 4 0 1 1-7.9 1.2 4 4 0 0 1 7.9-1.2z" />
                <line x1="17.5" y1="6.5" x2="17.5" y2="6.5" />
              </svg>
            </a>
            <a href={SITE.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              <svg viewBox="0 0 24 24" strokeWidth="2">
                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
              </svg>
            </a>
            <a href={SITE.social.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
              <svg viewBox="0 0 24 24" strokeWidth="2">
                <path d="M22 2L11 13" />
                <path d="M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </a>
            <a href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24" strokeWidth="2">
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

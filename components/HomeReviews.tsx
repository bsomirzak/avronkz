import Link from "next/link";
import { StarIcon } from "./icons";
import type { KaspiReview, KaspiSnapshot } from "@/lib/kaspi-reviews";
import type { Product } from "@/lib/products";

const MIN_TEXT = 60;
const MAX_TEXT = 260;
const PER_PRODUCT = 2;

type Item = KaspiReview & { product: Product; url: string };

/** Свежие развёрнутые отзывы о панелях — текстом, со ссылкой на карточку Kaspi. */
function pickReviews(catalog: ReadonlyArray<Product>, kaspi: KaspiSnapshot): Item[] {
  return catalog
    .filter((p) => p.catKey === "displays")
    .flatMap((product) => {
      const data = kaspi.products[product.id];
      if (!data) return [];
      return data.reviews
        .filter((r) => r.rating === 5 && r.text.length >= MIN_TEXT && r.text.length <= MAX_TEXT)
        .slice(0, PER_PRODUCT)
        .map((r) => ({ ...r, product, url: data.url }));
    });
}

export function HomeReviews({ catalog, kaspi }: { catalog: ReadonlyArray<Product>; kaspi: KaspiSnapshot }) {
  const reviews = pickReviews(catalog, kaspi);
  if (reviews.length === 0) return null;
  return (
    <section className="home-section">
      <div className="section-head">
        <h2>Что пишут о панелях на Kaspi</h2>
        <Link href="/reviews">Все отзывы с фото</Link>
      </div>
      <div className="quotes">
        {reviews.map((r) => (
          <figure key={r.id} className="quote">
            <div className="quote-stars" role="img" aria-label={`Оценка ${r.rating} из 5`}>
              {Array.from({ length: r.rating }, (_, i) => (
                <StarIcon key={i} />
              ))}
            </div>
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <b>{r.author}</b>, {r.date}
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                {r.product.shortName} на Kaspi
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

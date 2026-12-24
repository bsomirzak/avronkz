import Link from "next/link";
import Image from "next/image";
import { ProductIcon } from "./ProductIcon";
import { StarIcon } from "./icons";
import { priceLabel } from "@/lib/order-link";
import { formatPrice, type Product } from "@/lib/products";
import { reviewsLabel, type KaspiReviews } from "@/lib/kaspi-reviews";

type Props = {
  product: Product;
  /** Рейтинг и число отзывов с Kaspi.kz (lib/kaspi-reviews.ts); нет отзывов — нет строки. */
  kaspi?: KaspiReviews | null;
  /** row — компактная строка «фото слева», для второстепенных товаров на главной. */
  variant?: "card" | "row";
};

export function ProductCard({ product: p, kaspi, variant = "card" }: Props) {
  const row = variant === "row";
  return (
    // Товары размечены ItemList-разметкой страницы (lib/seo.ts catalogJsonLd);
    // дублировать их микроразметкой карточки не нужно — она неполная и Google
    // ругается на отсутствие image и brand.
    <article className={row ? "card card-row" : "card"}>
      <div className="card-image">
        {p.discount && <span className="badge">{p.discount}</span>}
        {p.images?.[0] ? (
          <Image
            src={p.images[0]}
            alt={p.name}
            fill
            sizes={row ? "112px" : "(max-width: 768px) 50vw, (max-width: 1240px) 33vw, 300px"}
          />
        ) : (
          <ProductIcon name={p.icon} />
        )}
      </div>
      <div className="card-body">
        <h3 className="card-name">
          <Link href={`/products/${p.id}`}>{p.name}</Link>
        </h3>
        {kaspi && (
          <p className="card-rating">
            <StarIcon />
            {kaspi.rating.toFixed(1)} <span>{reviewsLabel(kaspi.count)}</span>
          </p>
        )}
        <p className="card-price">
          {priceLabel(p)}
          {p.price !== null && p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
        </p>
      </div>
    </article>
  );
}

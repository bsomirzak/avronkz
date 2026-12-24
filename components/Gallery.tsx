"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ProductIcon } from "./ProductIcon";
import type { IconName } from "@/lib/products";

type GalleryProps = {
  icon: IconName;
  images?: ReadonlyArray<string>;
  alt?: string;
};

/** Лента фото: на телефоне листается пальцем (scroll-snap), на десктопе — стрелки и миниатюры. */
export function Gallery({ icon, images = [], alt = "Фото товара" }: GalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  if (images.length === 0) {
    return (
      <div className="gallery">
        <div className="gallery-main gallery-empty">
          <ProductIcon name={icon} />
        </div>
      </div>
    );
  }

  const go = (to: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (to + images.length) % images.length;
    // Через весь ряд не проматываем: соседний кадр — плавно, дальний — сразу.
    const near = Math.abs(next - idx) === 1;
    track.scrollTo({ left: next * track.clientWidth, behavior: near ? "smooth" : "instant" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (track) setIdx(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <div className="gallery">
      <div className="gallery-main">
        <div className="gallery-track" ref={trackRef} onScroll={onScroll} tabIndex={0} aria-label="Фото товара">
          {images.map((src, i) => (
            <div className="gallery-slide" key={i}>
              <Image
                src={src}
                alt={i === 0 ? alt : `${alt}, фото ${i + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                preload={i === 0}
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="gallery-arrow prev" aria-label="Предыдущее фото" onClick={() => go(idx - 1)}>
              <svg viewBox="0 0 24 24" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <button type="button" className="gallery-arrow next" aria-label="Следующее фото" onClick={() => go(idx + 1)}>
              <svg viewBox="0 0 24 24" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
            <span className="gallery-count" aria-hidden="true">{idx + 1} / {images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((src, i) => (
            <button
              key={i}
              type="button"
              className="thumb"
              aria-label={`Фото ${i + 1}`}
              aria-current={i === idx}
              onClick={() => go(i)}
            >
              <Image src={src} alt="" fill sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

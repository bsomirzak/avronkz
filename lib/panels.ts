import { priceLabel, whatsappOrderHref } from "@/lib/order-link";
import type { Product } from "@/lib/products";

/** Диагональ и помещение для выбора размера на главной и на посадочной. */
const SIZES: Record<string, { inch: number; room: string }> = {
  "avron-panel-32": { inch: 32, room: "Кабинет, занятия с репетитором, дом. Комфортно для 4–6 человек." },
  "avron-lt-65": { inch: 65, room: "Класс на 25–30 человек и переговорная, до 8 метров до дальнего зрителя." },
  "avron-lt-75": { inch: 75, room: "Конференц-зал и большая аудитория длиннее 8 метров." },
  "avron-lt-86": { inch: 86, room: "Актовый зал, лекционная аудитория, просторная переговорная." },
};

/** Характеристики, по которым панели действительно отличаются друг от друга. */
const FACTS = ["Разрешение", "Система", "Сенсор", "Автономность"];

/** Только то, что нужно клиентскому PanelPicker: весь товар в бандл не тащим. */
export type PanelOption = {
  id: string;
  inch: number;
  model: string;
  room: string;
  price: number | null;
  priceText: string;
  orderHref: string;
  facts: ReadonlyArray<readonly [string, string]>;
};

/** Панели от меньшей к большей. Новая диагональ появится здесь после строки в SIZES. */
export function panelOptions(catalog: ReadonlyArray<Product>, ids?: ReadonlyArray<string>): PanelOption[] {
  return catalog
    .filter((p) => SIZES[p.id] && (!ids || ids.includes(p.id)))
    .map((p) => ({
      id: p.id,
      ...SIZES[p.id],
      model: p.shortName,
      price: p.price,
      priceText: priceLabel(p),
      orderHref: whatsappOrderHref(p),
      facts: p.specs.filter(([k]) => FACTS.includes(k)),
    }))
    .sort((a, b) => a.inch - b.inch);
}

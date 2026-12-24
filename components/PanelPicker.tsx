"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "./icons";
import type { PanelOption } from "@/lib/panels";

/*
 * Сцена нарисована в сантиметрах: 1 единица viewBox = 1 см. Поэтому панели и
 * человек стоят в настоящем масштабе. Пол — y=238, низ большого экрана — 1 м от пола.
 */
const FLOOR = 238;
const SCREEN_BOTTOM = 140;
const CENTER = 112;
/** Корпус 65-дюймовой панели, под неё вырезано фото. */
const BASE = { inch: 65, width: 149, height: 86.4 };

/** Ширина экрана 16:9 в сантиметрах. */
const screenWidth = (inch: number) => inch * 2.54 * 0.8716;

type Props = {
  title: ReactNode;
  lead: ReactNode;
  panels: ReadonlyArray<PanelOption>;
  initialId: string;
};

export function PanelPicker({ title, lead, panels, initialId }: Props) {
  const [id, setId] = useState(initialId);
  const panel = panels.find((p) => p.id === id) ?? panels[0];
  if (!panel) return null;

  const small = panel.inch < 50;
  const scale = small ? 1 : panel.inch / BASE.inch;
  const top = small ? 113 : SCREEN_BOTTOM - BASE.height * scale;
  const width = screenWidth(panel.inch);

  return (
    <section className="picker">
      <div className="picker-inner">
        <div className="picker-copy">
          <h1>{title}</h1>
          <p>{lead}</p>
        </div>

        <div className="picker-stage">
          <svg
            viewBox="0 0 290 246"
            role="img"
            aria-label={`Панель ${panel.inch} дюймов в масштабе рядом с человеком ростом 170 см, ширина экрана ${Math.round(width)} см`}
          >
            <ellipse className="stage-shadow" cx={CENTER} cy={FLOOR} rx={small ? 24 : 48} ry="3.5" />
            <ellipse className="stage-shadow" cx="254" cy={FLOOR} rx="20" ry="2.5" />

            <g className="stage-person">
              <circle cx="254" cy="79" r="10.5" />
              <path d="M243 93h22a10 10 0 0 1 10 10v45a4.5 4.5 0 0 1-9 0v-38h-1.5v122a5 5 0 0 1-9.5 0v-70h-2v70a5 5 0 0 1-9.5 0V110H242v38a4.5 4.5 0 0 1-9 0v-45a10 10 0 0 1 10-10z" />
            </g>
            <text className="stage-label" x="254" y="61" textAnchor="middle">170 см</text>

            <g className="stage-device" data-on={!small}>
              <image href="/brand/panel-stand.webp" x={CENTER - 38.9} y={SCREEN_BOTTOM - 0.8} width="77" height="97.8" />
              <g style={{ transform: `scale(${small ? 0.49 : scale})`, transformOrigin: `${CENTER}px ${SCREEN_BOTTOM}px` }} className="stage-screen">
                <image
                  href="/brand/panel-screen.webp"
                  x={CENTER - BASE.width / 2}
                  y={SCREEN_BOTTOM - BASE.height}
                  width={BASE.width}
                  height={BASE.height}
                />
              </g>
            </g>
            <g className="stage-device" data-on={small}>
              <image href="/brand/panel-32.webp" x={CENTER - 36} y={FLOOR - 125} width="72" height="125" />
            </g>

            <g key={panel.id} className="stage-dim">
              <path d={`M${CENTER - width / 2} ${top - 9}v6m0-3h${width}m0-3v6`} />
              <text className="stage-label" x={CENTER} y={top - 11} textAnchor="middle">
                экран {Math.round(width)} см
              </text>
            </g>
          </svg>
        </div>

        <div className="picker-details" aria-live="polite">
          <p className="picker-model">AVRON {panel.model}</p>
          <p className="picker-price">{panel.priceText}</p>
          <p className="picker-room">{panel.room}</p>
          <dl className="picker-facts">
            {panel.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="picker-ctas">
            <a
              href={panel.orderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
              data-analytics-value={panel.price ?? undefined}
              data-analytics-product={panel.id}
            >
              <WhatsAppIcon />
              Заказать в WhatsApp
            </a>
            <Link href={`/products/${panel.id}`} className="btn-contact">
              Подробнее о панели
            </Link>
          </div>
        </div>
      </div>

      <div className="picker-floor">
        <div className="picker-sizes" role="group" aria-label="Диагональ панели">
          {panels.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === panel.id} onClick={() => setId(p.id)}>
              <span className="picker-inch">{p.inch}″</span>
              <span className="picker-size-price">{p.priceText}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

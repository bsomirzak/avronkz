import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Шрифты для PDF читаются с диска в рантайме — трассировщик сам их не найдёт.
  outputFileTracingIncludes: {
    "/api/admin/docs/**": ["./lib/docs/fonts/**/*"],
  },
  // Старые адреса товаров из первой версии сайта: Google знает их с июня и
  // отдаёт 404. Ведём на нынешний товар, а где товара больше нет — в категорию.
  async redirects() {
    return [
      // Фото панелей с «20 касаний» заменены 25.12.2026; старые адреса ещё в кэше Google.
      { source: "/products/smartdisplay-65/main-a14.png", destination: "/products/smartdisplay-65/main-40.png", permanent: true },
      { source: "/products/smartdisplay-65/5.png", destination: "/products/smartdisplay-65/5-40.png", permanent: true },
      { source: "/products/smartdisplay-65/6-a14.png", destination: "/products/smartdisplay-65/6-a14-40.png", permanent: true },
      { source: "/products/smartdisplay-75/main-a14.png", destination: "/products/smartdisplay-75/main-40.png", permanent: true },
      { source: "/products/carplay", destination: "/products/baidu-carlife-carplay", permanent: true },
      { source: "/products/smartdisplay", destination: "/products/avron-panel-32", permanent: true },
      { source: "/products/ereader", destination: "/products/ebook-light", permanent: true },
      { source: "/products/massager", destination: "/catalog/massazhery", permanent: true },
      { source: "/products/printer3d", destination: "/catalog/printery-i-markiratory", permanent: true },
      { source: "/products/minipc", destination: "/#catalog", permanent: true },
    ];
  },
};

export default nextConfig;

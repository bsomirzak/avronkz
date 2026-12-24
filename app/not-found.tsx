import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Страница не найдена",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container not-found">
        <h1>Страница не найдена</h1>
        <p>
          Такого адреса нет или товар снят с продажи. Посмотрите каталог или напишите нам.
        </p>
        <Link href="/#catalog" className="btn-primary">Открыть каталог</Link>
      </main>
      <Footer />
    </>
  );
}

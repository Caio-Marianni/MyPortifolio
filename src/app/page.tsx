import type { Viewport } from "next";
import { HomePage } from "@/components/site/home-page";
import { bestByProject } from "@/data/reviews";
import { homeJsonLd, pageMetadata } from "@/data/seo";
import { getReviews } from "@/services/reviews";

/* A versão em inglês é app/en/page.tsx: mesma página, idioma pela URL. */
export const metadata = pageMetadata("/", "pt");

/* No celular o topo da página é a tarja preta: a barra do navegador emenda com ela, nos dois temas
   (o site fica sempre no claro, e a tarja do claro é --chrome #111111). */
export const viewport: Viewport = { themeColor: "#111111" };

/* mesmo ritmo do layout: depoimento novo entra pela moderação, que já revalida */
export const revalidate = 86400;

export default async function Home() {
  /* o "já vi a intro" é lido antes da primeira pintura pelo themeScript do layout */
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd("pt")) }} />
      <HomePage reviews={bestByProject(await getReviews())} />
    </>
  );
}

import type { Viewport } from "next";
import { HomePage } from "@/components/site/home-page";
import { bestByProject } from "@/data/reviews";
import { homeJsonLd, pageMetadata } from "@/data/seo";
import { getReviews } from "@/services/reviews";

/* A home em inglês: a mesma de app/page.tsx — os componentes leem o idioma da URL. As
   configurações de rota não podem ser reexportadas (o Next as lê do próprio arquivo). */
export const metadata = pageMetadata("/", "en");
export const viewport: Viewport = { themeColor: "#111111" };
export const revalidate = 86400;

export default async function HomeEn() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd("en")) }} />
      <HomePage reviews={bestByProject(await getReviews())} />
    </>
  );
}

import type { Viewport } from "next";
import { ThumbnailsPage } from "@/components/site/thumbnails-page";
import { pageMetadata } from "@/data/seo";

/* em inglês: app/en/thumbnails/page.tsx */
export const metadata = pageMetadata("/thumbnails", "pt");

/* No celular o topo é a tarja preta: a barra do navegador emenda com ela, como na home e nas
   avaliações. */
export const viewport: Viewport = { themeColor: "#111111" };

export default function Thumbnails() {
  return <ThumbnailsPage />;
}

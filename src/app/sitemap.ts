import type { MetadataRoute } from "next";
import { PAGE_PATHS, pageUrl } from "@/data/seo";

/* Cada página nos dois idiomas, e cada entrada lista a outra versão (hreflang no sitemap, além do
   que já vai no <head>). Sem `priority`/`changeFrequency`: o Google ignora os dois. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PAGE_PATHS.flatMap((path) =>
    (["pt", "en"] as const).map((language) => ({
      url: pageUrl(path, language),
      lastModified,
      alternates: { languages: { "pt-BR": pageUrl(path, "pt"), en: pageUrl(path, "en") } },
    })),
  );
}

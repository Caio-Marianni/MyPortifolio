import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";

/* /_next fica liberado de propósito: é de lá que saem o CSS, o JS e as imagens otimizadas
   (/_next/image). Bloqueado, o Google não montava a página nem indexava as capas. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/avaliar", "/en/avaliar", "/relatorio"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

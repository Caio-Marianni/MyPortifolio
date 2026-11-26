import type { Metadata } from "next";
import { localePath, type Language } from "@/data/locale";

/* Título, descrição e endereços das páginas públicas nos dois idiomas, num lugar só: as rotas
   (pt e /en), o layout e o sitemap leem daqui. */

export const SITE_URL = "https://www.caiomarianni.com.br";
const SITE_NAME = "Caio Marianni";

const PAGES = {
  "/": {
    pt: {
      title: "Caio Marianni | Desenvolvedor Full Stack e Designer",
      description:
        "Desenvolvedor full stack freelancer: criação de sites, sistemas web e painéis sob medida com React e Next.js, além de thumbnails para YouTube. Atendimento remoto.",
    },
    en: {
      title: "Caio Marianni | Full Stack Developer & Designer",
      description:
        "Freelance full stack developer: custom websites, web apps, and dashboards built with React and Next.js, plus YouTube thumbnails. Working remotely with clients anywhere.",
    },
  },
  "/thumbnails": {
    pt: {
      title: "Thumbnails para YouTube",
      description: "Galeria de thumbnails e designs criados para diversos projetos. Arte digital e design gráfico para YouTube, redes sociais e mais.",
    },
    en: {
      title: "YouTube Thumbnails",
      description: "Gallery of thumbnails and designs created for many projects. Digital art and graphic design for YouTube, social media, and more.",
    },
  },
  "/reviews": {
    pt: {
      title: "Avaliações",
      description: "O que os clientes disseram sobre o trabalho: média geral e notas por contexto, desenvolvimento web e thumbnails.",
    },
    en: {
      title: "Reviews",
      description: "What clients said about the work: overall rating and scores by context, web development and thumbnails.",
    },
  },
  "/privacidade": {
    pt: { title: "Política de privacidade", description: "Quais dados o site coleta, para quê, e como pedir acesso ou exclusão." },
    en: { title: "Privacy policy", description: "What data this site collects, why, and how to request access or deletion." },
  },
} as const;

export type PagePath = keyof typeof PAGES;
export const PAGE_PATHS = Object.keys(PAGES) as PagePath[];

/** endereço absoluto; a home fica sem a barra final, como sempre foi indexada */
export const pageUrl = (path: PagePath, language: Language) => {
  const local = localePath(path, language);
  return SITE_URL + (local === "/" ? "" : local);
};

/** Metadados completos de uma página pública. Completos de propósito: o `openGraph` de uma página
    substitui o do layout inteiro, e sem repetir imagem e nome do site aqui o link compartilhado
    de /reviews e /thumbnails saía sem capa. O título vai absoluto (a home não leva sufixo). */
export function pageMetadata(path: PagePath, language: Language): Metadata {
  const { title: short, description } = PAGES[path][language];
  const title = path === "/" ? short : `${short} | ${SITE_NAME}`;
  const url = pageUrl(path, language);
  const pt = language === "pt";

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { "pt-BR": pageUrl(path, "pt"), en: pageUrl(path, "en"), "x-default": pageUrl(path, "pt") },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: pt ? "pt_BR" : "en_US",
      alternateLocale: pt ? "en_US" : "pt_BR",
      url,
      title,
      description,
      images: { url: "/opengraph-image", width: 1200, height: 630, alt: "Caio Marianni — Fullstack · Design · Thumbnails" },
    },
    twitter: { card: "summary_large_image", title, description, images: "/twitter-image" },
  };
}

/** Dados estruturados da home: quem é a pessoa (ProfilePage + Person) e o nome do site (WebSite),
    que é o que o Google mostra no lugar do domínio nos resultados. */
export function homeJsonLd(language: Language) {
  const pt = language === "pt";
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, inLanguage: ["pt-BR", "en"] },
      {
        "@type": "ProfilePage",
        url: pageUrl("/", language),
        inLanguage: pt ? "pt-BR" : "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: SITE_NAME,
        jobTitle: pt ? "Desenvolvedor Full Stack e Designer" : "Full Stack Developer and Designer",
        url: SITE_URL,
        image: `${SITE_URL}/caio-portrait.webp`,
        address: { "@type": "PostalAddress", addressCountry: "BR" },
        alumniOf: { "@type": "CollegeOrUniversity", name: "Pontifícia Universidade Católica de Goiás", url: "https://www.pucgoias.edu.br" },
        /* os mesmos perfis da tarja (contact-channels e tarja.tsx) */
        sameAs: [
          "https://github.com/Caio-Marianni",
          "https://www.linkedin.com/in/caio-marianni/",
          "https://www.upwork.com/freelancers/~01e15c653dfbed2b29",
          "https://contra.com/caio_marianni_amv4lse6/work",
          "https://wellfound.com/u/caio-marianni-de-morais",
        ],
        knowsAbout: ["React", "Next.js", "TypeScript", "JavaScript", "Node.js", "PostgreSQL", "Tailwind CSS", "Web Development", "UI/UX Design", "Thumbnail Design"],
      },
    ],
  };
}

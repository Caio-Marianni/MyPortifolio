import type { Metadata, Viewport } from "next";
import "./globals.css";
import { HtmlLang } from "@/contexts/language-context";
import { ReviewsProvider } from "@/contexts/reviews-context";
import { ThemeProvider } from "@/contexts/theme-context";
import { pageMetadata, SITE_URL } from "@/data/seo";
import { getSummary } from "@/services/reviews";

import localFont from "next/font/local";
import { INTRO_KEY, INTRO_PORTRAIT_ID, INTRO_READY, INTRO_WAIT_MS } from "@/components/site/intro-key";
import { GoogleAnalytics } from "@/components/site/google-analytics";

/* Os .woff2 saem daqui e não de /public por dois motivos que valem nota no PageSpeed:
   o Next os serve de /_next/static com cache imutável de 1 ano (em /public a resposta é
   `must-revalidate`, ou seja, ida ao servidor a cada visita), e o `adjustFontFallback`
   calcula um fallback com as métricas da fonte — é ele que zera o pulo de layout que o
   `font-display: swap` cobrava toda vez que a fonte real chegava.
   Os arquivos são recortes latinos: o Inter cheio pesava 133 KB, o recorte pesa 33 KB. */

const inter = localFont({
  src: "../fonts/inter.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
  adjustFontFallback: "Arial",
});

const makaio = localFont({
  src: "../fonts/makaio.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-makaio",
  adjustFontFallback: "Arial",
});

/* Só a nota gigante e apagada do rail usa Ricko — decoração, nunca o LCP. Sem preload
   para não disputar banda com o retrato e o wordmark na primeira dobra. */
const ricko = localFont({
  src: "../fonts/ricko.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-ricko",
  preload: false,
  adjustFontFallback: "Arial",
});

/* Verificado no HTML servido: <link rel="preload" as="font"> sai para Inter e Makaio, não
   para Ricko. Em build no Windows o manifesto de fontes do Next 14 sai vazio e os preloads
   somem — bug de separador de caminho lá dentro, não daqui; no build Linux do deploy eles
   voltam. Se o PageSpeed acusar fonte sem preload, olhar o SO do build antes deste arquivo. */
const fontVariables = `${inter.variable} ${makaio.variable} ${ricko.variable}`;

/* O padrão das páginas que não declaram os seus (painel, convite, relatório): os textos da home.
   As páginas públicas declaram tudo por `pageMetadata`, com canonical e hreflang próprios — o
   canonical fica fora daqui, senão toda página sem o seu apontaria para a home. */
const home = pageMetadata("/", "pt");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Caio Marianni | Desenvolvedor Full Stack e Designer",
    template: "%s | Caio Marianni",
  },
  description: home.description,
  keywords: [
    "desenvolvedor fullstack",
    "portfolio",
    "web developer",
    "React",
    "Next.js",
    "TypeScript",
    "UI/UX",
    "design",
    "Caio Marianni",
  ],
  authors: [{ name: "Caio Marianni", url: SITE_URL }],
  creator: "Caio Marianni",
  publisher: "Caio Marianni",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: home.openGraph,
  twitter: home.twitter,
  category: "technology",
};

export const viewport: Viewport = {
  /* Fundo do tema claro (o padrão): a barra do navegador no celular emenda com ele.
     Quem escolheu escuro é corrigido pelo ThemeProvider na hidratação. */
  themeColor: "#F1ECE5",
  /* <meta name="color-scheme" content="only light">: o mesmo aviso do CSS do :root, mas lido antes
     de qualquer stylesheet. É o opt-out documentado do auto dark do Chrome (Android); o do app
     Google/Chrome no iOS não garante respeitar. Quem liga o escuro no toggle sobrescreve pelo CSS. */
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
};

/* Roda antes do primeiro paint, e é isso que diferencia tema de idioma: trocar o idioma no
   primeiro frame só muda texto, trocar o tema é um flash creme na cara de quem pediu escuro.
   Claro por padrão; escuro só por escolha no toggle. Seguir o SO deixava o painel escuro sozinho
   no celular em modo noturno, e no navegador do iPhone isso saía lavado e ilegível. try/catch porque localStorage
   lança em navegação restrita, e aí o site simplesmente fica no claro. */
/* Junto com o tema, a intro do site: quem já a viu nesta sessão não vê a capa piscar até o
   React chegar, e quem não viu tem a intro pausada até o retrato carregar (data-intro="wait",
   intro-key.ts; detalhes em hooks/use-intro.ts). Mora aqui, e não na página, porque um <script> num
   componente de página não roda na navegação interna e o React avisa. */
const themeScript = `(function(){try{var s=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",s==="dark")}catch(e){}try{var h=document.documentElement;if(sessionStorage.getItem("${INTRO_KEY}"))h.dataset.intro="off";else{h.dataset.intro="wait";var go=function(){if(h.dataset.intro==="wait"){delete h.dataset.intro;dispatchEvent(new Event("${INTRO_READY}"))}},img=function(e){if(e.target.id==="${INTRO_PORTRAIT_ID}")go()};document.addEventListener("load",img,true);document.addEventListener("error",img,true);setTimeout(go,${INTRO_WAIT_MS})}}catch(e){}})()`;

/* A média das avaliações entra no cabeçalho de todas as páginas, então é buscada aqui, uma
   vez por revalidação — sem isso cada página viraria um par servidor/cliente só pra ler o
   mesmo número. Quem atualiza é a moderação (revalidatePath("/", "layout")); o dia de ISR é só
   rede de segurança — 5 min regravava o cache no KV o dia todo e gastava a cota grátis. */
export const revalidate = 86400;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const summary = await getSummary();

  return (
    /* suppressHydrationWarning: o themeScript põe a classe do tema no <html> antes do React,
       então o className do cliente nunca bate com o do servidor — é esperado, só neste nó. */
    <html lang="pt-BR" translate="no" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Primeiro de tudo no <head>: script sem `async`/`defer` bloqueia o parser, que é
            justamente o que se quer aqui — a classe do tema tem que estar no <html> antes
            de o navegador pintar qualquer pixel. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* O site tem toggle PT/EN próprio — a barra de tradução do navegador só quebra o layout. */}
        <meta name="google" content="notranslate" />
        {/* Os preloads de Inter e Makaio agora saem do `next/font` (no topo deste arquivo), com o
            hash do arquivo no href — escrever <link rel="preload"> aqui duplicaria o download.
            O preconnect para o próprio domínio também saiu: a conexão que serve este HTML já
            está aberta, e o Lighthouse conta preconnect ocioso como aviso. */}
        {/* Os dados estruturados (quem é a pessoa, nome do site) moram na home, pt e /en: o
            Google pede ProfilePage e WebSite só na página principal. */}
      </head>
      <body>
        <HtmlLang />
        <ThemeProvider>
          <ReviewsProvider summary={summary}>{children}</ReviewsProvider>
        </ThemeProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}

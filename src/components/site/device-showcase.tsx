import Image from "next/image";
import type { SyntheticEvent } from "react";

/* A tela dos projetos em destaque: a captura da página inteira no desktop (data/projects `fullScreen`),
   sem moldura de navegador nem celular. Mesma peça para todos os projetos: quem dá a cor é o site
   de cada cliente. */

/* Quanto a tela ocupa em cada faixa, para o navegador baixar a versão certa: no xl a coluna do
   mockup trava em 580px; no lg empilha na folha (tela - tarja de 440 - padding de 112); no md são
   duas colunas; abaixo, a folha inteira. */
const SIZES = "(min-width: 1280px) 580px, (min-width: 1024px) calc(100vw - 552px), (min-width: 768px) calc(50vw - 37px), calc(100vw - 40px)";

/* Pixels da captura (1200 de largura) rolados por segundo: com a duração tirada da altura, página
   curta e página longa passam no mesmo ritmo. */
const PX_PER_SECOND = 300;

/** A duração da rolagem sai do tamanho real da captura, medido quando ela carrega, e vai como
    variável para a tela: a imagem e a barra de progresso leem a mesma. */
function setScrollDuration(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  /* a página menos uma tela, pela proporção: o next/image entrega a captura em outra largura, e o
     ritmo é contado na de 1200 */
  const travel = (img.naturalHeight / img.naturalWidth - 10 / 16) * 1200;
  img.parentElement?.style.setProperty("--scroll", `${Math.max(3, travel / PX_PER_SECOND).toFixed(1)}s`);
}

/* Todo o movimento mora numa condição só, `[@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]`:
   só onde existe mouse e ninguém pediu menos movimento. No celular, ou com menos movimento, a tela
   fica parada no topo e a barra nem aparece. Uma condição em vez de `motion-reduce:` por cima evita
   duas media queries disputando pela ordem do CSS. O gatilho é o card inteiro (`group/card` no
   artigo). As classes vão por extenso porque o Tailwind não enxerga nome montado em template. */

/** Com o mouse no card, a página inteira rola dentro da tela, a barra da lateral enche junto e a tela
    sobe um pouco, como os botões do site. Ao sair, tudo volta em 1,2 s. */
export function DeviceShowcase({ full, alt }: { full: string; alt: string }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] bg-chrome shadow-[0_18px_24px_-12px_rgb(0_0_0/0.45)] transition-[transform,box-shadow] duration-300 ease-out [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:-translate-y-1 [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:shadow-[0_30px_34px_-14px_rgb(0_0_0/0.5)]">
      <Image
        src={full}
        alt={alt}
        fill
        sizes={SIZES}
        onLoad={setScrollDuration}
        className="object-cover object-top transition-[object-position] duration-[1200ms] ease-in-out [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:object-bottom [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:duration-[var(--scroll,7s)]"
      />
      {/* trilho fino na lateral: avisa que há mais página abaixo e enche junto com a rolagem */}
      <span
        aria-hidden
        className="absolute bottom-2.5 right-1.5 top-2.5 hidden w-[3px] overflow-hidden rounded-full bg-white/25 shadow-[0_0_0_1px_rgb(0_0_0/0.12)] [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:block"
      >
        <span className="absolute inset-0 origin-top scale-y-0 bg-white transition-transform duration-[1200ms] ease-in-out [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:scale-y-100 [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover/card:duration-[var(--scroll,7s)]" />
      </span>
    </div>
  );
}

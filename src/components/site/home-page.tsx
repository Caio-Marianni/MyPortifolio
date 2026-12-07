"use client";

import Image from "next/image";
import Link from "next/link";
import { UsersIcon } from "@phosphor-icons/react/ssr";
import { BrandedMark, Score, Stars } from "@/components/ui/brand-marks";
import { useLanguage } from "@/contexts/language-context";
import { useRating, useReviewCount } from "@/contexts/reviews-context";
import { localePath } from "@/data/locale";
import { usePlayOnce } from "@/hooks/use-play-once";
import { useIntro } from "@/hooks/use-intro";
import { INTRO_PORTRAIT_ID } from "@/components/site/intro-key";
import { usePointerShift } from "@/hooks/use-pointer-shift";
import { ProjectShowcase } from "@/components/site/project-showcase";
import type { Review } from "@/data/reviews";
import { ThumbStrip } from "@/components/site/thumb-strip";
import { useWhatsapp } from "@/hooks/use-whatsapp";
import { CONTACT_3D, ON_CHROME_FOCUS, ON_CHROME_LINK } from "@/components/ui/styles";
import { SheetFooter, Tarja, TarjaSheet, WhatsAppIcon } from "@/components/site/tarja";

/* A home, na "tarja lateral": a faixa preta da marca vira a coluna da pessoa (foto, nome, nota,
   contato) e a área creme fica inteira para o trabalho. Abaixo de lg a tarja vira o topo da página. */

/* Retrato recortado (public/caio-portrait.webp: cores da image.jpg com a máscara da image.png, em 5:4 pelo topo) com o
   monograma marcado a ferro atrás. Hierarquia: rosto, depois nome, e a marca como textura.
   - a marca fica centrada atrás da cabeça, menor, com as pontas aparecendo dos dois lados;
   - a foto encosta no topo; a sombra do cabeçalho segura o logo e o PT/EN sobre o cabelo;
   - o peito desce até o nome, que fica por cima da camiseta: rosto e nome numa peça só;
   - uma luz só, de contorno, vinda da esquerda — nada de halo em volta.
   Opaco e escurecido por `brightness`, não por opacidade: assim cobre o logo de verdade. */
function Portrait() {
  /* Só a marca acompanha o cursor (até 10px e 3°, devagar), a foto fica parada: duas camadas em
     velocidades diferentes dão a profundidade. Mesma receita da estrela das avaliações.
     `will-change-transform` dá camada própria à marca: os filtros de queimado (turbulência,
     deslocamento, blur) são desenhados uma vez e o movimento só desliza a camada, em vez de
     recalcular os filtros a cada movimento do mouse. */
  const mark = usePointerShift<HTMLSpanElement>();
  return (
    <div className="absolute inset-x-0 top-0 -z-10 h-[60%] lg:h-[54%]" aria-hidden>
      <span
        ref={mark}
        className="absolute left-[48%] top-[6%] h-[92%] sm:left-[calc(100%-350px)] lg:left-[48%] will-change-transform transition-transform duration-700 ease-out [transform:translate(calc(-50%+var(--px,0)*10px),calc(var(--py,0)*8px))_rotate(calc(var(--px,0)*3deg))]"
      >
        <BrandedMark className="h-full w-auto" />
      </span>
      {/* Caixa na proporção da foto (5:4): o tamanho sai da largura, então o corpo aparece até o
        degradê. A máscara só apaga o fim da camiseta, curta, para o corpo aparecer inteiro.
        Do sm ao lg a tarja é o topo da página em largura cheia e 125% dela virava um rosto de
        1000px+: lá a foto trava em 600px e encosta na direita, deixando o nome à esquerda. A cabeça
        fica a ~350px da borda direita, e a marca centra ali. O degradê da camiseta sobe mais: com a
        tarja larga o corte reto da foto aparecia inteiro. */}
      <div className="absolute left-[5%] top-10 aspect-[5/4] w-[125%] sm:left-auto sm:right-0 sm:w-[600px] lg:left-[5%] lg:right-auto lg:w-[125%] [mask-image:linear-gradient(to_bottom,black_90%,transparent)] sm:[mask-image:linear-gradient(to_bottom,black_65%,transparent)] lg:[mask-image:linear-gradient(to_bottom,black_90%,transparent)]">
        {/* o retrato está num bloco aria-hidden (é fundo da tarja): o alt é para a busca de imagens */}
        <Image
          id={INTRO_PORTRAIT_ID}
          src="/caio-portrait.webp"
          alt="Caio Marianni"
          fill
          preload
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 550px, 125vw"
          className="object-cover brightness-[0.85] drop-shadow-[-3px_-1px_5px_rgba(237,231,222,0.07)]"
        />
      </div>
    </div>
  );
}

export function HomePage({ reviews }: { reviews: Record<number, Review> }) {
  const { language } = useLanguage();
  const pt = language === "pt";
  const rating = useRating();
  const reviewCount = useReviewCount();
  const whatsapp = useWhatsapp();
  useIntro();
  /* nota e estrelas contam uma vez só: trocar o idioma remonta a página */
  const countRating = usePlayOnce("home-rating");

  return (
    /* `data-intro="wait"`: a intro fica parada no primeiro quadro até o retrato carregar (intro-key.ts) */
    <main data-page="home" className="theme-light flex min-h-screen flex-col bg-chrome font-inter text-ink lg:flex-row [[data-intro=wait]_&_*]:[animation-play-state:paused]">
      {/* No celular a tarja tem a altura do conteúdo: a folha pousa logo abaixo das redes sociais
          (~20% da tela num iPhone), e a ponta branca convida a rolar. */}
      <Tarja backdrop={<Portrait />}>
        {/* A tarja nunca anima na entrada: foto, nome e contatos já estão lá. Só a nota conta e as
            estrelas enchem — junto com a folha subindo no celular, depois da capa abrir no desktop. */}
        <div className="mt-56 lg:mt-auto">
          <h1 className="font-makaio text-[clamp(48px,20vw,112px)] font-black uppercase leading-[0.95] tracking-display">
            Caio
            <br />
            Marianni
            {/* a função dentro do título, para leitor de tela e busca: o nome sozinho não diz o que faço */}
            <span className="sr-only">{pt ? " — desenvolvedor fullstack e designer" : " — fullstack developer and designer"}</span>
          </h1>
          {rating && (
            /* as estrelas enchem junto com a contagem, empurradas pelo mesmo atraso da intro */
            <p className={`mt-4 text-ui [--reveal-offset:300ms] lg:[--reveal-offset:950ms] [[data-intro=off]_&]:[--reveal-offset:0ms] ${countRating ? "" : "[&_.animate-star-fill]:animate-none"}`}>
              <Link href={localePath("/reviews", language)} className={`-my-1 inline-flex items-center gap-1.5 py-1 text-chrome-ink ${ON_CHROME_LINK}`}>
                {/* Caixa de largura fixa: contando de 0.0 a 5.0 o número não empurra estrelas e clientes.
                    `tabular-nums` não resolve, a Inter carregada ignora o recurso; o valor mais largo
                    ("0.4") mede 1,66em, daí o piso de 1,7em. */}
                <strong className="inline-block min-w-[1.7em]">
                  <Score value={Number(rating.value)} still={!countRating} />
                </strong>
                <Stars count={rating.stars} shine reveal className="text-accent" />
                {reviewCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center gap-1.5 text-chrome-ink/70">
                    <UsersIcon className="h-[1.15em] w-[1.15em]" aria-hidden weight="bold" />
                    {reviewCount} {pt ? (reviewCount === 1 ? "avaliação" : "avaliações") : reviewCount === 1 ? "review" : "reviews"}
                  </span>
                )}
              </Link>
            </p>
          )}
        </div>
      </Tarja>

      {/* Fechamento revelado pela folha. No celular o botão fica de fora: o rodapé é mais baixo que a
          tela, então quando ele aparece a barra presa no pé da folha está logo acima — seriam dois
          laranjas iguais. */}
      <TarjaSheet
        /* O transform da subida cria um contexto de empilhamento e prende o z-[15] da folha dentro
           dele: sem o z aqui ela subiria por baixo da tarja (z-10) e saltaria por cima no fim. Só
           durante a intro; depois o empilhamento volta ao de sempre. */
        className="max-lg:motion-safe:relative max-lg:motion-safe:z-[15] max-lg:motion-safe:animate-faixa-rise [[data-intro=off]_&]:z-auto [[data-intro=off]_&]:animate-none"
        footer={
          <SheetFooter
            id="cta"
            title={pt ? "Tem um projeto em mente?" : "Got a project in mind?"}
            text={pt ? "Me conta a ideia pelo WhatsApp e eu volto com os próximos passos." : "Tell me the idea on WhatsApp and I'll come back with next steps."}
          >
            <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className={`${CONTACT_3D} ${ON_CHROME_FOCUS} mt-2 max-lg:hidden`}>
              {whatsapp.label}
              <WhatsAppIcon className="h-[1.1em] w-[1.1em]" aria-hidden />
            </a>
          </SheetFooter>
        }
      >
        {/* sobe atrás da capa só no desktop; no celular quem sobe é a folha inteira (intro acima) */}
        <div className="lg:motion-safe:animate-rise lg:motion-safe:[animation-delay:1020ms] [[data-intro=off]_&]:animate-none">
          <ProjectShowcase reviews={reviews} language={language} />
          <ThumbStrip language={language} />
        </div>
      </TarjaSheet>

      {/* Intro "faixa partida", só CSS: a linha laranja risca a borda da tarja,
          a capa preta se abre para a direita e revela a folha; os projetos sobem em seguida.
          Só no desktop, onde ela cobre só a folha. No celular a intro é outra, sem capa (a tarja fica
          sempre à mostra): a tarja preta abre sozinha e a folha sobe de baixo até pousar sob as redes
          sociais (animate-faixa-rise na <TarjaSheet>). Fixa e sem clique: depois de aberta fica fora da tela. Com movimento reduzido no sistema ela nem aparece.
          Uma vez por sessão e pulável com clique/tecla/rolagem: `data-intro="off"` no <html>
          esconde a capa e tira o atraso do conteúdo — ver hooks/use-intro.ts. */}
      <div
        className="pointer-events-none fixed inset-0 z-20 bg-chrome motion-reduce:hidden max-lg:hidden lg:left-[440px] lg:animate-faixa-open-x [[data-intro=off]_&]:hidden"
        aria-hidden
      >
        <div className="absolute inset-y-0 left-0 hidden w-[3px] origin-top animate-faixa-line bg-accent lg:block" />
      </div>
    </main>
  );
}

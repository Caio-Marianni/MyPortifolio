"use client";

import Link from "next/link";
import { ViewTransition, type ReactNode, type SVGProps } from "react";
import { DownloadSimpleIcon, FileArrowDownIcon } from "@phosphor-icons/react/ssr";
import { BrandedMark, LogoMark, STAR } from "@/components/ui/brand-marks";
import { LangSwitch } from "@/components/ui/switches";
import { CONTACT_3D, CV_3D, DARK_3D, FOCUS, ON_CHROME_FOCUS } from "@/components/ui/styles";
import { TarjaRelief } from "@/components/ui/tarja-relief";
import { useLanguage } from "@/contexts/language-context";
import { PROFILES, WHATSAPP_PATH } from "@/data/contact";
import { localePath } from "@/data/locale";
import { skipIntro } from "@/hooks/use-intro";
import { usePointerShift } from "@/hooks/use-pointer-shift";
import { useWhatsapp } from "@/hooks/use-whatsapp";

/* A tarja do site, compartilhada pela home e pelas avaliações: a faixa preta com o relevo,
   o cabeçalho (logo + PT/EN) e o contato no pé. O miolo e o fundo (retrato, marca) vêm de fora. */

const ICON = "h-[1.1em] w-[1.1em]";

/** Uma marca de data/contact.ts, cheia na cor do texto. `overflow="visible"`: as marcas encostam na
    borda do quadro de 24 (o WhatsApp vai a 23.94) e, numa posição de subpixel, o recorte padrão do
    SVG comia a curva da direita. */
function BrandIcon({ path, ...props }: SVGProps<SVGSVGElement> & { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" overflow="visible" {...props}>
      <path d={path} />
    </svg>
  );
}

export const WhatsAppIcon = (props: SVGProps<SVGSVGElement>) => <BrandIcon {...props} path={WHATSAPP_PATH} />;

/** O fundo grande da tarja nas páginas sem retrato (avaliações, avaliar, 404): uma forma marcada a
    ferro — a estrela, por padrão. Inclinada e cortada pela borda direita, como o retrato cortado no
    topo da home: enquadramento, não ícone centralizado. Fica atrás do conteúdo como textura.
    Acompanha o cursor pela janela inteira: desliza até 14px e gira até 5° a mais, devagar
    (`duration-700`), como placa com relevo pegando luz de outro ângulo. Sem mouse, fica parada na
    pose de sempre (14°). `will-change-transform`: camada própria, para os filtros de queimado não
    serem recalculados a cada movimento. */
export function MarkBackdrop({ path = STAR }: { path?: string }) {
  const ref = usePointerShift<HTMLSpanElement>();
  return (
    <span
      ref={ref}
      className="absolute -right-[28%] top-[4%] -z-10 h-[58%] will-change-transform transition-transform duration-700 ease-out [transform:translate(calc(var(--px,0)*14px),calc(var(--py,0)*10px))_rotate(calc(14deg+var(--px,0)*5deg))] lg:-right-[34%] lg:top-[6%] lg:h-[62%]"
      aria-hidden
    >
      <BrandedMark path={path} className="h-full w-auto" />
    </span>
  );
}

/** a tarja: relevo atrás, cabeçalho em cima, contato no pé. `backdrop` entra entre a luz rasante e
    a vinheta (é onde mora o retrato da home); `homeHref` faz do logo o caminho de volta.
    `noContact` tira contato, CV e redes do pé: no convite de avaliação a página é uma tarefa só, e
    mandar o cliente para outro lugar no meio dela é o jeito mais fácil de não receber a avaliação. */
export function Tarja({
  backdrop,
  homeHref,
  noContact,
  className = "",
  children,
}: {
  backdrop?: ReactNode;
  homeHref?: string;
  noContact?: boolean;
  /** no <aside>: a home a faz encher a tela do celular */
  className?: string;
  children?: ReactNode;
}) {
  const { language } = useLanguage();
  const pt = language === "pt";
  const whatsapp = useWhatsapp();

  return (
    /* Transição entre home e avaliações: a tarja é o mesmo elemento nas duas (`name`), então fica
       parada e só o que muda dentro dela (retrato ↔ estrela, nome ↔ placar) faz crossfade. Logo,
       PT/EN e contatos são iguais nos dois lados e o crossfade deles não aparece.
       `default="none"`: sem isso ela animaria em qualquer transição da página. */
    <ViewTransition name="tarja" share="tarja" default="none">
      {/* max-lg:sticky: no celular a tarja fica presa no topo e só a folha (z-[15]) rola por cima dela */}
      <aside className={`relative isolate z-10 flex shrink-0 flex-col gap-6 overflow-hidden bg-chrome px-5 py-6 text-chrome-ink max-lg:sticky max-lg:top-0 max-lg:pb-12 shadow-[0_10px_24px_rgba(0,0,0,0.25)] lg:sticky lg:top-0 lg:h-screen lg:w-[440px] lg:gap-7 lg:px-12 lg:py-10 lg:shadow-[12px_0_28px_rgba(0,0,0,0.22)] ${className}`}>
        <TarjaRelief backdrop={backdrop} />

        <div className="flex items-center justify-between text-meta">
          {homeHref ? (
            <Link href={localePath(homeHref, language)} onClick={skipIntro} aria-label={pt ? "Início" : "Home"} className={`h-8 w-8 ${ON_CHROME_FOCUS}`}>
              <LogoMark />
            </Link>
          ) : (
            <span className="h-8 w-8">
              <LogoMark />
            </span>
          )}
          <LangSwitch />
        </div>

        {children}

        {!noContact && (
        /* logo abaixo do conteúdo, sem descer pro pé: na home do celular a tarja enche a tela e, em
           tela alta, as redes ficavam longe do nome e da nota. A sobra fica embaixo delas. */
        <div className="flex flex-col gap-3.5 border-t border-chrome-ink/15 pt-5">
          {/* no celular os dois botões descem para a barra presa no pé da folha (TarjaSheet) */}
          <div className="flex items-center gap-3 pb-3 max-lg:hidden">
            <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className={`${CONTACT_3D} ${ON_CHROME_FOCUS} flex-1 whitespace-nowrap`}>
              {whatsapp.label}
              <WhatsAppIcon className={ICON} aria-hidden />
            </a>
            {/* um arquivo só, no idioma em que a pessoa já está lendo */}
            <a href={`/cv/caio-marianni-${language}.pdf`} download className={`${CV_3D} ${ON_CHROME_FOCUS}`}>
              CV
              <DownloadSimpleIcon className={ICON} aria-hidden weight="bold" />
            </a>
          </div>
          <div className="flex flex-col gap-3">
            {/* Na coluna do desktop os ícones preenchem a largura. Com a tarja no topo: no celular ficam
              centrados, no meio da tela; do sm ao lg, largura cheia, iam ficar soltos de ponta a
              ponta, então se juntam à esquerda, alinhados ao nome. */}
            <nav aria-label={pt ? "Redes" : "Profiles"} className="-mx-2.5 flex items-center justify-center gap-1 sm:justify-start lg:justify-between lg:gap-0">
              {PROFILES.map(({ label, href, path }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-chrome-ink/70 transition-colors hover:bg-chrome-ink/10 hover:text-chrome-ink ${ON_CHROME_FOCUS}`}
                >
                  <BrandIcon path={path} className="h-[18px] w-[18px]" aria-hidden />
                </a>
              ))}
            </nav>
            <span className="text-center font-mono text-meta tracking-[0.06em] text-chrome-ink/55 sm:text-left lg:text-center">
              {pt ? "Brasil-GO · desde 2022" : "Brazil-GO · since 2022"} ·{" "}
              <Link href={localePath("/privacidade", language)} className={`underline-offset-2 hover:text-chrome-ink hover:underline ${ON_CHROME_FOCUS}`}>
                {pt ? "Privacidade" : "Privacy"}
              </Link>
            </span>
          </div>
        </div>
        )}
      </aside>
    </ViewTransition>
  );
}

/** O rodapé escuro que a folha revela no fim da rolagem (prop `footer` da TarjaSheet): a hachura e
    o grão da tarja, um brilho laranja subindo do pé e o conteúdo centrado. Fechamento de página —
    quem chegou ao fim é quem está mais perto de agir. O título vai em `title`, na Makaio. */
export function SheetFooter({ id, title, text, children }: { id: string; title: string; text: string; children?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden px-6 py-20 text-chrome-ink lg:px-14 lg:py-28">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(-52deg,rgb(var(--chrome-ink)/0.025)_0_1px,transparent_1px_7px)]"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_100%,rgb(var(--accent)/0.16),transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/assets/images/noise.webp')] opacity-[0.14] mix-blend-screen" aria-hidden />
      <div className="flex flex-col items-center gap-6 text-center">
        <h2 id={id} className="font-makaio text-[clamp(34px,5vw,64px)] font-black uppercase leading-[0.95] tracking-display">
          {title}
        </h2>
        <p className="max-w-[44ch] text-body text-chrome-ink/70">{text}</p>
        {children}
      </div>
    </section>
  );
}

/** A folha branca ao lado da tarja; no celular o contato fica preso no pé da tela.
    `footer`: rodapé escuro revelado pela folha. Ele fica preso ao pé da tela (sticky) o tempo todo,
    por baixo da folha, que está numa camada acima; no fim da rolagem a folha sobe e o descobre,
    como uma cortina. A folha ganha cantos arredondados e sombra embaixo para ler como peça por cima.
    Tem que caber na altura da tela, senão a parte de cima dele nunca aparece.
    `noContact`: sem a barra de contato do celular, pelo mesmo motivo da tarja. */
export function TarjaSheet({
  children,
  footer,
  noContact,
  className = "",
}: {
  children: ReactNode;
  footer?: ReactNode;
  noContact?: boolean;
  /** na peça inteira (folha, barra e rodapé): a intro do celular da home a faz subir */
  className?: string;
}) {
  const { language } = useLanguage();
  const whatsapp = useWhatsapp();

  return (
    /* é a tarja que faz sombra nela, para baixo no celular e para a direita no desktop */
    /* Na troca de página a folha antiga some rápido e a nova sobe, enquanto a tarja fica parada.
       Classes em globals.css (".sheet-*"). Na troca de idioma (tipo "lang", LangSwitch) não: é a
       mesma página, e a cortina só faria o texto piscar. */
    <ViewTransition enter={{ lang: "none", default: "sheet-in" }} exit={{ lang: "none", default: "sheet-out" }} default="none">
      <div className={`flex min-w-0 flex-1 flex-col ${className}`}>
        {/* No celular a folha sobe 24px sobre a tarja, com os cantos de cima arredondados (o pb-12 da
          tarja deixa a folga): na primeira tela ela já aparece como uma peça por cima, convidando a
          rolar, e repete o gesto do rodapé revelado. Lá ela precisa ficar acima da tarja (z-[15]).
          z-[5] no desktop: acima do rodapé (z-0) e abaixo da tarja (z-10), que faz sombra na folha.
          `overflow-clip` e não `hidden`: recorta a barra do celular no canto arredondado sem virar
          contêiner de rolagem — com `hidden` a barra sticky parava de grudar. */}
        <div
          className={`relative z-[5] flex flex-1 flex-col bg-white px-5 py-6 max-lg:z-[15] max-lg:-mt-6 max-lg:rounded-t-[28px] lg:px-14 lg:py-10 ${
            footer ? "overflow-clip rounded-b-[28px] shadow-[0_28px_40px_-16px_rgb(0_0_0/0.55)] lg:pb-16" : ""
          }`}
        >
          {children}
          {/* Contato e CV dividem a barra; o CV vira só o ícone para o contato continuar sendo o botão
          principal. Barra de verdade, não botões soltos: fundo translúcido com blur e fio no topo,
          de borda a borda (as margens negativas desfazem o padding da folha) e com folga para a
          área segura do iPhone. O conteúdo passa por baixo da barra, não por baixo dos botões. */}
          {!noContact && (
          <div className="sticky bottom-0 z-20 -mx-5 -mb-6 mt-8 flex gap-3 border-t border-ink/10 bg-white/85 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
            <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className={`${CONTACT_3D} ${FOCUS} flex-1`}>
              {whatsapp.label}
              <WhatsAppIcon className={ICON} aria-hidden />
            </a>
            <a
              href={`/cv/caio-marianni-${language}.pdf`}
              download
              aria-label={language === "pt" ? "Baixar CV" : "Download CV"}
              title="CV"
              className={`${DARK_3D} ${FOCUS} w-[52px] shrink-0 !px-0`}
            >
              <FileArrowDownIcon className="h-5 w-5" aria-hidden weight="bold" />
            </a>
          </div>
          )}
        </div>
        {/* no celular a tarja presa no topo (z-10) cobriria o rodapé: ele sobe para entre ela e a folha,
            com fundo próprio (no desktop o preto vem do <main> atrás) */}
        {footer && <div className="sticky bottom-0 z-0 max-lg:z-[12] max-lg:bg-chrome">{footer}</div>}
      </div>
    </ViewTransition>
  );
}

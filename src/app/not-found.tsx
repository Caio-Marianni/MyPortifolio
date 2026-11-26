"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import { MONOGRAM, RATING_FONT } from "@/components/ui/brand-marks";
import { DARK_3D, FOCUS } from "@/components/ui/styles";
import { MarkBackdrop, Tarja, TarjaSheet } from "@/components/site/tarja";
import { PathnameProvider } from "@/contexts/language-context";
import { languageOf, localePath } from "@/data/locale";

const noop = () => () => {};

/* A 404 no site: a tarja com o monograma marcado a ferro e o número grande, a folha com o recado
   e o caminho de volta. Mora dentro do layout raiz, então tem idioma e o PT/EN da tarja funciona.
   O HTML dela é gerado uma vez só, como "/_not-found" (PT), e servido em qualquer endereço que não
   existe: até hidratar ela finge esse caminho, para o cliente bater com o servidor, e depois passa a
   URL de verdade — /en/qualquer-coisa vira inglês. Renderizar a 404 na hora acertaria já no
   servidor, mas cada robô tentando /en/wp-admin viraria uma consulta ao banco (o layout lê a nota). */
export default function NotFound() {
  const url = usePathname();
  /* false no servidor e durante a hidratação, true dali em diante */
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const pathname = hydrated ? url : "/_not-found";
  const language = languageOf(pathname);
  const pt = language === "pt";

  return (
    <PathnameProvider value={pathname}>
    <main data-page="404" className="theme-light flex min-h-screen flex-col bg-chrome font-inter text-ink lg:flex-row">
      <Tarja homeHref="/" backdrop={<MarkBackdrop path={MONOGRAM} />}>
        {/* o número no corpo do placar das avaliações: preenche a largura útil da tarja */}
        <p className={`${RATING_FONT} mt-40 text-[min(calc((100vw-40px)/1.6),200px)] font-bold leading-[0.8] tracking-[-0.04em] lg:mt-auto lg:text-[200px]`} aria-hidden>
          404
        </p>
      </Tarja>

      <TarjaSheet>
        <section className="flex max-w-[52ch] flex-col items-start gap-4 lg:my-auto">
          <h1 className={`${RATING_FONT} text-[clamp(32px,4vw,44px)] font-bold uppercase leading-none`}>{pt ? "Página não encontrada" : "Page not found"}</h1>
          <p className="text-body leading-relaxed text-ink/70">
            {pt ? "A página que você procura não existe ou foi removida." : "The page you're looking for doesn't exist or was removed."}
          </p>
          <Link href={localePath("/", language)} className={`${DARK_3D} ${FOCUS} mt-4`}>
            <ArrowLeftIcon className="h-[1.1em] w-[1.1em]" aria-hidden weight="bold" />
            {pt ? "Voltar ao início" : "Back to home"}
          </Link>
        </section>
      </TarjaSheet>
    </main>
    </PathnameProvider>
  );
}

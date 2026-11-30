"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { FileTextIcon, KeyIcon, WalletIcon } from "@phosphor-icons/react/ssr";
import { SHEET_TABS, sheetTab, tabHref, type SheetTab } from "@/components/admin/clients/tabs";
import { SlidingBar, tabLinkClass } from "@/components/admin/sliding-bar";
import { useSlidingBar } from "@/hooks/use-sliding-bar";

/* As abas da ficha do cliente. O servidor já manda as três montadas (`panels`) — os dados de
   todas vêm na mesma visita, que as contagens das abas precisam deles —, e trocar de aba só troca
   qual aparece, aqui no navegador: instantâneo, sem ida ao servidor nem ao banco. A URL acompanha
   (`?aba=`, pelo `history.pushState`, que o Next sincroniza com o `useSearchParams`), então F5,
   voltar e link direto para a aba continuam valendo.

   A barra laranja embaixo da aba atual desliza até a aba clicada (useSlidingBar), a mesma das
   abas de filtro das listas (ListTabs). */

const TAB: Record<SheetTab, { label: string; icon: PhosphorIcon }> = {
  financeiro: { label: "Financeiro", icon: WalletIcon },
  contas: { label: "Contas e acessos", icon: KeyIcon },
  documentos: { label: "Documentos", icon: FileTextIcon },
};

/** A aba que a URL diz agora — depois de um clique numa aba, é a nova. */
function useUrlTab(): SheetTab {
  return sheetTab(Object.fromEntries(useSearchParams().entries()));
}

/** Link que abre uma janela da ficha (Editar, Excluir cliente) a partir da aba em que você está:
    a janela fecha de volta nela. O endereço sai da URL atual, não da que o servidor viu — a aba
    pode ter trocado aqui no navegador desde então. */
export function TabLink({ page, query, className, children }: { page: string; query: string; className: string; children: ReactNode }) {
  const here = tabHref(page, useUrlTab());
  return (
    <Link href={`${here}${here.includes("?") ? "&" : "?"}${query}`} scroll={false} className={className}>
      {children}
    </Link>
  );
}

export function SheetTabs({
  page,
  info,
  panels,
}: {
  page: string;
  /** ao lado do nome: a contagem e o ponto vermelho de "precisa de você" */
  info: Partial<Record<SheetTab, { count?: string; alert?: boolean }>>;
  /** o conteúdo de cada aba, montado no servidor */
  panels: Record<SheetTab, ReactNode>;
}) {
  const fromUrl = useUrlTab();
  const [selected, setSelected] = useState(fromUrl);
  const { linkRef, ...slide } = useSlidingBar(selected);

  /* a URL mudou por fora (voltar do navegador, action que voltou noutra aba): segue ela */
  useEffect(() => setSelected(fromUrl), [fromUrl]);

  /* clique comum troca aqui mesmo; com Ctrl/⌘/Shift ou botão do meio, o navegador abre o link
     como sempre (outra aba, outra janela) */
  const choose = (tab: SheetTab) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (tab === selected) return;
    setSelected(tab);
    window.history.pushState(null, "", tabHref(page, tab));
  };

  return (
    <>
      <nav aria-label="Abas da ficha" className="sticky top-0 z-20 mb-6 flex gap-1 overflow-x-auto border-b border-ink/10 bg-sheet/95 backdrop-blur">
        {SHEET_TABS.map((tab) => {
          const { label, icon: Icon } = TAB[tab];
          const active = tab === selected;
          const extra = info[tab];
          return (
            <a
              key={tab}
              ref={linkRef(tab)}
              href={tabHref(page, tab)}
              onClick={choose(tab)}
              aria-current={active ? "page" : undefined}
              className={tabLinkClass(active, slide.bar)}
            >
              <Icon className="h-4 w-4" aria-hidden weight="bold" />
              {label}
              {extra?.count && <span className="font-mono text-meta font-normal text-ink/45">{extra.count}</span>}
              {extra?.alert && (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden />
                  <span className="sr-only">(precisa de atenção)</span>
                </>
              )}
            </a>
          );
        })}
        <SlidingBar {...slide} />
      </nav>

      {/* as três abas na página; só a escolhida aparece */}
      {SHEET_TABS.map((tab) => (
        <div key={tab} hidden={tab !== selected}>
          {panels[tab]}
        </div>
      ))}
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SlidingBar, tabLinkClass } from "@/components/admin/sliding-bar";
import { NUM } from "@/components/ui/styles";
import { useSlidingBar } from "@/hooks/use-sliding-bar";

/** Abas de filtro de uma lista do painel (`?ver=`), à vista em vez de escondidas num menu: o
    número de cada uma já diz onde está o trabalho. Links de verdade — o servidor devolve a lista
    filtrada, e F5 e voltar mantêm o filtro. `alert` marca a aba que pede você. `base` pode já
    trazer query (o mês dos relatórios): o filtro entra junto.

    A barra laranja desliza até a aba clicada na hora do clique, antes da lista nova chegar
    (useSlidingBar). Mesma barra das abas da ficha (SheetTabs). */
export function ListTabs({
  base,
  param = "ver",
  current,
  options,
}: {
  base: string;
  param?: string;
  current: string;
  options: { value: string; label: string; count: number; alert?: boolean }[];
}) {
  const [selected, setSelected] = useState(current);
  const { linkRef, ...slide } = useSlidingBar(selected);

  /* a URL mudou por fora (voltar do navegador): segue ela */
  useEffect(() => setSelected(current), [current]);

  return (
    <nav aria-label="Filtro da lista" className="relative flex shrink-0 gap-1 overflow-x-auto">
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink/10" />
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Link
            key={option.value}
            ref={linkRef(option.value)}
            href={`${base}${base.includes("?") ? "&" : "?"}${param}=${option.value}`}
            scroll={false}
            onClick={() => setSelected(option.value)}
            aria-current={active ? "page" : undefined}
            className={tabLinkClass(active, slide.bar)}
          >
            {option.label}
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none ${NUM} ${
                option.alert && option.count > 0 ? "bg-danger text-surface" : "bg-ink/[0.07] text-ink/55"
              }`}
            >
              {option.count}
            </span>
          </Link>
        );
      })}
      <SlidingBar {...slide} />
    </nav>
  );
}

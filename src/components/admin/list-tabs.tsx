"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { NUM, ROW_FOCUS } from "@/components/ui/styles";

/** Abas de filtro de uma lista do painel (`?ver=`), à vista em vez de escondidas num menu: o
    número de cada uma já diz onde está o trabalho. Links de verdade — o servidor devolve a lista
    filtrada, e F5 e voltar mantêm o filtro. `alert` marca a aba que pede você. `base` pode já
    trazer query (o mês dos relatórios): o filtro entra junto.

    A barra laranja é uma peça só que desliza até a aba clicada, na hora do clique (antes da
    lista nova chegar). Ela e o fio cinza da base são do mesmo `bottom-0`, então a barra cai em
    cima do fio, não um pixel acima. Antes de medir (primeiro paint, do servidor) a aba atual pinta
    o próprio sublinhado no mesmo lugar. Mesma ideia das abas da ficha (SheetTabs). */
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
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  const [sliding, setSliding] = useState(false);
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});

  /* a URL mudou por fora (voltar do navegador): segue ela */
  useEffect(() => setSelected(current), [current]);

  useLayoutEffect(() => {
    const measure = () => {
      const link = links.current[selected];
      if (link) setBar({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [selected]);

  /* liga a transição só com a barra já no lugar, senão ela entraria deslizando do canto */
  useEffect(() => {
    if (bar && !sliding) setSliding(true);
  }, [bar, sliding]);

  return (
    <nav aria-label="Filtro da lista" className="relative flex shrink-0 gap-1 overflow-x-auto">
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink/10" />
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Link
            key={option.value}
            ref={(element) => {
              links.current[option.value] = element;
            }}
            href={`${base}${base.includes("?") ? "&" : "?"}${param}=${option.value}`}
            scroll={false}
            onClick={() => setSelected(option.value)}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-3 text-ui transition-colors duration-200 ${ROW_FOCUS} ${
              active ? "font-semibold text-ink" : "text-ink/55 hover:text-ink"
            } ${active && !bar ? "shadow-[inset_0_-2px_0_rgb(var(--accent))]" : ""}`}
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
      {bar && (
        <span
          aria-hidden
          className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-accent ${
            sliding ? "transition-[transform,width] duration-200 ease-out motion-reduce:transition-none" : ""
          }`}
          /* posição e largura só existem depois de medir o link: não há classe pronta pra elas */
          style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
        />
      )}
    </nav>
  );
}

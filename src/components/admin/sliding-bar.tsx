import { ROW_FOCUS } from "@/components/ui/styles";
import type { BarBox } from "@/hooks/use-sliding-bar";

/* As peças visuais das abas com barra deslizante (useSlidingBar): o link de cada aba e a barra.
   Ela e o fio cinza da base são do mesmo `bottom-0`, então a barra cai em cima do fio. */

/** O link de uma aba. Sem a barra medida (`bar` null), a aba atual pinta o próprio sublinhado. */
export const tabLinkClass = (active: boolean, bar: BarBox | null) =>
  `flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-3 text-ui transition-colors duration-200 ${ROW_FOCUS} ${
    active ? "font-semibold text-ink" : "text-ink/55 hover:text-ink"
  } ${active && !bar ? "shadow-[inset_0_-2px_0_rgb(var(--accent))]" : ""}`;

export function SlidingBar({ bar, sliding }: { bar: BarBox | null; sliding: boolean }) {
  if (!bar) return null;
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-accent ${
        sliding ? "transition-[transform,width] duration-200 ease-out motion-reduce:transition-none" : ""
      }`}
      /* posição e largura só existem depois de medir o link: não há classe pronta pra elas */
      style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
    />
  );
}

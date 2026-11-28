import type { ReactNode } from "react";
import { NUM, rowIn } from "@/components/ui/styles";
import { br, relativeDays } from "@/services/dates";
import type { ScoreItem } from "@/services/scoreboard";

/** O anel da meta da semana com o ícone no meio. `progress` de 0 a 1 (passa de 1 e fica cheio).
    Enche de zero ao abrir a tela (`animate-ring-fill`): a animação só tem o começo, e o fim é o
    `strokeDasharray` do próprio círculo. */
function Ring({ progress, tone, children }: { progress: number; tone: string; children: ReactNode }) {
  const pct = Math.min(Math.max(progress, 0), 1) * 100;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-ink/10" />
        {/* sem progresso não desenha: a ponta redonda deixaria um ponto no anel vazio */}
        {pct > 0 && (
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${pct} 100`}
            className={`animate-ring-fill motion-reduce:animate-none ${tone}`}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-ink/70">{children}</span>
    </div>
  );
}

/** Uma área do placar, numa coluna: em cima o cartão com o anel, o título, a porcentagem da meta e
    o resumo; embaixo, sem caixa, o que aconteceu na semana — a mesma lista das outras telas. */
export function ScoreArea({
  icon,
  title,
  summary,
  progress,
  tone,
  items,
  today,
  empty,
  renderValue,
}: {
  icon: ReactNode;
  title: string;
  summary: string;
  progress: number;
  /** a cor do anel, uma classe `stroke-*` */
  tone: string;
  items: ScoreItem[];
  today: string;
  empty: string;
  /** o número do lado direito da linha (o valor do gasto) */
  renderValue?: (item: ScoreItem) => ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col">
      <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-paper p-5">
        <Ring progress={progress} tone={tone}>
          {icon}
        </Ring>
        <div className="min-w-0">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink/55">{title}</h2>
          <p className={`${NUM} mt-1 text-[26px] font-bold leading-none tracking-[-0.01em]`}>{Math.round(progress * 100)}%</p>
          <p className={`${NUM} mt-2 text-meta text-ink/60`}>{summary}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-ui text-ink/50">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item, i) => (
            <li key={i} className={`flex items-baseline gap-3 px-1 py-2.5 text-ui ${rowIn(i)}`}>
              <span className="min-w-0 flex-1 truncate">
                {item.title}
                {item.detail && <span className="text-ink/55"> · {item.detail}</span>}
              </span>
              {renderValue?.(item)}
              <time dateTime={item.day} title={br(item.day)} className={`${NUM} shrink-0 text-right text-meta text-ink/55`}>
                {relativeDays(item.day, today)}
                {item.time && ` ${item.time}`}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import type { ReactNode } from "react";
import { CARD, CARD_TITLE, NUM } from "@/components/ui/styles";
import { br, relativeDays } from "@/services/dates";
import type { ScoreItem } from "@/services/scoreboard";

/** O anel da meta da semana com o ícone no meio. `progress` de 0 a 1 (passa de 1 e fica cheio). */
function Ring({ progress, tone, children }: { progress: number; tone: string; children: ReactNode }) {
  const pct = Math.min(Math.max(progress, 0), 1) * 100;
  return (
    <div className="relative h-16 w-16 shrink-0 md:h-20 md:w-20">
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
            className={`transition-[stroke-dasharray] duration-700 ${tone}`}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-ink/70">{children}</span>
    </div>
  );
}

/** Uma área do placar: anel à esquerda; título, o resumo da semana e o que aconteceu, à direita. */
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
    <section className={`${CARD} flex gap-4 md:gap-6`}>
      <Ring progress={progress} tone={tone}>
        {icon}
      </Ring>
      <div className="min-w-0 flex-1">
        <h2 className={CARD_TITLE}>{title}</h2>
        <p className={`${NUM} mt-1 font-mono text-meta text-ink/65`}>{summary}</p>
        {items.length === 0 ? (
          <p className="mt-3 text-ui text-ink/50">{empty}</p>
        ) : (
          <ul className="mt-2 divide-y divide-ink/10">
            {items.map((item, i) => (
              <li key={i} className="flex items-baseline gap-3 py-2 text-ui">
                <span className="min-w-0 flex-1 truncate">
                  {item.title}
                  {item.detail && <span className="text-ink/55"> · {item.detail}</span>}
                </span>
                {renderValue?.(item)}
                <time dateTime={item.day} title={br(item.day)} className={`${NUM} w-[92px] shrink-0 text-right text-meta text-ink/55`}>
                  {relativeDays(item.day, today)}
                  {item.time && ` ${item.time}`}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

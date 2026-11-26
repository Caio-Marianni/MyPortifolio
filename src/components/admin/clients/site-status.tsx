import type { SiteState } from "@/services/monitor";

/* O que o monitor (services/monitor.ts) viu do site: ponto + texto, nunca só a cor. Sem estado
   (site não monitorado, primeira checagem pendente, `next dev`) não mostra nada. */

const time = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function SiteStatus({ state }: { state: SiteState | undefined }) {
  if (!state) return null;
  const down = !state.up;
  return (
    <span className={`inline-flex items-center gap-1.5 text-meta ${down ? "font-semibold text-danger" : "text-ink/55"}`} title={state.detail}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${down ? "bg-danger" : "bg-fill"}`} aria-hidden />
      {down ? `Fora do ar desde ${time(state.since)}${state.detail ? ` · ${state.detail}` : ""}` : "No ar"}
    </span>
  );
}

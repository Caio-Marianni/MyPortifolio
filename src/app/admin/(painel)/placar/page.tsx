import type { Metadata } from "next";
import { BarbellIcon, BriefcaseIcon, TrophyIcon, WalletIcon } from "@phosphor-icons/react/ssr";
import { PageHeader } from "@/components/admin/page-header";
import { ScoreArea } from "@/components/admin/score-area";
import { NUM } from "@/components/ui/styles";
import { FormError } from "@/components/ui/form-error";
import { br, todayInBrazil } from "@/services/dates";
import { brl } from "@/services/money";
import { GOALS, getScoreboard } from "@/services/scoreboard";
import { requireAdmin } from "@/services/admin-session";

/* Placar da semana: Saúde, Trabalho e Dinheiro, cada um com o anel da meta e o que aconteceu.
   Nada se marca aqui — Saúde e Dinheiro chegam do celular (/api/eventos), Trabalho é o painel. */
export const metadata: Metadata = { title: "Placar" };

const ICON = "h-7 w-7";

/** Gasto: o anel enche conforme gasta, e esquenta perto do teto. */
const moneyTone = (ratio: number) => (ratio >= 1 ? "stroke-danger" : ratio >= 0.8 ? "stroke-accent" : "stroke-ink/55");

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function PlacarPage() {
  await requireAdmin();
  const today = todayInBrazil();

  const data = await getScoreboard(today).catch((error: unknown) => {
    console.error("[admin] falha ao montar o placar:", error);
    return null;
  });

  if (!data) {
    return (
      <>
        <PageHeader icon={TrophyIcon} title="Placar" />
        <FormError message="Não consegui ler o banco. A tabela do placar foi criada? Rode `npm run migrate`." />
      </>
    );
  }

  const { health, work, money } = data;
  const spentRatio = money.spent / GOALS.spendingCap;
  /* metas batidas até agora: treinos e entregas chegaram lá; o gasto ainda está abaixo do teto */
  const met = [health.workouts >= GOALS.workouts, work.count >= GOALS.work, spentRatio < 1].filter(Boolean).length;

  return (
    <>
      <PageHeader icon={TrophyIcon} title="Placar" description={`Semana de ${br(data.weekStart).slice(0, 5)} · ${met} de 3 metas em dia`} />

      {/* três colunas lado a lado no desktop: a semana inteira cabe numa olhada */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <ScoreArea
          icon={<BarbellIcon className={ICON} weight="bold" aria-hidden />}
          title="Saúde"
          summary={`${health.workouts}/${GOALS.workouts} treinos · ${health.steps.toLocaleString("pt-BR")} de ${GOALS.steps.toLocaleString("pt-BR")} passos`}
          progress={health.workouts / GOALS.workouts}
          tone="stroke-add"
          items={health.items}
          today={today}
          empty="Nenhum treino nem passos esta semana."
        />
        <ScoreArea
          icon={<BriefcaseIcon className={ICON} weight="bold" aria-hidden />}
          title="Trabalho"
          summary={`${plural(work.count, "entrega", "entregas")} de ${GOALS.work}`}
          progress={work.count / GOALS.work}
          tone="stroke-add"
          items={work.items}
          today={today}
          empty="Nada entregue, recebido ou assinado esta semana."
        />
        <ScoreArea
          icon={<WalletIcon className={ICON} weight="bold" aria-hidden />}
          title="Dinheiro"
          summary={`${brl(money.spent)} de ${brl(GOALS.spendingCap)}`}
          progress={spentRatio}
          tone={moneyTone(spentRatio)}
          items={money.items}
          today={today}
          empty="Nenhum gasto registrado esta semana."
          renderValue={(item) => <span className={`${NUM} shrink-0 text-ink/70`}>{brl(item.cents ?? 0)}</span>}
        />
      </div>
    </>
  );
}

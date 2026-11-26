/* caminho relativo com extensão: o `npm run check` roda isto no node puro */
import { db } from "./db.ts";

/* Placar da semana (segunda a domingo, em Goiânia): Saúde e Dinheiro vêm do celular por
   /api/eventos; Trabalho sai do que o painel já registra — pagamento recebido, projeto entregue,
   documento assinado, relatório enviado. Nada é marcado à mão aqui. */

/** ponytail: metas fixas no código; viram editáveis no painel quando a tela de metas existir. */
export const GOALS = {
  /** dias com treino na semana */
  workouts: 4,
  steps: 50_000,
  /** entregas de trabalho na semana */
  work: 5,
  /** teto de gasto da semana, em centavos */
  spendingCap: 40_000,
} as const;

export const EVENT_KINDS = ["treino", "passos", "gasto"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export interface NewEvent {
  kind: EventKind;
  /** minutos (treino, null = não mediu), passos do dia ou centavos (gasto) */
  amount: number | null;
  label: string | null;
  raw: string | null;
}

const isInt = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** O corpo do POST em /api/eventos: `{ "tipo": "gasto", "valor": 45.9, "descricao": "IFOOD" }`.
    Gasto em reais (número), treino em minutos (opcional), passos como o total do dia. */
export function readEvent(body: unknown): { event: NewEvent } | { error: string } {
  if (typeof body !== "object" || body === null) return { error: 'Mande um JSON: { "tipo": "...", "valor": ... }.' };
  const { tipo, valor, descricao, texto } = body as Record<string, unknown>;
  if (!EVENT_KINDS.includes(tipo as EventKind)) return { error: `"tipo" precisa ser um destes: ${EVENT_KINDS.join(", ")}.` };
  const kind = tipo as EventKind;

  let amount: number | null;
  if (kind === "gasto") {
    /* teto de R$ 100 mil: acima disso é erro de digitação ou de leitura, não um gasto */
    if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0 || valor > 100_000) {
      return { error: '"valor" do gasto precisa ser um número em reais maior que zero, como 45.9.' };
    }
    amount = Math.round(valor * 100);
  } else if (kind === "passos") {
    if (!isInt(valor, 0, 200_000)) return { error: '"valor" dos passos precisa ser o total do dia, um inteiro.' };
    amount = valor;
  } else {
    if (valor !== undefined && valor !== null && !isInt(valor, 1, 600)) return { error: '"valor" do treino é a duração em minutos (1 a 600).' };
    amount = (valor as number | null | undefined) ?? null;
  }

  const text = (value: unknown, max: number) => (typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null);
  return { event: { kind, amount, label: text(descricao, 120), raw: text(texto, 2000) } };
}

export async function saveEvent(event: NewEvent): Promise<number> {
  const [row] = (await db()`
    insert into life_events (kind, amount, label, raw)
    values (${event.kind}, ${event.amount}, ${event.label}, ${event.raw})
    returning id
  `) as { id: number }[];
  return row.id;
}

/** A segunda-feira da semana de `today` ("YYYY-MM-DD"). */
export function weekStart(today: string): string {
  const date = new Date(`${today}T00:00:00Z`);
  const back = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - back * 86_400_000).toISOString().slice(0, 10);
}

/** Uma linha da lista de uma área. `day` é "YYYY-MM-DD"; `time` "HH:MM" quando o evento tem hora. */
export interface ScoreItem {
  title: string;
  detail: string | null;
  day: string;
  time: string | null;
  /** valor do gasto, em centavos */
  cents?: number;
}

export interface EventRow {
  kind: string;
  amount: number | null;
  label: string | null;
  day: string;
  time: string;
}

export interface Scoreboard {
  weekStart: string;
  health: { workouts: number; steps: number; items: ScoreItem[] };
  work: { count: number; items: ScoreItem[] };
  money: { spent: number; items: ScoreItem[] };
}

/** Os eventos do celular (mais novos primeiro) viram as duas áreas. Treino conta por dia — dois
    toques no mesmo dia não viram dois treinos. Passos chegam como o total do dia, várias vezes:
    vale o maior de cada dia. */
export function summarizeEvents(rows: EventRow[]): Pick<Scoreboard, "health" | "money"> {
  const workoutDays = new Set<string>();
  const stepsByDay = new Map<string, number>();
  const health: ScoreItem[] = [];
  const money: ScoreItem[] = [];
  let spent = 0;

  for (const row of rows) {
    if (row.kind === "treino") {
      workoutDays.add(row.day);
      health.push({ title: "Treino", detail: row.amount ? `${row.amount} min` : null, day: row.day, time: row.time });
    } else if (row.kind === "passos") {
      stepsByDay.set(row.day, Math.max(stepsByDay.get(row.day) ?? 0, row.amount ?? 0));
    } else if (row.kind === "gasto") {
      spent += row.amount ?? 0;
      money.push({ title: row.label ?? "Gasto", detail: null, day: row.day, time: row.time, cents: row.amount ?? 0 });
    }
  }

  for (const [day, steps] of stepsByDay) health.push({ title: `${steps.toLocaleString("pt-BR")} passos`, detail: null, day, time: null });
  /* passos entram por último no laço: reordena pelo dia, mais novo em cima */
  health.sort((a, b) => b.day.localeCompare(a.day) || (b.time ?? "").localeCompare(a.time ?? ""));

  return {
    health: { workouts: workoutDays.size, steps: [...stepsByDay.values()].reduce((sum, n) => sum + n, 0), items: health },
    money: { spent, items: money },
  };
}

const LOCAL = "at time zone 'America/Sao_Paulo'";

export async function getScoreboard(today: string): Promise<Scoreboard> {
  const sql = db();
  const start = weekStart(today);

  const [events, work] = await Promise.all([
    sql.query(
      `select kind, amount, label,
              to_char(happened_at ${LOCAL}, 'YYYY-MM-DD') as day, to_char(happened_at ${LOCAL}, 'HH24:MI') as time
       from life_events
       where happened_at >= $1::date::timestamp ${LOCAL}
       order by happened_at desc`,
      [start],
    ),
    sql.query(
      `select * from (
         select 'Pagamento recebido' as title, c.name as detail, to_char(pay.paid_on, 'YYYY-MM-DD') as day
         from payments pay
         left join plans pl on pl.id = pay.plan_id
         left join projects pr on pr.id = pay.project_id
         join clients c on c.id = coalesce(pl.client_id, pr.client_id)
         where pay.paid_on >= $1::date
         union all
         select 'Projeto entregue', c.name || ' · ' || pr.title, to_char(pr.delivered_on, 'YYYY-MM-DD')
         from projects pr join clients c on c.id = pr.client_id
         where pr.delivered_on >= $1::date
         union all
         select case d.kind when 'contract' then 'Contrato assinado' else 'Proposta aceita' end,
                c.name, to_char(d.signed_on, 'YYYY-MM-DD')
         from documents d join clients c on c.id = d.client_id
         where d.status = 'signed' and d.signed_on >= $1::date
         union all
         select 'Relatório enviado', c.name, to_char(r.sent_on, 'YYYY-MM-DD')
         from reports r join plans pl on pl.id = r.plan_id join clients c on c.id = pl.client_id
         where r.sent_on >= $1::date
       ) w
       order by day desc`,
      [start],
    ),
  ]);

  const workItems = (work as Omit<ScoreItem, "time">[]).map((item) => ({ ...item, time: null }));
  return { weekStart: start, ...summarizeEvents(events as EventRow[]), work: { count: workItems.length, items: workItems } };
}

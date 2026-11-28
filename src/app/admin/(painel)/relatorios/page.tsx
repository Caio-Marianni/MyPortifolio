import type { Metadata } from "next";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon, ChartBarIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/admin/badge";
import { FormError } from "@/components/admin/fields";
import { ListTabs } from "@/components/admin/list-tabs";
import { PageHeader } from "@/components/admin/page-header";
import { BUTTON, BUTTON_SOLID, ICON_BUTTON, NUM, TABLE_HEAD, rowIn } from "@/components/ui/styles";
import { requireAdmin } from "@/services/admin-session";
import { br, monthLabel, previousMonth, todayInBrazil } from "@/services/dates";
import { listQueue, readMonth, reportMonth, type QueueItem } from "@/services/reports";
import { generate } from "./actions";

/* Os relatórios de um mês: um por plano ativo que inclui relatório. O padrão é o mês que acabou
   de fechar — e os números dele só fecham no dia 3, quando o lembrete toca.
   Mesmo arranjo de Clientes e Documentos: abas logo abaixo do header, lista encostada nelas e, no
   desktop, só as linhas rolam. O mês troca pelas setas do header. */
export const metadata: Metadata = { title: "Relatórios" };

const PAGE = "/admin/relatorios";

/* colunas fixas no desktop, para o cabeçalho e as linhas — grades separadas — caírem alinhados */
const COLUMNS = "md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_150px_150px] md:items-center md:gap-x-4";

const VIEWS = ["pendentes", "enviados", "todos"] as const;
type View = (typeof VIEWS)[number];

/** "2026-12" → "2027-01" */
const nextMonth = (month: string) => {
  const [year, index] = month.split("-").map(Number);
  return index === 12 ? `${year + 1}-01` : `${year}-${String(index + 1).padStart(2, "0")}`;
};

/* Só o gerado e não enviado leva etiqueta: é o que está a um clique de sair. Os outros são texto. */
function Situacao({ item }: { item: QueueItem }) {
  if (item.sentOn) return <span className="text-ink/55">Enviado {br(item.sentOn).slice(0, 5)}</span>;
  if (item.reportId) return <Badge tone="accent">Falta enviar</Badge>;
  return <span className="text-ink/55">Falta gerar</span>;
}

type Params = { searchParams: Promise<{ mes?: string; ver?: string; erro?: string }> };

export default async function RelatoriosPage(props: Params) {
  await requireAdmin();
  const searchParams = await props.searchParams;
  const today = todayInBrazil();
  const current = reportMonth(today);
  const month = readMonth(searchParams.mes, current);

  const queue = await listQueue(month).catch((error: unknown) => {
    console.error("[admin] falha ao ler relatórios:", error);
    return null;
  });
  const all = queue ?? [];
  const toGenerate = all.filter((item) => !item.reportId).length;
  const toSend = all.filter((item) => item.reportId && !item.sentOn).length;
  const pending = toGenerate + toSend;
  /* sem filtro na URL, abre no que falta fazer quando falta algo; senão em todos */
  const view: View = VIEWS.find((value) => value === searchParams.ver) ?? (pending ? "pendentes" : "todos");
  const shown = view === "todos" ? all : all.filter((item) => (view === "enviados" ? item.sentOn : !item.sentOn));
  const base = `${PAGE}?mes=${month}`;
  /* pra onde o "Gerar" volta: o mesmo mês e a mesma aba */
  const here = `${base}&ver=${view}`;
  /* antes do dia 3 o último dia do mês ainda está sendo processado pelo Google */
  const early = month === current && Number(today.slice(8)) < 3;

  const summary = pending
    ? [toGenerate && `${toGenerate} por gerar`, toSend && `${toSend} por enviar`].filter(Boolean).join(" · ")
    : "nada pendente";

  return (
    <div className="lg:flex lg:h-[calc(100dvh-56px)] lg:flex-col">
      <PageHeader
        title="Relatórios"
        icon={ChartBarIcon}
        description={summary}
        actions={
          /* o mês entre as setas, numa peça só: a seta seguinte some no mês atual */
          <span className="flex items-center rounded-lg border border-ink/15 bg-sheet shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
            <Link href={`${PAGE}?mes=${previousMonth(month)}`} className={ICON_BUTTON} aria-label="Mês anterior" title="Mês anterior">
              <CaretLeftIcon className="h-4 w-4" aria-hidden weight="bold" />
            </Link>
            <span className={`inline-block min-w-[150px] px-1 text-center text-ui font-semibold first-letter:uppercase ${NUM}`}>{monthLabel(month)}</span>
            {month < current ? (
              <Link href={`${PAGE}?mes=${nextMonth(month)}`} className={ICON_BUTTON} aria-label="Mês seguinte" title="Mês seguinte">
                <CaretRightIcon className="h-4 w-4" aria-hidden weight="bold" />
              </Link>
            ) : (
              <span className="h-9 w-9" aria-hidden />
            )}
          </span>
        }
      />

      {early && (
        <p className="mb-4 border-l-2 border-accent pl-4 text-ui leading-relaxed text-ink/75">
          Hoje é dia {Number(today.slice(8))}: os números de {monthLabel(month)} fecham no dia 3. Dá pra gerar agora e clicar em
          &ldquo;Atualizar números&rdquo; depois.
        </p>
      )}

      {searchParams.erro && (
        <div className="mb-4">
          <FormError message={searchParams.erro} />
        </div>
      )}

      {queue === null && (
        <p role="alert" className="text-ui text-danger">
          Não consegui ler os relatórios. A tabela foi criada? Rode `npm run migrate`.
        </p>
      )}

      {all.length > 0 && (
        <ListTabs
          base={base}
          current={view}
          options={[
            { value: "pendentes", label: "Pendentes", count: pending, alert: true },
            { value: "enviados", label: "Enviados", count: all.length - pending },
            { value: "todos", label: "Todos", count: all.length },
          ]}
        />
      )}

      {queue?.length === 0 && (
        <p className="py-10 text-center text-ui text-ink/55">Nenhum plano ativo com relatório neste mês. O relatório se liga no plano, na ficha do cliente.</p>
      )}

      {all.length > 0 && shown.length === 0 && (
        <p className="py-10 text-center text-ui text-ink/55">{view === "pendentes" ? "Tudo enviado neste mês." : "Nada enviado ainda neste mês."}</p>
      )}

      {shown.length > 0 && (
        /* no celular cada relatório vira um cartão — cliente em cima, plano, situação e ação
           embaixo — em vez de uma tabela rolando de lado. A chave remonta a lista ao trocar de
           aba ou de mês: só aí as linhas entram de novo. */
        <div key={here} className="flex flex-col border-b border-ink/10 lg:min-h-0">
          <div className={`hidden ${TABLE_HEAD} ${COLUMNS}`} aria-hidden>
            <span>Cliente</span>
            <span>Plano</span>
            <span>Situação</span>
            <span />
          </div>
          <ul className="divide-y divide-ink/10 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
            {shown.map((item, i) => {
              const ready = item.reportId && !item.sentOn;
              return (
                <li
                  key={item.planId}
                  className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-4 text-ui md:py-3.5 ${COLUMNS} ${rowIn(i)} ${
                    ready ? "bg-paper shadow-[inset_2px_0_0_rgb(var(--accent))]" : ""
                  }`}
                >
                  <span className="min-w-0 basis-full md:basis-auto">
                    <Link href={`/admin/clientes/${item.clientId}`} className="font-semibold underline-offset-4 hover:underline">
                      {item.clientName}
                    </Link>
                    {!item.hasAnalytics && <span className="block text-meta text-ink/55">sem GA4 — só o recado</span>}
                  </span>
                  <span className="text-ink/75">{item.planName}</span>
                  <span className={NUM}>
                    <Situacao item={item} />
                  </span>
                  <span className="ml-auto md:text-right">
                    {item.reportId ? (
                      <Link href={`${PAGE}/${item.reportId}`} className={ready ? BUTTON_SOLID : BUTTON}>
                        {ready ? "Revisar e enviar" : "Abrir"}
                      </Link>
                    ) : (
                      <form action={generate}>
                        <input type="hidden" name="planId" value={item.planId} />
                        <input type="hidden" name="month" value={month} />
                        <input type="hidden" name="from" value={here} />
                        <button type="submit" className={BUTTON_SOLID}>
                          Gerar
                        </button>
                      </form>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

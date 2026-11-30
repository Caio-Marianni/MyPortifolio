import Link from "next/link";
import { WhatsappLogoIcon } from "@phosphor-icons/react/ssr";
import { ClientLogo } from "@/components/admin/clients/client-logo";
import { SiteStatus } from "@/components/admin/clients/site-status";
import { BUTTON, ICON_BUTTON, NUM, TABLE_HEAD, rowIn } from "@/components/ui/styles";
import { type ClientRow } from "@/services/clients";
import { chargeMessage, initials, siteHost, whatsappLink } from "@/services/client-format";
import { br, relativeDays, todayInBrazil } from "@/services/dates";
import { brl } from "@/services/money";
import { monitorKey, type SiteState } from "@/services/monitor";

/* A lista responde "quem eu preciso cobrar e quando" sem abrir ficha. Três colunas: quem (e o que
   você faz pra ele), a situação — o próximo vencimento, ou o valor em atraso e desde quando — e o
   mensal. Os atrasados levam fundo creme e fio vermelho à esquerda (o mesmo destaque das
   avaliações pendentes) e o botão "Cobrar" com a mensagem já escrita; nos outros o WhatsApp só
   aparece no hover da linha, pra não repetir um ícone por linha.

   A linha inteira leva à ficha, mas não é um <a> por fora: o WhatsApp é outro link, e link dentro
   de link não vale. O nome é o link, e o `after:inset-0` estica a área de clique dele pela linha
   toda; o WhatsApp fica por cima (`z-10`). No celular cada linha vira um cartão: nome e WhatsApp
   em cima, situação e mensal embaixo. Colunas de largura fixa no desktop, para cabeçalho e linhas
   — grades separadas — caírem alinhados. */
const COLUMNS = "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_110px_100px] md:items-center md:gap-x-4";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "1 plano · 2 projetos em andamento": o que você faz pra esse cliente hoje */
function workLine(client: ClientRow): string {
  const parts = [
    client.activePlans > 0 && plural(client.activePlans, "plano", "planos"),
    client.openProjects > 0 && plural(client.openProjects, "projeto em andamento", "projetos em andamento"),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Sem contrato ativo";
}

function ClientLine({ client, today, status, index }: { client: ClientRow; today: string; status: SiteState | undefined; index: number }) {
  const late = client.overdueAmount > 0;
  const whatsapp =
    client.whatsapp &&
    whatsappLink(client.whatsapp, late && client.nextDue ? chargeMessage({ amount: client.overdueAmount, dueOn: client.nextDue }) : undefined);

  return (
    <li
      className={`group relative flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-4 text-ui transition-colors md:py-3.5 ${COLUMNS} ${rowIn(index)} ${
        late ? "bg-paper shadow-[inset_2px_0_0_rgb(var(--danger))]" : "hover:bg-ink/[0.03]"
      }`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <ClientLogo host={siteHost(client.site)} initials={initials(client.name)} />
        <span className="min-w-0">
          <Link
            href={`/admin/clientes/${client.id}`}
            className="block truncate font-semibold outline-none after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4 focus-visible:after:outline focus-visible:after:outline-1 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
          >
            {client.name}
          </Link>
          <span className="block truncate text-meta text-ink/55">{workLine(client)}</span>
          {status && !status.up && <SiteStatus state={status} />}
        </span>
      </span>

      {/* no celular fica na primeira linha, à direita do nome; no desktop é a última coluna */}
      <span className="relative z-10 md:order-last md:justify-self-end">
        {whatsapp &&
          (late ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Cobrar ${client.name} no WhatsApp`} className={BUTTON}>
              {/* a cor no ícone: no link ela brigaria com a do BUTTON */}
              <WhatsappLogoIcon className="h-4 w-4 text-danger" aria-hidden weight="bold" />
              Cobrar
            </a>
          ) : (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp de ${client.name}`}
              title="Abrir WhatsApp"
              /* sem hover no toque: no celular fica sempre à vista */
              className={`${ICON_BUTTON} md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100`}
            >
              <WhatsappLogoIcon className="h-4 w-4" aria-hidden weight="bold" />
            </a>
          ))}
      </span>

      {/* no celular, uma linha embaixo; no desktop cada um é uma coluna (`contents`) */}
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-meta max-md:order-last max-md:basis-full md:contents md:text-ui">
        <span className="min-w-0">
          {late ? (
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className={`font-semibold text-danger ${NUM}`}>{brl(client.overdueAmount)}</span>
              {client.nextDue && (
                <time dateTime={client.nextDue} title={br(client.nextDue)} className="text-meta text-danger/80">
                  venceu {relativeDays(client.nextDue, today)}
                </time>
              )}
            </span>
          ) : client.nextDue ? (
            <time dateTime={client.nextDue} title={br(client.nextDue)} className={`${NUM} text-ink/70`}>
              vence {relativeDays(client.nextDue, today)}
            </time>
          ) : (
            <span className="text-ink/40">Nada a receber</span>
          )}
        </span>
        <span className={`${NUM} text-ink/70 md:text-right`}>
          {client.monthly ? (
            <>
              {brl(client.monthly)}
              <span className="md:hidden">/mês</span>
            </>
          ) : (
            <span className="text-ink/40 max-md:hidden">—</span>
          )}
        </span>
      </span>
    </li>
  );
}

/** `statuses`: o que o monitor viu de cada site; na lista só aparece site fora do ar. */
export function ClientList({ clients, statuses }: { clients: ClientRow[]; statuses: Record<string, SiteState> | null }) {
  const today = todayInBrazil();

  return (
    /* Encostada na linha das abas (ListTabs), sem caixa em volta. No desktop o cabeçalho fica
       parado e só as linhas rolam; com poucos clientes a lista não estica. Os totais moram no
       header da tela. */
    <div className="flex flex-col border-b border-ink/10 lg:min-h-0">
      {/* "Cliente" recuado o quadrado da logo + o vão (40 + 12px): o rótulo fica em cima do nome */}
      <div className={`hidden ${TABLE_HEAD} ${COLUMNS}`} aria-hidden>
        <span className="pl-[52px]">Cliente</span>
        <span>Situação</span>
        <span className="text-right">Mensal</span>
        <span />
      </div>
      {/* atrasados em cima: a ordem da lista é a ordem de cobrança (services/clients.ts) */}
      <ul className="divide-y divide-ink/10 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
        {clients.map((client, i) => (
          <ClientLine key={client.id} index={i} client={client} today={today} status={client.site ? statuses?.[monitorKey(client.site)] : undefined} />
        ))}
      </ul>
    </div>
  );
}

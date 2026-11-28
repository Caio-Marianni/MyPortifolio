import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  CalendarDotsIcon,
  ChartBarIcon,
  CurrencyCircleDollarIcon,
  FileTextIcon,
  HammerIcon,
  KeyIcon,
  SquaresFourIcon,
  StarIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/ssr";
import { ActionNotice } from "@/components/admin/action-notice";
import { Badge } from "@/components/admin/badge";
import { FormError } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/page-header";
import { ReceiveForm } from "@/components/admin/receive-form";
import { BUTTON, FOCUS, NUM, ROW_FOCUS, rowIn } from "@/components/ui/styles";
import { requireAdmin } from "@/services/admin-session";
import { whatsappLink } from "@/services/clients";
import { br, longDate, monthLabel, monthName, relativeDays, todayInBrazil } from "@/services/dates";
import { readId } from "@/services/form-input";
import { brl } from "@/services/money";
import { chargeMessage, getOverview, type Due } from "@/services/overview";
import { reportMonth } from "@/services/reports";
import { receivePayment, receivePlan } from "./clientes/[id]/actions";

/* Visão geral: o dinheiro do mês numa faixa de quatro números e, embaixo, só o que pede ação —
   cobrar, mandar, renovar, responder. O que está em dia não aparece. Vencimento se resolve aqui
   mesmo: "Recebi" grava e volta pra cá, "Cobrar" abre o WhatsApp com a mensagem pronta.
   Mesma linguagem das listas do painel: título com a contagem sobre uma linha fina, lista sem
   caixa, fio colorido à esquerda no que pede você (vermelho é dinheiro ou prazo estourado; laranja,
   a sua vez de agir) e um ícone por tipo de pendência, pra ler a lista de relance. */
export const metadata: Metadata = { title: "Visão geral" };

type Tone = "danger" | "accent";

const BAR: Record<Tone, string> = {
  danger: "bg-paper shadow-[inset_2px_0_0_rgb(var(--danger))]",
  accent: "bg-paper shadow-[inset_2px_0_0_rgb(var(--accent))]",
};

/** Uma linha da lista de pendências: o ícone do tipo, o quê e de quem (o link pra resolver) e, ao
    lado, os números e as ações — fora do link, que botão dentro de link não vale. */
function Item({
  href,
  icon: Icon,
  tone,
  index,
  children,
  aside,
}: {
  href: string;
  icon: PhosphorIcon;
  tone?: Tone;
  index: number;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <li className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-ui ${tone ? BAR[tone] : ""} ${rowIn(index)}`}>
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-sheet ${tone === "danger" ? "text-danger" : "text-ink/55"}`}>
        <Icon className="h-4 w-4" aria-hidden weight="bold" />
      </span>
      <Link href={href} className={`min-w-0 flex-1 underline-offset-4 hover:underline ${FOCUS}`}>
        {children}
      </Link>
      {aside}
    </li>
  );
}

/** Título de bloco com a contagem, sobre a mesma linha fina das abas das listas. */
function BlockTitle({ title, count, alert = false }: { title: string; count: number; alert?: boolean }) {
  return (
    <h2 className="flex items-center gap-2 border-b border-ink/10 px-1 pb-3 text-ui font-semibold">
      {title}
      <span className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-normal leading-none ${NUM} ${alert && count > 0 ? "bg-danger text-surface" : "bg-ink/[0.07] text-ink/55"}`}>
        {count}
      </span>
    </h2>
  );
}

/** Um número da faixa do topo: rótulo pequeno em cima, valor grande embaixo. */
function Figure({ label, value, alert = false, href }: { label: string; value: string; alert?: boolean; href?: string }) {
  const body = (
    <>
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink/55">{label}</span>
      {/* escala com a tela: "R$ 12.500,00" precisa caber em meia largura de celular */}
      <span className={`${NUM} whitespace-nowrap text-[clamp(20px,2.6vw,28px)] font-bold leading-none tracking-[-0.01em] ${alert ? "text-danger" : ""}`}>{value}</span>
    </>
  );
  const box = "flex flex-col gap-2.5 bg-paper px-5 py-4";
  return href ? (
    <Link href={href} className={`${box} transition-colors hover:bg-paper-head ${ROW_FOCUS}`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** Data em palavras ("há 5 dias"), com a data exata no `title` e no `dateTime`. */
function When({ iso, today, className = "" }: { iso: string; today: string; className?: string }) {
  return (
    <time dateTime={iso} title={br(iso)} className={`${NUM} ${className}`}>
      {relativeDays(iso, today)}
    </time>
  );
}

function DueItem({ due, late, today, index }: { due: Due; late: boolean; today: string; index: number }) {
  return (
    <Item
      href={`/admin/clientes/${due.clientId}`}
      icon={late ? CurrencyCircleDollarIcon : CalendarDotsIcon}
      tone={late ? "danger" : undefined}
      index={index}
      aside={
        <>
          <span className={`${NUM} ${late ? "font-semibold text-danger" : "text-ink/70"}`}>{brl(due.amount)}</span>
          <When iso={due.dueOn} today={today} className={`w-[88px] text-right ${late ? "text-danger" : "text-ink/55"}`} />
          <span className="flex basis-full flex-wrap items-center justify-end gap-2">
            {late && due.whatsapp && (
              <a href={whatsappLink(due.whatsapp, chargeMessage(due))} target="_blank" rel="noopener noreferrer" className={BUTTON}>
                <WhatsappLogoIcon className="h-4 w-4" aria-hidden weight="bold" />
                Cobrar
              </a>
            )}
            <ReceiveForm
              action={due.kind === "plan" ? receivePlan : receivePayment}
              fields={{ clientId: due.clientId, id: due.refId, voltar: "painel" }}
            />
          </span>
        </>
      }
    >
      <span className="font-semibold">{due.clientName}</span> <span className="text-ink/60">· {due.label}</span>
    </Item>
  );
}

type Params = { searchParams: Promise<{ ok?: string; desfazer?: string; cliente?: string; erro?: string }> };

export default async function VisaoGeralPage(props: Params) {
  await requireAdmin();
  const searchParams = await props.searchParams;
  const today = todayInBrazil();
  const undoId = readId(searchParams.desfazer);
  const undoClient = readId(searchParams.cliente);

  const data = await getOverview().catch((error: unknown) => {
    console.error("[admin] falha ao montar a visão geral:", error);
    return null;
  });

  if (!data) {
    return (
      <>
        <PageHeader icon={SquaresFourIcon} title="Visão geral" />
        <p role="alert" className="text-ui text-danger">
          Não consegui ler o banco. As tabelas foram criadas? Rode `npm run migrate`.
        </p>
      </>
    );
  }

  const reportsOf = reportMonth(today);

  /* Montada como lista antes do JSX: o índice de cada linha (a cascata de entrada) atravessa os
     tipos, na ordem em que aparecem — `next()` conta na ordem em que a lista é montada. */
  let row = 0;
  const next = () => row++;
  const needs: ReactNode[] = [
    ...data.overdue.map((due) => <DueItem key={`overdue-${due.kind}-${due.refId}`} due={due} today={today} late index={next()} />),

    ...data.lateProjects.map((project) => (
      <Item
        key={`project-${project.id}`}
        href={`/admin/clientes/${project.clientId}#projeto-${project.id}`}
        icon={HammerIcon}
        tone="danger"
        index={next()}
        aside={
          <>
            <span className="text-ui text-danger">prazo passou</span>
            <When iso={project.deadline} today={today} className="w-[88px] text-right text-danger" />
          </>
        }
      >
        <span className="font-semibold">{project.clientName}</span> <span className="text-ink/60">· {project.title}</span>
      </Item>
    )),

    ...(data.pendingReports > 0
      ? [
          (
            <Item key="reports" href="/admin/relatorios" icon={ChartBarIcon} tone="accent" index={next()} aside={<Badge tone="accent">{data.pendingReports}</Badge>}>
              Relatórios de {monthLabel(reportsOf)} por enviar
              {Number(today.slice(8)) < 3 && <span className="text-ink/55"> · números fecham dia 3</span>}
            </Item>
          ),
        ]
      : []),

    ...data.awaitingSignature.map((doc) => (
      <Item
        key={`doc-${doc.id}`}
        href={`/admin/documentos/${doc.id}`}
        icon={FileTextIcon}
        tone="accent"
        index={next()}
        aside={
          <>
            <span className="text-meta text-ink/55">aguardando assinatura</span>
            {/* desde quando: o que diz se já é hora de cobrar a resposta */}
            <When iso={doc.sentOn} today={today} className="w-[88px] text-right text-ink/55" />
          </>
        }
      >
        <span className="font-semibold">{doc.clientName}</span> <span className="text-ink/60">· {doc.title}</span>
      </Item>
    )),

    ...data.expiring.map((account) => (
      <Item
        key={`account-${account.clientId}-${account.service}`}
        href={`/admin/clientes/${account.clientId}?aba=contas`}
        icon={KeyIcon}
        tone={account.expiresOn < today ? "danger" : "accent"}
        index={next()}
        aside={
          <span className={`text-ui ${account.expiresOn < today ? "text-danger" : "text-ink/70"}`}>
            {account.expiresOn < today ? "venceu" : "renova"} <When iso={account.expiresOn} today={today} />
          </span>
        }
      >
        <span className="font-semibold">{account.clientName}</span> <span className="text-ink/60">· {account.service}</span>
      </Item>
    )),

    ...(data.pendingReviews > 0
      ? [
          (
            <Item key="reviews" href="/admin/avaliacoes?ver=pending" icon={StarIcon} tone="accent" index={next()} aside={<Badge tone="accent">{data.pendingReviews}</Badge>}>
              {data.pendingReviews === 1 ? "Avaliação esperando" : "Avaliações esperando"} moderação
            </Item>
          ),
        ]
      : []),
  ];
  const actions = needs.length;

  return (
    <>
      <PageHeader icon={SquaresFourIcon} title="Visão geral" description={longDate(today)} />

      {searchParams.erro && (
        <div className="mb-6">
          <FormError message={searchParams.erro} />
        </div>
      )}

      {/* Os quatro números numa faixa só, divididos por fios — sem quatro caixas disputando o olho.
          Quatro lado a lado só com folga: em 1024 o menu come a largura e o valor vazaria. */}
      {/* os fios entre eles são o fundo aparecendo no `gap-px` */}
      <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ink/10 bg-ink/10 xl:grid-cols-4">
        <Figure label="Receita mensal (planos)" value={brl(data.monthly)} />
        <Figure label={`Recebido em ${monthName(today.slice(0, 7))}`} value={brl(data.received)} />
        <Figure label="Em atraso" value={brl(data.overdueAmount)} alert={data.overdueAmount > 0} href={data.overdueAmount > 0 ? "/admin/clientes?ver=atraso" : undefined} />
        <Figure label="Clientes ativos" value={String(data.activeClients)} href="/admin/clientes" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <BlockTitle title="Precisa de você" count={actions} alert />

          {actions === 0 ? (
            <p className="py-10 text-center text-ui text-ink/55">Tudo em dia.</p>
          ) : (
            <ul className="divide-y divide-ink/10 border-b border-ink/10">
              {needs}
            </ul>
          )}
        </section>

        <section>
          <BlockTitle title="Vence nos próximos 7 dias" count={data.upcoming.length} />
          {data.upcoming.length === 0 ? (
            <p className="py-10 text-center text-ui text-ink/55">Nada vencendo.</p>
          ) : (
            <ul className="divide-y divide-ink/10 border-b border-ink/10">
              {data.upcoming.map((due, i) => (
                <DueItem key={`upcoming-${i}`} due={due} today={today} late={false} index={i} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <ActionNotice
        ok={searchParams.ok}
        undo={undoId && undoClient ? { clientId: undoClient, id: undoId, voltar: "painel" } : undefined}
        closeHref="/admin"
      />
    </>
  );
}

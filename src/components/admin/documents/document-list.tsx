import Link from "next/link";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { CaretRightIcon, FileTextIcon, HandshakeIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/admin/badge";
import { NUM, ROW_FOCUS, TABLE_HEAD, rowIn } from "@/components/ui/styles";
import { relativeDays, todayInBrazil } from "@/services/dates";
import { DOC_KIND_LABEL, DOC_STATUS_LABEL, type DocKind, type Document } from "@/services/documents";

/* Mesmo arranjo da lista de clientes (clients/client-list.tsx): encostada na linha das abas, sem
   caixa; no desktop o cabeçalho fica parado e só as linhas rolam. A linha inteira é o link para o
   documento, e no celular cada uma vira cartão.
   Só o enviado — esperando a assinatura, a sua vez de cobrar — leva etiqueta, fundo creme e o fio
   laranja, com há quantos dias saiu; rascunho e assinado são texto discreto, como nas avaliações.
   O tipo é o ícone ao lado do título (o nome vai no `title` e pro leitor de tela). */
const COLUMNS = "md:grid md:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)_96px_16px] md:items-center md:gap-x-4";

const KIND_ICON: Record<DocKind, PhosphorIcon> = { proposal: FileTextIcon, contract: HandshakeIcon };

/** a partir de quantos dias sem assinatura o "há X dias" fica vermelho: hora de cobrar */
const NUDGE_DAYS = 7;

const daysSince = (iso: string, today: string) => Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`)) / 86_400_000);

export function DocumentList({ docs }: { docs: Document[] }) {
  const today = todayInBrazil();

  return (
    <div className="flex flex-col border-b border-ink/10 lg:min-h-0">
      {/* "Documento" recuado o ícone + o vão (32 + 12px): o rótulo fica em cima do título */}
      <div className={`hidden ${TABLE_HEAD} ${COLUMNS}`} aria-hidden>
        <span className="pl-11">Documento</span>
        <span>Cliente</span>
        <span>Situação</span>
        <span>Atualizado</span>
      </div>
      <ul className="divide-y divide-ink/10 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
        {docs.map((doc, i) => {
          const sent = doc.status === "sent";
          const Icon = KIND_ICON[doc.kind];
          return (
            <li key={doc.id} className={rowIn(i)}>
              <Link
                href={`/admin/documentos/${doc.id}`}
                className={`group flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-4 text-ui transition-colors md:py-3.5 ${COLUMNS} ${ROW_FOCUS} ${
                  sent ? "bg-paper shadow-[inset_2px_0_0_rgb(var(--accent))]" : "hover:bg-ink/[0.03]"
                }`}
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <span title={DOC_KIND_LABEL[doc.kind]} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-sheet text-ink/60">
                    <Icon className="h-4 w-4" aria-hidden weight="bold" />
                    <span className="sr-only">{DOC_KIND_LABEL[doc.kind]}:</span>
                  </span>
                  <span className="truncate font-semibold group-hover:underline group-hover:underline-offset-4">{doc.title}</span>
                </span>
                <span className="flex flex-wrap gap-x-4 gap-y-0.5 text-meta text-ink/65 max-md:order-last max-md:basis-full md:contents md:text-ui">
                  <span className="truncate md:text-ink/75">{doc.clientName}</span>
                  <span className={`${NUM} md:order-last md:text-ink/60`}>{doc.updatedAt}</span>
                </span>
                <span className="flex flex-wrap items-center gap-x-2">
                  {sent ? (
                    <>
                      <Badge tone="accent">{DOC_STATUS_LABEL.sent}</Badge>
                      <span className={`text-meta ${daysSince(doc.updatedOn, today) >= NUDGE_DAYS ? "font-semibold text-danger" : "text-ink/55"}`}>
                        {relativeDays(doc.updatedOn, today)}
                      </span>
                    </>
                  ) : (
                    <span className="text-meta text-ink/55 md:text-ui">{DOC_STATUS_LABEL[doc.status]}</span>
                  )}
                </span>
                <CaretRightIcon
                  className="h-4 w-4 text-ink/30 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-ink max-md:hidden md:order-last"
                  aria-hidden
                  weight="bold"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

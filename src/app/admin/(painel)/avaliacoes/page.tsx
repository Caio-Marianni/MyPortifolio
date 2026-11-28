import { StarIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ListTabs } from "@/components/admin/list-tabs";
import { Modal } from "@/components/admin/modal";
import { PageHeader } from "@/components/admin/page-header";
import { InviteForm } from "@/components/admin/reviews/invite-form";
import { ReviewCard } from "@/components/admin/reviews/review-card";
import { ReviewEditor } from "@/components/admin/reviews/review-editor";
import { BUTTON, BUTTON_ADD, rowIn } from "@/components/ui/styles";
import { TRACKS, type ReviewRecord, type Status, type Track } from "@/data/reviews";
import { allProjects } from "@/data/projects";
import { requireAdmin } from "@/services/admin-session";
import { inviteLink } from "@/services/invite";
import { listAll } from "@/services/reviews";

/* Avaliações das duas trilhas — web e thumbnails. Tudo aqui é componente de servidor com
   `<form action={...}>`: moderar funciona antes do JS carregar, e não há estado no cliente pra
   sincronizar com o banco. */
export const metadata: Metadata = { title: "Avaliações" };

const PAGE = "/admin/avaliacoes";

type Params = {
  searchParams: Promise<{ ver?: string; n?: string; e?: string; t?: string; p?: string; excluir?: string; editar?: string; nova?: string; convidar?: string }>;
};

export default async function AvaliacoesPage(props: Params) {
  await requireAdmin();
  const searchParams = await props.searchParams;

  /* O link sai do host da requisição, não de uma constante: assim o painel de um deploy de
     preview gera link daquele preview, e o do localhost gera link local. */
  const nome = (searchParams.n ?? "").trim();
  const empresa = (searchParams.e ?? "").trim();
  const trilha = TRACKS.includes(searchParams.t as Track) ? (searchParams.t as Track) : "web";
  const escolhido = Number(searchParams.p);
  const projeto = allProjects.some((project) => project.id === escolhido) ? escolhido : null;
  const cabecalhos = await headers();
  const link = nome
    ? inviteLink(`${cabecalhos.get("x-forwarded-proto") ?? "http"}://${cabecalhos.get("host")}`, {
        name: nome,
        company: empresa,
        track: trilha,
        project: projeto,
      })
    : null;

  let reviews: ReviewRecord[] = [];
  let erro: string | null = null;
  try {
    reviews = await listAll();
  } catch (error) {
    console.error("[admin] falha ao ler avaliações:", error);
    erro = "Não consegui falar com o banco. Confira DATABASE_URL.";
  }

  const count = (status: Status) => reviews.filter((review) => review.status === status).length;
  /* sem filtro na URL, abre na fila quando tem fila; senão em todas */
  const ver =
    (["todas", "pending", "approved", "rejected"] as const).find((status) => status === searchParams.ver) ?? (count("pending") > 0 ? "pending" : "todas");
  const shown = ver === "todas" ? reviews : reviews.filter((review) => review.status === ver);
  const editando = reviews.find((review) => String(review.id) === searchParams.editar);
  const convidando = searchParams.convidar !== undefined || Boolean(nome);
  const aprovadas = reviews.filter((review) => review.status === "approved");
  const media = aprovadas.length ? (aprovadas.reduce((sum, review) => sum + review.rating, 0) / aprovadas.length).toFixed(1) : null;

  return (
    /* No desktop a tela cabe na altura da janela (menos o py-7 da folha) e só a lista rola: header
       e abas ficam parados. No celular a página rola inteira — rolagem dentro de rolagem ali só atrapalha. */
    <div className="lg:flex lg:h-[calc(100dvh-56px)] lg:flex-col">
      <PageHeader
        title="Avaliações"
        icon={StarIcon}
        description={media ? `${media} de média · ${aprovadas.length} no site` : "O que você publica aqui aparece no site."}
        actions={
          <>
            <Link href={`${PAGE}?convidar`} scroll={false} className={BUTTON}>
              Convidar cliente
            </Link>
            <Link href={`${PAGE}?nova`} scroll={false} className={BUTTON_ADD}>
              Nova avaliação
            </Link>
          </>
        }
      />

      <ListTabs
        base={PAGE}
        current={ver}
        options={[
          { value: "pending", label: "Pendentes", count: count("pending"), alert: true },
          { value: "approved", label: "No site", count: count("approved") },
          { value: "rejected", label: "Recusadas", count: count("rejected") },
          { value: "todas", label: "Todas", count: reviews.length },
        ]}
      />

      {erro && (
        <p role="alert" className="text-ui text-danger">
          {erro}
        </p>
      )}

      {!erro && shown.length === 0 && (
        <p className="py-10 text-center text-ui text-ink/55">
          {reviews.length === 0 ? "Nenhuma avaliação ainda. Use “Convidar cliente” e mande o link." : ver === "pending" ? "Fila vazia. Tudo moderado." : "Nada neste filtro."}
        </p>
      )}

      {/* A consulta já devolve as pendentes em cima; a ordem da lista é a ordem da fila. */}
      {shown.length > 0 && (
        /* a chave do filtro remonta a lista: as linhas entram de novo só ao trocar de aba */
        <div key={ver} className="divide-y divide-ink/10 border-b border-ink/10 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain">
          {shown.map((review, i) => (
            <ReviewCard page={PAGE} key={review.id} review={review} excluindo={searchParams.excluir === String(review.id)} className={rowIn(i)} />
          ))}
        </div>
      )}

      {convidando && (
        <Modal title="Convidar cliente" closeHref={PAGE}>
          <InviteForm page={PAGE} nome={nome} empresa={empresa} trilha={trilha} projeto={projeto} link={link} />
        </Modal>
      )}

      {/* Avaliação que chegou por fora do site (WhatsApp, e-mail): o mesmo editor, vazio. */}
      {searchParams.nova !== undefined && (
        <Modal title="Nova avaliação" closeHref={PAGE}>
          <ReviewEditor />
        </Modal>
      )}

      {editando && (
        <Modal title={`Editar avaliação de ${editando.name}`} closeHref={PAGE}>
          <ReviewEditor review={editando} />
        </Modal>
      )}
    </div>
  );
}

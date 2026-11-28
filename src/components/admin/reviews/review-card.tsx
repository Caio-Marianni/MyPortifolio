import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/admin/badge";
import { DeleteConfirm } from "@/components/admin/delete-confirm";
import { IconLink } from "@/components/admin/icon-link";
import { ReviewPhoto } from "@/components/reviews/review-photo";
import { Stars } from "@/components/ui/brand-marks";
import { BUTTON, BUTTON_SOLID } from "@/components/ui/styles";
import { allProjects } from "@/data/projects";
import { PUBLIC_INVITE, TRACK_LABEL, type ReviewRecord, type Status } from "@/data/reviews";
import { decide, remove } from "@/app/admin/(painel)/avaliacoes/actions";

/* Só a decisão que faz sentido em cada estado, e no máximo uma em destaque: a pendente pede
   Publicar ou Recusar; as outras só têm o caminho de volta pra fila. */
const MOVES: Record<Status, { status: Status; label: string; solid?: boolean }[]> = {
  pending: [
    { status: "rejected", label: "Recusar" },
    { status: "approved", label: "Publicar", solid: true },
  ],
  approved: [{ status: "pending", label: "Tirar do site" }],
  rejected: [{ status: "pending", label: "Voltar pra fila" }],
};

/* Uma linha da caixa de entrada: quem, nota e situação em cima; a voz do cliente no meio; o que
   é só seu (trilha, projeto, e-mail, data) miúdo ao lado do nome. A pendente leva o fio laranja
   à esquerda — é o que pede você. */
export function ReviewCard({ page, review, excluindo, className = "" }: { page: string; review: ReviewRecord; excluindo: boolean; className?: string }) {
  const projeto = allProjects.find((project) => project.id === review.project)?.title;
  const meta = [TRACK_LABEL[review.track], projeto, review.invite === PUBLIC_INVITE && "formulário do site", review.email, review.createdAt];
  const pending = review.status === "pending";

  return (
    <article className={`flex gap-4 px-5 py-5 md:px-6 ${className} ${pending ? "bg-paper shadow-[inset_2px_0_0_rgb(var(--accent))]" : ""}`}>
      <ReviewPhoto review={review} className="h-11 w-11 shrink-0 bg-ink/[0.07] text-[17px] text-ink/60" />

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-body font-semibold leading-tight">{review.name}</span>
          {review.company && <span className="text-ui text-ink/60">{review.company}</span>}
          <Stars count={review.rating} className="text-ui text-accent" />
          {/* só a que ainda não foi decidida leva etiqueta; a aba já diz o resto */}
          {pending && (
            <span className="ml-auto">
              <Badge tone="accent">Pendente</Badge>
            </span>
          )}
          <p className="w-full text-meta text-ink/50">{meta.filter(Boolean).join(" · ")}</p>
        </header>

        {review.comment ? (
          <blockquote className="max-w-[70ch] text-body leading-relaxed text-ink/85">{review.comment}</blockquote>
        ) : (
          <p className="text-ui italic text-ink/50">Só a nota, sem comentário.</p>
        )}

        {excluindo ? (
          <DeleteConfirm action={remove} fields={{ id: review.id }} message="Some com texto e fotos. Não dá pra desfazer." cancelHref={page} />
        ) : (
          <form action={decide} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={review.id} />
            {MOVES[review.status].map((move) => (
              <button key={move.status} type="submit" name="status" value={move.status} className={move.solid ? BUTTON_SOLID : BUTTON}>
                {move.label}
              </button>
            ))}
            <span className="ml-auto flex">
              <IconLink href={`${page}?editar=${review.id}`} label="Editar" icon={PencilSimpleIcon} />
              <IconLink href={`${page}?excluir=${review.id}`} label="Excluir" icon={TrashIcon} danger />
            </span>
          </form>
        )}
      </div>
    </article>
  );
}

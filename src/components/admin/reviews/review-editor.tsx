"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BUTTON, FIELD, LABEL } from "@/components/ui/styles";
import { PickerButton } from "@/components/reviews/review-form";
import { allProjects } from "@/data/projects";
import { LIMITS, TRACKS, TRACK_LABEL, reviewImage, type ReviewRecord, type Track } from "@/data/reviews";
import { PHOTO_SIZE, preview, shrink } from "@/services/image";

/* Edição de uma avaliação pelo painel: todos os campos, a data e as imagens. Cliente porque
   imagem nova passa pelo mesmo redimensionamento do formulário do contratante antes de sair
   do navegador; o resto do painel continua servidor.

   Foto do cliente e fotos do projeto guardam a diferença, não o arquivo: o que já estava vai
   como "keep" (ou o índice), e só a imagem nova viaja em base64.

   Sem `review` é cadastro: o mesmo formulário vazio, que posta em /api/reviews/manual em vez
   de editar — pra avaliação que chegou por WhatsApp ou e-mail. */

/** "keep" é a foto que já está no banco; null é sem foto; texto é a nova, em base64 cru */
type Photo = "keep" | string | null;

export function ReviewEditor({ review }: { review?: ReviewRecord }) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState(review?.name ?? "");
  const [company, setCompany] = useState(review?.company ?? "");
  const [track, setTrack] = useState<Track>(review?.track ?? "web");
  const [project, setProject] = useState<number | null>(review?.project ?? null);
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [date, setDate] = useState(review?.date ?? today);
  const [photo, setPhoto] = useState<Photo>(review?.photo ? "keep" : null);
  /* só no cadastro: quem chegou por fora você já conferiu, então nasce publicada por padrão */
  const [publish, setPublish] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* "keep" só existe na edição, quando há `review` pra montar a URL */
  const src = (value: string): string => (value !== "keep" ? preview(value) : review ? reviewImage(review) : "");

  const pick = async (files: FileList) => {
    setBusy(true);
    setError(null);
    try {
      setPhoto(await shrink(files[0], PHOTO_SIZE, LIMITS.photo, true));
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Não consegui ler essa imagem.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(review ? `/api/reviews/${review.id}` : "/api/reviews/manual", {
        method: review ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company,
          track,
          project,
          rating,
          comment,
          date,
          photo,
          publish,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Não consegui salvar.");
      }
      /* volta pro painel já com os dados novos: o replace tira o `?editar=`/`?nova=` e o refresh relê o banco */
      router.replace("/admin/avaliacoes");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Não consegui salvar.");
      setSaving(false);
    }
  };

  const id = (field: string) => `edit-${review?.id ?? "nova"}-${field}`;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex items-start gap-5">
        <div className="flex shrink-0 flex-col items-center gap-2">
          <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-ink/[0.07]">
            {photo ? (
              <Image src={src(photo)} alt="" fill unoptimized className="object-cover" />
            ) : (
              <span className="text-[22px] font-semibold uppercase text-ink/60" aria-hidden>
                {name.trim().charAt(0)}
              </span>
            )}
          </span>
          <span className="flex gap-1.5">
            <PickerButton
              onPick={pick}
              disabled={busy}
              className="text-meta text-ink/65 underline underline-offset-4 hover:text-ink"
            >
              {photo ? "Trocar" : "Pôr foto"}
            </PickerButton>
            {photo && (
              <button type="button" onClick={() => setPhoto(null)} className="text-meta text-danger underline underline-offset-4">
                Tirar
              </button>
            )}
          </span>
        </div>

        <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={id("name")} className={LABEL}>
              Nome
            </label>
            <input id={id("name")} value={name} onChange={(e) => setName(e.target.value)} required maxLength={LIMITS.name} className={FIELD} />
          </div>
          <div>
            <label htmlFor={id("company")} className={LABEL}>
              Canal ou empresa
            </label>
            <input id={id("company")} value={company} onChange={(e) => setCompany(e.target.value)} maxLength={LIMITS.company} className={FIELD} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={id("rating")} className={LABEL}>
            Nota
          </label>
          <select id={id("rating")} value={rating} onChange={(e) => setRating(Number(e.target.value))} className={FIELD}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("date")} className={LABEL}>
            Data
          </label>
          <input
            id={id("date")}
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            required
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor={id("track")} className={LABEL}>
            Trabalho
          </label>
          <select id={id("track")} value={track} onChange={(e) => setTrack(e.target.value as Track)} className={FIELD}>
            {TRACKS.map((value) => (
              <option key={value} value={value}>
                {TRACK_LABEL[value]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("project")} className={LABEL}>
            Projeto no site
          </label>
          <select
            id={id("project")}
            value={project ?? ""}
            onChange={(e) => setProject(e.target.value ? Number(e.target.value) : null)}
            className={FIELD}
          >
            <option value="">— nenhum —</option>
            {allProjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={id("comment")} className={LABEL}>
          Comentário
        </label>
        <textarea
          id={id("comment")}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          maxLength={LIMITS.comment}
          className={`${FIELD} resize-none`}
        />
      </div>

      {busy && <p className="text-meta text-ink/60">Preparando a imagem...</p>}

      {error && (
        <p role="alert" className="text-ui text-danger">
          {error}
        </p>
      )}

      {!review && (
        <label className="flex items-center gap-2.5 text-ui text-ink/70">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="h-4 w-4 accent-accent" />
          Publicar já (desmarcado, entra na fila como pendente)
        </label>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={saving || busy} className={BUTTON}>
          {saving ? "Salvando..." : review ? "Salvar" : "Cadastrar avaliação"}
        </button>
        <Link href="/admin/avaliacoes" scroll={false} data-modal-close className={BUTTON}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

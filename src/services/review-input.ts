/* caminho relativo com extensão, como em services/admin.ts: o `npm run check` roda isto no node
   puro, que não conhece o alias `@/` */
import { LIMITS, TRACKS, isJpegBase64, type Track } from "../data/reviews.ts";
import { allProjects } from "../data/projects.ts";
import { text, validDate } from "./form-input.ts";

/* Leitura e validação dos campos de uma avaliação que vêm de fora — o envio do cliente
   (/api/reviews) e a edição no painel (/api/reviews/[id]) conferem as mesmas regras, então
   elas moram num lugar só. Sem banco aqui: é função pura, testável por `npm run check`. */

/** Mensagem nos dois idiomas; quem chama escolhe qual sai. */
export type Say = (pt: string, en: string) => string;

export interface ReviewFields {
  name: string;
  company: string | null;
  track: Track;
  rating: number;
  comment: string;
  /** id desconhecido vira "sem projeto" em vez de erro — no envio do cliente ele nem vê o campo */
  project: number | null;
}

export function readFields(body: Record<string, unknown>, t: Say): { fields: ReviewFields } | { error: string } {
  const name = text(body.name);
  const company = text(body.company);
  const track = text(body.track);
  const comment = text(body.comment);
  const rating = Number(body.rating);
  const projectId = Number(body.project);

  if (!TRACKS.includes(track as Track)) return { error: t("Contexto inválido.", "Invalid context.") };
  if (!name || name.length > LIMITS.name) return { error: t("Preencha seu nome.", "Please enter your name.") };
  if (company.length > LIMITS.company) return { error: t("Nome de empresa muito longo.", "Company name is too long.") };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: t("Nota deve ser de 1 a 5.", "Rating must be from 1 to 5.") };
  }
  if (comment.length > LIMITS.comment) return { error: t("Comentário muito longo.", "Comment is too long.") };

  return {
    fields: {
      name,
      company: company || null,
      track: track as Track,
      rating,
      comment,
      project: allProjects.some((p) => p.id === projectId) ? projectId : null,
    },
  };
}

/** Foto do cliente: manter a que está ("keep", só na edição), tirar (`null`) ou trocar (base64 cru). */
export type PhotoEdit = "keep" | string | null;
/** A foto do cliente que chega do painel — na edição (`allowKeep`) dá pra manter a que está; na
    criação ela é nova ou nenhuma. O teto é o mesmo do formulário do contratante. */
export function readPhoto(body: Record<string, unknown>, allowKeep: boolean): { photo: PhotoEdit } | { error: string } {
  const photo: PhotoEdit = allowKeep && body.photo === "keep" ? "keep" : text(body.photo) || null;
  /* "keep" sem `allowKeep` cai aqui como texto qualquer — e texto que não é JPEG é recusado */
  if (photo !== null && !(allowKeep && photo === "keep") && !isJpegBase64(photo, LIMITS.photo)) {
    return { error: "Não consegui ler a foto do cliente." };
  }
  return { photo };
}

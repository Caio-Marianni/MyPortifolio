import Image from "next/image";
import { reviewImage, type Review } from "@/data/reviews";

/* Foto do cliente, ou a inicial do nome quando ele não mandou nenhuma. Aparece em quatro
   telas — quadro de avaliações, ficha de projeto, painel — e cada uma pinta o próprio círculo,
   por isso tamanho e cores entram por `className` em vez de virarem variantes aqui dentro.

   `unoptimized` de propósito: a rota já entrega um JPEG de 256px feito no celular do cliente.
   Passar pelo otimizador do Next só somaria uma leitura do banco por medida pedida. */
export function ReviewPhoto({ review, className = "" }: { review: Review; className?: string }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}>
      {review.photo ? (
        <Image src={reviewImage(review)} alt="" fill unoptimized className="object-cover" />
      ) : (
        /* a inicial segue o corpo do nome: fonte do texto, não a Makaio. `uppercase` fica —
           é uma letra só, e sem ele um nome digitado em minúsculas viraria um "c" solto. */
        <span className="text-[0.9em] font-semibold uppercase leading-none" aria-hidden>
          {review.name.trim().charAt(0)}
        </span>
      )}
    </span>
  );
}

import type { Metadata } from "next";
import AvaliarPage from "@/app/avaliar/page";

/* O convite de avaliação em inglês: o PT/EN da tarja leva o link com a assinatura para cá.
   Fora do índice como o de app/avaliar. */
export const metadata: Metadata = {
  title: "Review",
  robots: { index: false, follow: false },
};

export default AvaliarPage;

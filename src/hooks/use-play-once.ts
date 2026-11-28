import { useEffect, useState } from "react";

/* Animações de entrada que tocam uma vez por carregamento da página. Trocar o idioma é navegar
   para outra rota (/ ↔ /en), o que remonta a página e tocaria tudo de novo. Fica em memória do
   módulo: some no reload, que é quando faz sentido ver de novo. */
const played = new Set<string>();

/** true na primeira montagem de `id` neste carregamento; false nas seguintes. No servidor é
    sempre true, igual à primeira hidratação. */
export function usePlayOnce(id: string) {
  const [play] = useState(() => !played.has(id));
  useEffect(() => {
    played.add(id);
  }, [id]);
  return play;
}

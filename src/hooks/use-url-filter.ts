import { useLayoutEffect, useState } from "react";

/** Filtro de alternar guardado na URL (`?<key>=valor`), para sobreviver à troca de idioma (o
    LangSwitch leva a query junto) e para dar link já filtrado. Atualiza com `replaceState`: não
    navega, não vai ao servidor nem enche o histórico do voltar. Lido no cliente, e não com
    `useSearchParams`, para a página continuar estática; quem abre um link filtrado vê "todas" até
    a hidratação. Valor fora de `allowed` é ignorado. */
export function useUrlFilter<T extends string>(key: string, allowed: readonly T[]) {
  const [value, setValue] = useState<T | null>(null);

  /* layout effect: na troca de idioma (navegação no cliente) o filtro entra antes da pintura */
  useLayoutEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get(key);
    if (fromUrl && allowed.includes(fromUrl as T)) setValue(fromUrl as T);
  }, [key, allowed]);

  const update = (next: T | null) => {
    setValue(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(key, next);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
  };

  return [value, update] as const;
}

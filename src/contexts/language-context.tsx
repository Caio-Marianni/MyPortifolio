"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { languageOf, type Language } from "@/data/locale";

/* Cada componente escreve os dois idiomas ali mesmo (`pt ? … : …`): o texto fica ao lado de onde
   aparece, e nenhuma chave de dicionário sobra órfã quando a página sai.
   O idioma vem da URL (/en/… é inglês, ver data/locale.ts), então o servidor já entrega cada página
   no idioma certo — sem estado, sem localStorage e sem troca no primeiro frame. */
export type { Language };

/* A exceção é a 404: HTML gerado uma vez só, como "/_not-found" (logo, PT), servido em qualquer
   endereço que não existe. Ela empresta aqui o caminho que valeu no servidor até hidratar, e só
   então passa o de verdade — ver app/not-found.tsx. */
const PathnameOverride = createContext<string | null>(null);
export const PathnameProvider = PathnameOverride.Provider;

/** o caminho que decide o idioma: o da URL, ou o que a 404 emprestou */
export function useLocalePathname() {
  const pathname = usePathname();
  return useContext(PathnameOverride) ?? pathname;
}

export function useLanguage() {
  return { language: languageOf(useLocalePathname()) };
}

const LOCALE = { pt: "pt-BR", en: "en" } as const;

/** Acerta o `lang` do <html> no cliente, inclusive ao trocar de idioma sem recarregar.
    ponytail: o HTML do servidor sai `pt-BR` também em /en, porque o layout raiz é um só e não sabe
    a rota sem virar dinâmico. O Google ignora o `lang` (detecta pelo texto e usa o hreflang); se
    outro buscador pesar isso, a saída é um layout raiz por idioma (route groups). */
export function HtmlLang() {
  const { language } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = LOCALE[language];
  }, [language]);
  return null;
}

/* O idioma mora na URL: o português na raiz e o inglês sob /en, com os mesmos caminhos
   (/reviews ↔ /en/reviews). Assim o Google indexa as duas versões, cada uma no seu endereço —
   o toggle só no cliente deixava o inglês invisível para a busca. */

export type Language = "pt" | "en";

export const languageOf = (pathname: string): Language => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "pt");

/** o caminho no idioma dado; aceita âncora da home ("/#p3" → "/en#p3") */
export function localePath(path: string, language: Language): string {
  if (language === "pt") return path;
  return path === "/" || path.startsWith("/#") ? `/en${path.slice(1)}` : `/en${path}`;
}

/** o mesmo endereço no outro idioma — o destino do PT/EN */
export function otherLanguagePath(pathname: string): string {
  return languageOf(pathname) === "pt" ? localePath(pathname, "en") : pathname.slice(3) || "/";
}

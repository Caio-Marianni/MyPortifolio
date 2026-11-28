"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoonIcon, SunIcon } from "@phosphor-icons/react/ssr";
import { useLanguage, useLocalePathname } from "@/contexts/language-context";
import { useTheme } from "@/contexts/theme-context";
import { languageOf, otherLanguagePath } from "@/data/locale";

/** PT / EN: rótulos fixos, só a opacidade muda. Tamanho em `em` — herda de quem envolve.
    Um link só, não dois: clicar em qualquer ponto leva à mesma página no outro idioma. É link (e
    não botão) para o Google achar a versão em inglês por ele. `scroll={false}`: a página é a mesma,
    então quem troca o idioma no meio dela continua onde estava. O nome acessível vai no idioma de
    destino, então diz o que o clique faz sem precisar de chave de tradução. */
export function LangSwitch() {
  const pathname = useLocalePathname();
  const router = useRouter();
  const language = languageOf(pathname);
  const href = otherLanguagePath(pathname);

  return (
    <Link
      href={href}
      hrefLang={language === "pt" ? "en" : "pt-BR"}
      scroll={false}
      /* "lang": a folha não faz a cortina de troca de página (TarjaSheet) — o conteúdo é o mesmo */
      transitionTypes={["lang"]}
      /* a query vai junto na mão (o convite de avaliação vive nela): `useSearchParams` tiraria as
         páginas estáticas do HTML pronto */
      onClick={(event) => {
        if (!window.location.search) return;
        event.preventDefault();
        router.push(href + window.location.search, { scroll: false, transitionTypes: ["lang"] });
      }}
      aria-label={language === "pt" ? "PT / EN: switch to English" : "PT / EN: mudar para português"}
      className="group -m-2 flex items-center gap-[0.5em] p-2 font-bold focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      {(["pt", "en"] as const).map((code, i) => (
        <span key={code} className="flex items-center gap-[0.5em]">
          {i > 0 && <span className="opacity-30">/</span>}
          <span className={`transition-opacity ${language === code ?"opacity-100" : "opacity-40 group-hover:opacity-70"}`}>{code.toUpperCase()}</span>
        </span>
      ))}
    </Link>
  );
}

/** Sol/lua no mesmo corpo do LangSwitch ao lado, medido em `em` para herdar de quem envolve.
    Quem troca o ícone é o CSS, não o estado: os dois são renderizados e o `dark:` esconde um.
    Isso resolve de graça o problema que o LangSwitch não tem — o servidor não sabe o tema do
    visitante, então qualquer ícone escolhido em JS erraria no primeiro render e piscaria.
    O nome acessível não cita o tema atual pelo mesmo motivo: diz o que o clique faz, e vale
    nos dois sentidos. */
/** `className` troca o visual padrão: no trilho do painel o botão é o quadrado inteiro, não só o ícone. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { toggleTheme } = useTheme();
  const { language } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={language === "pt" ? "Alternar tema claro e escuro" : "Toggle light and dark theme"}
      className={
        className ??
        "opacity-50 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current"
      }
    >
      <MoonIcon className="h-[1.35em] w-[1.35em] dark:hidden" aria-hidden weight="bold" />
      <SunIcon className="hidden h-[1.35em] w-[1.35em] dark:block" aria-hidden weight="bold" />
    </button>
  );
}

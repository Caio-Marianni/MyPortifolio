"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "theme";

/* Cor da barra do navegador no celular: espelha o `--surface` de cada tema no globals.css.
   O layout entrega a do claro (o padrão); isto aqui é para quem escolheu escuro. */
const BROWSER_CHROME: Record<Theme, string> = { light: "#F1ECE5", dark: "#17171A" };

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  /* Mesmo motivo do LanguageProvider: nada de `return null` antes de montar — o provider
     envolve o site inteiro e isso deixaria todas as páginas sem HTML no servidor.
     Aqui nem faria diferença: quem decide o tema é o script do <head>, que roda antes do
     primeiro paint. Este efeito só lê o resultado dele. */
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    setMounted(true);
  }, []);

  /* O guarda `mounted` não é decoração: no primeiro commit `theme` ainda é o "light" do
     useState, então rodar isto ali tiraria a classe `dark` que o script acabou de pôr —
     flash creme na cara de quem escolheu escuro, exatamente o que o script evita. */
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", BROWSER_CHROME[theme]));
  }, [theme, mounted]);

  /* Sem o memo, `value` é objeto novo a cada render e toda a árvore re-renderiza a cada
     tecla digitada no formulário de contato. */
  const value = useMemo<ThemeContextType>(
    () => ({
      theme,
      toggleTheme: () => {
        const next = theme === "light" ? "dark" : "light";
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {}
        setTheme(next);
      },
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

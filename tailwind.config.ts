import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/pages/**/*.{js,ts,jsx,tsx,mdx}", "./src/components/**/*.{js,ts,jsx,tsx,mdx}", "./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      /* Os canais RGB moram no globals.css, em `:root` e `.dark`; aqui só o nome do papel.
         `<alpha-value>` é o que faz `text-ink/45` e `border-chrome-ink/10` existirem — sem ele
         cada opacidade do site (e são dezenas) viraria uma variável nova. Por isso token
         nomeado em vez de `bg-[var(--ink)]` solto no arbitrário. */
      colors: {
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-raised": "rgb(var(--surface-raised) / <alpha-value>)",
        "surface-sunken": "rgb(var(--surface-sunken) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        /* A tarja preta da navbar/rail: elemento de identidade, não "o modo escuro".
           Nos dois temas ela é mais escura que a página. */
        chrome: "rgb(var(--chrome) / <alpha-value>)",
        "chrome-ink": "rgb(var(--chrome-ink) / <alpha-value>)",
        /* Botão sólido invertido: escuro sobre creme no claro, creme sobre escuro no escuro. */
        fill: "rgb(var(--fill) / <alpha-value>)",
        "fill-ink": "rgb(var(--fill-ink) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-hover": "rgb(var(--accent-hover) / <alpha-value>)",
        /* texto sobre o laranja: branco no claro, quase-preto no escuro, onde o laranja sobe */
        "accent-ink": "rgb(var(--accent-ink) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        /* o botão de adicionar do painel (novo cliente, novo documento) */
        add: "rgb(var(--add) / <alpha-value>)",
        "add-ink": "rgb(var(--add-ink) / <alpha-value>)",
        /* fundo do painel atrás da folha: trilho do menu, bloco das abas, cabeçalho da lista */
        rail: "rgb(var(--rail) / <alpha-value>)",
        "rail-ink": "rgb(var(--rail-ink) / <alpha-value>)",
        /* A folha branca ao lado da tarja e o creme dos cards sobre ela. O site fica sempre no
           claro; no painel os dois escurecem com o tema. */
        sheet: "rgb(var(--sheet) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        /* o cabeçalho do bloco da ficha (SectionCard), destacado do corpo creme */
        "paper-head": "rgb(var(--paper-head) / <alpha-value>)",
      },
      /* Três degraus de corpo e nada entre eles: meta (rótulos, legendas, faixas), ui (menus,
         botões, linhas de lista) e body (texto corrido). Títulos ficam no `clamp` de cada peça.
         Campo de formulário é 16px fixo no FIELD — piso do Safari, não degrau da escala. */
      /* A variável (`--fs-*`) só existe no painel (.painel, globals.css), um degrau abaixo; no
         site vale o número de reserva. */
      fontSize: {
        meta: "var(--fs-meta, 12px)",
        ui: "var(--fs-ui, 13.5px)",
        body: "var(--fs-body, 15px)",
      },
      /* Uma abertura só para a Makaio em caixa alta, em qualquer título do site e do painel. */
      letterSpacing: {
        display: "0.08em",
      },
      /* A voz técnica do site é o `font-mono` que já vem no Tailwind — nada a declarar aqui.
         Só as três famílias que o repo carrega de fato. */
      /* Brilho das estrelas da nota: parado quase o tempo todo, um lampejo curto e volta.
         O `drop-shadow` em `em` acompanha o tamanho da estrela. */
      keyframes: {
        "star-shine": {
          "0%, 70%, 100%": { filter: "brightness(1)" },
          "78%": { filter: "brightness(1.55) drop-shadow(0 0 0.3em rgb(var(--accent) / 0.75))" },
        },
        /* a nota contando de 0.0 (Score); o fim é o valor da própria nota */
        score: { from: { "--score": "0" } },
        /* estrelas da nota enchendo da esquerda para a direita (Stars `reveal`); o fim é o recorte da nota */
        "star-fill": {
          from: { clipPath: "inset(0 100% 0 0)" },
          to: { clipPath: "var(--fill-end)" },
        },
        /* sobe um pouco e aparece: cards de avaliação ao trocar o filtro, conteúdo da home no fim da
           intro, linhas do "Ver mais" e janelas (<dialog>) ao abrir */
        rise: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "none" },
        },
        /* o fundo escuro atrás de uma janela (<dialog>) aparecendo junto com ela */
        "fade-in": { from: { opacity: "0" } },
        /* linha de lista do painel entrando ao trocar o filtro (rowIn, styles.ts): menos curso que o
           `rise`, que o painel é ferramenta e não vitrine */
        "row-in": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        /* o anel do placar enchendo de zero; o fim é o strokeDasharray do círculo (score-area.tsx) */
        "ring-fill": { from: { strokeDasharray: "0 100" } },
        /* intro "faixa partida": a linha laranja risca a borda da tarja de cima
           para baixo e some; a capa preta sai para a direita (só no desktop) */
        "faixa-draw": { from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } },
        "fade-out": { to: { opacity: "0" } },
        "faixa-open-x": { to: { transform: "translateX(101%)" } },
        /* intro do celular: a folha sobe de baixo da tela até o lugar, por cima da tarja parada */
        "faixa-rise": { from: { transform: "translateY(45svh)" }, to: { transform: "none" } },
        /* Painel. `flash`: o item que você acabou de salvar ou receber acende em laranja e apaga.
           Só sombra: a de dentro tinge o item por cima do fundo, a de fora estende o tom 8px sem
           mexer no layout — e a cor de fundo do próprio item (o creme de um card) fica intacta.
           `reveal-x`: a barra de recebido enchendo da esquerda (o mesmo recorte do star-fill).
           `grow-x`: o fio de cada etapa acendendo, um depois do outro. */
        flash: {
          "0%, 35%": { boxShadow: "0 0 0 8px rgb(var(--accent) / 0.12), inset 0 0 0 100vmax rgb(var(--accent) / 0.12)" },
          "100%": { boxShadow: "0 0 0 8px transparent, inset 0 0 0 100vmax transparent" },
        },
        "reveal-x": { from: { clipPath: "inset(0 100% 0 0)" }, to: { clipPath: "inset(0 0 0 0)" } },
        "grow-x": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        /* o aviso do painel (ActionNotice): aparece, fica e some. Só opacidade, que vale também
           para quem pediu menos movimento; o `visibility` no fim tira ele do clique e do Tab. */
        /* a janela do painel (Modal) subindo de baixo ao abrir, e descendo ao fechar */
        "modal-in": {
          from: { opacity: "0", transform: "translateY(28px)" },
          to: { opacity: "1", transform: "none" },
        },
        "modal-out": {
          from: { opacity: "1", transform: "none" },
          to: { opacity: "0", transform: "translateY(28px)" },
        },
        notice: {
          "0%": { opacity: "0" },
          "4%, 88%": { opacity: "1" },
          "100%": { opacity: "0", visibility: "hidden" },
        },
      },
      animation: {
        "star-shine": "star-shine 4.5s ease-in-out infinite",
        /* 800ms e ease-out cúbico: a mesma conta do use-count-up, então a cor anda junto com o número */
        "star-fill": "star-fill 800ms cubic-bezier(0.33, 1, 0.68, 1) both",
        score: "score 800ms cubic-bezier(0.33, 1, 0.68, 1) both",
        /* `both`: o card fica invisível durante o próprio atraso, senão piscava antes de entrar */
        rise: "rise 450ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        "fade-in": "fade-in 300ms ease-out both",
        "row-in": "row-in 260ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        "ring-fill": "ring-fill 900ms cubic-bezier(0.2, 0.7, 0.2, 1) 100ms both",
        /* tempos da intro: linha em 0–450ms, capa abre de 520ms a 1270ms, conteúdo sobe a partir de 950ms */
        "faixa-line": "faixa-draw 450ms cubic-bezier(0.7, 0, 0.2, 1) both, fade-out 300ms linear 1000ms forwards",
        "faixa-open-x": "faixa-open-x 750ms cubic-bezier(0.7, 0, 0.2, 1) 520ms forwards",
        /* celular: linha risca o pé da tarja em 0–450ms, a folha sobe de 450ms a 1150ms e a cobre;
           a linha some por baixo dela. 45svh tira a folha (e a barra de contato presa nela) da tela. */
        "faixa-line-x": "grow-x 450ms cubic-bezier(0.7, 0, 0.2, 1) both, fade-out 300ms linear 900ms forwards",
        "faixa-rise": "faixa-rise 700ms cubic-bezier(0.2, 0.7, 0.2, 1) 450ms both",
        flash: "flash 1.8s ease-out",
        "reveal-x": "reveal-x 800ms cubic-bezier(0.33, 1, 0.68, 1) 150ms both",
        "grow-x": "grow-x 400ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        notice: "notice 7s ease-out forwards",
        "modal-in": "modal-in 260ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        /* 180ms: sair é mais rápido que entrar; `forwards` segura o fim até a janela sair de vez */
        "modal-out": "modal-out 180ms cubic-bezier(0.4, 0, 1, 1) forwards",
        "backdrop-out": "fade-out 180ms ease-in forwards",
      },
      fontFamily: {
        inter: ["var(--font-inter)", "sans-serif"],
        makaio: ["var(--font-makaio)", "sans-serif"],
        ricko: ["var(--font-ricko)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

/* Chave da intro no sessionStorage, num arquivo sem React: a page (componente de servidor) a usa
   no script inline e o hook use-intro (cliente) também — importar o hook direto na page o Next
   recusa, porque ele usa useEffect. */
export const INTRO_KEY = "home-intro";

/* A intro espera o retrato carregar (senão ele surge no meio dela): o themeScript marca
   `data-intro="wait"`, que pausa as animações da home, e solta com este evento quando a imagem
   deste id carrega — ou falha, ou passam INTRO_WAIT_MS, para a intro nunca ficar presa. */
export const INTRO_READY = "intro-ready";
export const INTRO_PORTRAIT_ID = "intro-portrait";
export const INTRO_WAIT_MS = 2000;

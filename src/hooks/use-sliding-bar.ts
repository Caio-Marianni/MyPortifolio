import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type BarBox = { left: number; width: number };

/* A barra laranja das abas do painel (ListTabs, SheetTabs): uma peça só que desliza até a aba
   escolhida, na hora do clique. Mede o link antes de pintar e de novo quando a largura muda (fonte
   que carregou, janela). Antes de medir — o primeiro paint, que vem do servidor — `bar` é null e a
   aba atual pinta o próprio sublinhado no mesmo lugar (SlidingBar, tabLinkClass). `sliding` liga a
   transição só com a barra já no lugar, senão ela entraria deslizando do canto. */
export function useSlidingBar<K extends string>(selected: K) {
  const [bar, setBar] = useState<BarBox | null>(null);
  const [sliding, setSliding] = useState(false);
  const links = useRef<Partial<Record<K, HTMLAnchorElement | null>>>({});

  useLayoutEffect(() => {
    const measure = () => {
      const link = links.current[selected];
      if (link) setBar({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [selected]);

  useEffect(() => {
    if (bar && !sliding) setSliding(true);
  }, [bar, sliding]);

  /** o `ref` do link de cada aba: é dele que sai a posição da barra */
  const linkRef = (key: K) => (element: HTMLAnchorElement | null) => {
    links.current[key] = element;
  };

  return { linkRef, bar, sliding };
}

"use client";

import { useId, useState, type ReactNode } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/ssr";

/** Bloco que abre e fecha pelo título, com a altura animada — e quem o contém (a janela do Modal)
    cresce junto, sem pulo. A altura vai pelo truque do grid (`grid-rows` de 0fr a 1fr), que
    funciona em qualquer navegador; o <details> nativo só anima no Chrome recente.
    Fechado, o conteúdo continua montado (os campos seguem no envio do formulário, como no
    <details>), mas `inert` o tira do Tab e do leitor de tela. */
export function Collapsible({
  summary,
  defaultOpen = false,
  className = "",
  children,
}: {
  summary: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-2 p-4 text-left"
      >
        {summary}
        <CaretDownIcon
          className={`h-4 w-4 text-ink/45 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          aria-hidden
          weight="bold"
        />
      </button>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-4 pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

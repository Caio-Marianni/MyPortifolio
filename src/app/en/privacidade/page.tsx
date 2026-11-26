import type { Viewport } from "next";
import { pageMetadata } from "@/data/seo";
import Privacidade from "@/app/privacidade/page";

/* a mesma política de app/privacidade, em inglês pela URL — o caminho fica igual ao do português
   para o PT/EN só trocar o prefixo */
export const metadata = pageMetadata("/privacidade", "en");
export const viewport: Viewport = { themeColor: "#111111" };

export default Privacidade;

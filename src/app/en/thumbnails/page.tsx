import type { Viewport } from "next";
import { pageMetadata } from "@/data/seo";
import Thumbnails from "@/app/thumbnails/page";

/* a mesma galeria de app/thumbnails, em inglês pela URL */
export const metadata = pageMetadata("/thumbnails", "en");
export const viewport: Viewport = { themeColor: "#111111" };

export default Thumbnails;

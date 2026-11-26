import type { Viewport } from "next";
import { PrivacyPage } from "@/components/site/privacy-page";
import { pageMetadata } from "@/data/seo";

/* em inglês: app/en/privacidade/page.tsx */
export const metadata = pageMetadata("/privacidade", "pt");

export const viewport: Viewport = { themeColor: "#111111" };

export default function Privacidade() {
  return <PrivacyPage />;
}

import type { Viewport } from "next";
import { pageMetadata } from "@/data/seo";
import Reviews from "@/app/reviews/page";

/* a mesma página de app/reviews, em inglês pela URL */
export const metadata = pageMetadata("/reviews", "en");
export const viewport: Viewport = { themeColor: "#111111" };
export const revalidate = 86400;

export default Reviews;

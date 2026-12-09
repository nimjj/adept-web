import type { MetadataRoute } from "next";
import { ROUTES, SITE_URL } from "@/lib/site";

const JOBS = ["/index.php/2026/07/27/java-dev/", "/index.php/2026/07/27/senior-full-stack-developer/", "/index.php/2026/07/28/senior-full-stack-developer-2/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...ROUTES, ...JOBS].map((r) => ({ url: `${SITE_URL}${r}`, changeFrequency: "monthly", priority: r === "/" ? 1 : 0.7 }));
}

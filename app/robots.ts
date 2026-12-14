import { base } from "./data";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: base + "/sitemap.xml",
  };
}

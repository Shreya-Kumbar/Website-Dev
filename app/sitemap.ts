import { base, read } from "./data";
export const dynamic = "force-static";
export const revalidate = 60;
export default async function sitemap() {
  return [
    "",
    "/products",
    "/contact",
    "/about",
    "/services",
    "/offers",
    ...(await read("products"))
      .filter((p) => !p.example)
      .map((p) => "/products/" + p.id),
  ].map((path) => ({ url: base + path }));
}

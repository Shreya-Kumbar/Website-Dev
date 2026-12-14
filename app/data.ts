import { createClient } from "@supabase/supabase-js";
export const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const db = () =>
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      )
    : null;
export const defaults = {
  name: "Dev Computer",
  address:
    "Mahanth Sah Chowk, Near Naka No. 1, Town Thana, KVJ Nagar, Sitamarhi, Bihar 843302",
  phone: "+919835041809",
  alternate: "08048158697",
  email: "dev_computer@rediffmail.com",
  hours: "10:30 AM – 8:00 PM (please call to confirm)",
};
export const cats = ["Laptops", "Desktops", "Accessories"];
export const art = (c: string) =>
  "/" +
  (["laptop", "desktop", "accessories"][cats.indexOf(c)] || "accessories") +
  ".svg";
export const examples = [
  "Lenovo IdeaPad Slim 3",
  "Lenovo ThinkPad",
  "Desktop computers",
  "Headphones",
].map((name, i) => ({
  name,
  category: cats[Math.max(0, i - 1)],
  brand: i < 2 ? "Lenovo" : "",
  id: "example-" + i,
  example: true,
}));
export async function read(table: string): Promise<any[]> {
  const client = db();
  if (!client)
    return table === "products"
      ? examples
      : table === "categories"
        ? cats.map((name) => ({ name }))
        : [defaults];
  const { data, error } = await client
    .from(table)
    .select("*")
    .order(table === "shop_details" ? "id" : "name");
  if (error) throw Error("Store data is temporarily unavailable");
  return data;
}
export async function shop() {
  return (await read("shop_details"))[0] || defaults;
}
export const maps = (s: any) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(s.name + ", " + s.address);
export const wa = (s: any, p?: any) =>
  "https://wa.me/" +
  s.phone.replace(/\D/g, "") +
  "?text=" +
  encodeURIComponent(
    "Hello " +
      s.name +
      ", please confirm price and availability for " +
      (p ? p.name + " " + base + "/products/" + p.id : "your computers."),
  );
export const price = (p: any) =>
  p.price == null
    ? "Contact for price"
    : "₹" + Number(p.price).toLocaleString("en-IN");

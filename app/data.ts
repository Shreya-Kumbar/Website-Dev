import india from "./india.json"
import { createClient } from "@supabase/supabase-js";
export const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const makeClient = () =>
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      )
    : null;
const sessionClient = makeClient();
export const db = () => sessionClient;
const catalogClient = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
 {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"public-catalog"}}) : null;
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
const original = [
  {
    name: "HP 15 · 15-fd0262TU",
    id: "hp-15",
    brand: "HP",
    category: "Laptops",
    processor: "Intel Core 5 120U",
    ram: "24 GB",
    ssd: "512 GB",
    screen_size: "15–15.9 inches",
    specifications: "15.6-inch display · Windows 11 Home · Natural Silver",
    price: 84004,
    example: true,
  },
  {
    name: "ASUS Chromebook CX14",
    id: "asus-cx14",
    brand: "ASUS",
    processor: "Intel Celeron Dual Core N50",
    ram: "4 GB",
    storage: "64 GB eMMC",
    category: "Laptops",
    specifications: "14-inch display · LPDDR4 RAM · ChromeOS",
    screen_size: "14–14.9 inches",
    warranty: "1 year onsite (reference listing)",
    price: 22990,
    example: true,
  },
  ...[
    [
      "Lenovo IdeaPad Slim 3",
      "Lenovo",
      "Laptops",
      "example-0",
      "Everyday laptop for studying, browsing and office work. Ask about available memory and storage options.",
    ],
    [
      "Lenovo ThinkPad",
      "Lenovo",
      "Laptops",
      "example-1",
      "Business laptop for documents, meetings and multitasking. Ask about model and processor options.",
    ],
    [
      "Dell Slim Desktop",
      "Dell",
      "Desktops",
      "example-2",
      "Compact tower for home or office desks. Ask about monitor and keyboard bundles.",
    ],
    [
      "HP All-in-One Desktop",
      "HP",
      "Desktops",
      "hp-all-in-one",
      "A desktop computer built into the display. Ask about screen sizes and included accessories.",
    ],
    [
      "Custom Gaming Tower",
      "Custom build",
      "Desktops",
      "gaming-tower",
      "Windowed case with illuminated fans. Ask for a graphics card and processor combination within your budget.",
    ],
    [
      "HP Mini Desktop",
      "HP",
      "Desktops",
      "mini-desktop",
      "Small desktop for a compact workspace. Ask about compatible monitors, memory and SSD options.",
    ],
    [
      "HP Over-Ear Headphones",
      "HP",
      "Accessories",
      "example-3",
      "Padded ear cups and adjustable headband. Confirm device compatibility before ordering.",
    ],
    [
      "HP Wireless Mouse",
      "HP",
      "Accessories",
      "wireless-mouse",
      "Compact wireless mouse for a laptop or desktop. Ask about receiver and Bluetooth options.",
    ],
    [
      "Full-Size Keyboard",
      "",
      "Accessories",
      "keyboard",
      "Full-size keyboard with a dedicated numeric keypad for typing and data entry.",
    ],
    [
      "Laptop Backpack",
      "",
      "Accessories",
      "backpack",
      "Everyday backpack with a front pocket. Share your laptop screen size to check the fit.",
    ],
  ].map(([name, brand, category, id, specifications]) => ({
    name,
    brand,
    category,
    id,
    specifications,
    example: true,
  })),
].map((item, i) => ({ ...item, images: ["/catalog/" + i + ".webp"] }));
const additions=india.filter(r=>r.id!=="lenovo-ideapad-slim-3").map(r=>({...r,example:true,category:"Laptops",images:r.images}))
export const examples:any[]=[...original.map(p=>p.id==="example-0"?{...p,...india.find(r=>r.id==="lenovo-ideapad-slim-3"),id:p.id}:p),...additions]
export async function read(table: string): Promise<any[]> {
  const client = catalogClient;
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

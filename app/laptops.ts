import india from "./india.json"
export const titles: Record<string, string> = {
  brand: "Brand",
  processor: "Processor",
  ram: "RAM capacity",
  ssd: "SSD capacity",
  screen_size: "Screen size",
  generation: "Processor generation",
  storage: "Other storage",
};
export const choices: Record<string, string[]> = {
  brand: Array.from(new Set(["Lenovo", "Dell", "HP", "ASUS", "Acer", "MSI",...india.map(p=>p.brand).sort()])),
  processor: [
    "Intel Core i3",
    "Intel Core i5",
    "Intel Core i7",
    "AMD Ryzen 5 Quad Core",
    "AMD Ryzen 5 Hexa Core",
    "AMD Ryzen 7 Octa Core",
    "Intel Core 3",
    "Intel Core 5",
    "Intel Core 7",
  ],
  ram: [4, 8, 16, 24, 32, 64].map((x) => x + " GB"),
  ssd: [
    "8 GB",
    "64 GB",
    "128 GB",
    "256 GB",
    "500 GB",
    "512 GB",
    "1 TB",
    "2 TB",
  ],
  screen_size: [
    "Below 12 inches",
    "12–12.9 inches",
    "13–13.9 inches",
    "14–14.9 inches",
    "15–15.9 inches",
    "16–17.9 inches",
    "18–20 inches",
    "Above 20 inches",
  ],
  generation: ["10th Gen", "11th Gen", "12th Gen", "13th Gen", "14th Gen"],
};
export function value(p: any, k: string) {
  let raw = String(p[k] || "").trim();
  if (k === "ssd" && !raw && /ssd/i.test(p.storage || "")) raw = p.storage;
  if (k === "storage" && /ssd/i.test(raw)) return "";
  if (k === "ram" || k === "ssd")
    raw = raw
      .replace(/(ram|ssd|nvme)/gi, "")
      .trim()
      .replace(/^(\d+)\s*(gb|tb)$/i, (_, n, u) => n + " " + u.toUpperCase());
  if (k === "processor")
    raw = raw
      .replace(/^core /i, "Intel Core ")
      .replace(/^ryzen /i, "AMD Ryzen ");
  return choices[k]?.find((x) => x.toLowerCase() === raw.toLowerCase()) || raw;
}

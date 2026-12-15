import { Catalog } from "../ui";
import { read, shop } from "../data";
export const metadata = {
  title: "Laptops, Desktops & Accessories in Sitamarhi | Dev Computer",
  alternates: { canonical: "/products" },
};
export default async function Page() {
  return (
    <section className="wrap blockspace">
      <h1>Products</h1>
      <Catalog
        phone={(await shop()).phone}
        list={await read("products")}
        categories={(await read("categories")).map((c) => c.name)}
      />
    </section>
  );
}

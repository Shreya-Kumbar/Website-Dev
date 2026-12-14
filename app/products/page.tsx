import { Catalog } from "../ui";
import { read } from "../data";
export const metadata = {
  title: "Laptops, Desktops & Accessories in Sitamarhi | Dev Computer",
  alternates: { canonical: "/products" },
};
export default async function Page() {
  return (
    <section className="wrap blockspace">
      <h1>Products</h1>
      <Catalog list={await read("products")} />
    </section>
  );
}

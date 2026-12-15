import { shop, read } from "../data";
import { Promotions, Desk } from "../promos";
export const metadata = {
  title: "Offers | Dev Computer Sitamarhi",
  alternates: { canonical: "/offers" },
};
export default async function Offers() {
  const s = await shop();
  return (
    <section className="wrap blockspace">
      <h1>Store offers</h1>
      <Promotions store={s} items={await read("products")} full />
      <Desk store={s} />
    </section>
  );
}

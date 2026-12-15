import { shop } from "../data";
import { Desk } from "../promos";
import Visit from "../visit";
import Request from "./request";
export const metadata = {
  title: "Laptop Service & Repair in Sitamarhi | Dev Computer",
  description:
    "Check the repair desk status and contact Dev Computer in Sitamarhi for a laptop repair estimate.",
  alternates: { canonical: "/services" },
};
export default async function Page() {
  const s = await shop();
  return (
    <>
      <section className="wrap blockspace">
        <h1>Laptop service &amp; repair</h1>
        <Desk store={s} />
        <Request phone={s.phone} />
      </section>
      <Visit />
    </>
  );
}

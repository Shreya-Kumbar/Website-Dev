import Visit from "../visit";
export const metadata = {
  title: "Contact Dev Computer | Sitamarhi",
  alternates: { canonical: "/contact" },
};
export default function Page() {
  return (
    <>
      <section className="wrap pt-16">
        <h1>Contact Dev Computer</h1>
        <p>
          Call or message us to check a model, confirm today’s price or plan
          your visit.
        </p>
      </section>
      <Visit />
    </>
  );
}

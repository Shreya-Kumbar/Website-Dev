import Visit from "../visit";
export const metadata = {
  title: "In-store services | Sitamarhi",
  alternates: { canonical: "/services" },
};
export default function Page() {
  return (
    <>
      <section className="wrap pt-16">
        <h1>In-store services</h1>
        <p>
          Compare laptop processors, memory and storage with our team. Ask us
          about accessory compatibility, warranty coverage and EMI options for
          your preferred model.
        </p>
      </section>
      <Visit />
    </>
  );
}

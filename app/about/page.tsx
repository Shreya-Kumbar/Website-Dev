import Visit from "../visit";
export const metadata = {
  title: "About Dev Computer | Sitamarhi",
  alternates: { canonical: "/about" },
};
export default function Page() {
  return (
    <>
      <section className="wrap pt-16">
        <h1>About Dev Computer</h1>
        <p>
          Since 2002, our computer shop at Mahanth Sah Chowk in Sitamarhi has
          helped local customers choose laptops, desktops and accessories. Bring
          your budget and the software you use to the store so we can compare
          options together.
        </p>
      </section>
      <Visit />
    </>
  );
}

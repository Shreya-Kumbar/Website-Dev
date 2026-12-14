import { read, shop, wa, base, price, db } from "../../data";
import { notFound } from "next/navigation";
import { Gallery } from "../../ui";
export async function generateStaticParams() {
  return (await read("products")).map(({ id }) => ({ id }));
}
async function product(params: any) {
  const { id } = await params;
  const p = (await read("products")).find((x) => x.id === id);
  if (!p) notFound();
  return p;
}
export async function generateMetadata({ params }: any) {
  const p = await product(params);
  return {
    title: p.name + " | Dev Computer Sitamarhi",
    description: p.specifications || p.name,
    robots: p.example ? { index: false } : undefined,
    alternates: { canonical: "/products/" + p.id },
    openGraph: { title: p.name, images: p.images || [] },
  };
}
export default async function Page({ params }: any) {
  const p = await product(params),
    s = await shop();
  return (
    <section className="wrap blockspace grid md:grid-cols-2 gap-10">
      {!p.example && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: p.name,
              image: p.images,
              description: p.specifications,
              brand: p.brand,
              offers:
                p.price == null
                  ? undefined
                  : {
                      "@type": "Offer",
                      priceCurrency: "INR",
                      price: p.price,
                      url: base + "/products/" + p.id,
                      availability:
                        "https://schema.org/" +
                        (p.stock ? "InStock" : "OutOfStock"),
                    },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <Gallery p={p} />
      <div>
        <a href="/products/">← Products</a>
        <h1 className="my-6">{p.name}</h1>
        <h3>
          {price(p)} {p.discount > 0 && <small>({p.discount}% off)</small>}
        </h3>
        <p>
          {p.example
            ? "Illustrative example. Confirm model, stock, specifications and warranty with the shop."
            : p.stock
              ? "In stock"
              : "Out of stock"}
        </p>
        {[
          "brand",
          "processor",
          "ram",
          "storage",
          "specifications",
          "warranty",
        ].map(
          (k) =>
            p[k] && (
              <div key={k} className="border-b py-3 whitespace-pre-line">
                <b className="capitalize">{k} · </b>
                {p[k]}
              </div>
            ),
        )}
        <div className="actions">
          <a className="btn" href={wa(s, p)}>
            Enquire on WhatsApp
          </a>
          <a className="btn light" href={"tel:" + s.phone}>
            Call Now
          </a>
        </div>
      </div>
    </section>
  );
}

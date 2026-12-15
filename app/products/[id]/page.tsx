import { attributes } from "../../attributes";
import { Stock } from "../../promos";
import { titles } from "../../laptops";
import { read, shop, wa, base, price, db } from "../../data";
import { notFound } from "next/navigation";
import { ReviewSection } from "../../reviews";
import { ShieldCheck } from "lucide-react";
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
    <section className="wrap blockspace detail">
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
      <div className="crumb">
        <a href="/">Home</a> /{" "}
        <a href={"/products/?category=" + encodeURIComponent(p.category)}>
          {p.category}
        </a>{" "}
        / {p.name}
      </div>
      <div className="detail-grid">
        <Gallery p={p} />
        <div>
          <small>{p.example ? "Illustrative example" : p.brand}</small>
          <h1 className="my-6">{p.name}</h1>
          <a className="reviewlink" href="#reviews">
            Customer reviews ↓
          </a>
          <h3>
            {price(p)} {p.example && p.price && <small>Reference price</small>}{" "}
            {p.discount > 0 && <small>({p.discount}% off)</small>}
          </h3>
          <p>
            {p.example
              ? "Illustrative image. Confirm the exact model, price and availability with Dev Computer."
              : p.stock
                ? "In stock"
                : "Out of stock"}
          </p>
          {p.example && <Stock p={p} />}
          <div className="warranty">
            <ShieldCheck />{" "}
            <div>
              <b>Warranty</b>
              <br />
              {p.warranty || "Contact the store to confirm coverage."}
            </div>
          </div>
          <h3 className="mt-7">Specifications</h3>
          {!(
            p.processor ||
            p.specifications ||
            p.ram ||
            p.storage ||
            p.ssd
          ) && <p>Ask the store for available configurations.</p>}
          {[
            "brand",
            "processor",
            "generation",
            "screen_size",
            "ssd",
            "ram",
            "storage",
            ...Object.keys(attributes),
            "specifications",
          ].map(
            (k) =>
              p[k] && (
                <div key={k} className="border-b py-3 whitespace-pre-line">
                  <b className="capitalize">
                    {attributes[k] || titles[k] || k} ·{" "}
                  </b>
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
      </div>
      <ReviewSection id={p.id} />
    </section>
  );
}

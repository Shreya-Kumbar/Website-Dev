import "./style.css";
import { shop, base, maps } from "./data";
import { Header } from "./ui";
import { MapPin, Phone, Clock3, Mail } from "lucide-react";
export const revalidate = 60;
export const metadata = {
  metadataBase: new URL(base),
  title: "Dev Computer – Laptop Shop in Sitamarhi, Bihar",
  description:
    "Explore laptops, desktops and accessories at Dev Computer, Mahanth Sah Chowk, Sitamarhi. Ask about prices, EMI and local support.",
};
function Json({ value }: any) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...value,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export default async function Layout({ children }: any) {
  const s = await shop();
  return (
    <html lang="en-IN">
      <body>
        <Json
          value={{
            "@type": "ComputerStore",
            name: s.name,
            address: s.address,
            telephone: s.phone,
            email: s.email,
            url: base,
            foundingDate: "2002",
          }}
        />
        <div className="strip">
          <div className="wrap flex justify-between">
            <a href={maps(s)}>
              <MapPin /> Sitamarhi, Bihar
            </a>
            <span className="flex gap-6">
              <a href={"tel:" + s.phone}>
                <Phone />
                {s.phone}
              </a>
              <a className="email" href={"mailto:" + s.email}>
                <Mail />
                {s.email}
              </a>
            </span>
          </div>
        </div>
        <Header s={s} />
        <main>{children}</main>
        <footer>
          <div className="wrap flex flex-wrap justify-between gap-6">
            <div>© 2026 {s.name} · Sitamarhi</div>
            <a href="/products/">Products</a>
            <a href="/about/">About us</a>
            <a href="/services/">Services</a>
            <a href="/contact/">Contact</a>
          </div>
        </footer>
      </body>
    </html>
  );
}

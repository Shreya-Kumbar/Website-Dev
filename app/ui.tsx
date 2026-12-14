"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Phone,
  Menu,
  Search,
  X,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { art, price } from "./data";
export function Header({ s }: any) {
  const [open, set] = useState(false),
    path = usePathname();
  return (
    <header className="wrap">
      <a href="/" className="logo">
        <svg width="44" height="42" viewBox="0 0 44 42">
          <path
            fill="#1464ff"
            d="M1 4H23A17 17 0 0 1 23 38H1L8 30H23A9 9 0 0 0 23 12H8Z"
          />
          <path fill="#10214a" d="M2 17H26L20 25H2Z" />
        </svg>
        {s.name}
      </a>
      <nav className={open ? "show" : ""}>
        {["Home", "Products", "Services", "About Us", "Contact"].map((t, i) => {
          const u = ["/", "/products/", "/services/", "/about/", "/contact/"][
            i
          ];
          return (
            <a
              key={u}
              className={
                path.replace(/\/$/, "") === u.slice(0, -1) ? "active" : ""
              }
              href={u}
            >
              {t}
            </a>
          );
        })}
      </nav>
      <a className="btn" href={"tel:" + s.phone}>
        <Phone size={17} /> Call Now
      </a>
      <button aria-label="Menu" className="menu" onClick={() => set(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Cards({ list }: any) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {list.map((p: any) => (
        <a className="card" href={"/products/" + p.id + "/"} key={p.id}>
          <img alt={p.name} src={p.images?.[0] || art(p.category)} />
          <small>
            {p.example
              ? "Illustrative example"
              : p.stock
                ? "In stock"
                : "Out of stock"}
          </small>
          <h3>{p.name}</h3>
          <div className="flex justify-between">
            {price(p)} <ChevronRight />
          </div>
        </a>
      ))}
    </div>
  );
}
export function Catalog({ list }: any) {
  const [f, set] = useState<any>({});
  useEffect(
    () =>
      set({
        category: new URLSearchParams(location.search).get("category") || "",
      }),
    [],
  );
  const result = list.filter((p: any) =>
    Object.keys(f).every(
      (k) =>
        !f[k] ||
        (k === "search"
          ? [p.name, p.brand, p.category, p.specifications]
              .join(" ")
              .toLowerCase()
              .includes(f[k].toLowerCase())
          : k === "budget"
            ? p.price != null && p.price <= +f[k]
            : p[k] === f[k]),
    ),
  );
  return (
    <>
      <div className="filters">
        <input
          placeholder="Search products"
          aria-label="Search products"
          value={f.search || ""}
          onChange={(e) => set({ ...f, search: e.target.value })}
        />
        {["category", "brand", "processor", "ram", "storage"].map((k) => (
          <select
            key={k}
            aria-label={k}
            value={f[k] || ""}
            onChange={(e) => set({ ...f, [k]: e.target.value })}
          >
            <option value="">
              {k === "ram" ? "RAM" : k[0].toUpperCase() + k.slice(1)}
            </option>
            {Array.from(
              new Set<string>(
                list
                  .map((p: any) => p[k])
                  .filter(Boolean)
                  .concat(k === "category" && f.category ? [f.category] : []),
              ),
            ).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        <input
          aria-label="Maximum price"
          type="number"
          min="0"
          placeholder="Max ₹"
          value={f.budget || ""}
          onChange={(e) => set({ ...f, budget: e.target.value })}
        />
        <button onClick={() => set({})}>Reset</button>
      </div>
      {result.length ? (
        <Cards list={result} />
      ) : (
        <p>
          No matching products. Reset filters or contact the store for
          availability.
        </p>
      )}
    </>
  );
}
export function Gallery({ p }: any) {
  const [i, set] = useState(0);
  return (
    <div>
      <img
        className="gallery"
        alt={p.name}
        src={p.images?.[i] || art(p.category)}
      />
      {p.images?.map((url: string, j: number) => (
        <button key={url} onClick={() => set(j)}>
          <img width="85" src={url} alt={"View " + (j + 1)} />
        </button>
      ))}
    </div>
  );
}

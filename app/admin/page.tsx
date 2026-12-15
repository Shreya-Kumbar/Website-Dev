"use client";
import { attributes } from "../attributes";
import { Controls } from "../promos";
import { Wrench } from "lucide-react";
import { ReviewSection } from "../reviews";
import { Star } from "lucide-react";
import { choices, titles } from "../laptops";
import { useState } from "react";
import { db, defaults, examples, cats, art, price } from "../data";
import {
  Package,
  Store,
  Tags,
  Plus,
  LogOut,
  LockKeyhole,
  Search,
  Pencil,
  Trash2,
  ArrowRight,
} from "lucide-react";
import "./portal.css";
const client = typeof window === "undefined" ? null : db();
const configured = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);
const demoKey = "dev-computer-practice-v1";
const fields = [
  "name",
  "brand",
  "processor",
  "ram",
  "ssd",
  "screen_size",
  "generation",
  "storage",
  "price",
  "discount",
  "warranty",
  "specifications",
  ...Object.keys(attributes),
];
const labels: any = {
  price: "Selling price (₹)",
  discount: "Discount (%)",
  ram: "RAM",
  name: "Product name",
  ...attributes,
};
const tabs = [
  "Products",
  "Categories",
  "Shop details",
  "Reviews",
  "Offers & repairs",
];
export default function Admin() {
  const [data, D] = useState<any>(),
    [edit, E] = useState<any>({}),
    [msg, M] = useState(""),
    [busy, B] = useState(false),
    [page, P] = useState("Products"),
    [filter, F] = useState("All products"),
    [query, Q] = useState("");
  function go(p: string, item: any = {}) {
    P(p);
    E(item);
    M("");
    window.scrollTo(0, 0);
  }
  async function check(q: any) {
    const r = await q;
    if (r.error) throw r.error;
    return r.data;
  }
  async function run(
    action: (copy: any) => Promise<void>,
    next: string,
    message: string,
  ) {
    if (busy) return;
    B(true);
    M("Working…");
    try {
      const copy = client ? {} : structuredClone(data);
      await action(copy);
      if (client) {
        if (!(await check(client.rpc("is_store_admin")))) {
          await client.auth.signOut();
          D(null);
          throw Error("Owner access required");
        }
        const [products, categories, store] = await Promise.all(
          ["products", "categories", "shop_details"].map((t) =>
            check(
              client
                .from(t)
                .select("*")
                .order(t === "shop_details" ? "id" : "name"),
            ),
          ),
        );
        D({ products, categories, store: store[0] });
      } else {
        localStorage.setItem(demoKey, JSON.stringify(copy));
        D(copy);
      }
      if (page !== next) {
        go(next);
        F("All products");
        Q("");
      }
      M(message);
    } catch (e: any) {
      M(
        e.name === "QuotaExceededError"
          ? "Browser storage full. Use smaller demo photos."
          : e.message,
      );
    } finally {
      B(false);
    }
  }
  function mutate(table: string, key: any, row: any) {
    const section =
      table === "products"
        ? tabs[0]
        : table === "categories"
          ? tabs[1]
          : tabs[2];
    return run(
      async (copy) => {
        if (client) {
          const t = client.from(table),
            col = table === "categories" ? "name" : "id";
          await check(
            (!key
              ? t.insert(row)
              : row
                ? t.update(row).eq(col, key)
                : t.delete().eq(col, key)
            )
              .select()
              .single(),
          );
        } else if (table === "shop_details") Object.assign(copy.store, row);
        else {
          if (table === "categories") {
            if (
              row &&
              copy.categories.some(
                (c: any) => c.name === row.name && c.name !== key,
              )
            )
              throw Error("Category already exists");
            for (const p of copy.products)
              if (p.category === key) {
                if (!row)
                  throw Error("Move these products to another category first.");
                p.category = row.name;
              }
          }
          const list = copy[table],
            i = list.findIndex(
              (x: any) => (table === "categories" ? x.name : x.id) === key,
            );
          if (!key) list.unshift({ ...row, id: crypto.randomUUID() });
          else if (row)
            Object.assign(
              list[i],
              row,
              "stock" in row ? { stockEdited: true } : {},
            );
          else list.splice(i, 1);
        }
      },
      section,
      row ? "Changes saved" : "Removed",
    );
  }
  function save(ev: any) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    run(
      async (copy) => {
        const row: any = {
          category: f.get("category"),
          published: f.has("published"),
          stock: f.has("stock"),
        };
        for (const k of fields) if (f.has(k)) row[k] = String(f.get(k)).trim();
        if (!row.name) throw Error("Enter a product name");
        row.price = row.price ? Number(row.price) : null;
        row.discount = Number(row.discount);
        row.images = f.getAll("keep");
        const files = (f.getAll("photos") as File[]).filter((x) => x.size);
        if (files.length + row.images.length > 6)
          throw Error("Maximum six photos");
        for (const file of files) {
          if (
            !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
            file.size > 3145728
          )
            throw Error("Choose JPG, PNG or WebP under 3 MB");
          const img = await createImageBitmap(file);
          const valid = img.width * img.height <= 25000000;
          img.close();
          if (!valid) throw Error("Maximum 25 megapixels");
          if (!client) {
            row.images.push(
              await new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(r.result);
                r.onerror = () => reject(Error("Image read failed"));
                r.readAsDataURL(file);
              }),
            );
            continue;
          }
          const path = crypto.randomUUID() + "." + file.type.split("/")[1],
            bucket = client!.storage.from("catalog");
          await check(bucket.upload(path, file));
          row.images.push(bucket.getPublicUrl(path).data.publicUrl);
        }
        if (row.discount && !row.price)
          throw Error("Enter a selling price for discounted items");
        if (!client) {
          if (edit.id)
            Object.assign(
              copy.products.find((p: any) => p.id === edit.id),
              row,
              { stockEdited: true },
            );
          else copy.products.unshift({ ...row, id: crypto.randomUUID() });
          return;
        }
        const table = client!.from("products");
        await check(
          (edit.id ? table.update(row).eq("id", edit.id) : table.insert(row))
            .select()
            .single(),
        );
      },
      "Products",
      "Product saved",
    );
  }
  const products: any[] = data?.products || [];
  const groups: any = {
    "All products": products,
    "In stock": products.filter((p) => p.stock),
    "Out of stock": products.filter((p) => p.stock === false),
    Drafts: products.filter((p) => !p.published),
  };
  const results = groups[filter].filter((p: any) =>
    [p.name, p.category, p.brand]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const status = <div role="status">{msg}</div>;
  if (!data)
    return (
      <div className="portal login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (!client) {
              try {
                const saved=JSON.parse(localStorage.getItem(demoKey)||"null")
                if(saved){
 const pictures=new Map(examples.map(p=>[p.id,p.images]))
 for(const p of saved.products)if(p.example&&!p.images?.length&&pictures.has(p.id))p.images=pictures.get(p.id)
}
if(saved&&!saved.indiaImported){
                 const known=new Set(saved.products.map((p:any)=>p.id))
                 saved.products.push(...examples.slice(12).filter(p=>!known.has(p.id)).map(p=>({...p,stock:false,published:false})))
                 saved.indiaImported=true
                }
                D(saved||{indiaImported:true,
                    products: examples.map((p) => ({
                      ...p,
                      stock: false,
                      published: false,
                    })),
                    categories: cats.map((name) => ({ name })),
                    store: defaults,
                  },
                );
              } catch {
                M("Allow browser storage to try the demo.");
              }
              return;
            }
            run(
              async () => {
                await check(
                  client.auth.signInWithPassword({
                    email: String(f.get("email")),
                    password: String(f.get("password")),
                  }),
                );
              },
              "Products",
              "",
            );
          }}
        >
          <LockKeyhole size={32} color="#155dec" />
          <h2>Owner portal</h2>
          {configured ? (
            <>
              <p>Sign in to manage your store.</p>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  name="password"
                  autoComplete="current-password"
                />
              </label>
            </>
          ) : (
            <p>
              Try the dashboard with sample products. Changes stay in this
              browser. Connect Supabase to manage the live store.
            </p>
          )}
          <button disabled={busy} className="primary">
            {configured ? "Sign in" : "Open demo"} <ArrowRight size={17} />
          </button>
          {status}
        </form>
      </div>
    );
  return (
    <div className="portal">
      <div className="wrap">
        <div className="bar">
          <b>Owner portal</b>
          <button
            onClick={async () => {
              if (client) await client.auth.signOut({ scope: "local" });
              D(null);
              go("Products");
              Q("");
              F("All products");
            }}
            disabled={busy}
          >
            <LogOut size={16} />
            {client ? "Sign out" : "Exit demo"}
          </button>
        </div>
        {!client && (
          <aside>
            Demo mode · Offers, service status and example stock changes preview
            in this browser only. Other edits stay in the dashboard.
          </aside>
        )}
        <fieldset disabled={busy}>
          <div className="tabs">
            {tabs.map((t, i) => {
              const Icon = [Package, Tags, Store, Star, Wrench][i];
              return (
                <button
                  key={t}
                  className={
                    page === t || (!i && !tabs.includes(page)) ? "chosen" : ""
                  }
                  onClick={() => go(t)}
                >
                  <Icon size={17} />
                  {t}
                </button>
              );
            })}
          </div>
          <div className="bar">
            <h2>{page}</h2>
            {page === "Products" && (
              <button className="primary" onClick={() => go("Add product")}>
                <Plus size={17} />
                Add product
              </button>
            )}
          </div>
          {status}
          {page === "Offers & repairs" ? (
            <Controls
              data={data}
              save={(row: any) =>
                run(
                  async (copy) => {
                    if (client)
                      await check(
                        client
                          .from("shop_details")
                          .update(row)
                          .eq("id", 1)
                          .select()
                          .single(),
                      );
                    else Object.assign(copy.store, row);
                  },
                  "Offers & repairs",
                  "Saved. View your storefront to check the update.",
                )
              }
            />
          ) : page === "Reviews" ? (
            <ReviewSection />
          ) : page === "Products" ? (
            <>
              <div className="stats">
                {Object.keys(groups).map((k) => (
                  <button
                    className={filter === k ? "chosen" : ""}
                    key={k}
                    onClick={() => F(k)}
                  >
                    {k}
                    <strong>{groups[k].length}</strong>
                  </button>
                ))}
              </div>
              <section>
                <div className="bar">
                  <label className="find">
                    <Search size={18} />
                    <input
                      placeholder="Search name, brand or category"
                      value={query}
                      onChange={(e) => Q(e.target.value)}
                    />
                  </label>
                  <span>{results.length} results</span>
                </div>
                {results.map((p: any) => (
                  <article key={p.id}>
                    <img alt="" src={p.images?.[0] || art(p.category)} />
                    <div>
                      <b>{p.name}</b>
                      <small>{p.category}</small>
                    </div>
                    <b>{price(p)}</b>
                    <button
                      title="Change stock status"
                      className={p.stock ? "yes" : "no"}
                      onClick={() =>
                        mutate("products", p.id, { stock: !p.stock })
                      }
                    >
                      {p.stock ? "In stock" : "Out of stock"}
                    </button>
                    <button
                      title="Change website visibility"
                      onClick={() =>
                        confirm(
                          (p.published ? "Hide " : "Publish ") + p.name + "?",
                        ) &&
                        mutate("products", p.id, { published: !p.published })
                      }
                    >
                      {p.published ? "Published" : "Draft"}
                    </button>
                    <button onClick={() => go("Edit product", p)}>
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      aria-label={"Delete " + p.name}
                      onClick={() =>
                        confirm("Permanently delete " + p.name + "?") &&
                        mutate("products", p.id, null)
                      }
                    >
                      <Trash2 size={16} color="#ab3343" />
                    </button>
                  </article>
                ))}
                {!results.length && (
                  <p>
                    No matching products. Try another filter or add a product.
                  </p>
                )}
              </section>
            </>
          ) : page === "Categories" ? (
            <section>
              <form
                className="bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const name = String(
                    new FormData(form).get("category"),
                  ).trim();
                  if (name) {
                    mutate("categories", null, { name });
                    form.reset();
                  }
                }}
              >
                <input
                  required
                  placeholder="New category"
                  name="category"
                  maxLength={50}
                />
                <button className="primary">Add category</button>
              </form>
              {data.categories.map(({ name }: any) => (
                <div className="bar line" key={name}>
                  <b>{name}</b>
                  <div>
                    <button
                      onClick={() => {
                        const v = prompt("Category name", name)?.trim();
                        if (v) mutate("categories", name, { name: v });
                      }}
                    >
                      Rename
                    </button>
                    <button
                      onClick={() =>
                        confirm("Remove " + name + "?") &&
                        mutate("categories", name, null)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </section>
          ) : page === "Shop details" ? (
            <form
              className="editor"
              onSubmit={(e) => {
                e.preventDefault();
                mutate(
                  "shop_details",
                  1,
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
              }}
            >
              {Object.keys(defaults).map((k) => (
                <label key={k}>
                  {k === "phone"
                    ? "WhatsApp phone (+91 followed by 10 digits)"
                    : k === "alternate"
                      ? "Alternate phone"
                      : k}
                  <input
                    required
                    name={k}
                    type={k === "email" ? "email" : "text"}
                    pattern={k === "phone" ? "[+]91[0-9]{10}" : undefined}
                    defaultValue={data.store[k]}
                  />
                </label>
              ))}
              <button className="primary">Save shop details</button>
            </form>
          ) : (
            <form className="editor" onSubmit={save}>
              <label>
                Category
                <select required name="category" defaultValue={edit.category}>
                  <option value="">Choose category</option>
                  {data.categories.map((c: any) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                </select>
              </label>
              {Object.entries(choices).map(([k, opts]) => (
                <datalist key={k} id={"opts-" + k}>
                  {opts.map((x) => (
                    <option key={x} value={x} />
                  ))}
                </datalist>
              ))}
              {fields
                .filter((k) => !(k in attributes))
                .map((k) => (
                  <label key={k}>
                    {titles[k] || labels[k] || k}
                    {k === "specifications" ? (
                      <textarea
                        name={k}
                        defaultValue={edit[k]}
                        maxLength={5000}
                      />
                    ) : (
                      <input
                        list={choices[k] ? "opts-" + k : undefined}
                        required={k === "name"}
                        name={k}
                        type={
                          ["price", "discount"].includes(k) ? "number" : "text"
                        }
                        min={k === "price" ? 1 : 0}
                        max={k === "discount" ? 99 : 99999999}
                        step={k === "price" ? 0.01 : 1}
                        defaultValue={edit[k]}
                        placeholder={
                          k === "price" ? "Blank for contact pricing" : ""
                        }
                      />
                    )}
                  </label>
                ))}
              <details className="wide">
                <summary className="cursor-pointer font-bold text-blue-700 py-3">
                  Model number, SKU and additional laptop specifications
                </summary>
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.entries(attributes).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <input
                        name={k}
                        maxLength={240}
                        defaultValue={edit[k] || ""}
                      />
                    </label>
                  ))}
                </div>
              </details>
              <div className="wide">
                Enter the final price after discount. The discount is displayed
                separately.
              </div>
              {edit.images?.map((url: string) => (
                <label key={url}>
                  <img src={url} width={90} alt="Existing product" />
                  Keep photo
                  <input
                    type="checkbox"
                    name="keep"
                    value={url}
                    defaultChecked
                  />
                </label>
              ))}
              <label className="wide">
                Public photos · Up to six, 3 MB each
                <input
                  name="photos"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
              <label>
                <input
                  name="stock"
                  type="checkbox"
                  defaultChecked={edit.stock}
                />{" "}
                In stock
              </label>
              <label>
                <input
                  name="published"
                  type="checkbox"
                  defaultChecked={edit.published}
                />{" "}
                Publish on website
              </label>
              <button type="button" onClick={() => go("Products")}>
                Cancel
              </button>
              <button className="primary">Save product</button>
            </form>
          )}
        </fieldset>
      </div>
    </div>
  );
}

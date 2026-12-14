"use client";
import { useState } from "react";
import { db, defaults } from "../data";
const client = typeof window === "undefined" ? null : db();
const fields = [
  "name",
  "brand",
  "processor",
  "ram",
  "storage",
  "price",
  "discount",
  "warranty",
  "specifications",
];
export default function Admin() {
  const [data, D] = useState<any>(),
    [edit, E] = useState<any>({}),
    [msg, M] = useState(""),
    [busy, B] = useState(false);
  async function check(q: any) {
    const r = await q;
    if (r.error) throw r.error;
    return r.data;
  }
  async function run(action: () => Promise<any>) {
    if (busy) return;
    B(true);
    M("Working…");
    try {
      if (!client) throw Error("Connect Supabase before signing in.");
      await action();
      const [products, categories, store] = await Promise.all(
        ["products", "categories", "shop_details"].map((t) =>
          check(client.from(t).select("*")),
        ),
      );
      D({ products, categories, store: store[0] });
      E({});
      M("Ready");
    } catch (e: any) {
      M(e.message);
    } finally {
      B(false);
    }
  }
  function save(ev: any) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    run(async () => {
      const row: any = {
        category: f.get("category"),
        published: f.has("published"),
        stock: f.has("stock"),
      };
      for (const k of fields) row[k] = String(f.get(k)).trim();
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
        const path = crypto.randomUUID() + "." + file.type.split("/")[1],
          bucket = client!.storage.from("catalog");
        await check(bucket.upload(path, file));
        row.images.push(bucket.getPublicUrl(path).data.publicUrl);
      }
      const table = client!.from("products");
      await check(
        (edit.id ? table.update(row).eq("id", edit.id) : table.insert(row))
          .select()
          .single(),
      );
      ev.target.reset();
    });
  }
  return (
    <div className="wrap blockspace admin">
      <h1>Store dashboard</h1>
      <p role="status" className="sticky top-0 bg-white">
        {msg}
      </p>
      {!data ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(async () => {
              await check(
                client!.auth.signInWithPassword({
                  email: String(f.get("email")),
                  password: String(f.get("password")),
                }),
              );
              if (!(await check(client!.rpc("is_store_admin")))) {
                await client!.auth.signOut();
                throw Error("Administrator access required");
              }
            });
          }}
        >
          <input type="email" name="email" required placeholder="Email" />
          <input
            name="password"
            type="password"
            required
            placeholder="Password"
          />
          <button disabled={busy}>Sign in</button>
        </form>
      ) : (
        <>
          <button
            onClick={async () => {
              await client!.auth.signOut();
              D(null);
              E({});
              M("Signed out");
            }}
          >
            Log out
          </button>
          <p>
            {data.products.length} products ·{" "}
            {data.products.filter((p: any) => p.stock).length} in stock ·{" "}
            {data.products.filter((p: any) => !p.stock).length} out of stock ·{" "}
            {data.categories.length} categories
          </p>
          {data.products.map((p: any) => (
            <div key={p.id}>
              {p.name} · {p.published ? "Published" : "Draft"}{" "}
              <button onClick={() => E(p)}>Edit</button>
              <button
                onClick={() =>
                  confirm("Delete " + p.name + "?") &&
                  run(() =>
                    check(client!.from("products").delete().eq("id", p.id)),
                  )
                }
              >
                Delete
              </button>
            </div>
          ))}
          <h2>{edit.id ? "Edit product" : "Add product"}</h2>
          <form key={edit.id || "new"} onSubmit={save}>
            <select name="category" required defaultValue={edit.category}>
              {data.categories.map((c: any) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
            {fields.map((k) => (
              <label key={k}>
                {k === "price"
                  ? "Selling price ₹"
                  : k === "discount"
                    ? "Discount %"
                    : k}
                {k === "specifications" ? (
                  <textarea name={k} defaultValue={edit[k]} maxLength={5000} />
                ) : (
                  <input
                    type={["price", "discount"].includes(k) ? "number" : "text"}
                    required={k === "name"}
                    min={k === "price" ? 1 : 0}
                    max={k === "discount" ? 99 : 99999999}
                    step={k === "price" ? 0.01 : 1}
                    name={k}
                    defaultValue={edit[k]}
                  />
                )}
              </label>
            ))}
            {["stock", "published"].map((k) => (
              <label key={k}>
                {k === "stock" ? "In stock" : k}
                <input type="checkbox" name={k} defaultChecked={edit[k]} />
              </label>
            ))}
            {edit.images?.map((url: string) => (
              <label key={url}>
                Keep
                <img src={url} width="90" alt="Product" />
                <input type="checkbox" name="keep" defaultChecked value={url} />
              </label>
            ))}
            <label>
              Public photos (up to 6)
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                name="photos"
              />
            </label>
            <button disabled={busy}>Save product</button>
          </form>
          <button onClick={() => E({})}>Cancel edit</button>
          <h2>Categories</h2>
          {data.categories.map(({ name }: any) => (
            <div key={name}>
              {name}
              <button
                onClick={() => {
                  const v = prompt("Rename category", name)?.trim();
                  if (v)
                    run(() =>
                      check(
                        client!
                          .from("categories")
                          .update({ name: v })
                          .eq("name", name),
                      ),
                    );
                }}
              >
                Rename
              </button>
              <button
                onClick={() =>
                  confirm("Remove " + name + "?") &&
                  run(() =>
                    check(client!.from("categories").delete().eq("name", name)),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const name = prompt("New category")?.trim();
              if (name)
                run(() => check(client!.from("categories").insert({ name })));
            }}
          >
            Add category
          </button>
          <h2>Shop details</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const row = Object.fromEntries(new FormData(e.currentTarget));
              run(() =>
                check(
                  client!
                    .from("shop_details")
                    .update(row)
                    .eq("id", 1)
                    .select()
                    .single(),
                ),
              );
            }}
          >
            {Object.keys(defaults).map((k) => (
              <label key={k}>
                {k}
                <input
                  name={k}
                  required
                  type={k === "email" ? "email" : "text"}
                  defaultValue={data.store[k]}
                />
              </label>
            ))}
            <button disabled={busy}>Save details</button>
          </form>
        </>
      )}
    </div>
  );
}

"use client";
import { useState, useEffect } from "react";
import { db } from "./data";
const client = typeof window !== "undefined" ? db() : null;
const key = "dev-review-demo-1";
function local() {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function update(rows: any[]) {
  localStorage.setItem(key, JSON.stringify(rows));
}
function useRows(id?: string, admin = false) {
  const [rows, R] = useState<any[]>([]),
    [error, E] = useState("");
  async function refresh() {
    try {
      let list;
      if (client) {
        let q = client
          .from("reviews")
          .select("*")
          .order("created_at", { ascending: false });
        if (!admin) q = q.eq("approved", true);
        if (id) q = q.eq("product_id", id);
        const result = await q;
        if (result.error) throw result.error;
        list = result.data;
      } else
        list = local().filter(
          (r: any) => (admin || r.approved) && (!id || r.product_id === id),
        );
      R(list);
      E("");
    } catch {
      E("Reviews unavailable. Please try again later.");
    }
  }
  useEffect(() => {
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [id, admin]);
  return { rows, error, refresh };
}
export function Rating({ rows }: any) {
  return rows.length ? (
    <span className="rating">
      <b>
        {(
          rows.reduce((v: number, r: any) => v + r.stars, 0) / rows.length
        ).toFixed(1)}{" "}
        ★
      </b>{" "}
      {rows.length} {rows.length === 1 ? "review" : "reviews"}
    </span>
  ) : (
    <span className="text-sm text-slate-500">No reviews yet</span>
  );
}
export function ReviewSection({ id }: { id?: string }) {
  const { rows, error, refresh } = useRows(id, !id);
  const [message, M] = useState(""),
    [busy, B] = useState(false);
  async function act(fn: () => Promise<any>, msg: string) {
    B(true);
    M("");
    try {
      const res = await fn();
      if (res?.error) throw res.error;
      await refresh();
      M(msg);
      return true;
    } catch {
      M("Could not save. Please try again.");
      return false;
    } finally {
      B(false);
    }
  }
  return (
    <section className="feedback" id="reviews">
      {id && (
        <>
          <h2>Customer reviews</h2>
          <Rating rows={rows} />
        </>
      )}
      {!id && !rows.length && !error && <p>No reviews to moderate.</p>}
      {rows.map((r) => (
        <div key={r.id} className="border-b py-5">
          <b>{r.author}</b> ·{" "}
          <strong className="text-amber-700">{r.stars} ★</strong>
          {!id && (
            <div>
              {r.products?.name || r.product_id} ·{" "}
              {r.approved ? "Published" : "Pending"}
            </div>
          )}
          <p>{r.body}</p>
          {!id && (
            <div>
              {["approved", "delete"].map((action) => (
                <button
                  disabled={busy}
                  key={action}
                  onClick={() => {
                    const del = action === "delete";
                    if (del && !confirm("Delete this review?")) return;
                    act(async () => {
                      if (client) {
                        const t = client.from("reviews");
                        return (
                          del ? t.delete() : t.update({ approved: !r.approved })
                        )
                          .eq("id", r.id)
                          .select()
                          .single();
                      }
                      update(
                        local().flatMap((x: any) =>
                          x.id !== r.id
                            ? [x]
                            : del
                              ? []
                              : [{ ...x, approved: !x.approved }],
                        ),
                      );
                    }, "Review updated");
                  }}
                >
                  {action === "delete"
                    ? "Delete"
                    : r.approved
                      ? "Hide"
                      : "Approve"}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {id && (
        <details>
          <summary>Write a review</summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                f = new FormData(form);
              const item = {
                product_id: id,
                author: String(f.get("author")).trim(),
                stars: Number(f.get("stars")),
                body: String(f.get("body")).trim(),
              };
              if (!item.author || item.body.length < 5) {
                M("Enter your name and at least five characters of feedback.");
                return;
              }
              if (
                await act(
                  async () => {
                    if (client) return client.from("reviews").insert(item);
                    update([
                      { ...item, id: crypto.randomUUID(), approved: false },
                      ...local(),
                    ]);
                  },
                  client
                    ? "Submitted for approval."
                    : "Demo review saved for approval in this browser.",
                )
              )
                form.reset();
            }}
          >
            <p>
              Your name and feedback will be visible after approval.{" "}
              {!client && "Demo reviews stay in this browser."}
            </p>
            <label>
              Display name
              <input required name="author" maxLength={48} />
            </label>
            <label>
              Rating
              <select name="stars" defaultValue="" required>
                <option value="">Choose a rating</option>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} ★
                  </option>
                ))}
              </select>
            </label>
            <label>
              Your review
              <textarea name="body" required minLength={5} maxLength={1000} />
            </label>
            <button className="btn" disabled={busy}>
              Submit review
            </button>
          </form>
        </details>
      )}
      <div role="status">{error || message}</div>
    </section>
  );
}
export { useRows };

"use client";
import {useStore} from "../live";
import { Catalog } from "../ui";
import { read, shop } from "../data";
export default function StoreView(){
 const {s,c,p}=useStore();
  return (
    <section className="wrap blockspace">
      <h1>Products</h1>
      <Catalog
        phone={s.phone}
        list={p}
        categories={c.map((c) => c.name)}
      />
    </section>
  );
}

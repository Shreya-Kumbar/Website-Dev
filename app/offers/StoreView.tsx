"use client";
import {useStore} from "../live";
import { shop, read } from "../data";
import { Promotions, Desk } from "../promos";
export default function StoreView(){
 const {s,c,p}=useStore();
  return (
    <section className="wrap blockspace">
      <h1>Store offers</h1>
      <Promotions store={s} items={p} full />
      <Desk store={s} />
    </section>
  );
}

"use client";
import {useStore} from "../live";
import { shop } from "../data";
import { Desk } from "../promos";
import Visit from "../visit";
import Request from "./request";
export default function StoreView(){
 const {s,c,p}=useStore();
  return (
    <>
      <section className="wrap blockspace">
        <h1>Laptop service &amp; repair</h1>
        <Desk store={s} />
        <Request phone={s.phone} />
      </section>
      <Visit />
    </>
  );
}

"use client";
import {useStore} from "./live";
import { shop, maps, wa } from "./data";
export default function StoreView(){
 const {s,c,p}=useStore();
  return (
    <section className="wrap blockspace grid md:grid-cols-2 gap-8">
      <div>
        <h2>Visit our store</h2>
        <h3 className="mt-6">{s.name}</h3>
        <p>{s.address}</p>
        <p>{s.hours}</p>
        <a href={"tel:" + s.phone}>{s.phone}</a> ·{" "}
        <a href={"tel:" + s.alternate}>{s.alternate}</a>
        <br />
        <a href={"mailto:" + s.email}>{s.email}</a>
        <div className="actions">
          <a className="btn" href={maps(s)}>
            Get Directions
          </a>
          <a className="btn light" href={wa(s)}>
            WhatsApp
          </a>
        </div>
      </div>
      <iframe
        loading="lazy"
        className="w-full h-80 rounded-xl"
        title="Store location"
        src={
          "https://maps.google.com/maps?output=embed&q=" +
          encodeURIComponent(s.name + ", " + s.address)
        }
      />
    </section>
  );
}

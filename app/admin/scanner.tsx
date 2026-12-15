"use client";
import {useRef,useState} from "react";
import {db,price} from "../data";
export function Scanner({products,refresh,open}:{products:any[],refresh:()=>Promise<void>,open:(p:any,isNew:boolean)=>void}){
 const [code,C]=useState(""),[found,F]=useState<any>(null),[searched,S]=useState(false);
 const [count,N]=useState(""),[opening,O]=useState(""),[message,M]=useState(""),[busy,B]=useState(false);
 const [search,Q]=useState(""),[selected,T]=useState("");
 const input=useRef<HTMLInputElement>(null);
 const client=db();
 function lookup(raw:string){
  const v=raw.trim(); if(!v||v.length>128){M("Enter a valid barcode (up to 128 characters).");return}
  C(v);F(products.find(p=>p.barcode===v || (!p.barcode && p.sku===v))||null);
  S(true);N("");O("");M("");Q("");T("");
 }
 async function link(){
  if(!client||!selected||busy)return;
  B(true);M("");
  try{
   const {data,error}=await client.from("products").update({barcode:code}).eq("id",selected).is("barcode",null).select().single();
   if(error)throw error;
   await refresh();F(data);M("Barcode linked. Enter the number of pieces to receive.");
  }catch(e:any){M(e.message||"Could not link barcode.")}finally{B(false)}
 }
 async function receive(){
  if(!client||!found||busy)return;
  const n=Number(count),initial=opening===""?null:Number(opening);
  if(!/^\d+$/.test(count)||n<1||n>100000||(found.quantity==null && (opening===""||!/^\d+$/.test(opening)||Number(opening)>1000000))){
   M("Enter a positive piece count and, if needed, the current stock count.");return
  }
  B(true);M("");
  try{
   const {data,error}=await client.rpc("receive_stock",{p_id:found.id,p_count:n,p_opening:initial});
   if(error)throw error;
   await refresh();C("");F(null);S(false);N("");O("");M("Received "+n+" pieces. Total stock: "+data+". Ready for the next scan.");
   input.current?.focus();
  }catch(e:any){M(e.message||"Stock update failed.")}finally{B(false)}
 }
 const matches=products.filter(p=>!p.barcode && [p.name,p.brand,p.sku].join(" ").toLowerCase().includes(search.toLowerCase())).slice(0,50);
 return <section className="scanPanel">
  <h3>Receive stock by barcode</h3>
  <p>Connect a USB or Bluetooth keyboard-mode scanner. Click the barcode field, then scan. Configure your scanner to send Enter after each scan.</p>
  <form onSubmit={e=>{e.preventDefault();lookup(code)}}>
   <label>Barcode<input ref={input} autoFocus value={code} onChange={e=>{C(e.target.value);S(false);F(null);M("")}} maxLength={128} placeholder="Scan or enter barcode" autoComplete="off" required/></label>
   <button className="primary" disabled={busy}>Look up</button>
  </form>
  {message&&<p role="status">{message}</p>}
  {searched && found && <div className="scanResult">
   <b>{found.name}</b><p>{found.brand} · {found.category} · {price(found)}</p>
   <p>Current tracked stock {found.quantity==null?"not set":found.quantity}</p>
   <form onSubmit={e=>{e.preventDefault();receive()}}>
    {found.quantity==null&&<label>Pieces already in stock<input type="number" min="0" max="1000000" step="1" value={opening} onChange={e=>O(e.target.value)} required/></label>}
    <label>New pieces received<input type="number" min="1" max="100000" step="1" value={count} onChange={e=>N(e.target.value)} required/></label>
    <button className="primary" disabled={busy||!client}>Confirm stock receipt</button>
   </form>
  </div>}
  {searched&&!found&&<div className="scanResult">
   <b>Barcode not registered</b><p>A barcode identifies the item. Its details must be entered or linked once.</p>
   <button type="button" onClick={()=>open({barcode:code},true)}>Add new product with this barcode</button>
   <label>Find an existing product to link<input value={search} onChange={e=>{Q(e.target.value);T("")}} placeholder="Search product name or brand"/></label>
   {search&&<><select value={selected} onChange={e=>T(e.target.value)}><option value="">Choose product</option>{matches.map(p=><option key={p.id} value={p.id}>{p.name} · {p.category}</option>)}</select>
   <button type="button" disabled={!selected||busy||!client} onClick={link}>Link barcode</button></>}
  </div>}
 </section>
}

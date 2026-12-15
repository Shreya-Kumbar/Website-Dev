"use client"
import {useState,useId} from "react"
import {art,price} from "./data"
const words=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim()
export function rank(p:any,q:string){
 const name=words(p.name),term=words(q)
 if(!term)return q.trim()?0:1
 const text=words([name,p.brand,p.category,p.specifications,p.sku,p.model_code,p.graphics,p.operating_system,p.processor,p.ram,p.ssd,p.storage,p.generation,p.screen_size,p.ssd&&"ssd",p.ram&&"ram",p.colour].join(" "))
 if(!term.split(" ").every(t=>text.includes(t)||text.replaceAll(" ","").includes(t)))return 0
 return name===term?5:name.startsWith(term)?4:name.includes(term)?3:text.includes(term)?2:1
}
export function Find({items,query,change}:{items:any[],query?:string,change?:(v:string)=>void}){
 const [local,set]=useState(""),[open,show]=useState(false),[index,I]=useState(-1)
 const id=useId(),q=query??local
 const matches=q.trim()&&open?items.filter(p=>rank(p,q)).sort((a,b)=>rank(b,q)-rank(a,q)).slice(0,5):[]
 const visible=open&&!!q.trim()&&(!change||matches.length>0)
 return <div className="finder" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){show(false);I(-1)}}}>
 <input aria-label="Search products" type="search" name="q" autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={visible} aria-controls={id} aria-activedescendant={matches[index]?id+index:undefined}
 placeholder={change?"Search products":"Search laptops, brands and more"} value={q} onFocus={()=>show(true)}
 onChange={e=>{(change||set)(e.target.value);show(true);I(-1)}}
 onKeyDown={e=>{
 if(e.key==="Escape"){e.preventDefault();show(false);I(-1)}
 if(["ArrowDown","ArrowUp"].includes(e.key)&&matches.length){e.preventDefault();const n=e.key==="ArrowDown"?(index+1)%matches.length:index<=0?matches.length-1:index-1;I(n);document.getElementById(id+n)?.scrollIntoView({block:"nearest"})}
 if(e.key==="Enter"){if(matches[index]){e.preventDefault();window.location.assign("/products/details/?id=" + matches[index].id)}else show(false)}
 }}/>
 {visible&&<div className="suggest" id={id} role="listbox" aria-label="Matching products">
 {matches.map((p,i)=><a key={p.id} role="option" aria-selected={i===index} id={id+i} href={"/products/details/?id=" + p.id}><img alt="" src={p.images?.[0]||art(p.category)}/><div><b>{p.name}</b><small>{p.category} · {p.example&&p.price?"Reference price · ":""}{price(p)}</small></div></a>)}
 {!matches.length&&<div className="p-4">No matches. Try a brand, model or category.</div>}
 </div>}</div>
}

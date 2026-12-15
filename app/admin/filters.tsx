"use client";
import {value} from "../laptops";
const labels:Record<string,string>={brand:"Brand",processor:"Processor",ram:"RAM",ssd:"SSD",storage:"Storage",screen_size:"Screen size",display_detail:"Display",generation:"Processor generation",graphics:"Graphics",operating_system:"Operating system",colour:"Colour"};
export function filterValue(p:any,k:string):string{
 const v=value(p,k);
 if(k==="processor"){
  const family=v.match(/(?:intel\s+)?core\s+(i[3579]|[3579])\b|(?:amd\s+)?ryzen\s+(\d)\b/i);
  if(family)return family[1] ? "Intel Core "+family[1].toLowerCase() : "AMD Ryzen "+family[2];
 }
 return v;
}
export function configFields(category:string,products:any[]){
 const c=category.toLowerCase();
 const preferred=c==="laptops"?["brand","processor","ram","ssd","storage","screen_size","display_detail","generation","graphics","operating_system"]:
 c==="desktops"?["brand","processor","ram","ssd","storage","graphics","operating_system"]:
 ["brand","model_code","colour","connectivity"];
 const extra=["processor","ram","ssd","storage","screen_size","display_detail","generation","graphics","operating_system","colour","connectivity"];
 labels.model_code="Model";labels.connectivity="Connectivity";
 return Array.from(new Set([...preferred,...extra])).filter(k=>products.some(p=>filterValue(p,k)));
}
export function ConfigFilters({category,products,selected,onChange}:{category:string,products:any[],selected:Record<string,string>,onChange:(s:Record<string,string>)=>void}){
 if(!category)return null;
 const fields=configFields(category,products);
 return <div className="configFilters">
  <div className="bar"><h3>{category} filters</h3><button type="button" onClick={()=>onChange({})}>Clear filters</button></div>
  {fields.length ? <div className="configGrid">{fields.map(k=>{
    const options=Array.from(new Set(products.map(p=>filterValue(p,k)).filter(Boolean))).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
    return <label key={k}>{labels[k]||k}
      <select value={selected[k]||""} onChange={e=>onChange({...selected,[k]:e.target.value})}>
       <option value="">All {labels[k]||k}</option>
       {options.map(v=><option key={v} value={v}>{v}</option>)}
      </select>
    </label>
  })}</div> : <p>No configuration details yet. Add them when editing a product.</p>}
 </div>
}

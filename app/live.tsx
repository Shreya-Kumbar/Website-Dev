"use client";
import {createContext,useContext,useState,useEffect} from "react";
import {read,defaults} from "./data";
import {usePathname} from "next/navigation";
type Store={s:any,p:any[],c:any[],ready:boolean};
const initial:Store={s:defaults,p:[],c:[],ready:false};
const Context=createContext(initial);
export const useStore=()=>useContext(Context);
export function Live({children}:any){
 const [state,set]=useState(initial),[failed,fail]=useState(false);
 const path=usePathname();
 useEffect(()=>{
  let active=true;
  async function refresh(){
    try{
      const [details,c,p]=await Promise.all([read("shop_details"),read("categories"),read("products")]);
      if(!details.length)throw Error();
      if(active){set({s:details[0],c,p,ready:true});fail(false)}
    }catch{if(active)fail(true)}
  }
  refresh();
  window.addEventListener("focus",refresh);
  return ()=>{active=false;window.removeEventListener("focus",refresh)}
 },[]);
 return <Context.Provider value={state}>{failed&&<div role="alert" className="wrap py-5">Store data unavailable. <button onClick={()=>location.reload()}>Retry</button></div>}
 {state.ready||!path.startsWith("/products")?children:!failed&&<p className="wrap py-8">Loading store…</p>}</Context.Provider>
}

export function brandOptions(category:string, products:any[], laptopBrands:string[]){
 const singular=(s:string)=>s.trim().toLowerCase().replace(/ies$/,"y").replace(/s$/,"");
 const key=singular(category);
 if(!key)return [];
 const known:Record<string,string[]>={
  printer:["HP","Canon","Epson","Brother","Samsung","Xerox","Pantum","Kyocera","Ricoh"],
  laptop:laptopBrands,
  desktop:["HP","Dell","Lenovo","Acer","ASUS","MSI"],
  accessory:["Logitech","HP","Dell","Lenovo","ASUS","Acer","Zebronics","TP-Link","Ant Esports"]
 };
 const values=[...(known[key]||[]),...products.filter(p=>singular(String(p.category||""))===key).map(p=>String(p.brand||"").trim())];
 const unique=new Map<string,string>();
 for(const v of values)if(v && !unique.has(v.toLowerCase()))unique.set(v.toLowerCase(),v);
 return [...unique.values()].sort((a,b)=>a.localeCompare(b));
}

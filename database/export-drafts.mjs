import {DatabaseSync} from 'node:sqlite'
import {writeFileSync} from 'node:fs'
const db=new DatabaseSync(new URL('./DevComputer.sqlite',import.meta.url),{readOnly:true})
const quote=v=>v==null?'NULL':"'"+String(v).replaceAll("'","''")+"'"
const rows=db.prepare("select * from catalog").all()
const sql=['begin;']
for(const laptop of rows){
 const {id,source,reference_price_inr,reference_warranty,stock,published,price_inr,discount_percent,...rest}=laptop
 const row={...rest,category:'Laptops',sku:rest.sku||'DRAFT-'+id,price:price_inr,discount:discount_percent}
 sql.push('insert into public.products('+Object.keys(row).join(',')+') values ('+Object.values(row).map(quote).join(',')+') on conflict do nothing;')
}
writeFileSync(new URL('./drafts.sql',import.meta.url),sql.concat('commit;').join('\n'))
db.close()

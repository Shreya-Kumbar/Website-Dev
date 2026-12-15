import { DatabaseSync } from 'node:sqlite'
import { readFileSync,existsSync } from 'node:fs'
import { join } from 'node:path'
const file='database/DevComputer.sqlite'
if(existsSync(file))throw Error('Database already exists. Keep it or back it up before creating another.')
const db=new DatabaseSync(file,{enableForeignKeyConstraints:false})
db.exec(readFileSync('database/offline.sql','utf8'))
db.exec('PRAGMA foreign_keys=ON')
const insert=db.prepare('INSERT INTO photos VALUES(?,1,1,?)')
const pics=new Map(JSON.parse(readFileSync('app/india.json','utf8')).map(p=>[p.id,p.images?.[0]]))
for (const [index,id] of ['hp-15','asus-cx14','example-0','example-1'].entries()) pics.set(id,'/catalog/'+index+'.webp')
for (const {id} of db.prepare('SELECT id FROM laptops').all())insert.run(id,readFileSync(join('public',pics.get(id))))
db.close()

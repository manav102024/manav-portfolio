import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import app from '../dist/server/index.js'
const db=new DatabaseSync(':memory:')
const env={DB:{prepare(sql){let s=db.prepare(sql);return {run:()=>s.run(),bind:(...args)=>({run:()=>s.run(...args)})}}}}
const call=(url,options)=>app.fetch(new Request('https://portfolio.test/'+url,options),env)
const post=data=>call('api/brief',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)})
assert.equal((await post({})).status,400)
assert.equal((await post({name:'Test',details:'Test',email:'test@example.com'})).status,201)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM inquiries').get().n,1)
assert.equal((await call('api/brief')).status,405)
const html=await (await call('')).text()
assert(html.includes('window.hostedBrief=true'))
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.equal((await call(match[1])).status,200,match[1])
assert.equal((await call('Portfolio.zip')).status,200)
console.log('Form validation, storage, routing and asset checks passed')

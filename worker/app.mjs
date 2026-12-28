const types={js:'text/javascript',html:'text/html',css:'text/css',txt:'text/plain',pdf:'application/pdf',webp:'image/webp',zip:'application/zip'}
const bad=(status=400)=>Response.json({saved:false},{status})
async function submit(req,env){
 if(req.method!=='POST')return bad(405)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return bad(415)
 if(req.headers.has('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return bad(403)
 if(Number(req.headers.get('content-length'))>24000)return bad(413)
 const data=await req.json().catch(()=>null)
 if(!data||typeof data!=='object')return bad()
 const values=['name','email','budget','timeline','details'].map(k=>typeof data[k]==='string'?data[k].trim():'')
 if(!values[0]||!values[4]||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[1])||values.some((s,i)=>s.length>(i===4?5000:254)))return bad()
 try{
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, budget TEXT, timeline TEXT, details TEXT NOT NULL, received_at TEXT DEFAULT CURRENT_TIMESTAMP)').run()
 await env.DB.prepare('INSERT INTO inquiries(name,email,budget,timeline,details) VALUES (?,?,?,?,?)').bind(...values).run()
 return Response.json({saved:true},{status:201})
 }catch{return bad(503)}
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path==='/api/brief')return submit(req,env)
 const key=path==='/'?'index.html':path.slice(1)
 if(!Object.hasOwn(assets,key))return new Response('Not found',{status:404})
 const headers={'Content-Type':types[key.split('.').pop()]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-cache'}
 if(key.endsWith('.zip'))headers['Content-Disposition']='attachment; filename="Portfolio.zip"'
 return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(assets[key]),c=>c.charCodeAt(0)),{headers})
}}

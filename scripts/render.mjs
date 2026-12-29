import {cpSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const origin='https://manav-portfolio-pied.vercel.app'
const read=f=>readFileSync(f,'utf8')
const write=(file,body)=>writeFileSync('public/'+file,body)
const window={}
vm.runInNewContext(read('web/profile.js'),{window})
const p=window.profile
const {services,journey}=vm.runInNewContext(read('web/content.js')+'\n;({services,journey})',{profile:p})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const author={'@type':'Person','@id':origin+'/#person',name:p.name,jobTitle:p.role,url:origin+'/',sameAs:[p.github,p.linkedin].filter(Boolean),knowsAbout:Object.values(p.skills).flat(),homeLocation:{'@type':'Place',name:p.location}}
const cases=[
 {slug:'camera-rental',demo:'rental',title:'Camera Rental Calculator in React and TypeScript',alt:'Mirrorless camera with a black lens',summary:'Try Manav Patel’s camera rental calculator. Change equipment and dates to see daily rates, total rental costs in rupees and date validation.',steps:[
 ['Counting rental days','The pickup date starts the rental. The return date ends it. Picking up on Friday and returning on Sunday counts as two days. At ₹1,500 per day, a mirrorless camera costs ₹3,000 for that weekend.'],
 ['One source for the total','The daily rate and the two selected dates are the inputs. I calculate the difference between the date fields in days, then multiply by the rate. Changing equipment immediately replaces the old price.'],
 ['What to try','Keep the same two dates and switch to the ₹500 tripod. The total drops to ₹1,000. Then set the return date equal to pickup. A validation message replaces the total so nobody mistakes an invalid rental for a free one.']
 ]},
 {slug:'mini-shop',demo:'cart',title:'Mini Shop | React and Redux Toolkit Shopping Cart',alt:'Cream over-ear headphones on a blue background',summary:'Explore Manav Patel’s Mini Shop project and try a searchable cart that keeps quantities and totals in sync when the visible products change.',steps:[
 ['Search without losing a selection','Add headphones to the cart, then search for a keyboard. The headphones disappear from the results. Their price still belongs in the order. This small distinction shaped the cart design.'],
 ['Keeping cart state separate','In a React store, I use Redux Toolkit to keep quantities associated with products. The search term controls which products appear. The total comes from the entire cart, so filtering the catalog never removes an item from the order.'],
 ['Checking the arithmetic','One keyboard at ₹1,699 and one mouse at ₹899 should total ₹2,598. Search for an item outside the catalog. The empty results message should appear alongside the same two-item total. Clear the search to edit quantities again.']
 ]}
].map(c=>({...p.projects.find(x=>x.demo===c.demo),...c,path:'/projects/'+c.slug+'/'}))
rmSync('public',{force:true,recursive:true})
cpSync('web','public',{recursive:true})
const head=(title,description,path,image,data)=>`<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${origin+path}">
<link rel="icon" href="/mp.svg" type="image/svg+xml">
<meta name="author" content="${esc(p.name)}">
<meta property="og:type" content="${path==='/'?'profile':'article'}">
<meta property="og:site_name" content="${esc(p.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${origin+path}">
<meta property="og:image" content="${origin}/${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${origin}/${image}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c')}</script>`
const name=p.name+' | Full Stack Developer in Gujarat, India'
const desc='Explore Manav Patel’s React, TypeScript and Node.js portfolio. Try a camera rental calculator, a searchable shopping cart and interactive 3D experiments.'
const tags=arr=>'<div class="tags">'+arr.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
const template=read('web/index.html')
const logo=template.match(/<svg class="mp".*?<\/svg>/)[0]
let html=template
 .replace(/<title>.*description.*?>/,head(name,desc,'/','keys.webp',{'@type':'ProfilePage',url:origin+'/',name,mainEntity:author})+'\n<link rel="preload" href="keys.webp" as="image" fetchpriority="high">')
 .replaceAll(/data-text="(\w+)">/g,(_,k)=>'data-text="'+k+'">'+esc(p[k]))
 .replace('<h1></h1>','<h1>Manav <em>Patel</em></h1>')
 .replace('<div class="subtitle"></div>','<div class="subtitle">'+esc(p.role)+'</div>')
 .replace('<div id="frames">','<div id="frames"><img class="shown" src="keys.webp" fetchpriority="high" width="1672" height="941" alt="">')
 .replace('id="links"></div>', 'id="links"><a class="outline" href="'+esc(p.github)+'">GitHub</a></div>')
 .replace('<div id="path">','<div id="path">'+journey.map(([label,title,text])=>'<article><small>'+esc(label)+'</small><div><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p></div></article>').join(''))
 .replace('<div id="serviceList">','<div id="serviceList">'+services.map(([title,text,skills])=>'<details><summary><span>'+esc(title)+'</span><p>'+esc(text)+'</p></summary>'+tags(skills)+'</details>').join(''))
 .replace('<div id="chips"', '<noscript>'+tags(Object.values(p.skills).flat())+'</noscript><div id="chips"')
 .replace('<div id="projects"></div>',`<div id="projects"></div>
 <div class="guides"><h3>Project notes</h3>${cases.map(c=>'<a href="'+c.path+'">'+esc(c.title)+'</a>').join('')}</div>`)
 .replace('</head>',`<style>.guides{margin-top:3rem;border-top:1px solid var(--line)}.guides h3{font-size:2rem}.guides a{display:block;padding:1rem 0;border-bottom:1px solid var(--line);text-align:left;font-size:1.1rem}</style>
 <noscript><style>#loader,#motion,#consoleKey,#theme,#menu,#dots,.chapter,.controls,#shuffle,#tidy,#forms,#lab,#strengths,.template,#resume,.mouse{display:none}#home{height:100svh}nav{display:flex;position:static;padding:0;width:auto;background:none}.bar{height:auto;min-height:64px;flex-wrap:wrap}</style></noscript></head>`)
if(!p.email)html=html.replace('<a href="#contact">Contact</a>','').replace(/<section id="contact"[\s\S]*?<\/section>/,'<div id="contact" hidden></div>')
write('index.html',html)
write('favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" color="#ff632b"><rect width="72" height="72" rx="14" fill="#101010"/>'+logo.replace('<svg ','<svg x="4" y="16" width="64" height="40" ')+'</svg>')
write("mp.svg",read("public/favicon.svg"))
write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n')
const paths=['/',...cases.map(c=>c.path)]
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(path=>'  <url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>')
for(const c of cases){
 const next=cases.find(x=>x!==c)
 mkdirSync('public'+c.path,{recursive:true})
 write(c.path.slice(1)+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 ${head(c.title+' | '+p.name,c.summary,c.path,c.image,{'@type':'Article',headline:c.title,description:c.summary,url:origin+c.path,author,image:origin+'/'+c.image})}
 <link rel="stylesheet" href="/notes.css"><script defer src="/demos.js"></script><script defer src="/notes.js"></script></head>
 <body><header><a href="/"><span style="display:inline-flex;width:40px">${logo}</span> ${esc(p.name)}</a><a href="/#work">All projects</a></header>
 <main><article><div class="intro"><div><small>Project notes</small><h1>${esc(c.title)}</h1><p>${esc(c.description)}</p><small>${esc(c.stack.join(' · '))}</small></div><img width="1152" height="768" src="/${c.image}" alt="${esc(c.alt)}"></div>
 <div class="body"><div><h2>The problem</h2><p>${esc(c.problem)}</p>${c.steps.map(([h,t])=>'<h2>'+esc(h)+'</h2><p>'+esc(t)+'</p>').join('')}</div>
 <aside><small>Interactive example</small><h2>${c.demo==='cart'?'Try the cart':'Calculate a rental'}</h2><p>This JavaScript demo uses sample prices. No orders or bookings are placed.</p><div id="demo" data-example="${c.demo}"><noscript>Enable JavaScript to try the example.</noscript></div></aside></div>
 </article></main><footer>Read next · <a href="${next.path}">${esc(next.title)}</a></footer></body></html>`)
}
for(const path of paths){
 const page=read('public'+path+'index.html')
 assert.equal(page.match(/<h1>/g)?.length,1)
 assert(page.includes('rel="canonical" href="'+origin+path+'"'))
 JSON.parse(page.match(/application\/ld\+json">(.+?)<\/script>/)[1])
 for(const [,href] of page.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(/^(https?:|#)/.test(href))continue
 const file=href.split('#')[0]
 assert(existsSync('public/'+file),file)
 }
}
console.log('Validated canonical URLs, structured data and internal assets on '+paths.length+' pages')

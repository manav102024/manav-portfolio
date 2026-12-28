const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s), p=window.profile, root=document.documentElement
const icons={grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",layers:"M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",motion:"M3 10v4m4-9v14m5-17v20m5-15v10m4-7v4",menu:"M2 7h20M2 16h20",pin:"M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0"}
all('[data-icon]').forEach(el=>el.outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[el.dataset.icon]+'"/></svg>')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,label)=>url?'<a class="outline" href="'+esc(url)+'">'+label+'</a>':''
document.title=p.name+' — '+p.role
root.style.setProperty('--h',p.accentHue)
all('[data-text]').forEach(e=>e.textContent=p[e.dataset.text])
if(p.resume) $('#resume').href=p.resume
else $('#resume').remove()
$('#links').innerHTML=link(p.github,'GitHub')+link(p.linkedin,'LinkedIn')
const tags=arr=>'<div class="tags">'+arr.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
const dialog=$('dialog'),content=$('#content')
function show(html){
 content.innerHTML=html
 dialog.showModal()
 dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()}
const money=n=>'₹'+n.toLocaleString('en-IN')
function demo(project){
 show('<div class="kicker">'+(project.demo?'Interactive demo':'Project')+'</div><h2>'+esc(project.title)+'</h2><p>'+esc(project.description)+'</p><div id="demo"></div><div class="buttons">'+link(project.live,'Live site')+link(project.source,'Source code')+'</div>')
 if(project.problem) $("#demo").insertAdjacentHTML("beforebegin","<strong>Challenge</strong><p>"+esc(project.problem)+"</p><strong>Approach</strong><p>"+esc(project.solution)+"</p><hr>")
 let area=$('#demo')
 if(project.demo==='rental'){
 area.innerHTML='<label>Equipment<select><option value="1500">Mirrorless camera · ₹1,500/day</option><option value="800">Portrait lens · ₹800/day</option><option value="500">Tripod · ₹500/day</option></select></label><div class="row"><label>Pickup<input type="date"></label><label>Return<input type="date"></label></div><hr><strong aria-live="polite"></strong>'
 const [start,end]=area.querySelectorAll('input')
 let d=new Date()
 d.setMinutes(d.getMinutes()-d.getTimezoneOffset())
 start.value=start.min=d.toISOString().slice(0,10)
 end.value=new Date(+d+86400000).toISOString().slice(0,10)
 area.oninput=()=>{
 let days=(end.valueAsNumber-start.valueAsNumber)/86400000
 area.querySelector('strong').textContent=days>0&&start.validity.valid?days+' day'+(days===1?'':'s')+' · '+money(days*area.querySelector('select').value):'Choose a valid pickup and a later return date.'
 }
 area.oninput()
 }
 if(project.demo==='cart'){
 const items=[['Headphones',2999,0],['Keyboard',1699,0],['Mouse',899,0]]
 area.innerHTML='<label>Search products<input type="search" placeholder="Try headphones"></label><div id="items"></div><hr><strong aria-live="polite"></strong>'
 function render(){
 $('#items').innerHTML=items.map(([name,price,count],i)=>name.toLowerCase().includes($('#demo input').value.trim().toLowerCase())?'<div class="row"><span>'+name+' · '+money(price)+'</span><div class="buttons"><button class="step" aria-label="Remove '+name+'" data-id="'+i+'" '+(!count?'disabled':'')+'>−</button>'+count+'<button class="step" aria-label="Add '+name+'" data-id="'+i+'">+</button></div></div>':'').join('')||'No matching products'
 $('#demo strong').textContent='Cart · '+items.reduce((n,x)=>n+x[2],0)+' items · '+money(items.reduce((n,x)=>n+x[1]*x[2],0))
 }
 area.oninput=render
 area.onclick=e=>{if(e.target.matches('.step')){items[e.target.dataset.id][2]+=e.target.textContent==='+'?1:-1;render()}}
 render()
 }
}
all('.template').forEach(b=>b.onclick=()=>{
 show('<div class="kicker">Portfolio template</div><h2>Make it yours</h2><p>Download the source, unzip it and edit profile.js. Open index.html to preview your site. You can also generate a replacement profile.js below.</p><a class="primary" href="Portfolio.zip" download>Download template</a><hr><form>'+['name','role','email','github','linkedin','resume'].map(k=>'<label>'+({name:'Full name',role:'Role',email:'Contact email',github:'GitHub URL',linkedin:'LinkedIn URL',resume:'Résumé URL or filename'})[k]+'<input name="'+k+'" type="'+(k==='email'?'email':['github','linkedin'].includes(k)?'url':'text')+'" '+(['name','role'].includes(k)?'required':'')+' value="'+esc(k==='email'?'':p[k])+'"></label>').join('')+'<label>Accent color<input type="range" min="0" max="359" name="accentHue" value="'+p.accentHue+'"></label><button class="outline">Save profile.js</button></form>')
 $('dialog form input[type=range]').oninput=e=>root.style.setProperty('--h',e.target.value)
 dialog.onclose=()=>root.style.setProperty('--h',p.accentHue)
 $('dialog form').onsubmit=e=>{
 e.preventDefault()
 const config={...p,...Object.fromEntries(new FormData(e.target))}
 config.accentHue=Number(config.accentHue)
 const a=document.createElement('a')
 a.download='profile.js'
 a.href=URL.createObjectURL(new Blob(['window.profile = '+JSON.stringify(config,null,2)],{type:'text/javascript'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
})
const menu=$('#menu'),nav=$('nav')
function toggleMenu(value){nav.classList.toggle('open',value);menu.setAttribute('aria-expanded',value)}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
nav.onclick=()=>toggleMenu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{moving=JSON.parse(localStorage.getItem('motion')??moving)}catch{}
const ticker='<div>'+Object.values(p.skills).flat().map(skill=>'<span>'+esc(skill)+'</span> ✳ ').join('')+'</div>'
$('.marquee').innerHTML=ticker.repeat(2)
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-IN',{timeZone:p.timezone||'Asia/Kolkata',timeZoneName:'short',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,30000)
const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('waiting',!e.isIntersecting)),{threshold:.05})
all('.reveal').forEach(el=>observer.observe(el))
const work=[...p.projects,...experiments]
const clamp=v=>Math.max(0,Math.min(1,v))
const num=n=>String(n).padStart(2,'0')
let current=-1
const first=p.name.trim().split(' ')
chapters[0][0]=first.shift();chapters[0][1]=first.join(' ')
chapters.forEach(([name,word,desc,img],i)=>{
 $('#frames').insertAdjacentHTML('beforeend','<img src="'+esc(img)+'" alt="">')
 const dot=document.createElement('button')
 dot.setAttribute('aria-label','Scene '+(i+1)+' '+name+' '+word)
 dot.onclick=()=>window.scrollTo(0,i*($('#home').offsetHeight-$('#film').offsetHeight)/3)
 $('#dots').append(dot)
})
function scrollScene(){
 const h=$('#home').offsetHeight,film=$('#film'),t=clamp(scrollY/(h-film.offsetHeight)),index=Math.round(3*t)
 const progress=clamp(scrollY/Math.max(1,document.body.scrollHeight-innerHeight))
 $('#progress').style.transform='scaleX('+progress+')'
 $('header').classList.toggle('over',scrollY+80<h)
 $('#percent').textContent=String(Math.round(100*progress)).padStart(3,'0')+'%'
 if(current!==index){
 current=index
 const [name,word,desc]=chapters[index]
 $('.eyebrow').textContent=index?p.name+'  /  '+p.role:'Portfolio   •   '+new Date().getFullYear()
 $('h1').innerHTML=esc(name)+' <em>'+esc(word)+'</em>'
 $('.subtitle').textContent=desc
 $('#number').textContent=num(index+1)
 all('#dots button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
 all('#frames img').forEach((el,i)=>el.classList.toggle('shown',i===index))
 if(moving)window.dispatchEvent(new CustomEvent("chapter",{detail:index}));if(moving) $(".title").animate([{opacity:.25,filter:'blur(10px)',transform:'translateY(35px)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:620,easing:'ease-out'})
 }
 $('#frames').style.scale=moving?1.04+.17*(t*3-current+.5):1
 let active=[...all('main section[id]')].filter(el=>el.getBoundingClientRect().top<innerHeight*.38).pop()
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active?.id))
}
window.addEventListener('scroll',scrollScene,{passive:true})
window.addEventListener('resize',scrollScene)
function theme(light){
 root.classList.toggle('light',light)
 $('#theme').textContent=light?'☾':'☼'
 $('#theme').setAttribute('aria-pressed',light)
 try{localStorage.setItem('light',light)}catch{}
}
try{theme(localStorage.getItem('light')==='true')}catch{}
$('#theme').onclick=()=>theme(!root.classList.contains('light'))
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!moving)return
 const c=$('#cursor')
 c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'
 c.classList.toggle('big',!!e.target.closest('a,button,summary'))
 $('#frames').style.translate=(e.clientX/innerWidth-.5)*-20+'px '+(e.clientY/innerHeight-.5)*-20+'px'
})
const metrics=[[work.length,'Featured projects'],[services.length,'Services'],[Object.values(p.skills).flat().length,'Tools & technologies']]
$('#stats').innerHTML=metrics.map(([n,label])=>'<div><strong>'+num(n)+'</strong><span>'+label+'</span></div>').join('')
new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&moving){
 const start=performance.now()
 function count(now){let t=clamp((now-start)/900);all('#stats strong').forEach((s,i)=>s.textContent=num(Math.round(metrics[i][0]*t)));if(t<1)requestAnimationFrame(count)}
 requestAnimationFrame(count)
}}).observe($('#stats'))
services.forEach(([name,desc,stack])=>{
 $('#serviceList').insertAdjacentHTML('beforeend','<details><summary><span>'+esc(name)+'</span><p>'+esc(desc)+'</p></summary>'+tags(stack)+'</details>')
})
const chips=$('#chips')
Object.values(p.skills).flat().forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.style.rotate=(i%3-1)*5+'deg'
 chips.append(b)
 let pos
 function move(x,y){
 b.style.left=Math.max(0,Math.min(x,chips.clientWidth-b.offsetWidth))+'px'
 b.style.top=Math.max(0,Math.min(y,chips.clientHeight-b.offsetHeight))+'px'
 }
 b.onpointerdown=e=>{pos=[e.clientX-b.offsetLeft,e.clientY-b.offsetTop];b.setPointerCapture(e.pointerId);chips.querySelector('.front')?.classList.remove('front');b.classList.add('front')}
 b.onpointermove=e=>{if(pos)move(e.clientX-pos[0],e.clientY-pos[1])}
 b.onlostpointercapture=()=>pos=null
 b.onkeydown=e=>{
 const v={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key]
 if(v){e.preventDefault();move(b.offsetLeft+v[0],b.offsetTop+v[1])}
 }
})
function arrange(){
 let row=[],rows=[],width=0
 for(let b of chips.children){
 if(width+b.offsetWidth+16>chips.clientWidth&&row.length){rows.push(row);row=[];width=0}
 row.push(b);width+=b.offsetWidth+16
 }
 rows.push(row)
 const step=innerWidth<700?66:86
 chips.style.height=rows.length*step+55+'px'
 rows.forEach((els,i)=>{
 let x=(chips.clientWidth-els.reduce((w,b)=>w+b.offsetWidth+16,0)+16)/2
 els.forEach(b=>{b.style.top=38+i*step+'px';b.style.left=x+'px';x+=b.offsetWidth+16})
 })
}
$('#tidy').onclick=arrange
new ResizeObserver(arrange).observe(chips)
strengths.forEach(([name,area,desc],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<strong>'+esc(name)+'</strong><small>'+esc(area)+'</small>'
 $('#tools').append(b)
 b.onfocus=b.onmouseenter=b.onclick=()=>{
 all('#tools button').forEach(n=>n.setAttribute('aria-pressed',n===b))
 $('#inspect').innerHTML='<div class="type">'+esc(area)+'</div><h3>'+esc(name)+'</h3><p>'+esc(desc)+'</p>'
 }
 if(!i)b.click()
})
let category='All',skill='All'
const rail=$('#projects')
function filters(id,options,selected,change){
 $(id).innerHTML=''
 for(let v of ['All',...new Set(options)]){
 const el=document.createElement('button')
 el.textContent=v
 el.setAttribute('aria-pressed',v===selected)
 el.onclick=()=>{change(v);listWork()}
 $(id).append(el)
 }
}
function thumbnails(){
 all('.tile canvas').forEach(el=>{
 const original=$(el.dataset.src)
 if(original.width>0)el.getContext('2d').drawImage(original,0,0,500,500)
 })
}
function listWork(){
 filters('#filters',work.map(x=>x.category||'Personal'),category,v=>{category=v;skill='All'})
 const subset=work.filter(x=>category==='All'||(x.category||'Personal')===category)
 filters('#stack',subset.flatMap(x=>x.stack),skill,v=>skill=v)
 rail.innerHTML=''
 subset.filter(x=>skill==='All'||x.stack.includes(skill)).forEach(x=>{
 const b=document.createElement('button')
 b.className='tile'
 b.innerHTML=(x.target?'<canvas width="500" height="500" data-src="'+(x.target==='#lab'?'#wave':'#mesh')+'"></canvas>':'<img src="'+esc(x.image)+'" alt="">')+'<div><small>'+esc(x.category||'Personal')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p>'+tags(x.stack)+'<b>View case study</b></div>'
 b.onclick=()=>demo(x)
 rail.append(b)
 })
 rail.scrollLeft=0
 requestAnimationFrame(()=>{thumbnails();controls()})
}
function controls(){for(let el of all('.controls button'))el.disabled=rail.scrollWidth<=rail.clientWidth+1}
for(let dir of [-1,1])$(dir<0?'#prev':'#next').onclick=()=>{
 let step=rail.firstChild.offsetWidth+22,end=rail.scrollWidth-rail.clientWidth
 rail.scrollTo({left:dir<0&&rail.scrollLeft<=1?end:dir>0&&rail.scrollLeft>=end-1?0:rail.scrollLeft+dir*step,behavior:moving?'smooth':'instant'})
}
addEventListener('resize',controls)
addEventListener('load',thumbnails)
listWork()
if(!p.email){
 $('#contact').hidden=true
 $('nav a[href="#contact"]').remove()
}else{
 $('#address').innerHTML=link('mailto:'+p.email,esc(p.email))
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(p.email);$('#copy').textContent='Copied'}catch{window.prompt('Copy email',p.email)}}
 $('#brief').onsubmit=e=>{
 e.preventDefault()
 const v=Object.fromEntries(new FormData(e.target))
 $('#hint').textContent='Send the draft in your email app. If it did not open, use the address above.'
 location.href='mailto:'+p.email+'?subject='+encodeURIComponent('Project inquiry from '+v.name)+'&body='+encodeURIComponent(v.details+'\n\nBudget: '+v.budget+'\nTimeline: '+v.timeline+'\n'+v.name+' · '+v.email)
 }
}
const wave=$('#wave'),pen=wave.getContext('2d')
wave.width=wave.height=800
let t=0,mx=-500,my=-500,inLab=false
function draw(){
 const amp=+$('#amp').value,f=+$('#freq').value
 pen.clearRect(0,0,800,800)
 for(let j=0;j<43;j++){
 pen.fillStyle='hsla('+p.accentHue+',100%,'+(60+j*.85)+'%,'+(.2+j*.018)+')'
 pen.beginPath()
 for(let i=0;i<72;i++){
 let x=10+i*11,y=145+j*12+amp*(Math.sin(i*f*.036+t+j*.092)+.6*Math.cos(j*.22-t+i*.04))
 let dx=x-mx,dy=y-my,r=Math.hypot(dx,dy)||1,k=Math.max(0,140-r)*.57/r
 x+=dx*k;y+=dy*k
 pen.moveTo(x+1.5+j*.04,y);pen.arc(x,y,1.5+j*.04,0,Math.PI*2)
 }
 pen.fill()
 }
}
wave.onpointermove=e=>{mx=e.offsetX*800/wave.clientWidth;my=e.offsetY*800/wave.clientHeight;if(!moving)draw()}
wave.onpointerleave=()=>{mx=my=-500;draw()}
$('#amp').oninput=$('#freq').oninput=draw
$('#reset').onclick=()=>{$('#freq').value=4;$('#amp').value=55;mx=my=-500;t=0;draw()}
new IntersectionObserver(([e])=>inLab=e.isIntersecting).observe(wave)
function animate(ms){if(moving&&inLab){t=ms*.0016;draw()}requestAnimationFrame(animate)}
function motion(){
 root.classList.toggle('paused',!moving)
 $('#motion').setAttribute('aria-pressed',moving)
 $('#motion').title=moving?'Pause motion':'Play motion'
 scrollScene();draw()
}
$('#motion').onclick=()=>{moving=!moving;try{localStorage.setItem('motion',moving)}catch{}motion()}
motion();requestAnimationFrame(animate)

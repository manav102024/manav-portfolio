const lowPower=(navigator.hardwareConcurrency||8)<=4||navigator.connection?.saveData
const fine=matchMedia('(hover:hover) and (pointer:fine)')
const loader=$('#loader')
if(!loader.querySelector('.mp'))loader.querySelector('span').textContent=p.name.split(' ').map(x=>x[0]).join('')
let loaded=0
function ready(){loader.classList.add('finished')}
if(!moving)ready()
else{
 const pending=[...all('#frames img')].map(im=>im.decode().catch(()=>{}).then(()=>loader.querySelector('progress').value=++loaded))
 Promise.all([...pending,new Promise(r=>setTimeout(r,610))]).then(ready)
 setTimeout(ready,1700)
}
let smooth
function scrollMode(){
 smooth?.destroy();smooth=null
 if(window.Lenis&&moving&&fine.matches&&!lowPower){
  smooth=new Lenis({autoRaf:true,lerp:.13,anchors:true,prevent:el=>el.closest?.('dialog,textarea,#projects')})
 }
}
scrollMode();fine.addEventListener?.('change',scrollMode)
$('#motion').addEventListener('click',()=>{scrollMode();if(!moving&&window.gsap)gsap.globalTimeline.getChildren().forEach(a=>a.progress(1))})
$('#path').innerHTML=journey.map(([label,name,desc])=>'<article><small>'+esc(label)+'</small><div><h3>'+esc(name)+'</h3><p>'+esc(desc)+'</p></div></article>').join('')
if(window.gsap&&window.ScrollTrigger&&moving){
 gsap.registerPlugin(ScrollTrigger)
 all('#path article').forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:'top 94%',once:true},y:24,opacity:0,duration:.7}))
 gsap.fromTo('#path',{'--fill':'0%'},{'--fill':'100%',ease:'none',scrollTrigger:{trigger:'#path',start:'top 72%',end:'bottom 65%',scrub:true}})
 all('main h2').forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:'top 96%',once:true},clipPath:'inset(0 0 100% 0)',duration:.8,ease:'power3.out'}))
}
function fitTitle(){
 const h=$('h1');h.style.fontSize=''
 let size=parseFloat(getComputedStyle(h).fontSize)
 const limit=Math.min(innerHeight*.46,innerWidth<601?innerWidth*.5:innerWidth*.18)
 while(size>25&&(h.scrollHeight>limit||h.scrollWidth>h.clientWidth+1)){size*=.93;h.style.fontSize=size+'px'}
}
new MutationObserver(fitTitle).observe($('h1'),{childList:true})
addEventListener('resize',fitTitle);fitTitle()
document.addEventListener('pointerover',e=>{
 const target=e.target.closest('.tile,#chips button,#mesh,#wave,summary,a,button')
 $('#cursor').textContent=target?.matches('.tile')?'View':target?.matches('#chips button,#mesh')?'Drag':target?.matches('#wave')?'Play':''
})
all('.primary,.brand,#consoleKey').forEach(b=>{
 b.addEventListener('pointermove',e=>{
 if(!fine.matches||!moving)return
 const r=b.getBoundingClientRect()
 b.style.translate=(e.clientX-r.left-r.width/2)*.12+'px '+(e.clientY-r.top-r.height/2)*.2+'px'
 })
 b.onpointerleave=()=>b.style.translate=''
})
// A short displacement pass between the four photographs.
function liquid(){
 if(lowPower||location.protocol==='file:')return
 const fx=document.createElement('canvas'),gl=fx.getContext('webgl',{alpha:true,antialias:false})
 if(!gl)return
 const program=gl.createProgram()
 function shader(type,src){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('Shader unavailable')
 gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=vec2(.5+pos.x*.5,.5-pos.y*.5);gl_Position=vec4(pos,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec2 uv; uniform sampler2D pic; uniform float t; uniform vec2 fit; void main(){vec2 q=uv-.5;float d=length(q); q*=1.+.08*sin(20.*d-8.*t)*(1.-t);q.x+=.07*(1.-t)*sin(q.y*9.+t*5.); gl_FragColor=texture2D(pic,.5+q*fit);}')
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 fx.id='liquid';$('#frames').append(fx)
 let raf
 addEventListener('chapter',({detail})=>{
 const img=all('#frames img')[detail]
 if(!img.naturalWidth||gl.isContextLost())return
 cancelAnimationFrame(raf)
 const ratio=innerWidth/$('#film').clientHeight
 fx.width=Math.min(innerWidth,1280);fx.height=Math.round(fx.width/ratio)
 gl.viewport(0,0,fx.width,fx.height)
 const f=ratio*img.naturalHeight/img.naturalWidth
 gl.uniform2f(gl.getUniformLocation(program,'fit'),Math.min(f,1),Math.min(1/f,1))
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 const start=performance.now()
 function drawFX(now){
 let k=clamp((now-start)/780)
 fx.style.opacity=moving?Math.sin(Math.PI*k)*.88:0
 gl.uniform1f(gl.getUniformLocation(program,'t'),k);gl.drawArrays(gl.TRIANGLES,0,3)
 if(k<1&&moving)raf=requestAnimationFrame(drawFX)
 }
 raf=requestAnimationFrame(drawFX)
 })
}
try{liquid()}catch{ /* The CSS transition works without WebGL. */ }
// Keep the draggable labels inside the board, with momentum and collision response.
const bodies=[...chips.children].map(el=>({el,vx:0,vy:0}))
let tick=0
function simulate(){
 tick=0
 const width=chips.clientWidth,height=chips.clientHeight
 for(const b of bodies){
 b.x=b.el.offsetLeft;b.y=b.el.offsetTop;b.w=b.el.offsetWidth;b.h=b.el.offsetHeight
 if(!b.held){b.x+=b.vx;b.y+=b.vy;b.vx*=.92;b.vy*=.92}
 }
 for(let i=0;i<bodies.length;i++)for(const b of bodies.slice(i+1)){
 const a=bodies[i],dx=b.x-a.x+(b.w-a.w)/2,dy=b.y-a.y+(b.h-a.h)/2
 const ox=(a.w+b.w)/2+3-Math.abs(dx),oy=(a.h+b.h)/2+4-Math.abs(dy)
 if(ox<=0||oy<=0)continue
 let axis=ox<oy?'x':'y',speed='v'+axis,sign=(ox<oy?dx:dy)<0?-1:1
 let impulse=(a[speed]-b[speed])*sign
 if(impulse>0){
 if(!a.held)a[speed]-=sign*impulse*.78
 if(!b.held)b[speed]+=sign*impulse*.78
 }
 if(!a.held)a[axis]-=Math.min(ox,oy)*sign*.51
 if(!b.held)b[axis]+=Math.min(ox,oy)*sign*.51
 }
 for(let b of bodies)if(!b.held){
 if(b.x<0||b.x>width-b.w)b.vx*=-.65
 if(b.y<0||b.y>height-b.h)b.vy*=-.65
 b.el.style.left=Math.max(0,Math.min(width-b.w,b.x))+'px'
 b.el.style.top=Math.max(0,Math.min(height-b.h,b.y))+'px'
 }
 if(moving&&bodies.some(b=>b.held||Math.abs(b.vx)+Math.abs(b.vy)>.7))tick=requestAnimationFrame(simulate)
}
function kick(){if(!tick&&moving)tick=requestAnimationFrame(simulate)}
for(const b of bodies){
 b.el.addEventListener('pointerdown',e=>{b.held=true;b.vx=b.vy=0;b.last=e;kick()})
 b.el.addEventListener('pointermove',e=>{if(b.held){for(const k of ['X','Y'])b['v'+k.toLowerCase()]=Math.max(-18,Math.min(18,(e['client'+k]-b.last['client'+k])*.6));b.last=e}})
 b.el.addEventListener('lostpointercapture',()=>{b.held=false;kick()})
}
$('#shuffle').onclick=()=>{
 if(!moving){chips.append(chips.firstElementChild);arrange();return}
 for(const b of bodies){b.vx=Math.random()*38-19;b.vy=Math.random()*34-17}kick()
}
$('#tidy').onclick=()=>{cancelAnimationFrame(tick);tick=0;for(const b of bodies)b.vx=b.vy=0;arrange()}
const originalDemo=demo
demo=function(project){
 originalDemo(project)
 dialog.classList.add('case')
 const i=work.indexOf(project)
 const art=project.target?'<canvas width="580" height="580"></canvas>':'<img src="'+esc(project.image)+'" alt="">'
 const media=document.createElement('div')
 media.className='caseArt';media.innerHTML=art+tags(project.stack)
 content.prepend(media)
 if(project.target)media.firstChild.getContext('2d').drawImage($(project.target==='#lab'?'#wave':'#mesh'),0,0,580,580)
 const next=document.createElement('button')
 next.className='outline nextCase'
 next.textContent='Next project · '+work[(i+1)%work.length].title
 next.onclick=()=>{demo(work[(i+1)%work.length]);$('.close').focus()}
 content.append(next)
 if(project.target){
 $('#demo').innerHTML=link(project.target,'Try experiment')
 $('#demo a').onclick=()=>dialog.close()
 }
}
dialog.addEventListener('close',()=>dialog.classList.remove('case','terminal','customizer'))
const destinations={home:'home',about:'about',journey:'journey',services:'services',skills:'skills',work:'work',projects:'work',sculpture:'forms',lab:'lab',process:'process',contact:'contact'}
function consoleMenu(){
 if(dialog.open)return
 toggleMenu(false)
 dialog.classList.add('terminal')
 show('<div class="kicker">Developer terminal</div><h2>Jump to a section</h2><form id="prompt"><label>Type a command<input autocomplete="off" placeholder="Try projects or help"></label></form><p role="status"></p><div class="buttons"></div>')
 const cmds=[...Object.keys(destinations).filter(k=>k!=='projects'&&(k!=='contact'||p.email)),'theme','motion','customize','help']
 function run(cmd){
 const target=destinations[cmd]
 if(cmd==='help'){$('#content p').textContent='Choose a command below. Ctrl or ⌘ + K opens this menu. Escape closes it.';return}
 if(!cmds.includes(cmd)&&cmd!=='projects'){$('#content p').textContent='Unknown command. Try help.';return}
 dialog.close()
 if(target){$( '#'+target).scrollIntoView();history.replaceState(null,'','#'+target)}
 else if(cmd==='customize')setTimeout(()=>$('.template').click(),70)
 else $('#'+cmd).click()
 }
 for(const cmd of cmds){
 const el=document.createElement('button');el.textContent=cmd;el.className='outline';el.onclick=()=>run(cmd);$('#content .buttons').append(el)
 }
 $('#prompt').onsubmit=e=>{e.preventDefault();run($('#prompt input').value.trim().toLowerCase())}
 $('#prompt input').focus()
}
$('#consoleKey').onclick=consoleMenu
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();consoleMenu()}})
const template=$('.template'),openTemplate=template.onclick
template.onclick=()=>{
 openTemplate()
 dialog.classList.add('customizer')
 const form=$('dialog form')
 form.insertAdjacentHTML('afterbegin','<div id="sample"></div><div class="swatches"></div><label>Heading style<select name="face"><option value="serif">Editorial serif</option><option value="sans">Modern sans</option><option value="mono">Monospace</option></select></label>')
 const face=form.elements.face
 face.value=p.face||'serif'
 function preview(){
 const name=form.elements.name.value.trim().split(' ')
 $('#sample').innerHTML=esc(name.shift())+' <em>'+esc(name.join(' '))+'</em><small>'+esc(form.elements.role.value)+'</small>'
 root.dataset.face=face.value;root.style.setProperty('--h',form.elements.accentHue.value)
 }
 for(const [name,h] of Object.entries({Orange:14,Gold:45,Lime:80,Teal:167,Violet:263,Rose:340})){
 const button=document.createElement('button');button.type='button';button.title=name;button.setAttribute('aria-label',name);button.style.background='hsl('+h+' 95% 60%)';button.onclick=()=>{form.elements.accentHue.value=h;preview()};$('.swatches').append(button)
 }
 form.oninput=preview;preview()
 dialog.onclose=()=>{root.dataset.face=p.face||'serif';root.style.setProperty('--h',p.accentHue)}
}
root.dataset.face=p.face||'serif'
$('#mesh').tabIndex=0
$('#mesh').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();const btns=[...all('.picker button')];btns[(btns.findIndex(b=>b.getAttribute('aria-pressed')==='true')+(/Right|Up/.test(e.key)?1:2))%3].click()}}
if(p.email&&window.hostedBrief){
 const brief=$('#brief'),send=brief.querySelector('button'),hint=$('#hint')
 send.textContent='Send inquiry'
 hint.textContent='Your message will be saved privately for the site owner.'
 brief.onsubmit=async e=>{
 e.preventDefault()
 send.disabled=true;hint.textContent='Sending…'
 try{
 const res=await fetch('/api/brief',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(brief)))})
 if(!res.ok||!(await res.json()).saved)throw Error()
 hint.textContent='Thank you. Your inquiry has been saved.';brief.reset()
 }catch{hint.textContent='Could not save this inquiry. Please email the address shown here.'}
 finally{send.disabled=false}
 }
}

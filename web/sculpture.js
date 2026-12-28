// Parametric tubular meshes, software depth buffer and studio reflection map.
(()=>{
const canvas=$('#mesh'),ctx=canvas.getContext('2d'),{sin,cos,PI,hypot,abs,max,min,pow}=Math
const N=192,M=40,TAU=2*PI,L=512,tex=new Uint32Array(L*L)
let W,buf,rgba,depth,mesh=[],faces=[],angle=.15,pitch=.3,yaw=0,spin=0,shape=0,last=0,touch=null,visible=true
function studio(){
 const tint=getComputedStyle(root).getPropertyValue('--h')
 const c=document.createElement('canvas').getContext('2d')
 c.fillStyle='hsl('+tint+' 100% 60%)';c.fillRect(0,0,1,1)
 const color=c.getImageData(0,0,1,1).data
 for(let j=0;j<L;j++)for(let i=0;i<L;i++){
 const x=i*2/L-1,y=j*2/L-1,z=Math.sqrt(max(0,1-x*x-y*y))
 const a=2*x*z,b=2*y*z,d=2*z*z-1
 const arc=b+.28*a-.15*d+.13*sin(5*a+2*d)
 const strip=(v,s)=>1/(1+(v/s)**4)
 let light=13+37*(1-b)+100*strip(arc+.53,.32)+155*strip(arc+.38,.08)+135*strip(arc-.37,.18)+105*strip(arc-.46,.045)+120*strip(a+.75+.32*b,.08)+105*strip(d+.52+.3*a,.14)
 light*=1-.86*strip(arc,.23)
 const green=min(1,strip(arc-.72,.09)*.96+strip(a-.76-.33*b,.075)*.9+strip(z-.12,.055)*.86)
 const ch=k=>min(255,(light*(1-green)*[.96,.99,1.03][k]+color[k]*green))|0
 tex[j*L+i]=ch(0)|ch(1)<<8|ch(2)<<16|255<<24
 }
}
const norm=v=>{let l=hypot(...v);return v.map(x=>x/l)}
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
function build(k){
 shape=k;mesh=[];faces=[]
 const curve=t=>k===0?[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.1*sin(3*t)]:k===1?[2.3*cos(t),2.3*sin(t),1.36*sin(3*t)]:[(2+.78*cos(5*t))*cos(t),(2+.78*cos(5*t))*sin(t),.85*sin(5*t)]
 let extent=0
 for(let i=0;i<N;i++){
 const t=i*TAU/N,P=curve(t),T=norm(curve(t+.001).map((v,q)=>v-P[q])),U=norm(cross(T,[0,0,1])),V=cross(T,U)
 for(let j=0;j<M;j++){
 const u=j*TAU/M,n=U.map((v,q)=>v*cos(u)+V[q]*sin(u)),r=k===0?.81:k===1?.93:.61
 const pt=P.map((v,q)=>v+r*n[q])
 extent=max(extent,hypot(...pt))
 mesh.push([...pt,...n,0,0,0,0,0])
 const a=i*M+j,b=i*M+(j+1)%M,c=(a+M)%(M*N),d=(b+M)%(M*N)
 faces.push(a,b,c,b,d,c)
 }}
 for(let v of mesh)for(let i=0;i<3;i++)v[i]/=extent
 all('.picker button').forEach((el,i)=>el.setAttribute('aria-pressed',i===k))
}
function triangle(A,B,C){
 const x=A[6],y=A[7],u=B[6]-x,v=B[7]-y,w=C[6]-x,h=C[7]-y,det=u*h-w*v
 if(det<=0)return
 const left=max(0,Math.ceil(min(x,B[6],C[6]))),right=min(W-1,max(x,B[6],C[6])|0)
 const top=max(0,Math.ceil(min(y,B[7],C[7]))),bottom=min(W-1,max(y,B[7],C[7])|0)
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
 let m=((i-x)*h-(j-y)*w)/det,n=((j-y)*u-(i-x)*v)/det,l=1-m-n
 if(m<0||n<0||l<0)continue
 const idx=j*W+i,z=l*A[8]+m*B[8]+n*C[8]
 if(z<=depth[idx])continue
 depth[idx]=z
 const tx=(l*A[9]+m*B[9]+n*C[9])|0,ty=(l*A[10]+m*B[10]+n*C[10])|0
 rgba[idx]=tex[ty*L+tx]
 }}
function render(){
 const scroll=min(1,max(0,-$('#forms').getBoundingClientRect().top/innerHeight))
 const a=yaw+scroll*3.2+sin(angle)*.51,b=pitch+cos(angle*.92)*.34+scroll,c=angle*.55+scroll*1.4
 const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c)
 const scale=W*.487
 for(const p of mesh){
 for(let q=0;q<=3;q+=3){
 let x=p[q]*ca+p[q+2]*sa,z=p[q+2]*ca-p[q]*sa,y=p[q+1]*cb-z*sb
 if(!q){p[6]=W*.5+(x*cc-y*sc)*scale;p[7]=W*.5+(y*cc+x*sc)*scale;p[8]=p[1]*sb+z*cb}
 else{p[9]=255+(x*cc-y*sc)*255;p[10]=255+(y*cc+x*sc)*255}
 }}
 depth.fill(-10);rgba.fill(0)
 for(let i=0;i<faces.length;i+=3)triangle(mesh[faces[i]],mesh[faces[i+1]],mesh[faces[i+2]])
 ctx.putImageData(buf,0,0)
}
function size(){
 W=canvas.width=canvas.height=max(1,min(innerWidth<700?440:680,Math.round(canvas.clientWidth*1.2)))
 buf=ctx.createImageData(W,W);rgba=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*W);render()
}
all('.picker button').forEach((el,i)=>el.onclick=()=>{build(i);render()})
canvas.onpointerdown=e=>{touch=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!touch)return;spin=(e.clientX-touch[0])*.012;yaw+=spin;pitch-=(e.clientY-touch[1])*.012;touch=[e.clientX,e.clientY];if(!moving)render()}
canvas.onlostpointercapture=()=>touch=null
function loop(now){
 if(visible&&moving&&now-last>(innerWidth<700?48:32)){
 const dt=min(65,now-last);last=now
 if(!touch){angle+=dt*.00052;yaw+=spin;spin*=.91}
 render()
 }
 requestAnimationFrame(loop)
}
studio();build(0);size();window.addEventListener('resize',size)
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(canvas)
new MutationObserver(()=>{studio();render()}).observe(root,{attributes:true,attributeFilter:['style']})
requestAnimationFrame(loop)
})()

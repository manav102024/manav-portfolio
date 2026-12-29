function mountDemo(project){
 const $=s=>document.querySelector(s)
 const money=n=>'₹'+n.toLocaleString('en-IN')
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

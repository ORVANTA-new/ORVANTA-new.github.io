(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const S=window.SITE;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.SP=RM?.15:1;window.MX=0;window.MY=0;window.SY=0;
addEventListener('pointermove',e=>{window.MX=e.clientX/innerWidth-.5;window.MY=e.clientY/innerHeight-.5});
const sc=()=>{const m=document.documentElement.scrollHeight-innerHeight;window.SY=m>0?Math.min(1,scrollY/m):0};
addEventListener('scroll',sc,{passive:true});sc();

/* helpers used by the scenes */
window.three=function(fov,z){
  const c=$('#fx'),R=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio,2));
  const Sc=new THREE.Scene(),C=new THREE.PerspectiveCamera(fov,1,.1,500);C.position.z=z;
  const rs=()=>{R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};
  addEventListener('resize',rs);rs();
  return{R,S:Sc,C,run(fn){let l=performance.now();(function f(n){const dt=Math.min(.05,(n-l)/1000);l=n;fn(n/1000*SP,dt*SP);R.render(Sc,C);requestAnimationFrame(f)})(l)}};
};
window.two=function(){
  const c=$('#fx'),x=c.getContext('2d'),d=Math.min(devicePixelRatio,2),o={x:x,w:0,h:0};
  const rs=()=>{o.w=innerWidth;o.h=innerHeight;c.width=o.w*d;c.height=o.h*d;x.setTransform(d,0,0,d,0,0)};
  addEventListener('resize',rs);rs();
  o.run=fn=>{let l=performance.now();(function f(n){const dt=Math.min(.05,(n-l)/1000);l=n;fn(n/1000*SP,o.w,o.h,dt*SP);requestAnimationFrame(f)})(l)};
  return o;
};
window.dotTex=function(){
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);
};

/* headline: words rise in once */
const h=$('#h1');
h.innerHTML=h.textContent.trim().split(/\s+/).map((w,i)=>'<span class="w"><span style="animation-delay:'+(.2+i*.1)+'s">'+w+'</span></span>').join(' ');

/* catalog */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>S.cur+' '+Number(n).toLocaleString('en-US');
const price=it=>it.price!=null?money(it.price)+(it.unit?' <small>'+esc(it.unit)+'</small>':''):'<small>'+esc(it.unit||'')+'</small>';
let all=[],items=[];const cart={};
const card=it=>'<article class="card rv" data-id="'+esc(it.id)+'"><div class="top"><span class="badge">'+esc(it.badge||'')+'</span>'+
  (it.stock!=null?'<span class="stk'+(it.stock<=3?' low':'')+'">'+(it.stock>0?it.stock+' '+(S.left||'left'):'full')+'</span>':'')+
  '</div><h3>'+esc(it.name)+'</h3><p>'+esc(it.meta)+'</p><div class="bot"><b>'+price(it)+'</b><button class="pick" type="button"'+(it.stock===0?' disabled':'')+'>'+esc(S.action)+'</button></div></article>';
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
const watch=()=>$$('.rv:not(.in)').forEach(el=>io.observe(el));
function draw(){
  $('#cards').innerHTML=items.map(card).join('')||'<p class="empty">Nothing matches your search.</p>';
  watch();
}
function fillSelect(){
  const s=$('#item');if(!s)return;
  s.innerHTML='<option value="">Choose...</option>'+all.filter(i=>i.stock!==0).map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+'</option>').join('');
}
async function load(q){
  try{
    const r=await fetch('/api/list/'+S.col+(q?'?q='+encodeURIComponent(q):''));const j=await r.json();
    items=j.items||[];if(!q){all=items;fillSelect()}draw();drawCart();
  }catch(e){$('#cards').innerHTML='<p class="empty">The backend is offline. Double-click start.bat (or run: node server.js) and open http://localhost:3000</p>'}
}
function drawCart(){
  if(!S.cart)return;
  const ids=Object.keys(cart);let t=0;
  $('#cn').textContent=ids.reduce((a,k)=>a+cart[k],0);
  $('#cart').innerHTML=ids.length?ids.map(id=>{const it=all.find(x=>x.id===id);if(!it)return '';t+=it.price*cart[id];
    return '<div class="line"><span>'+esc(it.name)+' x '+cart[id]+'</span><span>'+money(it.price*cart[id])+'</span><button type="button" class="x" data-rm="'+esc(id)+'" aria-label="Remove">x</button></div>'}).join('')+
    '<div class="line tot"><span>Total</span><span>'+money(t)+'</span></div>':'<p class="empty">Your cart is empty. Add something above.</p>';
}
function say(t,bad){const m=$('#msg');m.textContent=t;m.className=bad?'bad':'ok'}

$('#cards').addEventListener('click',e=>{
  const b=e.target.closest('.pick');if(!b)return;
  const id=b.closest('.card').dataset.id,it=all.find(x=>x.id===id);
  if(S.cart){cart[id]=Math.min((cart[id]||0)+1,it.stock);drawCart();b.textContent='Added';setTimeout(()=>b.textContent=S.action,900);return}
  const s=$('#item');if(s)s.value=id;
  $('#book').scrollIntoView({behavior:RM?'auto':'smooth'});
});
$('#cards').addEventListener('pointermove',e=>{
  const c=e.target.closest('.card');if(!c||RM)return;const r=c.getBoundingClientRect();
  c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');c.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*7+'deg');
});
$('#cards').addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
const cr=$('#cart');if(cr)cr.addEventListener('click',e=>{const id=e.target.dataset.rm;if(id){delete cart[id];drawCart()}});
const cb=$('#cartbtn');if(cb)cb.addEventListener('click',()=>$('#book').scrollIntoView({behavior:'smooth'}));
let tm;$('#q').addEventListener('input',e=>{clearTimeout(tm);tm=setTimeout(()=>load(e.target.value.trim()),250)});

$('#f').addEventListener('submit',async e=>{
  e.preventDefault();
  const fd=Object.fromEntries(new FormData(e.target)),body={type:S.type,fields:fd};
  if(S.cart){body.items=Object.keys(cart).map(id=>({id,qty:cart[id]}));if(!body.items.length)return say('Your cart is empty.',1)}
  else if(fd.item){body.items=[{id:fd.item,qty:parseInt(fd.qty)||1}]}
  else if(S.itemRequired)return say('Please choose one option.',1);
  const btn=e.target.querySelector('button');btn.disabled=true;
  let r;
  try{const x=await fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});r=await x.json()}
  catch(err){r={error:'Server not reachable. Start it with start.bat'}}
  btn.disabled=false;
  if(r.ok){say(S.thanks+' Reference: '+r.id+(r.total?'  Total: '+money(r.total):''));e.target.reset();for(const k in cart)delete cart[k];load($('#q').value.trim());stats()}
  else say(r.error||'Something went wrong.',1);
});
function stats(){fetch('/api/stats').then(r=>r.json()).then(j=>{$('#cnt').textContent=j.submissions}).catch(()=>{})}
load('');stats();watch();
})();

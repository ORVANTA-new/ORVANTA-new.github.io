(function(){
const $=s=>document.querySelector(s);
function row(t,cells,head){const tr=document.createElement('tr');cells.forEach(c=>{const e=document.createElement(head?'th':'td');e.textContent=c;tr.appendChild(e)});t.appendChild(tr)}
$('#k').addEventListener('submit',async e=>{
  e.preventDefault();$('#m').textContent='';
  try{
    const r=await fetch('/api/admin?key='+encodeURIComponent($('#key').value)),j=await r.json();
    if(!r.ok){$('#m').textContent=j.error||'Error';return}
    const st=$('#stk'),sb=$('#sub');st.innerHTML='';sb.innerHTML='';
    row(st,['Item','Stock','Price'],1);
    Object.values(j.collections).forEach(c=>c.forEach(i=>row(st,[i.name,i.stock==null?'-':i.stock,i.price==null?'-':i.price])));
    row(sb,['Time','Type','Name','Email','Details','Items','Total'],1);
    j.submissions.forEach(s=>{const f=Object.assign({},s.fields);const n=f.name,m=f.email;delete f.name;delete f.email;
      row(sb,[new Date(s.time).toLocaleString(),s.type,n,m,Object.entries(f).map(x=>x[0]+': '+x[1]).join(' | '),s.items.map(i=>i.name+' x'+i.qty).join(', '),s.total||''])});
  }catch(err){$('#m').textContent='Server not reachable.'}
});
})();

'use strict';
// Zero-dependency Node.js backend: static files + JSON API + stock control + admin.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,ROOT=__dirname,PUB=path.join(ROOT,'public'),DATA=path.join(ROOT,'data');
fs.mkdirSync(DATA,{recursive:true});
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(path.join(DATA,f),'utf8'))}catch(e){return d}};
const wr=(f,o)=>{const p=path.join(DATA,f),t=p+'.tmp';fs.writeFileSync(t,JSON.stringify(o,null,2));fs.renameSync(t,p)};
let catalog=rd('catalog.json',null);
if(!catalog){catalog=JSON.parse(fs.readFileSync(path.join(ROOT,'seed.json'),'utf8'));wr('catalog.json',catalog)}
let subs=rd('submissions.json',[]);
const KEY=process.env.ADMIN_KEY||(()=>{let k=rd('admin.json',null);if(!k){k={key:crypto.randomBytes(6).toString('hex')};wr('admin.json',k)}return k.key})();
const sha=s=>crypto.createHash('sha256').update(String(s)).digest();
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.txt':'text/plain'};
const HDR={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'"};
const hits=new Map();
const limited=ip=>{const n=Date.now(),a=(hits.get(ip)||[]).filter(t=>n-t<3600e3);a.push(n);hits.set(ip,a);return a.length>25};
const send=(res,code,obj)=>{res.writeHead(code,Object.assign({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},HDR));res.end(JSON.stringify(obj))};
const str=(v,n)=>String(v==null?'':v).trim().slice(0,n);
function body(req){return new Promise((ok,no)=>{let b='';req.on('data',d=>{b+=d;if(b.length>20000){no(new Error('Request too large.'));req.destroy()}});req.on('end',()=>{try{ok(JSON.parse(b||'{}'))}catch(e){no(new Error('Bad request.'))}})})}
function findItem(id){for(const k in catalog.collections){const it=catalog.collections[k].find(x=>x.id===id);if(it)return it}return null}

async function submit(req,res){
  if(limited(req.socket.remoteAddress))return send(res,429,{error:'Too many requests. Please try again later.'});
  let b;try{b=await body(req)}catch(e){return send(res,400,{error:e.message})}
  const f={};Object.entries(b.fields&&typeof b.fields==='object'?b.fields:{}).slice(0,14).forEach(([k,v])=>{f[str(k,30)]=str(v,500)});
  if(!f.name||f.name.length<2)return send(res,400,{error:'Please enter your name.'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email||''))return send(res,400,{error:'Please enter a valid email address.'});
  const m=new Map();
  (Array.isArray(b.items)?b.items:[]).slice(0,30).forEach(x=>{const id=str(x&&x.id,40),q=Math.max(1,Math.min(20,parseInt(x&&x.qty)||1));m.set(id,(m.get(id)||0)+q)});
  const lines=[];let total=0;
  for(const [id,q] of m){
    const it=findItem(id);
    if(!it)return send(res,400,{error:'That item no longer exists.'});
    if(it.stock!=null&&it.stock<q)return send(res,409,{error:it.name+': only '+it.stock+' left.'});
    lines.push([it,q]);
  }
  for(const [it,q] of lines){if(it.stock!=null)it.stock-=q;total+=(it.price||0)*q}
  if(lines.length)wr('catalog.json',catalog);
  const rec={id:'R'+Date.now().toString(36).toUpperCase()+crypto.randomBytes(2).toString('hex').toUpperCase(),time:new Date().toISOString(),type:str(b.type,20)||'enquiry',fields:f,items:lines.map(([it,q])=>({id:it.id,name:it.name,qty:q})),total};
  subs.push(rec);wr('submissions.json',subs);
  send(res,200,{ok:true,id:rec.id,total});
}
function serve(u,res){
  let p;try{p=decodeURIComponent(u.pathname)}catch(e){res.writeHead(400);return res.end()}
  if(p.endsWith('/'))p+='index.html';
  const f=path.join(PUB,path.normalize(p));
  if(!f.startsWith(PUB+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,d)=>{
    if(e){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Not found')}
    res.writeHead(200,Object.assign({'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'},HDR));res.end(d);
  });
}
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://x'),p=u.pathname;
    if(p.startsWith('/api/')){
      if(req.method==='GET'&&p==='/api/catalog')return send(res,200,catalog);
      if(req.method==='GET'&&p.startsWith('/api/list/')){
        const col=catalog.collections[p.split('/')[3]];if(!col)return send(res,404,{error:'Not found'});
        const q=str(u.searchParams.get('q'),60).toLowerCase();
        return send(res,200,{items:q?col.filter(x=>JSON.stringify(x).toLowerCase().includes(q)):col});
      }
      if(req.method==='GET'&&p==='/api/stats')return send(res,200,{submissions:subs.length});
      if(req.method==='POST'&&p==='/api/submit')return submit(req,res);
      if(req.method==='GET'&&p==='/api/admin'){
        if(!crypto.timingSafeEqual(sha(u.searchParams.get('key')||''),sha(KEY)))return send(res,401,{error:'Wrong key.'});
        return send(res,200,{submissions:subs.slice().reverse(),collections:catalog.collections});
      }
      return send(res,404,{error:'Not found'});
    }
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
    serve(u,res);
  }catch(e){console.error(e);send(res,500,{error:'Server error.'})}
}).listen(PORT,()=>{
  console.log('\n  '+catalog.site+' is running:  http://localhost:'+PORT);
  console.log('  Admin page:  http://localhost:'+PORT+'/admin.html   key: '+KEY+'\n');
});

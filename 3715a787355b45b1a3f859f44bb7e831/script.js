(function(){
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,400);

/* ---- noise ---- */
function h3(x,y,z){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
const lr=(a,b,t)=>a+(b-a)*t;
function vn(x,y,z){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);
  let xf=x-xi,yf=y-yi,zf=z-zi;
  xf=xf*xf*(3-2*xf);yf=yf*yf*(3-2*yf);zf=zf*zf*(3-2*zf);
  return lr(lr(lr(h3(xi,yi,zi),h3(xi+1,yi,zi),xf),lr(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),xf),yf),
            lr(lr(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),xf),lr(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),xf),yf),zf);
}
function fbm(x,y,z,o){let a=.5,s=0,f=1,n=0;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f,z*f);n+=a;a*=.5;f*=2.03}return s/n}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---- planet textures (colour, bump, specular, clouds) ---- */
const W=1024,H=512;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w||W;c.height=h||H;return c};
const cC=mk(),cB=mk(),cS=mk(),cK=mk();
const tx=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
const tC=tx(cC),tB=tx(cB),tS=tx(cS),tK=tx(cK);

function build(seed){
  const ox=seed*13.17,oy=seed*7.31,oz=seed*3.77;
  const cx=[cC,cB,cS,cK].map(c=>c.getContext('2d'));
  const D=cx.map(c=>c.createImageData(W,H));
  const dC=D[0],dB=D[1],dS=D[2],dK=D[3];
  for(let y=0;y<H;y++){
    const lat=(.5-y/H)*Math.PI,cl=Math.cos(lat),sl=Math.sin(lat),al=Math.abs(lat)/1.5708;
    for(let x=0;x<W;x++){
      const lon=x/W*6.28319,px=cl*Math.cos(lon),py=sl,pz=cl*Math.sin(lon),i=(y*W+x)*4;
      const d=fbm(px*1.7+ox,py*1.7+oy,pz*1.7+oz,6)-.5;
      const m=fbm(px*3+oy,py*3+oz,pz*3+ox,4);
      const ice=st(.8,.92,al+(m-.5)*.3);
      let c,bump=0,sp=0;
      if(d<0){
        c=mix([6,24,58],[26,100,132],st(-.14,0,d));sp=255;
      }else{
        let g=mix([190,164,108],mix([78,114,54],[38,76,40],st(.45,.65,m)),st(.36,.5,m+(al>.55?.2:0)));
        g=mix([204,188,136],g,st(0,.014,d));
        g=mix(g,[112,100,86],st(.07,.12,d));
        g=mix(g,[242,246,250],st(.15,.2,d));
        const v=.86+.28*fbm(px*24+oz,py*24+ox,pz*24+oy,2);
        c=[g[0]*v,g[1]*v,g[2]*v];
        bump=Math.min(255,d*1100+fbm(px*18,py*18,pz*18,2)*30);sp=25;
      }
      c=mix(c,[236,243,250],ice);sp=sp*(1-ice)+30*ice;
      dC.data[i]=c[0];dC.data[i+1]=c[1];dC.data[i+2]=c[2];dC.data[i+3]=255;
      const b=bump*(1-ice*.6);
      dB.data[i]=dB.data[i+1]=dB.data[i+2]=b;dB.data[i+3]=255;
      dS.data[i]=dS.data[i+1]=dS.data[i+2]=sp;dS.data[i+3]=255;
      const k=st(.5,.74,fbm(px*2.4+oz,py*3.4+ox,pz*2.4+oy,5));
      dK.data[i]=dK.data[i+1]=dK.data[i+2]=255;dK.data[i+3]=k*235;
    }
  }
  cx.forEach((c,j)=>c.putImageData(D[j],0,0));
  [tC,tB,tS,tK].forEach(t=>t.needsUpdate=true);
}

/* ---- moon texture ---- */
const mc=mk(512,256);
(function(){
  const x=mc.getContext('2d'),d=x.createImageData(512,256);
  for(let y=0;y<256;y++){
    const lat=(.5-y/256)*Math.PI,cl=Math.cos(lat);
    for(let u=0;u<512;u++){
      const lon=u/512*6.28319,i=(y*512+u)*4;
      const g=150+(fbm(cl*Math.cos(lon)*4+9,Math.sin(lat)*4,cl*Math.sin(lon)*4,5)-.5)*150;
      d.data[i]=g;d.data[i+1]=g*.98;d.data[i+2]=g*.94;d.data[i+3]=255;
    }
  }
  x.putImageData(d,0,0);
  for(let n=0;n<260;n++){
    const px=Math.random()*512,py=Math.random()*256,r=2+Math.pow(Math.random(),3)*24;
    const gr=x.createRadialGradient(px,py,0,px,py,r);
    gr.addColorStop(0,'rgba(30,30,30,.45)');gr.addColorStop(.7,'rgba(30,30,30,.22)');
    gr.addColorStop(.88,'rgba(235,235,235,.3)');gr.addColorStop(1,'rgba(235,235,235,0)');
    x.fillStyle=gr;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill();
  }
})();
const tM=tx(mc);

/* ---- scene ---- */
const G=new THREE.Group(),T=new THREE.Group();
T.rotation.z=.41;G.add(T);S.add(G);
const earth=new THREE.Mesh(new THREE.SphereGeometry(1,128,96),
  new THREE.MeshPhongMaterial({map:tC,bumpMap:tB,bumpScale:.025,specularMap:tS,specular:new THREE.Color(0x6a7f99),shininess:30}));
const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.014,96,72),
  new THREE.MeshPhongMaterial({map:tK,transparent:true,depthWrite:false,shininess:4}));
T.add(earth);T.add(clouds);

const sunU={value:new THREE.Vector3(1,0,0)};
G.add(new THREE.Mesh(new THREE.SphereGeometry(1.17,96,72),new THREE.ShaderMaterial({
  uniforms:{uSun:sunU},side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uSun;varying vec3 vN;void main(){float r=pow(max(0.,.7-dot(vN,vec3(0.,0.,1.))),3.2);float l=smoothstep(-.4,.5,dot(vN,uSun));gl_FragColor=vec4(.32,.62,1.,1.)*r*.6*(.12+.88*l);}'
})));

const moon=new THREE.Mesh(new THREE.SphereGeometry(.28,64,48),
  new THREE.MeshPhongMaterial({map:tM,bumpMap:tM,bumpScale:.04,shininess:2}));
G.add(moon);

const sun=new THREE.DirectionalLight(0xfff1dc,2.3);S.add(sun);
S.add(new THREE.AmbientLight(0x1a2a44,.55));

/* stars */
(function(){
  const n=5000,p=new Float32Array(n*3),c=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const u=Math.random()*2-1,a=Math.random()*6.2832,r=Math.sqrt(1-u*u),d=90+Math.random()*60;
    p[i*3]=r*Math.cos(a)*d;p[i*3+1]=u*d;p[i*3+2]=r*Math.sin(a)*d;
    const b=.35+Math.pow(Math.random(),3)*.65,w=Math.random();
    c[i*3]=b*(.8+.2*w);c[i*3+1]=b*.9;c[i*3+2]=b*(1-.25*w);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const dc=mk(32,32),dx=dc.getContext('2d'),gr=dx.createRadialGradient(16,16,0,16,16,16);
  gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');
  dx.fillStyle=gr;dx.fillRect(0,0,32,32);
  S.add(new THREE.Points(g,new THREE.PointsMaterial({size:1.2,map:new THREE.CanvasTexture(dc),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
})();

/* ---- scroll story: [planetX, planetY, cameraZ] ---- */
const K=[[.85,0,4.3],[-.8,0,2.5],[.75,-.05,1.9],[-.3,0,7.2],[0,.3,4.7]];
let mx=0,my=0,p=0,spin=0,sunA=40,t0=performance.now();
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=.5-e.clientY/innerHeight});
$('#sun').addEventListener('input',e=>{sunA=+e.target.value});
function rs(){R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
addEventListener('resize',rs);rs();

function frame(now){
  const dt=Math.min(.05,(now-t0)/1000);t0=now;
  const max=document.documentElement.scrollHeight-innerHeight;
  const tp=max>0?Math.min(1,scrollY/max):0;
  p+=(tp-p)*Math.min(1,dt*4);
  $('#bar i').style.height=(p*100)+'%';
  const t=p*(K.length-1),i=Math.min(K.length-2,Math.floor(t)),f=st(0,1,t-i),a=K[i],b=K[i+1];
  const L=j=>a[j]+(b[j]-a[j])*f,nar=C.aspect<.9;
  G.position.set(nar?0:L(0),L(1)+(nar?.62:0),0);
  const e=Math.min(1,dt*2);
  C.position.x+=(mx*.2-C.position.x)*e;
  C.position.y+=(my*.12-C.position.y)*e;
  C.position.z=L(2)*(nar?1.3:1);
  C.lookAt(0,0,0);C.updateMatrixWorld();
  spin+=dt*(RM?.01:.05);
  earth.rotation.y=spin+p*3;
  clouds.rotation.y=spin*1.25+p*3.3;
  const ang=(RM?0:now*.00008)+p*2.2;
  moon.position.set(Math.cos(ang)*3.2,Math.sin(ang*.7)*.4,Math.sin(ang)*3.2);
  moon.rotation.y=ang;
  const r=sunA*Math.PI/180;
  sun.position.set(Math.cos(r),.25,Math.sin(r)).multiplyScalar(10);
  C.matrixWorldInverse.copy(C.matrixWorld).invert();
  sunU.value.copy(sun.position).normalize().transformDirection(C.matrixWorldInverse);
  R.render(S,C);
  requestAnimationFrame(frame);
}

const ld=$('#loader');
function grow(seed){
  ld.classList.remove('off');
  setTimeout(()=>{build(seed);ld.classList.add('off');document.body.classList.add('ready')},60);
}
$('#regen').addEventListener('click',()=>grow(1+Math.random()*90));
grow(1);
requestAnimationFrame(frame);
})();

(function(){
const th=three(45,7),S=th.S,C=th.C;
const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs=`precision highp float;
varying vec2 vUv;uniform float t,sy;uniform vec2 ar;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){
  vec2 uv=vUv;float d=smoothstep(.05,.95,sy);
  vec3 zen=mix(vec3(.06,.24,.60),vec3(.07,.08,.26),d);
  vec3 hor=mix(vec3(.50,.72,.94),vec3(1.,.5,.32),d);
  vec3 col=mix(hor,zen,pow(clamp(uv.y,0.,1.),.65));
  vec2 sp=(uv-vec2(.7,mix(.42,.3,d)))*vec2(ar.x,1.);float sd=length(sp);
  col+=vec3(1.,.82,.55)*(exp(-sd*4.)*.45+exp(-sd*22.)*.8);
  vec3 tint=mix(vec3(1.),vec3(1.,.72,.6),d);
  for(int i=0;i<3;i++){float k=float(i);
    vec2 q=vec2(uv.x*ar.x*(1.2+k*.7)-t*(.03+.02*k),uv.y*(3.+k*2.)+k*9.);
    float c=smoothstep(.46,.8,fbm(q));
    float m=smoothstep(.75,.2,uv.y)*(.5+.1*k)+.15;
    col=mix(col,tint*(1.-.12*k),c*m);}
  float sea=fbm(vec2(uv.x*ar.x*2.-t*.05,uv.y*9.));
  float sm=smoothstep(.34,.12,uv.y);
  col=mix(col,tint*(.85+.2*sea),sm*smoothstep(.3,.7,sea+.35));
  gl_FragColor=vec4(col,1.);
}`;
const U={t:{value:0},sy:{value:0},ar:{value:new THREE.Vector2(1.7,1)}};
const sky=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false}));
sky.position.z=-60;sky.renderOrder=-1;C.add(sky);S.add(C);
S.add(new THREE.HemisphereLight(0xdff0ff,0x4a6a90,.95));
const dl=new THREE.DirectionalLight(0xfff0d0,1.5);dl.position.set(3,5,4);S.add(dl);
const white=new THREE.MeshPhongMaterial({color:0xf4f7fb,shininess:80,specular:0x777777}),red=new THREE.MeshPhongMaterial({color:0xe63946,shininess:60}),dark=new THREE.MeshPhongMaterial({color:0x3a4452,shininess:30});
const P=new THREE.Group(),A=new THREE.Group();P.add(A);S.add(P);
const add=(g,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);A.add(o);return o};
const PI2=Math.PI/2;
add(new THREE.CylinderGeometry(.2,.2,2.4,32),white,0,0,0,0,0,PI2);
add(new THREE.SphereGeometry(.2,32,24),white,1.2,0,0).scale.set(1.8,1,1);
add(new THREE.CylinderGeometry(.07,.2,1,32),white,-1.7,.03,0,0,0,PI2);
const eng=[];
[-1,1].forEach(s=>{
  add(new THREE.BoxGeometry(.75,.045,2),white,.05,-.06,s*1.05,0,-s*.33,0);
  add(new THREE.BoxGeometry(.4,.03,.9),white,-1.9,.08,s*.5,0,-s*.3,0);
  eng.push(add(new THREE.CylinderGeometry(.16,.14,.6,24),dark,.35,-.26,s*.9,0,0,PI2));
  for(let i=0;i<10;i++)add(new THREE.BoxGeometry(.1,.07,.012),dark,-.8+i*.2,.07,s*.193);
});
add(new THREE.BoxGeometry(.6,.75,.05),red,-1.9,.5,0,0,0,.0).rotation.z=.12;
const N=260,pos=new Float32Array(N*3),col=new Float32Array(N*3),age=new Float32Array(N).fill(99);let ni=0;
const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('color',new THREE.BufferAttribute(col,3));
const trail=new THREE.Points(tg,new THREE.PointsMaterial({size:.22,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
trail.frustumCulled=false;S.add(trail);
const v=new THREE.Vector3();
th.run((t,dt)=>{
  U.t.value=t;U.sy.value=window.SY;U.ar.value.set(C.aspect,1);
  const sh=2*60*Math.tan(THREE.MathUtils.degToRad(C.fov/2));sky.scale.set(sh*C.aspect,sh,1);
  const wide=C.aspect>1;
  P.position.set(wide?2.7:0,(wide?0:1.4)+Math.sin(t*.9)*.12,0);
  P.scale.setScalar(wide?1.1:.8);
  A.rotation.set(Math.sin(t*.5)*.1+MX*.35,-.55+MX*.45,Math.sin(t*.7)*.04-MY*.18);
  P.updateMatrixWorld(true);
  eng.forEach(e=>{e.getWorldPosition(v);for(let k=0;k<2;k++){const i=ni++%N;pos[i*3]=v.x-.4*P.scale.x-k*.05;pos[i*3+1]=v.y+(Math.random()-.5)*.03;pos[i*3+2]=v.z;age[i]=0}});
  for(let i=0;i<N;i++){age[i]+=dt;if(age[i]<1.6){pos[i*3]-=4*dt;const f=(1-age[i]/1.6)*.75;col[i*3]=col[i*3+1]=col[i*3+2]=f}else col[i*3]=col[i*3+1]=col[i*3+2]=0}
  tg.attributes.position.needsUpdate=true;tg.attributes.color.needsUpdate=true;
});
})();

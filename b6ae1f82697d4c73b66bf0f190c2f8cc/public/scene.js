(function(){
const th=three(40,10),S=th.S,TAU=6.2832;
S.add(new THREE.HemisphereLight(0xfff2cf,0x101830,.65));
const key=new THREE.SpotLight(0xffe2a8,2.4,40,.6,.5);key.position.set(-4,8,6);S.add(key);
const rim=new THREE.PointLight(0x5a7cff,1.3,30);rim.position.set(5,2,-4);S.add(rim);
const gold=new THREE.MeshPhongMaterial({color:0xc9a24a,specular:0xfff0b0,shininess:90});
const g=new THREE.Group();S.add(g);
const mesh=(geo,mat,x,y,z,p)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);(p||g).add(m);return m};
mesh(new THREE.CylinderGeometry(1.5,1.8,.3,48),gold,0,-2.55,0);
mesh(new THREE.CylinderGeometry(.9,1.25,.28,48),gold,0,-2.3,0);
mesh(new THREE.CylinderGeometry(.12,.17,4.3,24),gold,0,-.15,0);
mesh(new THREE.SphereGeometry(.24,32,24),gold,0,2.35,0);
const B=new THREE.Group();B.position.y=2;g.add(B);
mesh(new THREE.BoxGeometry(5.4,.12,.16),gold,0,0,0,B);
const pans=[],hold=[];
[-1,1].forEach(s=>{
  mesh(new THREE.SphereGeometry(.12,16,12),gold,s*2.7,0,0,B);
  const P=new THREE.Group();P.position.set(s*2.6,0,0);B.add(P);pans.push(P);
  const pts=[];
  for(let i=0;i<3;i++){const a=i/3*TAU,rr=.85;pts.push(new THREE.Vector3(0,0,0),new THREE.Vector3(Math.cos(a)*rr,-2.2,Math.sin(a)*rr))}
  const lg=new THREE.BufferGeometry().setFromPoints(pts);
  P.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xe3c26a})));
  const bowl=new THREE.Mesh(new THREE.SphereGeometry(1,48,14,0,TAU,Math.PI/2,Math.PI/2),new THREE.MeshPhongMaterial({color:0xc9a24a,specular:0xfff0b0,shininess:90,side:THREE.DoubleSide}));
  bowl.scale.set(.95,.35,.95);bowl.position.y=-2.2;P.add(bowl);
  if(s<0){for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.3,.3,.06,28),gold,0,-2.52+i*.07,0,P)}
  else mesh(new THREE.SphereGeometry(.24,32,24),new THREE.MeshPhongMaterial({color:0x9ad0ff,shininess:120,specular:0xffffff}),0,-2.32,0,P);
});
const beam=new THREE.Mesh(new THREE.ConeGeometry(2.8,12,32,1,true),new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.055,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
beam.position.set(.6,3,-2);beam.rotation.z=-.22;S.add(beam);
const N=420,pos=new Float32Array(N*3),sp=new Float32Array(N);
for(let i=0;i<N;i++){pos[i*3]=Math.random()*16-8;pos[i*3+1]=Math.random()*10-5;pos[i*3+2]=Math.random()*7-4;sp[i]=.05+Math.random()*.15}
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));
S.add(new THREE.Points(dg,new THREE.PointsMaterial({size:.1,map:dotTex(),color:0xffe2a8,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending})));
th.run((t,dt)=>{
  const wide=th.C.aspect>1;
  g.position.set(wide?2.4:0,wide?-.3:-.9,0);g.scale.setScalar(wide?.82:.6);
  B.rotation.z=Math.sin(t*.9)*.2*(1-.85*window.SY)+Math.sin(t*2.3)*.02;
  pans.forEach((P,i)=>{P.rotation.z=-B.rotation.z+Math.sin(t*1.5+i*2)*.03});
  g.rotation.y=Math.sin(t*.3)*.5+MX*.7;
  for(let i=0;i<N;i++){pos[i*3+1]+=sp[i]*dt;pos[i*3]+=Math.sin(t*.4+i)*.002;if(pos[i*3+1]>5)pos[i*3+1]=-5}
  dg.attributes.position.needsUpdate=true;
});
})();

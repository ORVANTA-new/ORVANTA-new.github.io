(function(){
const th=three(45,10),S=th.S,C=th.C;
S.add(new THREE.HemisphereLight(0xffffff,0xffd6c2,.9));
const dl=new THREE.DirectionalLight(0xffffff,1.1);dl.position.set(4,8,6);S.add(dl);
const pl=new THREE.PointLight(0xff5d8f,.9,30);pl.position.set(-6,-2,4);S.add(pl);
const cols=[0xff6b8b,0xffc857,0x4ecdc4,0x7b6dff,0xff9f68,0x5ad1ff];
const geos=[new THREE.IcosahedronGeometry(1,1),new THREE.TorusKnotGeometry(.7,.25,128,16),new THREE.SphereGeometry(1,48,32),new THREE.TorusGeometry(.9,.35,24,64),new THREE.OctahedronGeometry(1.1),new THREE.BoxGeometry(1.4,1.4,1.4),new THREE.ConeGeometry(.9,1.6,32),new THREE.CylinderGeometry(.8,.8,1.5,40)];
const objs=[...Array(18)].map((_,i)=>{
  const m=new THREE.Mesh(geos[i%geos.length],new THREE.MeshPhongMaterial({color:cols[i%cols.length],shininess:140,specular:0xffffff,flatShading:i%geos.length===0}));
  const o={m,x:Math.random()*20-10,y:Math.random()*12-6,z:Math.random()*-7+1,d:.4+Math.random()*1.1,r:(Math.random()-.5)*.8,p:Math.random()*6,ox:0,oy:0,s:.6+Math.random()*.7};
  m.scale.setScalar(o.s);S.add(m);return o;
});
th.run((t,dt)=>{
  const aw=8.28*C.aspect,mxw=MX*aw,myw=-MY*8.28;
  objs.forEach(o=>{
    const y0=((o.y+SY*16*o.d+6)%12+12)%12-6;
    const dx=o.x-mxw,dy=y0-myw,d=Math.hypot(dx,dy)||1,push=d<3.2?(3.2-d)*.5:0;
    o.ox+=((dx/d)*push-o.ox)*.1;o.oy+=((dy/d)*push-o.oy)*.1;
    o.m.position.set(o.x+o.ox,y0+o.oy+Math.sin(t*.8+o.p)*.35,o.z);
    o.m.rotation.x+=o.r*dt;o.m.rotation.y+=o.r*.7*dt+dt*.2;
  });
});
})();

(function(){
const k=two(),R=Math.random,TAU=6.2832;
const stars=[...Array(140)].map(()=>({x:R(),y:R()*.55,s:.4+R()*1.2,p:R()*9}));
const flies=[...Array(80)].map(()=>({x:R(),y:.42+R()*.5,sx:.01+R()*.03,p:R()*9}));
const birds=[...Array(6)].map((_,i)=>({x:-.1-i*.05,y:.16+R()*.1+(i%3)*.02,v:.025+R()*.01,p:R()*6}));
const L=[
 {col:'#14414f',base:.56,amp:.07,tr:20,th:.09,fg:'rgba(150,190,175,.22)',par:6},
 {col:'#0c2e3b',base:.64,amp:.08,tr:24,th:.12,fg:'rgba(110,160,155,.2)',par:14},
 {col:'#071f2a',base:.74,amp:.09,tr:26,th:.16,fg:'rgba(70,120,120,.18)',par:26},
 {col:'#03121b',base:.86,amp:.07,tr:20,th:.22,fg:null,par:44}];
L.forEach((l,i)=>{l.seed=i*3.1;l.xs=[...Array(l.tr)].map(()=>({x:R()*1.2-.1,s:.7+R()*.6}))});
const rid=(s,x)=>Math.sin(x*3+s)*.5+Math.sin(x*7.3+s*2.1)*.3+Math.sin(x*13.1+s*3.7)*.2;
const grass=[...Array(170)].map(()=>({x:R(),h:.04+R()*.07,p:R()*9}));
const gl=document.createElement('canvas');gl.width=gl.height=32;
(function(){const x=gl.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(220,255,140,1)');g.addColorStop(.3,'rgba(200,255,110,.5)');g.addColorStop(1,'rgba(200,255,100,0)');x.fillStyle=g;x.fillRect(0,0,32,32)})();
function layer(x,l,t,w,h,ox){
  const yy=xn=>h*(l.base+rid(l.seed,xn)*l.amp);
  if(l.fg){const g=x.createLinearGradient(0,h*(l.base-.12),0,h*(l.base+.1));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,l.fg);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,h*(l.base-.12),w,h*.25)}
  x.fillStyle=l.col;x.beginPath();x.moveTo(-10,h);
  for(let xx=-10;xx<=w+10;xx+=12)x.lineTo(xx,yy((xx-ox)/w));
  x.lineTo(w+10,h);x.fill();
  l.xs.forEach(tr=>{
    const px=tr.x*w+ox,py=yy(tr.x),ht=h*l.th*tr.s;
    for(let j=0;j<3;j++){
      const ty=py-ht*(.2+j*.27),hw=ht*.22*(1-j*.2),ap=ty-ht*.4,sw=Math.sin(t*1.1+px*.02)*ht*.04*(j+1);
      x.beginPath();x.moveTo(px-hw,ty);x.lineTo(px+sw,ap);x.lineTo(px+hw,ty);x.fill();
    }
  });
}
k.run((t,w,h)=>{
  const x=k.x;
  let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#030b17');g.addColorStop(.42,'#0a3044');g.addColorStop(.6,'#2d6a6c');g.addColorStop(.72,'#e29b57');g.addColorStop(1,'#1a2a2a');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  stars.forEach(s=>{x.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.5+s.p));x.fillStyle='#fff';x.fillRect(s.x*w,s.y*h,s.s,s.s)});x.globalAlpha=1;
  const mx=w*.78-MX*20,my=h*.2-MY*10,mg=x.createRadialGradient(mx,my,10,mx,my,170);mg.addColorStop(0,'rgba(255,245,215,.5)');mg.addColorStop(1,'rgba(255,245,215,0)');
  x.fillStyle=mg;x.fillRect(mx-180,my-180,360,360);x.fillStyle='#fff6df';x.beginPath();x.arc(mx,my,34,0,TAU);x.fill();
  x.fillStyle='rgba(200,190,160,.35)';[[-9,-6,8],[8,5,6],[-2,12,5]].forEach(c=>{x.beginPath();x.arc(mx+c[0],my+c[1],c[2],0,TAU);x.fill()});
  x.strokeStyle='#08141f';x.lineWidth=2;x.lineCap='round';
  birds.forEach(b=>{const px=((b.x+t*b.v)%1.3)*w-.1*w,py=b.y*h+Math.sin(t*.6+b.p)*8,f=Math.sin(t*7+b.p)*5;
    x.beginPath();x.moveTo(px-10,py-f);x.quadraticCurveTo(px-4,py-2,px,py);x.quadraticCurveTo(px+4,py-2,px+10,py-f);x.stroke()});
  for(let i=0;i<4;i++){
    layer(x,L[i],t,w,h,-MX*L[i].par);
    if(i===2){
      x.globalCompositeOperation='lighter';
      flies.forEach(f=>{const px=((f.x+t*.002*f.sx*60+Math.sin(t*f.sx*8+f.p)*.03)%1)*w,py=(f.y+Math.sin(t*.7+f.p)*.03)*h;
        x.globalAlpha=.3+.7*Math.abs(Math.sin(t*2.2+f.p*3));x.drawImage(gl,px-8,py-8,16,16)});
      x.globalAlpha=1;x.globalCompositeOperation='source-over';
      if((t%8)<7.5){x.fillStyle='#ffc247';[-1,1].forEach(s=>{x.beginPath();x.ellipse(w*.3+s*9,h*.8,3.2,2,0,0,TAU);x.fill()})}
    }
  }
  x.strokeStyle='#020b11';x.lineWidth=2.5;
  grass.forEach(b=>{const gx=b.x*w,gh=b.h*h,sw=Math.sin(t*1.5+b.p+MX*2)*12;x.beginPath();x.moveTo(gx,h);x.quadraticCurveTo(gx,h-gh*.5,gx+sw,h-gh);x.stroke()});
});
})();

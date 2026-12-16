const glowDots=['#60e6bc','#90dfd2','#fff6c9','#ffbc50','#fe7050','#eafaff','#3cc9a2'].map(col=>{
 const c=cnv(64),g=c.getContext('2d');const f=g.createRadialGradient(32,32,0,32,32,32);
 [[0,'#ffffee'],[.1,col],[.18,col+'9c'],[.33,col+'49'],[.6,col+'15'],[1,col+'00']].forEach(([t,a])=>f.addColorStop(t,a));g.fillStyle=f;g.fillRect(0,0,64,64);return c
});
function glow(x,y,s,k){ctx.drawImage(glowDots[k],x-s,y-s,2*s,2*s)}
function star(x,y,u){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#ffdf95';halo(ctx,0,0,u*3.1,'#feb34988');ctx.rotate(Math.sin(time*.8)*.045);
 for(let i=0;i<10;i++){
  let a=-pi/2+tau*i/10,b=a+pi/5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*u*(i%2?.44:1),Math.sin(a)*u*(i%2?.44:1));ctx.lineTo(Math.cos(b)*u*(i%2?1:.44),Math.sin(b)*u*(i%2?1:.44));ctx.closePath();
  ctx.fillStyle=['#fffce0','#f5a533','#fff5af','#ffd271','#fffbcd','#ed9a2e','#ffde80','#fff8c0','#ffe593','#f4ac38'][i];ctx.fill()
 }
 ctx.globalCompositeOperation='lighter';glow(0,0,1.34*u,3);ctx.globalAlpha*=.61+.21*Math.sin(time*2);ctx.fillStyle='#fff4bb';flare(ctx,0,0,u*.73);ctx.restore()
}
function pick(x,y,ext=0){
 let best=null,dmin=Infinity;
 for(const p of ordered){let d=Math.hypot(p.x-x,p.y-y);if(p.op<.35)continue;const score=d/Math.max(7,p.r)**.55;if(d<=Math.max(ext,p.r+7)&&score<dmin){dmin=score;best=p}}
 return best
}
const snow=Array.from({length:220},()=>[rand(),rand(),rand(),rand()*tau]);

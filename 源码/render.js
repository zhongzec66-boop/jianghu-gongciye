// Adapted golden-angle photo layout, spherical scatter and frame-independent interpolation
// from Grand Luxury Tree by Pan Wang (MIT). See the notices at the end of this file.
const palette=['#64f9cb','#70dfde','#fff3c4','#ffc56a','#ff6253','#f0faff','#26bf9b'];
const colorF=palette.map(hex=>[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)/255));
let gpu=null,gScene,gCamera,gAttr,gMat,gGeo;
const targetCount=matchMedia('(pointer:coarse)').matches?13100:21780;
let points=[],buf=new Float32Array(targetCount*3),shade=new Float32Array(targetCount*4);
function initGL(){
 try{
  const gl=$('#gl');if(!window.THREE||!gl.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false}))return;
  gpu=new THREE.WebGLRenderer({canvas:gl,alpha:true,antialias:false});gpu.setClearColor(0,0);
  gCamera=new THREE.OrthographicCamera(0,1,1,0,-2,2);
  gScene=new THREE.Scene();gGeo=new THREE.BufferGeometry();
  gGeo.setAttribute('position',new THREE.BufferAttribute(buf,3).setUsage(THREE.DynamicDrawUsage));
  gGeo.setAttribute('tint',new THREE.BufferAttribute(shade,4).setUsage(THREE.DynamicDrawUsage));
  gMat=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,
   vertexShader:'attribute vec4 tint; varying vec4 tone; void main(){tone=tint;gl_Position=vec4(position.x,position.y,0.,1.);gl_PointSize=position.z;}',
   fragmentShader:'varying vec4 tone;void main(){vec2 d=gl_PointCoord*2.0-1.0;float a=dot(d,d); if(a>1.)discard; float light=exp(-a*64.)+.36*exp(-a*14.)+.074*exp(-a*3.5); gl_FragColor=vec4(tone.rgb+.29*exp(-a*120.),light*tone.a);}'});
  const cloud=new THREE.Points(gGeo,gMat);cloud.frustumCulled=false;gScene.add(cloud);
  gl.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;gl.hidden=true;dirty=true});
 }catch{gpu=null}
}
function heart(t){return [Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.48)/16]}

let inkLayer;
const necklace=(()=>{
 const curve=[];let total=0,prev=heart(0);
 for(let j=1;j<=2400;j++){let v=heart(j*tau/2400);total+=Math.hypot(prev[0]-v[0],prev[1]-v[1]);curve.push({v,total});prev=v}
 return Array.from({length:78},(_,i)=>curve.find(q=>q.total>=total*((i*29)%78+.5)/78).v)
})();
function buildPoints(){
 let count=gpu?targetCount:(W<660?5650:9750);seed=771;
 for(let i=0;i<count;i++){
  const n=i/count,a=rand()*tau,v=rand();let h=rand()**.65,r,k,s=.005+.018*rand()**4,br=.36+.61*rand(),t=a;
  if(n<.66){
   let layer=Math.floor(h*10),floor=.1*(layer+1),d=rand()**.65;
   h=Math.max(.003,floor-(1-d)*(.102+floor*.088)-d**5*.025+rand()*.022);
   const limbs=11+layer*3;
   t=(Math.floor(rand()*limbs)+.4*(1-d)+.16*(rand()-.5))*tau/limbs+layer*3.47;
   r=(.015+.342*floor)*(.21+.84*d)*(.78+rand()*.24);
   k=v<.54?6:v<.76?0:v<.92?1:2;br*=.33+d*.72
  }else if(n<.805){
   r=(.017+.34*h)*(.5+rand()*.56);k=v<.65?2:3
  }else if(n<.988){
   h=(n-.805)/.183; t=h*tau*4.32+.62+(rand()-.5)*.09;r=.011+.376*h+rand()*.015;h+=(rand()-.5)*.021;
   s=.006+rand()**4*.022;k=v<.64?3:2;br*=1.36;
  }else{
   r=.028+.349*h;k=v<.67?4:3;s=.026+rand()*.029;br=.95
  }
  const theta=rand()*tau,phi=Math.acos(2*rand()-1),R=.3+rand()*.75;
  const p=heart(rand()*tau),dist=rand()<.47?.99+(rand()-.5)*.064:Math.sqrt(rand())*.97;
  points.push({x:r*Math.cos(t),z:r*Math.sin(t),y:h,s,k,br,phase:rand()*tau,dx:R*Math.sin(phi)*Math.cos(theta),dy:R*Math.sin(phi)*Math.sin(theta),dz:R*Math.cos(phi),hx:p[0]*dist,hy:p[1]*dist,tx:0,ty:0});
 }
}
function formName(){
 seed=521;const letters=Array.from(all.guild),surface=cnv(letters.length*168,196),g=surface.getContext('2d',{willReadFrequently:true});
 g.fillStyle='#fff';g.font='150px Ink, "STKaiti","KaiTi","Noto Serif CJK SC",serif';g.textAlign='center';g.textBaseline='middle';
 letters.forEach((c,i)=>g.fillText(c,84+i*168,99,160));
 inkLayer=surface;g.globalCompositeOperation='source-in';g.fillStyle='#ffdc91';g.fillRect(0,0,surface.width,surface.height);const pixels=g.getImageData(0,0,surface.width,surface.height).data;let coords=[];
 for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>94){let j=i/4;coords.push([(j%surface.width)/surface.width-.5,(Math.floor(j/surface.width)-98)/surface.width])}
 if(!coords.length)coords=[[0,0]];
 for(const p of points){let coord=coords[Math.floor(rand()*coords.length)];p.tx=coord[0];p.ty=coord[1]}
 spot=[];for(let i=0;i<78;i++){
  let best=[0,0],score=-1;
  for(let k=0;k<42;k++){
   let q=coords[Math.floor(rand()*coords.length)],d=10;
   for(let j of spot)d=Math.min(d,(j[0]-q[0])**2+(j[1]-q[1])**2);
   if(d>score){score=d;best=q}
  }spot.push(best)
 }
 dirty=true
}
function size(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2,Math.sqrt(3700000/(W*H)));
 sky.width=Math.round(W*D);sky.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);
 if(gpu)gpu.setSize(sky.width,sky.height,false);
 small=W<880||W<=H;short=H<535&&W>H;mid=W/2;
 let start=short?55:small?Math.max(119,.222*H):Math.max(95,.13*H),end=short?H-68:H-(small?138:143);
 scale=Math.max(90,Math.min((end-start)/1.06,W*1.04));topY=start+Math.max(0,(end-start-scale*1.06)*.48);bottom=topY+scale*1.032;
 seed=4082;paintBackdrop();dirty=true
}
const nameWidth=()=>Math.min(W*(small?.93:.753),H*.29*Array.from(all.guild).length);
const heartSize=()=>Math.min(W*.423,H*(short?.37:.344),scale*.56);
function cameraY(){return H*(short?.496:small?.485:.481)}
function grid(){
 let y0=short?59:small?(camActive?158:H*.194):H*.164+11,y1=H-(short?62:132);
 const width=Math.min(W-(small?30:124),Math.max(545,scale*1.63)),height=Math.max(60,y1-y0),
 cols=clamp(Math.round(Math.sqrt(78*width/height)),5,22),rows=Math.ceil(78/cols),sx=width/cols,sy=height/rows;
 return {cols,rows,sx,sy,y0}
}
function placePeople(){
 const {cols,sx,sy,y0}=grid(),[tree,field,lov,word]=mix,L=heartSize(),nw=nameWidth(),cy=cameraY();
 const ang=pi*(3-Math.sqrt(5));
 for(let i=0;i<78;i++){
  const p=people[i],h=Math.sqrt((i+1)/79)*.93+.033,phi=i*ang+A,r=.026+.348*h,z=r*Math.sin(phi),front=clamp(z/r*.74+.34);
  const col=i%cols,row=Math.floor(i/cols),rowSize=Math.min(cols,78-row*cols),R=scale*r;
  let [hx,hy]=necklace[i];
  const heartScale=i%2?.97:.822;
  p.z=z;
  p.x=mid+tree*R*Math.cos(phi)*(1+.13*z)+field*(col-(rowSize-1)*.5)*sx+lov*hx*heartScale*L+word*spot[i][0]*nw;
  p.y=tree*(topY+(h+.12*z)*scale)+field*(y0+(row+.5)*sy+.05*sy*Math.sin(i+time))+lov*(cy+L*hy*heartScale)+word*(H*(small?.403:.399)+spot[i][1]*nw);
  p.op=(.17+.83*front)*tree+field+lov*.97+word*.74;
  p.r=clamp(scale*.0206,6.4,16)*(.45+front*.6)*tree+Math.min(22,sx*.348,sy*.345)*field+lov*clamp(L*.046,5.2,14)+word*clamp(nw*.0061,2.6,7.1);
  if(p.blank)p.op*=.78
 }
 ordered.sort((a,b)=>a.z-b.z)
}
function glitter(){
 const ca=Math.cos(A),sa=Math.sin(A),[tr,sc,he,na]=mix,ht=heartSize(),nw=nameWidth(),cy=cameraY(),rX=Math.min(W*.58,scale*1.11),rY=H*.439;
 const phase=time*1.76,heartBeat=1+.012*Math.sin(phase*2),flight=1-Math.max(...mix);
 let n=points.length;
 for(let i=0;i<n;i++){
  const p=points[i],rz=p.x*sa+p.z*ca,tw=Math.sin(phase+p.phase),
  ax=(p.dx*ca-p.dz*sa)*rX,ay=(p.dy+.06*p.dz)*rY;
  const x=mid+tr*(p.x*ca-p.z*sa)*scale*(1+.13*rz)+(sc+flight*.53)*ax+he*(ht*heartBeat*p.hx+tw*1.33)+na*nw*p.tx,
  y=tr*(topY+scale*(p.y+.13*rz))+sc*(cy+ay)+he*(cy+ht*p.hy*heartBeat+tw*1.47)+na*(H*(small?.403:.399)+p.ty*nw)+flight*.56*ay;
  const d=clamp(.72+rz*1.58,.18,1.25),br=p.br*(.8+.2*tw)*(tr*d+sc*.43+he*.92+na*.92);
  const k=he>.5?([4,2,3,4,2,5,4,4,2][i%9]):na>.45?(i%3?3:2):p.k;
  let diameter=p.s*scale*(tr*(1.06+rz*.62)+sc*.71+he*.88+na*.51);
  if(gpu){
   let j=3*i,h=4*i;buf[j]=2*x/W-1;buf[j+1]=1-2*y/H;buf[j+2]=Math.max(2,diameter*D);
   shade[h]=colorF[k][0];shade[h+1]=colorF[k][1];shade[h+2]=colorF[k][2];shade[h+3]=br;
  }else{ctx.globalAlpha=Math.min(br,1);glow(x,y,diameter*.56,k)}
  if(i%68===0&&p.s>.012){ctx.globalAlpha=clamp(br*.9);ctx.fillStyle='#ffecca';flare(ctx,x,y,diameter*.56)}
 }
 if(gpu){gGeo.attributes.position.needsUpdate=true;gGeo.attributes.tint.needsUpdate=true;gpu.render(gScene,gCamera)}
 ctx.globalAlpha=1
}
function burst(x,y,idx=0){
 let r=clamp(W*.087,35,131);
 for(let j=0;j<72;j++){let a=rand()*tau,v=r*(.38+rand()*.75);fx.push({x,y,dx:v*Math.cos(a),dy:v*Math.sin(a),t:time-rand()*.082,k:[3,2,4,5,1][(idx+j%2)%5],life:1.22+rand()*.78})}
}
let nextFire=0;
function fireworks(){
 if(mode===3&&since>1.06&&time>=nextFire){burst(W*(rand()<.5?.08+rand()*.22:.72+rand()*.21),H*(.15+rand()*.14),Math.floor(rand()*5));nextFire=time+.78}
 fx=fx.filter(f=>time-f.t<f.life);
 for(let p of fx){
  let t=time-p.t,s=1-Math.exp(-t*2.65),x=p.x+s*p.dx,y=p.y+s*p.dy+35*t*t,k=1-t/p.life;
  ctx.globalAlpha=k*.89;glow(x,y,6*k+1,p.k);
  ctx.strokeStyle=palette[p.k];ctx.globalAlpha=k*.59;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-.14*(1-s)*p.dx,y-.14*(1-s)*p.dy-2*t);ctx.stroke()
 }
 ctx.globalAlpha=1
}
function draw(){
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 for(const [x,y,k,offset] of snow){
  let xx=x*W+Math.sin(time*.44+offset)*13,yy=(y*H+time*(3+k*15))%(H+18)-8;
  ctx.globalAlpha=.16+.42*k;ctx.fillStyle='#d6efff';dot(ctx,xx,yy,.3+1.35*k**4);if(k>.94)glow(xx,yy,8,5)
 }
 const ring=scale*.403,u=mix[0];
 if(u>.01){
  for(let j=0;j<3;j++){ctx.globalAlpha=u*(j===1?.36:.16);ctx.strokeStyle='#ffeabb';ctx.lineWidth=.78;ctx.beginPath();ctx.ellipse(mid,bottom,ring*(1+.063*j),ring*(.12+.014*j),0,0,tau);ctx.stroke()}
  for(let i=0;i<350;i++){
   const angle=123.31*i+time*.064,rad=ring*(1+.14*Math.sin(i*135.32));ctx.globalAlpha=u*(.3+.23*Math.sin(i+time));glow(mid+rad*Math.cos(angle),bottom+.126*rad*Math.sin(angle),2+i%6,2)
  }
  ctx.globalAlpha=u;star(mid,topY-.014*scale,scale*.051)
 }
 if(mix[3]>.42&&inkLayer){
  const nw=nameWidth(),nh=nw*inkLayer.height/inkLayer.width;
  ctx.save();ctx.shadowColor='#ffaa44';ctx.shadowBlur=11;ctx.globalAlpha=(mix[3]-.42)*1.39;ctx.drawImage(inkLayer,mid-nw*.5,H*(small?.403:.399)-nh*.5,nw,nh);ctx.restore()
 }
 glitter();fireworks();ctx.globalCompositeOperation='source-over';placePeople();
 if(handPoint&&!modal())over=pick(handPoint.x,handPoint.y,Math.max(40,scale*.086));
 for(const p of ordered){
  const {x,y}=p,r=p.r*(over===p?1.31:1);ctx.globalAlpha=p.op;ctx.fillStyle='#ffe095';
  if(p.blank){flare(ctx,x,y,r);continue}
  glow(x,y,r*2.01,3);ctx.fillStyle=over===p?'white':'#ffe3ab';dot(ctx,x,y,r);
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.898,0,tau);ctx.clip();
  if(p.a?.naturalWidth)ctx.drawImage(p.a,x-r*.9,y-r*.9,r*1.8,r*1.8);
  else{ctx.fillStyle='#1a3440';dot(ctx,x,y,r);ctx.font=(r*1.18)+'px serif';ctx.fillStyle='#fff4cc';ctx.textAlign='center';ctx.fillText(p.name[0],x,y+.41*r)}
  ctx.restore();
  if(over===p){ctx.lineWidth=1.4;ctx.strokeStyle='#ffdb91';ctx.beginPath();ctx.arc(x,y,r+4,0,tau);ctx.stroke()}
 }
 ctx.globalAlpha=1;
 if(handPoint){ctx.beginPath();ctx.strokeStyle='#ffd28b';ctx.lineWidth=1.7;ctx.arc(handPoint.x,handPoint.y,14,0,tau);ctx.stroke();ctx.fillStyle='white';flare(ctx,handPoint.x,handPoint.y,6)}
 let tip=$('#tag');if(over&&!modal()){
  if(tip.dataset.id!=over.id){tip.dataset.id=over.id;tip.replaceChildren(over.blank?pad(over.id)+' 号 · 待补':over.n?.cloneNode()||over.name)}
  tip.style.left=clamp(over.x,90,W-90)+'px';tip.style.top=(over.y-over.r-9)+'px';tip.hidden=false
 }else tip.hidden=true
}

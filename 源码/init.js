'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], sky=$('#sky'),ctx=sky.getContext('2d'),detail=$('#detail'),roster=$('#roster'),guide=$('#gesture'),editor=$('#editor');
const icons=@@ICONS@@;
const localKey='chunfeng.starnight.26.',initial=JSON.parse($('#data').textContent),cacheName=localKey+initial.key;
let all=initial;try{let saved=JSON.parse(localStorage.getItem(cacheName));if(saved&&saved.rows?.length===78)all=saved}catch{}
// Keep edits to individual members when importing the original cached roster.
if (all !== initial && all.key === 'winter02' && all.guild === '春风\u524d作序') all.guild=initial.guild;
let rosterData=all.rows;
const pic=src=>{const im=new Image();if(/^https?:/i.test(src))im.crossOrigin='anonymous';im.onload=()=>{dirty=true};im.src=src;return im},make=p=>({...p,a:p.pic?pic(p.pic):null,n:p.label?pic(p.label):null,blank:!p.name});
let people=rosterData.map(make),ordered=people.slice();
const guildApi=(()=>{try{const v=new URLSearchParams(location.search).get('api')||window.__GUILD_API__||'';if(!v)return '';const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.href.replace(/\/+$/,''):''}catch{return ''}})();
let guildBusy=false,guildListTimer=0;
async function syncGuild(){
 if(!guildApi||guildBusy)return;
 guildBusy=true;
 try{
  const r=await fetch(guildApi+'/state',{cache:'no-store'});
  if(!r.ok)return;
  const state=await r.json();
  for(const m of state.members||[]){
   if(!m?.pic)continue;
   const nick=String(m.nick||'').trim();if(!nick)continue;
   const idx=rosterData.findIndex(p=>p.name===nick||p.alias===nick);
   if(idx<0)continue;
   const url=guildApi+'/pic/'+encodeURIComponent(m.pic)+'?s=256';
   if(people[idx].serverPic===url)continue;
   const im=new Image();if(/^https?:/i.test(url))im.crossOrigin='anonymous';
   im.onload=()=>{
    people[idx].serverPic=url;people[idx].a=im;rosterData[idx].pic=url;dirty=true;
    if(roster.open){clearTimeout(guildListTimer);guildListTimer=setTimeout(list,180)}
    if(chosen===people[idx]&&detail.open)select(people[idx]);
   };
   im.src=url;
  }
 }catch{}finally{guildBusy=false}
}
if(guildApi){syncGuild();setInterval(syncGuild,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncGuild()})}
const pad=x=>String(x).padStart(2,'0'),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pi=Math.PI,tau=pi*2;
let seed=517708;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const cnv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function dot(g,x,y,r){g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function halo(g,x,y,r,color){let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,color);d.addColorStop(1,'transparent');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)}
function flare(g,x,y,r){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+r*.06,y-r*.07,x+r*.72,y);g.quadraticCurveTo(x+r*.05,y+r*.05,x,y+r);g.quadraticCurveTo(x-r*.05,y+r*.05,x-r*.72,y);g.quadraticCurveTo(x-r*.05,y-r*.05,x,y-r);g.fill()}
let W,H,D,mid,topY,scale,bottom,A=.39,time=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,over=null,chosen=null,idle=0,handPoint=null,dirty=true,mode=0,since=0,small=false,short=false,film=false,wasFilm=false,fStart=0,mix=[1,0,0,0],spot=[],mini=false,fx=[],viewMode=false;
function paintBackdrop(){
 const c=$('#bg');c.width=sky.width;c.height=sky.height;const g=c.getContext('2d');g.scale(D,D);
 const fill=g.createLinearGradient(0,0,0,H);
 [[0,'#02091a'],[.43,'#0b2035'],[.71,'#244659'],[.805,'#526678'],[1,'#051323']].forEach(([t,col])=>fill.addColorStop(t,col));
 g.fillStyle=fill;g.fillRect(0,0,W,H);
 halo(g,mid,topY+.56*scale,scale*.76,'#126c6882');halo(g,W*.8,H*.63,W*.35,'#2c556d55');
 for(let i=0;i<Math.floor(W*H/800);i++){
  let x=rand()*W,y=rand()*H,s=rand();g.fillStyle=rand()>.4?'#c4eaff':'#ffe4bb';g.globalAlpha=.12+rand()*.62;dot(g,x,y,.22+s*s*.79);
  if(s>.976){flare(g,x,y,2+rand()*3.5);halo(g,x,y,11,'#88c5ff5c')}
 }
 g.globalAlpha=1;
 const moonR=clamp(W*.020,12,38),moonX=.842*W,moonY=H*(small?.235:.23);
 halo(g,moonX,moonY,moonR*4.3,'#d7ecff4d');g.save();g.translate(moonX,moonY);g.rotate(-.55);
 g.beginPath();g.arc(0,0,moonR,-1.27,1.27,true);g.arc(moonR*.61,0,moonR*1.007,1.89,4.39);g.closePath();g.fillStyle='#fff6d7';g.shadowBlur=10;g.shadowColor='#abcce8';g.fill();g.restore();
 const lake=H*.817;
 function pine(x,y,s,col){
  g.fillStyle=col;g.beginPath();g.moveTo(x,y-s);for(let v of [-1,1]){
   g.moveTo(x,y-s);for(let j=1;j<=6;j++){let f=j/6;g.lineTo(x+v*(f+.06)*s*(.14+rand()*.13),y-s+f*s);g.lineTo(x+v*.062*s*f,y-s+(f-.045)*s)}
   g.lineTo(x,y);g.closePath()
  }g.fill()
 }
 for(let l=0;l<5;l++){
  let q=rand()*25,base=.48+l*.066;
  const ridge=x=>Math.min(lake,(base+.18*(1-Math.abs(x-mid)/mid)+.043*Math.sin(x*10/W+q)+Math.sin(x*32/W+q*.42)*.027+Math.sin(x*74/W+q)*.009)*H);
  const col=['#274259','#203949','#182e41','#112539','#0a1c30'][l];
  g.fillStyle=col;g.beginPath();g.moveTo(-1,lake);
  for(let x=0;x<W+6;x+=3)g.lineTo(x,ridge(x)-rand()*3);
  g.lineTo(W,lake);g.closePath();g.fill();
  if(l>=2)for(let j=0;j<W/3;j++){const x=rand()*W,y=ridge(x);if(y<lake-2)pine(x,y+1,(l-1)*(rand()**2*H*.011+2),col)}
  if(l<4){let grad=g.createLinearGradient(0,(base+.03)*H,0,lake);grad.addColorStop(0,'#9eccee00');grad.addColorStop(1,'#abcdea29');g.fillStyle=grad;g.fillRect(0,H*base,W,lake-H*base)}
 }
 const lakeFill=g.createLinearGradient(0,lake,0,H);lakeFill.addColorStop(0,'#1c394b');lakeFill.addColorStop(.57,'#081c30');lakeFill.addColorStop(1,'#030c19');g.fillStyle=lakeFill;g.fillRect(0,lake,W,H-lake);
 for(let i=0;i<900;i++){let x=rand()*W,y=lake+rand()*(H-lake);g.fillStyle='rgba(143,193,209,'+rand()*.12+')';g.fillRect(x,y,rand()*W*.064,rand()*1.3)}
 function tower(x,y,w,n){
  g.save();g.translate(x,y);
  for(let j=0;j<n;j++){
   const a=w*(1-.105*j),h=a*.23;g.fillStyle='#101f30';g.fillRect(-a*.32,-h,a*.64,h+1);
   for(let k=-2;k<=2;k++){g.fillStyle=rand()>.3?'#ffd996':'#e39450';g.fillRect(k*a*.105-a*.035,-h*.78,a*.062,h*.52)}
   g.translate(0,-h);g.fillStyle='#071426';g.beginPath();g.moveTo(-a*.57,-.17*a);g.quadraticCurveTo(-a*.3,.015*a,0,-.29*a);g.quadraticCurveTo(a*.3,.015*a,a*.57,-.17*a);g.lineTo(a*.41,.015*a);g.lineTo(-a*.41,.015*a);g.closePath();g.fill();g.strokeStyle='#84949d';g.lineWidth=.7;g.stroke();halo(g,0,h*.5,a*.64,'#ff8e3429');g.translate(0,-a*.16)
  }
  g.fillStyle='#071426';g.fillRect(-.6,-w*.23,1.3,w*.2);g.restore();
  for(let i=0;i<38;i++){let f=rand();g.fillStyle='rgba(255,178,93,'+(.26*(1-f))+')';g.fillRect(x+(rand()-.5)*w*(.6+f),y+f*w*.95,rand()*w*.29,.83)}
 }
 for(let i=0;i<180;i++){let x=rand()*W,y=lake-rand()*H*.016;g.fillStyle='#ffca85';g.globalAlpha=rand()*.87;dot(g,x,y,rand()*1.55);halo(g,x,y,7,'#ff9c58a6');g.globalAlpha=1}
 const w=Math.min(H*.085,W*.063);tower(W*.872,lake,w,5);tower(W*.92,lake,w*.82,1);tower(W*.81,lake,w*.8,1);tower(W*.166,lake,w*.71,3);tower(W*.123,lake,w*.78,1);
 for(const side of [-1,1]){
  g.save();if(side===1){g.translate(W,0);g.scale(-1,1)}
  g.fillStyle='#061427';g.beginPath();g.moveTo(0,H*.81);g.lineTo(W*.27,H*.935);g.lineTo(W*.45,H);g.lineTo(0,H);g.fill();
  for(let i=0;i<135;i++){let f=rand(),x=W*.245*f;pine(x,(.839+.14*f)*H,H*(.048+rand()*.26)*(1-f)**1.72,'#051323')}
  g.restore()
 }
 const shade=g.createLinearGradient(0,lake,0,H);shade.addColorStop(0,'#01091800');shade.addColorStop(1,'#010919df');g.fillStyle=shade;g.fillRect(0,lake,W,H-lake);
}

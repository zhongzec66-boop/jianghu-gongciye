const tune=$('#tune'),music=$('#music'),play=$('#film'),hold=$('#hold'),modal=()=>!!$('dialog[open]');
let last=0,startTime=0,autoMusic=false;
tune.volume=.54;
function song(v){
 if(v){tune.play().catch(()=>notify('浏览器暂停了音乐，请点右上角的小音符播放。'))}
 else tune.pause()
}
function updateMusic(){
 music.setAttribute('aria-label',tune.paused?'开启音乐':'暂停音乐');music.classList.toggle('on',!tune.paused);
 music.innerHTML=tune.paused?icons.music:icons.wave;
}
tune.onplay=tune.onpause=updateMusic;music.onclick=()=>{autoMusic=false;song(tune.paused)};
function holdScene(v){paused=v;dirty=true;hold.innerHTML=paused?icons.play:icons.pause;hold.title=v?'继续动画':'暂停动画';hold.setAttribute('aria-label',hold.title)}
function changeMode(m,auto=false){
 if(film&&!auto)stopFilm();
 mode=m;since=0;over=null;nextFire=0;dirty=true;
 document.body.dataset.scene=mode;
 $$('#modes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 $('#caption').textContent=mode===1?'满天星辰，皆是故人':mode===2?'所有的江湖偶遇，都是宿命相逢':'';
 $('#hint').textContent=film?'':[
  '拖动旋转 · 轻点头像，看看是谁',
  '每人一颗星 · 轻点头像查看名片',
  '双手比心 · 一起点亮这片江湖',
  all.guild+'  ·  圣诞快乐'
 ][mode]
}
function stopFilm(){
 if(!film)return;
 film=false;play.innerHTML=icons.play+'<span>自动展映</span>';play.setAttribute('aria-label','自动展映');play.classList.remove('active');
 if(autoMusic){song(false);autoMusic=false}
 if(camActive)lastPose='';
}
function toggleFilm(){
 if(film){stopFilm();changeMode(mode);return}
 film=true;holdScene(false);fStart=performance.now();autoMusic=tune.paused;tune.currentTime=0;song(true);
 changeMode(0,true);play.classList.add('active');play.innerHTML=icons.stop+'<span>结束展映</span>';play.setAttribute('aria-label','结束展映')
}
const cleanMode=v=>{viewMode=v;document.body.classList.toggle('hiddenUI',v);over=null;dirty=true};
$('#clean').onclick=()=>{cleanMode(true);notify('轻点空白处或按 H 恢复界面',2200)};
hold.onclick=()=>{if(film){stopFilm();changeMode(mode)}holdScene(!paused)};
play.onclick=toggleFilm;play.setAttribute('aria-label','自动展映');
for(const b of $$('#modes button'))b.onclick=()=>{changeMode(Number(b.dataset.mode))};
function frame(now){
 requestAnimationFrame(frame);
 let dt=Math.min((now-last)/1000,.1);if(dt<.014)return;last=now;
 if(film){
  let elapsed=(now-fStart)*.001;
  if(elapsed>=32){stopFilm();changeMode(0);cleanMode(false)}
  else{let m=elapsed<7?0:elapsed<14?1:elapsed<22?2:3;if(mode!==m)changeMode(m,true)}
 }
 const idleView=!modal()&&!paused;
 if(idleView){
  time+=dt;since+=dt;
  if(!drag&&!over&&now>idle&&!handPoint)A+=dt*([.129,.044,.045,.026][mode])
 }
 let moving=mix[mode]<.9999,step=moving?1-Math.exp(-dt*3.55):1;
 for(let i=0;i<4;i++)mix[i]+=((mode===i?1:0)-mix[i])*step;
 if(dirty||moving||idleView||(!modal()&&handPoint)){draw();dirty=false}
}
sky.onpointerdown=e=>{over=null;drag={x:e.clientX,y:e.clientY,a:A,pid:e.pointerId,moved:false};sky.setPointerCapture(e.pointerId);sky.style.cursor='grabbing'};
sky.onpointermove=e=>{
 if(!drag){if(e.pointerType==='mouse'&&!film&&!viewMode){over=pick(e.clientX,e.clientY);sky.style.cursor=over?'pointer':'grab';dirty=true}return}
 if(drag.pid!==e.pointerId)return;
 if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>5)drag.moved=true;
 if(drag.moved){A=drag.a+(e.clientX-drag.x)*.009;dirty=true}
};
sky.onpointerup=e=>{if(!drag||drag.pid!==e.pointerId)return;
 if(!drag.moved){
  if(viewMode)cleanMode(false);
  else if(!film){let p=pick(e.clientX,e.clientY);if(p)select(p);else if(!paused)burst(e.clientX,e.clientY,Math.floor(rand()*4))}
 }
 drag=null;sky.style.cursor='grab';idle=performance.now()+700};
sky.onpointercancel=()=>{drag=null};sky.onpointerleave=()=>{over=null;dirty=true};
function openDialog(d){
 if(film){stopFilm();changeMode(mode)}
 dirty=true;over=null;
 if(!d.open)d.showModal()
}
function select(p){
 detail.style.setProperty("--dx",((p.x??W/2)-W/2)+"px");detail.style.setProperty("--dy",((p.y??H/2)-H/2)+"px");
 if(roster.open)roster.close();chosen=p;
 $('#serial').textContent='N° '+pad(p.id)+'   /   78';
 $('#nickname').replaceChildren(p.blank?'星位待补':p.n?.cloneNode()||p.name);
 $('#profile').replaceChildren(p.blank?'✧':p.a?.cloneNode()||p.name[0]);
 $('#facts').textContent=p.blank?'点击左上角的笔，补上这位伙伴':([p.job,p.days==null?'':'入帮 '+p.days+' 天'].filter(Boolean).join('　·　')||all.guild);
 $('#detail .poem').innerHTML=['愿来年落雪时<br>我们还在同一片江湖','江湖路远<br>幸得诸位同行','所有的江湖偶遇<br>都是宿命相逢'][(p.id-1)%3];
 openDialog(detail);
}
function stepMember(dir){select(people[(chosen.id-1+dir+78)%78])}
$('#prev').onclick=()=>stepMember(-1);$('#next').onclick=()=>stepMember(1);$('#back').onclick=()=>detail.close();
for(const d of $$('dialog')){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
 d.onclose=()=>{over=null;dirty=true;idle=performance.now()+850};
}
function list(){
 let q=$('#query').value.trim().toLowerCase(),box=$('#entries');box.replaceChildren();
 const blank=people.filter(p=>p.blank);
 $('#count').textContent=blank.length?(78-blank.length)+' 人已点亮，'+blank.map(p=>p.id).join('、')+' 号待补。':'78 人已点亮 · 今夜江湖齐聚';
 for(const p of people.filter(p=>!q||(+q===p.id)||((p.job||'')+(p.name||'待补')+(p.alias||'')).toLowerCase().includes(q))){
  const b=document.createElement('button');b.onclick=()=>select(p);
  b.innerHTML='<em>'+pad(p.id)+'</em>';b.setAttribute('aria-label',pad(p.id)+' 号 '+(p.name||'待补')+' '+(p.job||''));
  if(!p.blank){
    if(p.a)b.append(p.a.cloneNode());else b.append('✧');
    if(p.n)b.append(p.n.cloneNode());else{let n=document.createElement('strong');n.textContent=p.name;b.append(n)}
  }else b.append('✧　等待补充');
  let s=document.createElement('span');s.textContent=p.blank?'补录':p.job||'';b.append(s);box.append(b)
 }
 if(!box.children.length)box.textContent='没找到，试试序号或职业，例如 6 或 碎梦。'
}
$('#query').oninput=list;$('#book').onclick=()=>{$('#query').value='';list();openDialog(roster)};
let editIndex=null;
function editPerson(index){
 editIndex=index;let member=index!=null,info=member?rosterData[index]:null;
 $('#editForm').reset();$('#editTitle').textContent=member?'编辑第 '+pad(index+1)+' 位成员':'修改帮会名';$('#nameLabel').textContent=member?'昵称':'帮会名';
 $('#editName').value=member?info.name||'':all.guild;
 $('#editName').maxLength=member?14:9;$('#job').value=info?.job||'';$('#days').value=info?.days??'';
 $('#moreFields').hidden=!member;
 $('#editNote').textContent='修改仅保存在此浏览器。点花名册里的「保存新版网页」可带到其他设备。';
 openDialog(editor)
}
$('#rename').onclick=$('#brand').onclick=()=>editPerson(null);$('#edit').onclick=()=>editPerson(chosen.id-1);
async function avatarData(file){
 const im=new Image();let src=URL.createObjectURL(file);
 try{im.src=src;await im.decode();const c=cnv(180),side=Math.min(im.width,im.height);
 c.getContext('2d').drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,0,0,180,180);return c.toDataURL('image/jpeg',.9)}
 finally{URL.revokeObjectURL(src)}
}
function updateTitle(){
 $('#guild').textContent=all.guild;document.title=all.guild+' · 江湖共此夜';$('#brand i').textContent=Array.from(all.guild).pop();formName()
}
$('#editForm').onsubmit=async e=>{
 e.preventDefault();let txt=$('#editName').value.trim();if(!txt){$('#editNote').textContent='请填写名称';return}
 if(editIndex==null){all.guild=txt;updateTitle();changeMode(3)}
 else{
  let p={...rosterData[editIndex]},f=$('#upload').files[0];if(f){try{p.pic=await avatarData(f)}catch{$('#editNote').textContent='头像无法读取，请换一张 JPG 或 PNG。';return}}
  if(txt!==p.name){p.label=null;p.alias=''}
  p.name=txt;p.job=$('#job').value.trim();p.days=$('#days').value===''?null:Number($('#days').value);
  rosterData[editIndex]=p;people[editIndex]=make(p);ordered=people.slice();$('#tag').dataset.id='';if(detail.open)select(people[editIndex])
 }
 try{localStorage.setItem(cacheName,JSON.stringify(all))}catch{notify('本机存储空间不足，请从花名册保存新版网页。')}
 editor.close();if(roster.open)list();dirty=true
};
async function exportPage(){
 const save=$('#export');save.disabled=true;save.textContent='准备中…';
 try{
 const doc=document.documentElement.cloneNode(true),query=k=>doc.querySelector(k);
 for(let d of doc.querySelectorAll('dialog'))d.removeAttribute('open');
 for(let k of ['#entries','#tag','#profile','#nickname','#notice','#guild','#gestureText'])query(k).replaceChildren();
 for(let k of ['#tag','#notice','#viewfinder'])query(k).hidden=true;
 query('#cam').classList.remove('active');query('#cam span').textContent='手势控制';query('#film').innerHTML=icons.play+'<span>自动展映</span>';query('#film').classList.remove('active');
  query('body').className='';
  let rows=all.rows;
  if(guildApi&&rows.some(r=>r.pic&&r.pic.startsWith(guildApi+'/pic/'))){
   rows=await Promise.all(rows.map(async r=>{
    if(!r.pic||!r.pic.startsWith(guildApi+'/pic/'))return r;
    try{
     const res=await fetch(r.pic);if(!res.ok)throw 0;
     const blob=await res.blob(),fr=new FileReader();
     const data=await new Promise((resolve,reject)=>{fr.onload=()=>resolve(fr.result);fr.onerror=reject;fr.readAsDataURL(blob)});
     return {...r,pic:data};
    }catch{return r}
   }));
  }
  query('#data').textContent=JSON.stringify({...all,rows,key:Date.now().toString(36)}).replace(/</g,'\\u003c');
 doc.querySelectorAll('script[src]').forEach(el=>el.remove());
 if(query('#bundle').textContent.trim()==='{}'){
   const keys=@@ASSET_NAMES@@, store={};
   await Promise.all(keys.map(async file=>{
    const res=await fetch(locate(file));if(!res.ok)throw Error('Download failed');
    const b=await res.blob(),fr=new FileReader();store[file]=await new Promise((resolve,reject)=>{fr.onload=()=>resolve(fr.result.split(',')[1]);fr.onerror=reject;fr.readAsDataURL(b)})
   }));query('#bundle').textContent=JSON.stringify(store)
 }
 query('#export').textContent='保存新版网页';query('#export').disabled=false;
 const blob=new Blob(['<!doctype html>\n',doc.outerHTML],{type:'text/html;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='江湖共此夜_'+all.guild+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),16000)
 }catch{ $('#count').textContent='手势模型打包失败，请检查网络或使用离线版保存。' }
 finally{save.textContent='保存新版网页';save.disabled=false}
}
$('#export').onclick=exportPage;
window.onkeydown=e=>{
 if(editor.open||roster.open||guide.open)return;
 if(detail.open){if(e.key==='ArrowRight')stepMember(1);if(e.key==='ArrowLeft')stepMember(-1);return}
 if(e.key.toLowerCase()==='h')cleanMode(!viewMode);
 if(e.key==='Escape')cleanMode(false);
 if(e.key.toLowerCase()==='m')music.click();
 if(e.key.toLowerCase()==='p')toggleFilm();
 if(e.key.match(/^[1-4]$/))changeMode(+e.key-1);
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();changeMode((mode+1)%4)}
};

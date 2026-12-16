let token=0,camActive=false,stream=null,model=null,deadline,toastTimer,lastPose='',ticks=0,locked=false,lastTrack=0;
const cameraBtn=$('#cam'),video=$('video'),statusLabel=$('#gestureText');
function notify(s,ms=4250){
 clearTimeout(toastTimer);$('#notice').textContent=s;$('#notice').hidden=!s;
 if(s&&ms)toastTimer=setTimeout(()=>$('#notice').hidden=true,ms)
}
function stopCamera(msg){
 ++token;camActive=false;clearTimeout(deadline);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
 video.srcObject=null;$('#viewfinder').hidden=true;handPoint=over=null;dirty=true;lastPose='';ticks=0;locked=false;
 cameraBtn.classList.remove('active');cameraBtn.querySelector('span').textContent='手势控制';notify(msg||'');
 if(model){try{Promise.resolve(model.close()).catch(()=>{})}catch{}model=null}
}
// Adapted normalized hand measurements from Timo8848, with two-hand recognition and a stable pointer.
function pose(l,aspect){
 const d=(a,b)=>Math.hypot((l[a].x-l[b].x)*aspect,l[a].y-l[b].y);
 const handSize=Math.max(d(0,9),d(5,17)*.89);
 if(handSize<.034)return 'idle';
 const extensionRatio=[8,12,16,20].reduce((sum,t)=>sum+d(t,0),0)/(4*handSize);
 const pinchRatio=d(4,8)/handSize;
 const ext=[8,12,16,20].map(k=>d(k,0)>d(k-2,0)+handSize*.13),count=ext.filter(Boolean).length;
 if(count===0&&extensionRatio<1.52)return 'fist';
 if(pinchRatio<(locked?.44:.32))return 'pinch';
 if(count===4&&extensionRatio>1.58)return 'open';
 if(ext[0]&&ext[1]&&!ext[2]&&!ext[3]&&d(8,12)>handSize*.38)return 'victory';
 return 'aim'
}
function heartSign(a,b,aspect){
 if(!a||!b)return false;
 const d=(u,v)=>Math.hypot((u.x-v.x)*aspect,u.y-v.y);
 const r=(d(a[0],a[9])+d(b[0],b[9]))*.5,hi=(a[8].y+b[8].y)/2,lo=(a[4].y+b[4].y)/2;
 return r>.035&&d(a[8],b[8])<.78*r&&d(a[4],b[4])<.76*r&&d(a[0],b[0])>1.1*r&&lo-hi>.35*r
}
let stableAt=0;
function onHands(result){
 if(!camActive||film)return;const [l,b]=result.multiHandLandmarks||[],now=performance.now(),aspect=video.videoWidth/video.videoHeight||1.33;
 if(!l){if(now-lastTrack>300){handPoint=over=null;locked=false;lastPose='';ticks=0;statusLabel.textContent='请抬手';dirty=true}return}
 lastTrack=now;const kind=heartSign(l,b,aspect)?'love':b?'idle':pose(l,aspect);
 if(kind!==lastPose){lastPose=kind;ticks=1;stableAt=now}else ticks++;
 const x=clamp((.9-l[8].x)*1.25)*W,y=clamp((l[8].y-.075)/.85)*H;
 if(kind==='aim'||kind==='pinch'){
  if(!handPoint)handPoint={x,y};
  if(kind==='aim'){handPoint.x+=(x-handPoint.x)*.53;handPoint.y+=(y-handPoint.y)*.53}
 }else{handPoint=over=null}
 statusLabel.textContent=({fist:'握拳 · 聚拢',pinch:'捏合 · 选人',open:'张手 · 散开',aim:'食指瞄准',love:'双手比心',victory:'比耶 · 祝福',idle:'请调整手势'})[kind];
 if(ticks<2||now-stableAt<(kind==='pinch'?68:228)||roster.open||guide.open||editor.open)return;
 if(kind!=='pinch')locked=false;
 const next=({fist:0,open:1,love:2,victory:3})[kind];
 if(next!==undefined){if(detail.open)detail.close();if(mode!==next)changeMode(next)}
 if(kind==='pinch'&&!locked&&!detail.open){let p=pick(handPoint.x,handPoint.y,Math.max(40,scale*.086));if(p){locked=true;select(p)}}
}
let bundleCache=null;const blobs={};
function locate(file){
 if(bundleCache===null)bundleCache=JSON.parse($('#bundle').textContent);
 if(blobs[file])return blobs[file];
 if(bundleCache[file]!==undefined){
  let buf=atob(bundleCache[file]),bytes=new Uint8Array(buf.length);
  for(let i=0;i<buf.length;i++)bytes[i]=buf.charCodeAt(i);
  const mime=file.endsWith('.wasm')?'application/wasm':file.endsWith('.js')?'application/javascript':'application/octet-stream';
   blobs[file]=URL.createObjectURL(new Blob([bytes],{type:mime}));return blobs[file]
  }
  if(window.__HANDS_BASE__)return new URL(file,window.__HANDS_BASE__).href;
  return location.protocol==='file:'?'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+file:new URL('hands/'+file,location.href).href
}
async function startCamera(){
 guide.close();if(!gpu&&!cnv(1).getContext('webgl')){notify('当前浏览器未启用图形加速，无法识别手势。请使用触屏、鼠标或切换到支持 WebGL 的浏览器。',5300);return}if(!navigator.mediaDevices?.getUserMedia){notify('当前环境不支持摄像头，请使用 HTTPS 或本机 localhost 打开。仍可点按头像。',6400);return}
 const me=++token;camActive=true;cameraBtn.classList.add('active');cameraBtn.querySelector('span').textContent='取消开启';notify('请允许浏览器使用摄像头',0);
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(me!==token){s.getTracks().forEach(t=>t.stop());return}
  stream=s;s.getVideoTracks()[0].onended=()=>{if(me===token)stopCamera('摄像头已断开')};video.srcObject=s;await video.play();if(me!==token)return;
  notify('正在加载手势模型…',0);deadline=setTimeout(()=>{if(me===token)stopCamera('手势模型加载超时，摄像头已关闭。可以继续用鼠标或触屏。')},window.__HANDS_TIMEOUT__||35000);
  if(!window.Hands)await new Promise((ok,no)=>{let script=document.createElement('script');script.src=locate('hands.js');script.crossOrigin='anonymous';script.onload=ok;script.onerror=no;document.head.append(script)});
  if(me!==token)return;
  const hands=new window.Hands({locateFile:locate});model=hands;
  hands.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.64,minTrackingConfidence:.55});
  hands.onResults(r=>{if(me===token)onHands(r)});
  await hands.send({image:video});if(me!==token)return;
  clearTimeout(deadline);notify('');$('#viewfinder').hidden=false;cameraBtn.querySelector('span').textContent='关闭手势';
  let lastSent=-1;
  const process=async()=>{
   if(me!==token)return;
   try{if(video.readyState>=2&&video.currentTime!==lastSent){lastSent=video.currentTime;await hands.send({image:video})}
    if(me===token)setTimeout(process,44)
   }catch{if(me===token)stopCamera('手势识别中断，仍可点按头像。')}
  };process()
 }catch(e){
  if(me!==token)return;
  stopCamera(({NotAllowedError:'摄像头未获授权，可以继续点按头像。',NotFoundError:'没有检测到摄像头，可以继续点按头像。',NotReadableError:'摄像头可能正被占用，请稍后再试。'})[e?.name]||'手势模型未能启动，摄像头已关闭。请检查网络或改用触屏。')
 }
}
cameraBtn.onclick=()=>{if(camActive)stopCamera('手势已关闭');else openDialog(guide)};
$('#enable').onclick=startCamera;window.addEventListener('pagehide',()=>stopCamera(''));document.addEventListener('visibilitychange',()=>{if(document.hidden&&camActive)stopCamera('已关闭摄像头')});
function boot(){
 initGL();size();buildPoints();updateTitle();changeMode(0);holdScene(paused);
 window.onresize=()=>{size();dirty=true};
 document.fonts.ready.then(formName);requestAnimationFrame(frame)
}
boot();

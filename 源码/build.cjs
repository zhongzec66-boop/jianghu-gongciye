const fs=require('fs'),path=require('path'),str=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64');
const out=process.argv[2]||'./dist',source=process.argv[3]||'./hands-assets';
fs.mkdirSync(out+'/hands',{recursive:true});
const shapes={
music:'M9 18V5L20 3V15 M9 18a3.5 2.7 0 1 1-7 0a3.5 2.7 0 1 1 7 0M20 15a3.5 2.7 0 1 1-7 0a3.5 2.7 0 1 1 7 0',
wave:'M3 10v5m4-9v13m5-16v18m5-14v10m4-7v5',
book:'M3 6a3 3 0 0 1 3-3h14v18H6a3 3 0 0 1-3-3zM3 18a3 3 0 0 1 3-3h14M8 7h7m-7 4h5',
hand:'M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5.5a1.5 1.5 0 0 1 3 0V11 7a1.5 1.5 0 0 1 3 0v7c0 9-9 10-13 5l-4-6c-1-2 1-3 2-2l3 2Z',
orbit:'M19 12a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M17 7c10-3 6 3-3 7S-3 19 5 12',
heart:'M12 21L4 13C-3 6 6-1 12 6C18-1 27 6 20 13Z',
tree:'M12 1L6 9H9L4 15H7L2 20H22L17 15H20L15 9H18Z M12 20V23',
fire:'M12 2v5m0 7v8m-5-12H2m20 0h-5M8.4 6.5 5 3m10.6 3.5L19 3M8.4 13.5 5 17m10.6-3.5L19 17M11 10h2',
play:'M6 3L21 12L6 21Z',pause:'M8 5V19M16 5V19',stop:'M5 5H19V19H5Z',
clean:'M3 9V3h6M15 3h6V9M3 15v6h6m6 0h6v-6',
edit:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4M4 16l4 4'};
const icons=Object.fromEntries(Object.entries(shapes).map(([k,d])=>[k,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>']));
const base=JSON.parse(str('members.json')),names=str('names.txt').trim().split(/\s+/),rows=names.map((name,i)=>name==='_'?{id:i+1}:{...base.find(p=>p.id===i+1),name,alias:({6:'云飞',28:'枣枣起',31:'枣枣睡',33:'枣枣糕',62:'诗予',78:'烛夜'})[i+1]||''});
if(rows.length!==78||rows.filter(p=>p.pic).length!==75)throw Error('roster');
let members={guild:'春风浅作序',key:'winter02',rows};
const credits='Portions of the scatter motion, photo layout and hand controls are adapted from Grand Luxury Tree, https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo. Local changes include custom rendering, names and two-hand gestures.\n'+['GRAND-TREE','THREE','FONT','MEDIAPIPE'].map(f=>f+'\n'+str(f+'.txt')).join('\n')+'\nMediaPipe Hands v0.4.1675469240, Google LLC, Apache 2.0. Ma Shan Zheng is a subset.';
let app=['init.js','original.js','render.js','control.js','hands.js'].map(str).join('\n').replace('@@ICONS@@',()=>JSON.stringify(icons));app=app.replace('@@ASSET_NAMES@@',JSON.stringify(fs.readdirSync(source).filter(x=>x.startsWith('hands_solution_')||['hands.js','hands.binarypb','hand_landmark_lite.tflite'].includes(x))));new Function(app);
let vars={CSS:(str('original.css')+str('style.css')).replace('@@FONT@@','data:font/woff;base64,'+b64('ink.woff')),THREE:str('three.min.js').replace(/<\/script/ig,'<\\/script'),APP:app,MUSIC:'data:audio/mpeg;base64,'+b64('night.mp3'),MEMBERS:JSON.stringify(members),NOTICES:credits.replaceAll('--','—')};
let html=str('shell.html').replace(/@@ico:(\w+)@@/g,(_,k)=>icons[k]).replace(/@@(\w+)@@/g,(m,k)=>vars[k]??m);
let data={};for(const x of fs.readdirSync(source)){if(!/^(hands(\.js|\.binarypb|_solution_.*)|hand_landmark_lite\.tflite)$/.test(x))continue;
fs.copyFileSync(path.join(source,x),out+'/hands/'+x);fs.chmodSync(out+'/hands/'+x,0o644);data[x]=b64(path.join(source,x))}
fs.writeFileSync(out+'/index.html',html.replace('@@MODEL@@','{}'));
fs.writeFileSync('江湖共此夜_珍藏版.html',html.replace('@@MODEL@@',()=>JSON.stringify(data)));
console.log(html.length,rows.length,Object.keys(data).length);

const fs=require('node:fs'),path=require('node:path'),exec=require('node:child_process').execFileSync;
process.chdir(__dirname);
const bundleOf=page=>{
 const mark='id="bundle" type="application/json">';
 if(!page.includes(mark))return null;
 try{return JSON.parse(page.split(mark)[1].split('</script>')[0])}catch{return null}
};
let files=null;
for(const f of ['../江湖共此夜_珍藏版.html','../index.html']){
 if(!fs.existsSync(f))continue;
 const bundle=bundleOf(fs.readFileSync(f,'utf8'));
 if(bundle&&Object.keys(bundle).length){files=bundle;break}
}
fs.mkdirSync('hands-assets',{recursive:true});
if(files){
 for(const [name,base64] of Object.entries(files)){
  if(!/^hand[a-z0-9_.]+$/.test(name))throw new Error('Bad asset');
  fs.writeFileSync(path.join('hands-assets',name),Buffer.from(base64,'base64'))
 }
}else{
 const src='../hands';
 if(!fs.existsSync(src))throw new Error('未找到内嵌模型页面，也没有 ../hands 模型目录');
 const names=fs.readdirSync(src).filter(n=>/^(hands(\.js|\.binarypb|_solution_.*)|hand_landmark_lite\.tflite)$/.test(n));
 if(!names.length)throw new Error('../hands 中没有模型文件');
 for(const name of names)fs.copyFileSync(path.join(src,name),path.join('hands-assets',name));
}
for(const script of ['build.cjs','tests.cjs'])exec(process.execPath,[script],{stdio:'inherit'});

// Run in a terminal: node export-video.cjs [path-to-saved.html]
// Only the JSON roster is read from the page. The renderer code is local to this package.
'use strict';
const path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const input=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../江湖共此夜_珍藏版.html');
process.chdir(__dirname);
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),get=f=>fs.readFileSync(f,'utf8');
GlobalFonts.registerFromPath('ink.woff','Ink');
const asyncFn=Object.getPrototypeOf(async function(){}).constructor;
const source=get('init.js').slice(get('init.js').indexOf('const pad=')).replace(/const cnv=.*?\n/,'const cnv=(w,h=w)=>createCanvas(w,h);\n')+get('original.js')+get('render.js').replace('W<660?5650:9750','8600').replace('H-(small?138:143)','H-306').replace('let y0=short?59:small?(camActive?158:H*.194):H*.164+11,y1=H-(short?62:132)','let y0=360,y1=H-285').replaceAll('H*(small?.403:.399)','H*.44')
.replace("'px serif'", "'px \"Noto Serif CJK SC\",\"SimSun\",\"Songti SC\",\"Microsoft YaHei\",serif'").replace('p.name[0]', 'Array.from(p.name)[0]')
.replace('Math.min(22,sx*.348,sy*.345)','Math.min(43,sx*.362,sy*.36)').replace('6.4,16','6.4,27').replace('5.2,14','5.2,21').replace('2.6,7.1','2.6,10').replace("ctx.clearRect(0,0,W,H);","ctx.drawImage(background,0,0);")

const render=new asyncFn('createCanvas','loadImage','all','stream','once',`
const people=await Promise.all(all.rows.map(async p=>{let a=p.pic?await loadImage(Buffer.from(p.pic.split(',')[1],'base64')):null;if(a)Object.defineProperty(a,'naturalWidth',{value:36});const n=p.label?await loadImage(Buffer.from(p.label.split(',')[1],'base64')):null;return {...p,a,n,blank:!p.name}}));
const ordered=people.slice(),background=createCanvas(1080,1920),sky=createCanvas(1080,1920),ctx=sky.getContext('2d'),$=s=>s==='#bg'?background:{},innerWidth=1080,innerHeight=1920,devicePixelRatio=1,matchMedia=()=>({matches:false}),camActive=false,modal=()=>false;
`+source+`
size();buildPoints();formName();
const tag=(s,y,r,a,body=false)=>{if(a<.003)return;ctx.save();ctx.font=r+(body?'px "Noto Serif CJK SC","SimSun","Songti SC","Microsoft YaHei",serif':'px Ink, "Noto Serif CJK SC","SimSun","Songti SC","Microsoft YaHei",serif');ctx.textAlign='center';ctx.fillStyle=body?'#e0e8de':'#fff0c3';ctx.shadowColor='#f2b4554a';ctx.shadowBlur=27;ctx.globalAlpha=clamp(a);ctx.fillText(s,540,y,956);ctx.restore()};
const i0=0,i1=960;
for(let i=i0;i<i1;i++){
 const seconds=i/30;time=seconds;
 mode=seconds<7?0:seconds<14?1:seconds<22?2:3;
 since=seconds-[0,7,14,22][mode];
 mix=[0,0,0,0];let z=clamp(since/1.86);z=z*z*(3-2*z);
 mix[mode]=mode?z:1;if(mode)mix[mode-1]=1-z;
 if(!mode){mix[1]=.6*(1-z);mix[0]=1-mix[1]}
 A=seconds*.121+.67;
 draw();
 if(mode===1&&since>1.62){ctx.save();ctx.globalAlpha=clamp((since-1.62)*2)*clamp((7-since)*2);for(const p of people){if(p.n){let width=Math.min(123,p.n.width*1.1);ctx.drawImage(p.n,p.x-width*.5,p.y+45,width,26)}
  else if(p.name){
   ctx.textAlign='center';ctx.font='23px "Noto Serif CJK SC","SimSun","Songti SC","Microsoft YaHei",serif';ctx.fillStyle='#fff5cf';
   ctx.fillText(p.name,p.x,p.y+67,119)
  }
 }ctx.restore()}
 const fade=(a,b)=>clamp((seconds-a)/.85)*clamp((b-seconds)/.7);
 const title=fade(.35,7),skyA=fade(7.5,14),heartA=fade(14.55,22),finalA=fade(22.7,32.15);
 tag(all.guild,154,48,title,true);tag('江湖共此夜',299,122,title);
 tag('圣 诞 快 乐',1752,41,title,true);
 tag('满天星辰，皆是故人',243,77,skyA);
 tag(all.guild,1754,50,skyA,true);
 tag('所有的江湖偶遇',255,80,heartA);tag('都是宿命相逢',1633,77,heartA);
 tag('江湖路远，幸得诸位同行',1152,69,finalA);
 tag('愿来年落雪时',1320,50,fade(24.4,32),true);tag('我们还在同一片江湖',1401,50,fade(25,32),true);
 tag('圣诞快乐',1673,69,fade(26.3,32));
 if(seconds<.6||seconds>31.35){ctx.fillStyle='#020b19';ctx.globalAlpha=clamp(Math.max(1-seconds/.6,(seconds-31.35)/.64));ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}

 if(stream.destroyed)throw Error('FFmpeg 已停止，请检查可用磁盘空间和编码器。');
 if(!stream.write(sky.data()))await once(stream,'drain');
 if((i+1)%60===0) console.log('已渲染 '+(i+1)/30+' / 32 秒');
}
`);
async function main(){
 const raw=get(input).match(/<script\s+id="data"\s+type="application\/json">([^<]+)<\/script>/);
 if(!raw)throw Error('请选择「保存新版网页」导出的 HTML 文件。');
 const all=JSON.parse(raw[1]);
 if(typeof all.guild!=='string'||!all.guild.trim()||all.guild.length>40||!Array.isArray(all.rows)||all.rows.length!==78
   ||all.rows.some((p,i)=>p.id!==i+1||(p.name!=null&&typeof p.name!=='string'))) throw Error('帮会名称或花名册格式有误。');
 const stamp=new Date().toISOString().replace(/[^0-9]/g,'');
 const movie=path.resolve(__dirname,'../江湖共此夜_'+stamp+'.mp4');
 console.log(all.guild+'  ·  '+all.rows.filter(p=>p.name).length+' / 78 人已点亮');
 const ff=spawn('ffmpeg', ['-nostdin','-hide_banner','-loglevel','error','-n',
  '-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','pipe:0','-i','night.mp3',
  '-map','0:v','-map','1:a','-t','32','-vf','scale=out_color_matrix=bt709,format=yuv420p',
  '-c:v','libx264','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
  '-threads','4','-preset','veryfast','-crf','16',
  '-af','apad,afade=t=in:st=0:d=0.5,afade=t=out:st=30.4:d=1.6','-c:a','aac','-b:a','192k',
  '-movflags','+faststart',movie], {stdio:['pipe','inherit','inherit']});
 ff.stdin.on('error',()=>{});
 await once(ff,'spawn').catch(()=>{throw Error('请安装带 libx264 的 FFmpeg 并确保终端里能运行 ffmpeg。')});
 const closed=once(ff,'close');
 try{
  await render(createCanvas,loadImage,all,ff.stdin,once);
  ff.stdin.end();
  if((await closed)[0]!==0)throw Error('FFmpeg 未能生成视频。');
  console.log('导出完成  '+movie);
 }catch(err){ff.stdin.destroy();ff.kill();throw err}
}
main().catch(err=>{console.error('导出失败  '+err.message);process.exitCode=1});

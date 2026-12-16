const fs=require('fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(f,'utf8'),html=read('江湖共此夜_珍藏版.html');
const rows=JSON.parse(html.split('id="data" type="application/json">')[1].split('</script>')[0]).rows;
assert.equal(rows.length,78);assert.equal(new Set(rows.map(p=>p.id)).size,78);
assert.deepEqual(rows.filter(p=>!p.name).map(p=>p.id),[17,26,60]);assert.equal(rows.filter(p=>p.pic&&p.label).length,75);
const model=JSON.parse(html.split('id="bundle" type="application/json">')[1].split('</script>')[0]);
assert.equal(Object.keys(model).length,10);
for(let [file,b] of Object.entries(model))assert.deepEqual(fs.readFileSync((process.argv[2]||'hands-assets')+'/'+file),Buffer.from(b,'base64'));
const src=read('hands.js');const {pose,heartSign}=new Function('locked',src.slice(src.indexOf('function pose'),src.indexOf('let stableAt'))+';return {pose,heartSign}')(false);
let l=Array.from({length:21},()=>({x:.5,y:.57}));l[0].y=.8;l[5].x=.43;l[17].x=.55;l[4]={x:.28,y:.56};
for(let i of [8,12,16,20]){l[i-2].y=.4;l[i].y=.23}
assert.equal(pose(l,4/3),'open');l[4]={x:.46,y:.26};assert.equal(pose(l,4/3),'pinch');
for(let i of [8,12,16,20])l[i].y=.62;l[4]={x:.52,y:.64};assert.equal(pose(l,4/3),'fist');
l[8].y=.21;assert.equal(pose(l,4/3),'aim');l[12]={x:.61,y:.21};assert.equal(pose(l,4/3),'victory');
let a=structuredClone(l),b=structuredClone(l);a[0]={x:.25,y:.68};a[9]={x:.33,y:.56};b[0]={x:.75,y:.68};b[9]={x:.67,y:.56};assert.equal(heartSign(a,b,4/3),true);b[8].x=.82;assert.equal(heartSign(a,b,4/3),false);
console.log('Verified 78 slots, 75 portraits and labels, 10 model assets and six synthetic gestures');

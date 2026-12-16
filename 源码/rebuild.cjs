const fs=require('node:fs'),path=require('node:path'),exec=require('node:child_process').execFileSync;
process.chdir(__dirname);
const page=fs.readFileSync(['../江湖共此夜_珍藏版.html','../index.html'].find(f=>fs.existsSync(f)),'utf8');
const files=JSON.parse(page.split('id="bundle" type="application/json">')[1].split('</script>')[0]);
fs.mkdirSync('hands-assets',{recursive:true});
for(const [name,base64] of Object.entries(files)){
 if(!/^hand[a-z0-9_.]+$/.test(name))throw new Error('Bad asset');
 fs.writeFileSync(path.join('hands-assets',name),Buffer.from(base64,'base64'))
}
for(const script of ['build.cjs','tests.cjs'])exec(process.execPath,[script],{stdio:'inherit'});

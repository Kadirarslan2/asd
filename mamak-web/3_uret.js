// node 3_uret.js -> cikti/panel.html, cikti/siteler/<isletme>/index.html, cikti/isletmeler.csv
const fs=require('fs'),T=require('./sablon.js');
const L=JSON.parse(fs.readFileSync('veri/adaylar.json')),O=JSON.parse(fs.readFileSync('veri/ozet.json'));
// Aynı sektördeki komşular farklı düzen, renk ve yazı tipi alsın
const say={};for(const k of L){k.v=say[k.s]=(say[k.s]??-1)+1;const h=T.site(k);k.f=h.match(/unsplash\.com\/photo-([\w-]+)/)[1];k.r=h.match(/--a:(#\w+)/)[1]}
fs.rmSync('cikti',{recursive:true,force:true});
for(const k of L){fs.mkdirSync('cikti/siteler/'+k.id,{recursive:true});fs.writeFileSync(`cikti/siteler/${k.id}/index.html`,T.site(k))}
const q=x=>{x=String(x??'');if(/^[=+\-@]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};
fs.writeFileSync('cikti/isletmeler.csv','\ufeff'+[['Öncelik','İşletme','Sektör','Telefon','Adres','Sosyal medya','Önerilen özellik','Neden','Site dosyası'],...L.map(k=>{const i=T.ihtiyac(k.s);return[k.puan,k.ad,i.sektor,T.telf(k.tel),k.adr,k.sosyal[0]||'',i.form,i.neden,`siteler/${k.id}/index.html`]})].map(r=>r.map(q).join(';')).join('\r\n'));
const js=x=>JSON.stringify(x).replace(/</g,'\\u003c');
const tpl=fs.readFileSync('panel_sablon.html','utf8');
fs.writeFileSync('cikti/panel.html',tpl.replace('/*SABLON*/',()=>fs.readFileSync('sablon.js','utf8').replace(/<\/script/g,'<\\/script')).replace('/*VERI*/',()=>`const L=${js(L)},O=${js(O)};`));
console.log(L.length,'site üretildi');

// Yayınlanabilir sürüm: cikti/yayin (panel ayrı dosyalarla, her sektörün fotoğrafları foto-<sektör>.json içinde; kaynak: veri/foto/<id>.jpg)
fs.mkdirSync('cikti/yayin',{recursive:true});fs.copyFileSync('sablon.js','cikti/yayin/sablon.js');fs.writeFileSync('cikti/yayin/veri.js',`const L=${js(L)},O=${js(O)};`);
fs.writeFileSync('cikti/yayin/index.html',tpl.replace('<script>/*SABLON*/</script><script>/*VERI*/','<script src="sablon.js"></script><script src="veri.js"></script><script>'));
const g={};for(const k of L)for(const m of T.site(k).matchAll(/unsplash\.com\/photo-([\w-]+)/g))(g[k.s]??=new Set).add(m[1]);
for(const x in g){const o={};for(const i of g[x])if(!fs.existsSync(`veri/foto/${i}.jpg`))console.log('EKSIK FOTO',i);else o[i]=fs.readFileSync(`veri/foto/${i}.jpg`,'base64');fs.writeFileSync(`cikti/yayin/foto-${x}.json`,JSON.stringify(o))}
if(fs.existsSync('veri/kucuk.json'))fs.copyFileSync('veri/kucuk.json','cikti/yayin/kucuk.json');

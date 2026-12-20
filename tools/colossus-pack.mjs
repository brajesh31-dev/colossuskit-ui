import assert from 'node:assert/strict';
import {copyFileSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {extname,join,dirname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const [input,repl,dest]=process.argv.slice(2);
assert.ok(input&&repl&&dest,'src, audio overlay and output required');
const root=resolve(input),audio=resolve(repl),out=resolve(dest),version='1.0.0',tag='v'+version;
const owner='brajesh31-dev',repo='colossuskit-ui',scope='@'+owner, remote='https://github.com/'+owner+'/'+repo;
const live='https://'+owner+'.github.io/'+repo+'/',cdn='https://cdn.jsdelivr.net/gh/'+owner+'/'+repo+'@'+tag+'/';
const source=join(out,repo+'-'+tag),work=join(out,'pack-work');
mkdirSync(source,{recursive:true});mkdirSync(work,{recursive:true});
const read=p=>readFileSync(p,'utf8'),put=(p,s)=>writeFileSync(p,s);
const json=(p,s)=>put(p,JSON.stringify(s,null,2)+'\n');
const defaultAllow=new Set(['.md','.css','.html','.webp','.mjs','.js','.png','.jpg','.txt','.woff2','.mp3','.py','.sh','.json']);
function copy(a,b){mkdirSync(dirname(b),{recursive:true});copyFileSync(a,b);}
function walk(from,to,allow=defaultAllow){
 for(const x of readdirSync(from,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  if(x.name.startsWith('.'))continue;
  assert.ok(!x.isSymbolicLink(),x.name);
  if(x.isDirectory())walk(join(from,x.name),join(to,x.name),allow);
  else if(x.isFile()&&allow.has(extname(x.name)))copy(join(from,x.name),join(to,x.name));
 }
}
const inputReg=JSON.parse(read(join(root,'registry.json'))),ids=inputReg.items.map(x=>x.name);
assert.equal(ids.length,31);assert.equal(new Set(ids).size,31);assert.ok(ids.every(s=>/^[a-z][a-z0-9-]+$/.test(s)));
for(const d of ['art','docs','fonts','gallery','skills','src'])walk(join(root,d),join(source,d));
walk(join(root,'making-of'),join(source,'making-of'),new Set(['.webp','.svg','.md','.mjs','.js','.py','.sh','.json','.html']));
for(const p of ['LICENSE','README.md','core.js','index.html','llms.txt','tools/build.mjs','tools/docs.mjs','tools/spec.mjs'])copy(join(root,p),join(source,p));
for(const id of ids)for(const f of [id+'.js','index.html','README.md'])copy(join(root,id,f),join(source,id,f));
walk(join(audio,'src'),join(source,'src'));walk(join(audio,'art'),join(source,'art'));
const old='SFX by elevenlabs.io. Embedded audio excluded from MIT. See SOUND-CREDITS.md.';
const fresh='Original synthesized audio in this downloadable edition. See SOUND-CREDITS.md.';
const edit=(p,f)=>put(p,f(read(p)));
edit(join(source,'tools/build.mjs'),s=>{assert.ok(s.includes(old));return s.replace(old,fresh);});
edit(join(source,'tools/docs.mjs'),s=>s.replace('Load /colossuskit-ui/','Load '+cdn).replace('[SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).','This download includes newly synthesized audio. See [sound credits](../SOUND-CREDITS.md).').replace('<a href="https://elevenlabs.io/">SFX by elevenlabs.io</a>','<a href="../SOUND-CREDITS.md">Replacement soundtrack credits</a>'));
edit(join(source,'gallery/index.html'),s=>s.replace('<a href="https://elevenlabs.io/">SFX by elevenlabs.io</a>','<a href="../SOUND-CREDITS.md">Replacement soundtrack credits</a>'));
edit(join(source,'README.md'),s=>s.replace(/^.*\[SFX by elevenlabs.io\].*$/m,'[MIT](LICENSE) for code. The downloadable edition uses a new synthesized soundtrack. See [sound credits](SOUND-CREDITS.md) and [font notices](fonts/).'));
put(join(source,'SOUND-CREDITS.md'),`# ColossusKit download edition: sound and type\n\nAll sound included here was synthesized afresh for the download edition; no original live-gallery recordings appear here. Timing slots, controls and artwork stay the same. The separate live gallery retains its own soundtrack and credits.\n\n- Sixteen cue banks, a creature preview and one short demo underscore are newly synthesized from tone, envelope and noise; no external audio is sampled.\n- The fifteen companion controls use original synthesis where sound is present.\n- Embedded typefaces carry their SIL Open Font License notices in fonts.\n\nThe original user artwork is included with permission. The code license is in LICENSE.\n`);
execFileSync('node',['tools/build.mjs'],{cwd:source,stdio:'inherit'});
execFileSync('node',['tools/docs.mjs'],{cwd:source,stdio:'inherit'});
for(const s of ['tools/build.mjs','tools/docs.mjs'])execFileSync('node',[s,'--check'],{cwd:source,stdio:'inherit'});
const score=/makeScore\((\{[^\n]+\}),\s*"([A-Za-z0-9+/=]+)"\)/g,explicit=/data:audio\/mpeg;base64,([A-Za-z0-9+/=]+)/g;
const k1='SFX by elevenlabs.io. See SOUND-CREDITS.md.',k2='Original synthesized download-edition audio. See SOUND-CREDITS.md.';
const clean=s=>s.replace(/\r\n/g,'\n').replace(score,(_,a)=>'makeScore('+a+',[score])').replace(explicit,'[track]').replace(old,'[credit]').replace(fresh,'[credit]').replace(k1,'[audio notice]').replace(k2,'[audio notice]');
const h=x=>createHash('sha256').update(x).digest('hex');
function clips(s){return [...[...s.matchAll(score)].map(x=>x[2]),...[...s.matchAll(explicit)].map(x=>x[1])].map(x=>Buffer.from(x,'base64'));}
const prev=new Set(),after=new Map();let pairs=0;
for(const id of ids){
 const r=id+'/'+id+'.js',before=read(join(root,r)),result=read(join(source,r));
 if(before===result)continue;
 assert.equal(clean(before),clean(result),'Artwork/interaction changed: '+id);
 const a=clips(before),b=clips(result);assert.ok(a.length===b.length&&a.length>0,id);
 for(const x of a)prev.add(h(x));for(const x of b)after.set(h(x),x);pairs++;
}
assert.equal(pairs,16);assert.equal(after.size,18);assert.ok([...after.keys()].every(k=>!prev.has(k)));
for(const clip of after.values())execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','null','-'],{input:clip});
const reg=JSON.parse(read(join(source,'registry.json')));reg.homepage=live;
const index=new Map(reg.items.map(i=>[i.name,i]));
mkdirSync(join(source,'r'),{recursive:true});
const pkg=id=>scope+'/colossus-'+id, records=[];
const common={version,license:'MIT',author:'Brajesh Kumar',repository:{type:'git',url:'git+'+remote+'.git'},publishConfig:{access:'public'}};
const notices=(dir)=>{
 for(const f of ['LICENSE','SOUND-CREDITS.md'])copy(join(source,f),join(dir,f));
 for(const f of readdirSync(join(source,'fonts')).filter(x=>x.endsWith('-OFL.txt')))copy(join(source,'fonts',f),join(dir,'notices',f));
};
const pack=(dir,m)=>{
 notices(dir);json(join(dir,'package.json'),{...common,...m});
 const [r]=JSON.parse(execFileSync('npm',['pack','--ignore-scripts','--json','--pack-destination',out],{cwd:dir,encoding:'utf8'}));
 assert.ok(r.name===m.name&&r.version===version&&r.integrity&&r.size<16*1024*1024,m.name);
 return {name:r.name,version:r.version,filename:r.filename,integrity:r.integrity,size:r.size};
};
for(const id of ids){
 const item=index.get(id);assert.equal(item.files.length,1);
 const filename=id+'/'+id+'.js';assert.equal(item.files[0].path,filename);
 json(join(source,'r',id+'.json'),{...item,$schema:'https://ui.shadcn.com/schema/registry-item.json',files:[{...item.files[0],content:read(join(source,filename))}]});
 const dir=join(work,id);mkdirSync(dir,{recursive:true});
 copy(join(source,filename),join(dir,id+'.js'));
 put(join(dir,'README.md'),'Live standalone (original soundtrack): '+live+id+'/\n\nFor the replacement soundtrack, open the component inside the [download source ZIP]('+remote+'/releases/tag/'+tag+').\n\n'+read(join(source,id,'README.md')));
 records.push(pack(dir,{name:pkg(id),description:item.title,main:'./'+id+'.js',exports:{'.':'./'+id+'.js',['./'+id+'.js']:'./'+id+'.js'},files:[id+'.js','notices','SOUND-CREDITS.md']}));
}
json(join(source,'registry.json'),reg);
const umbrella=scope+'/'+repo, all=join(work,'umbrella');mkdirSync(all,{recursive:true});
put(join(all,'index.mjs'),ids.map(id=>'import '+JSON.stringify(pkg(id))+';').join('\n')+'\n');
put(join(all,'README.md'),`# ColossusKit UI ${version}\n\nInstall all 31 controls with \`npm i ${umbrella}\`. In a bundler, use \`import "${umbrella}"\`.\n\nInstall one component, e.g. \`npm i ${pkg('ticket-punch')}\`. [Pinned registry](${cdn}registry.json).\n\nThe [live gallery](${live}gallery/) keeps its existing soundtrack. The [release](${remote}/releases/tag/${tag}) includes an offline source gallery with the newly synthesized soundtrack. See SOUND-CREDITS.md.\n`);
records.push(pack(all,{name:umbrella,description:'All 31 ColossusKit UI controls',type:'module',main:'./index.mjs',exports:'./index.mjs',files:['index.mjs','notices','SOUND-CREDITS.md'],dependencies:Object.fromEntries(ids.map(x=>[pkg(x),version]))}));
assert.equal(records.length,32);assert.ok(records.reduce((n,p)=>n+p.size,0)<48*1024*1024);
json(join(out,'pack-manifest.json'),records);
console.log(JSON.stringify({controls:ids.length,unchangedNew:ids.length-pairs,legacy:pairs,decodedReplacementAssets:after.size,tarballs:records.length}));

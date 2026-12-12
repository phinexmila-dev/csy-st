#!/usr/bin/env node
// Reproduce from the owner's pinned, already checked-out distribution, never write upstream.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const dst = fileURLToPath(new URL('../original/', import.meta.url));
const src = fs.realpathSync(process.argv[2] || path.resolve(dst,'../../csy-os-mirror'));
const pinned='f3a4f959fc458c34e2f2a110a9b0641dbfc41c41';
const sha = b => createHash('sha256').update(b).digest('hex');
const git=(...args)=>execFileSync('git',['-C',src,...args],{encoding:'utf8'});
if(git('rev-parse','HEAD').trim()!==pinned || git('status','--porcelain','--untracked-files=no').trim()) throw Error('Not the clean pinned CSY distribution');
const preview=process.argv.includes('--preview-without-data-bridge');
const patchBridge=preview?(_p,s)=>s:(await import('./original-bridge-patches.mjs')).patchBridge;
function one(s,find,repl) { if(s.split(find).length!==2) throw Error('Unknown upstream hook: '+find.slice(0,100)); return s.replace(find,()=>repl); }
function adapt(file,s){
 if(file==='index.html'){
  s=one(s,'<title>Csy-OS</title>',`<title>Csy-OS</title>\n  <meta name="referrer" content="no-referrer">\n  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https: http:; font-src 'self' data: https:; media-src 'self' data: blob: https: http:; connect-src 'self' https: http: data: blob:; worker-src 'self' blob:; frame-src 'self' blob: data:; object-src 'none'; form-action 'none'; base-uri 'none'">`);
  // Native HTML splash is retained. The standalone PWA's recovery must never navigate to the Tavern root.
  const script=s.match(/  <script>\s*\(function \(\) \{\s*var repairKey =[\s\S]*?<\/script>/g);
  if(script?.length!==1) throw Error('Unexpected PWA recovery script');
  s=s.replace(script[0],'');
  s=one(s,'<script type="module" crossorigin src="/assets/index-WxTN4I5u.js"></script>','<script type="module" src="../src/originalBoot.js"></script>');
  return s.replace(/(["'])\/(?=(?:icons|fonts|images|assets)\/|manifest\.json)/g,'$1./');
 }
 if(file==='manifest.json'){
  const m=JSON.parse(s);m.icons=m.icons.map(icon=>({...icon,src:'.'+icon.src}));m.start_url='./index.html';delete m.share_target;return JSON.stringify(m,null,2)+'\n';
 }
 if(file.endsWith('.css')) return s.replace(/(url\(\s*['"]?)\/(?=(?:assets|fonts|icons|images)\/)/g,'$1../');
 if(!file.endsWith('.js'))return s;
 if(file==='assets/vendor-pdf-Be_6UU5k.js')s=one(s,'n=function(e){return`/`+e}','n=function(e){return new URL(`../`+e,import.meta.url).href}');
 if(file==='assets/AppContext-B90022me.js')s=one(s,'((e,t)=>{let n=h.current,a=g.current,o=t||{};', '((e,t)=>{if(globalThis.__csyStRoute?.(e,t))return;let n=h.current,a=g.current,o=t||{};');
 // Bundle absolute assets, not remote URLs, regexes or Tailwind class *names*. JS strings use the document as base; worker URL constructors use their module as base.
 s=s.replace(/new URL\((["'`])\/(?=(?:assets|images|fonts|icons)\/)/g,'new URL($1../');
 s=s.replace(/(["'`])\/(?=(?:assets|fonts|icons|images)\/)/g,(match,q,n,all)=>all.slice(Math.max(0,n-5),n)==='[url('?match:q+'./');
 // CSS url() inside template literals without quotes.
 s=s.replace(/url\(\/(?=(?:assets|fonts|icons|images)\/)/g,'url(./');
 return s;
}
const lock={repository:'https://github.com/phinexmila-dev/csy-os',commit:pinned,files:{}};
const allowed=p=>/^(assets\/|images\/|fonts\/|icons\/|index\.html$|manifest\.json$)/.test(p);
for(const file of git('ls-files','-z').split('\0').filter(p=>allowed(p)).sort()){
 const origin=fs.readFileSync(path.join(src,file));let b=origin;
 if(/\.(js|css|html|json)$/.test(file)) b=Buffer.from(adapt(file,patchBridge(file,origin.toString('utf8'))));
 const srcHash=sha(origin),dstHash=b===origin?srcHash:sha(b);lock.files[file]=dstHash===srcHash?[srcHash]:[srcHash,dstHash];
 const out=path.join(dst,file);fs.mkdirSync(path.dirname(out),{recursive:true});
 if(!fs.existsSync(out)||sha(fs.readFileSync(out))!==dstHash) fs.writeFileSync(out,b);
}
fs.writeFileSync(path.join(dst,'source-lock.json'),JSON.stringify(lock,null,1)+'\n');
console.log(`Native distribution ${pinned}; ${Object.keys(lock.files).length} files; ${Object.values(lock.files).filter(r=>r.length===1).length} byte-identical. ${preview?'PREVIEW ONLY; no data bridge hooks.':''}`);

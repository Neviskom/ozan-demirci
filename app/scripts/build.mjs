import { readdir, mkdir, writeFile, readFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { render } from '../src/layout.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=join(root,'src/pages'), dest=join(root,'public'), manifest=[];
const files=(await readdir(source)).filter(x=>x.endsWith('.mjs')).sort();
const paths=new Set(), titles=new Set(), descriptions=new Set(), headlines=new Set();
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
for (const file of files) {
 const {default:page}=await import(pathToFileURL(join(source,file)).href);
 if(!page||!/^\/(?:[a-z0-9-]+\/)*$/.test(page.path)&&page.path!=='/404.html')throw Error('Invalid page path: '+file);
 if(paths.has(page.path))throw Error('Duplicate path: '+page.path);
 if(!page.title||!page.description||typeof page.body!=='string')throw Error('Missing metadata: '+file);
 if((page.body.match(/<h1(?:\s|>)/gi)||[]).length!==1)throw Error('Page must have exactly one H1: '+file);
 const title=page.title.includes('Stüdyo Kartal')?page.title:page.title+' | Stüdyo Kartal';
 const headline=plain(page.body.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/i)?.[1]||'');
 for(const [label,value,set] of [['title',title,titles],['description',page.description,descriptions],['H1',headline,headlines]]){
   const normalized=value.trim().toLocaleLowerCase('tr-TR');
   if(!normalized||set.has(normalized))throw Error('Missing or duplicate '+label+': '+file);
   set.add(normalized);
 }
 paths.add(page.path);
 const outfile=join(dest,page.path==='/'?'index.html':page.path==='/404.html'?'404.html':page.path.slice(1)+'index.html');
 await mkdir(dirname(outfile),{recursive:true});
 await writeFile(outfile,render(page));
 manifest.push({...Object.fromEntries(['path','title','description','image','type','published'].filter(k=>page[k]!==undefined).map(k=>[k,page[k]])),title,headline});
}
await writeFile(join(dest,'site-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(join(dest,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log(manifest.length+' pages generated in public/. Staging remains noindex.');

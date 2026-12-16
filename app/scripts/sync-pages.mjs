// Synchronize the *staging* website with the repository's GitHub Pages root.
// This never creates a production release, changes CNAME, or deploys.
import { readFile, readdir, mkdir, copyFile, lstat } from 'node:fs/promises';
import { resolve, dirname, basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = dirname(app);
const from = join(app, 'public');
const check = process.argv.includes('--check');
if (basename(app) !== 'app') throw Error('Depo içindeki app/ klasöründen çalıştırın.');
for (const name of ['AGENTS.md', 'CNAME', '.nojekyll']) {
  if (!(await lstat(join(repo,name))).isFile()) throw Error('Beklenen depo yapısı eksik: '+name);
}
const robots = await readFile(join(from,'robots.txt'),'utf8');
if (robots.trim() !== 'User-agent: *\nDisallow: /') throw Error('Yalnız taramaya kapalı önizleme eşitlenebilir.');
const manifest = JSON.parse(await readFile(join(from,'site-manifest.json'),'utf8'));
for (const page of manifest) {
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(page.path) && page.path !== '/404.html') throw Error('Geçersiz rota: '+page.path);
}
const htmlFiles = new Set(manifest.map(p=>p.path==='/404.html'?'404.html':p.path.slice(1)+'index.html'));
const files = [];
async function scan(dir) {
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,item.name);
    if (item.isSymbolicLink()) throw Error('Sembolik bağlantı kabul edilmez: '+path);
    if (item.isDirectory()) await scan(path);
    else if (item.isFile()) files.push(path);
  }
}
await scan(from);
const pending=[];
for (const path of files) {
  const rel=relative(from,path).split(sep).join('/');
  if (rel.split('/').some(part=>part.startsWith('.')) ||
      (!rel.startsWith('assets/') && !htmlFiles.has(rel) && !/^[a-z0-9-]+\.(css|js|json|txt)$/.test(rel))) throw Error('Beklenmeyen statik dosya: '+rel);
  const bytes=await readFile(path);
  if (rel.endsWith('.html') && !/<meta name="robots" content="noindex,nofollow">/.test(bytes.toString('utf8'))) throw Error('Önizleme noindex eksik: '+rel);
  const dest=join(repo,rel);
  let current;
  // Do not follow a destination symlink, including one in an ancestor path.
  for(let parent=dirname(dest);parent!==repo;parent=dirname(parent)){
    const entry=await lstat(parent).catch(e=>e.code==='ENOENT'?null:Promise.reject(e));
    if(entry&&!entry.isDirectory())throw Error('Güvensiz hedef klasörü: '+parent);
  }
  const entry=await lstat(dest).catch(e=>e.code==='ENOENT'?null:Promise.reject(e));
  if(entry&&!entry.isFile())throw Error('Güvensiz hedef dosyası: '+rel);
  if(entry)current=await readFile(dest);
  if (!current || !bytes.equals(current)) pending.push({path,dest,rel});
}
if (check && pending.length) {
  console.error('Kök önizleme çıktısı farklı:\n'+pending.map(p=>p.rel).join('\n'));
  process.exitCode=1;
} else {
  if (!check) for(const {path,dest} of pending){
    await mkdir(dirname(dest),{recursive:true});await copyFile(path,dest);
  }
  console.log(files.length+' statik dosya doğrulandı'+(check?'':'; '+pending.length+' dosya eşitlendi')+'. Yayın yapılmadı.');
}

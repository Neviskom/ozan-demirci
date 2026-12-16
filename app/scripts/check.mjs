import { readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
async function scan(dir){
  const result=[];
  for(const item of await readdir(dir,{withFileTypes:true})){
    const path=join(dir,item.name);
    if(item.isDirectory())result.push(...await scan(path));
    else if(/\.(m?js|cjs)$/.test(item.name))result.push(path);
  }
  return result;
}
const files=[join(root,'server.mjs'),join(root,'quote.mjs'),...await scan(join(root,'admin')),...await scan(join(root,'src')),...await scan(join(root,'scripts')),...await scan(join(root,'public')),...await scan(join(root,'tests'))];
let failed=0;
for(const file of files){
  const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  if(result.status!==0){console.error(file+'\n'+result.stderr);failed++}
}
console.log(files.length+' JavaScript source files checked; '+failed+' errors.');
process.exitCode=failed?1:0;


import {readFileSync} from 'node:fs';
process.env.STUDIO_CMS_CATALOG_JSON=readFileSync(0,'utf8');
const result={};
for(const name of ['home','equipment','pricing','reservation']){
 const {default:page}=await import('../src/pages/'+name+'.mjs');
 result[page.path]='<main id="main">'+page.body+'</main>';
}
console.log(JSON.stringify(result));

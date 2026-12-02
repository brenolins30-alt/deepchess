const fs=require('fs');const dir=__dirname+'/tr/';
const en={},es={};let n=0;
for(const f of fs.readdirSync(dir).sort()){ if(!f.endsWith('.tsv'))continue;
 for(const line of fs.readFileSync(dir+f,'utf8').split('\n')){ if(!line.trim())continue;
  const [k,e,s]=line.split('\t'); if(e) en[k]=e; if(s) es[k]=s; n++; }}
const R=require('./rules.js');
const out=(l,o,idx)=>`/* DeepChess — tradução ${l} (gerado por work/i18n/build.js) */\n(function(){var R=${R};\nwindow.DCI18N && DCI18N.add(${JSON.stringify(l)}, ${JSON.stringify(o)}, R.map(function(r){var f=r[${idx}];return [r[0],function(m,t){var x=f(m,t);return x==null?undefined:x}]}));})();\n`;
const P='/home/claude/proj/xadrezpro-arquivos/public/i18n/';
fs.writeFileSync(P+'en.js',out('en',en,1));fs.writeFileSync(P+'es.js',out('es',es,2));
console.log(n,'linhas', Object.keys(en).length,'en',Object.keys(es).length,'es');

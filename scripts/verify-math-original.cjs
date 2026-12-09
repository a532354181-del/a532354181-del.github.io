// Regenerate and solve all original questions in an isolated local work folder,
// then compare their mathematical content with the published bank.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/js/math-data.js'),'utf8'),ctx);
const bank=ctx.window.MATH_BANK;
const current=new Map(bank.questions.filter(q=>q.origin==='original').map(q=>[q.id,q]));
const hash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
fs.mkdirSync(path.join(root,'work'),{recursive:true});
const temporary=fs.mkdtempSync(path.join(root,'work','math-verify-'));
let checked=0;
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'math-generators/manifest.json'),'utf8'));
const seen=new Set();
for(const group of manifest){
  const stage=group.key;
  const src=path.join(__dirname,'math-generators',stage),out=path.join(temporary,stage);
  fs.mkdirSync(out,{recursive:true});
  for(const file of fs.readdirSync(src).filter(name=>name.endsWith('.cjs')))fs.copyFileSync(path.join(src,file),path.join(out,file));
  for(const script of ['generate.cjs','verify.cjs']){
    assert.ok(fs.existsSync(path.join(out,script)),stage+' lacks '+script);
    const r=spawnSync(process.execPath,[path.join(out,script)],{encoding:'utf8',cwd:out});
    assert.equal(r.status,0,stage+' '+script+' failed: '+r.stderr+r.stdout);
    process.stdout.write(r.stdout);
  }
  const raw=JSON.parse(fs.readFileSync(path.join(out,'questions.json'),'utf8'));
  const questions=Array.isArray(raw)?raw:raw.questions;
  assert.equal(questions.length,group.count);
  for(const q of questions){assert.ok(!seen.has(q.id),'Repeated generated ID '+q.id);seen.add(q.id);assert.ok(current.has(q.id),'Unknown original '+q.id);assert.equal(hash(q),hash(current.get(q.id)),q.id+' differs from verified generator output');checked++;}
}
assert.equal(checked,current.size);
assert.equal(checked,manifest.reduce((n,g)=>n+g.count,0));
console.log('全量原创题：'+checked+'道重新生成、逐题验算、最终题面重解及发布内容一致性检查通过。');
console.log('本次检查证据保存在 '+temporary);

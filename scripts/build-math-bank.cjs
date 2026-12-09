'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
const source=read(path.join(root,'assets/data/math-sources.json'));
const manifest=read(path.join(__dirname,'math-generators/manifest.json'));
const bank={updatedAt:source.updatedAt,latestBatch:source.latestBatch,papers:[...source.papers],questions:[...source.questions]};
const entries=[...source.results];
const sourcedById=new Map(entries.map(a=>[a.id,a]));
for(const q of bank.questions){assert.equal(q.origin,'sourced');assert.equal(sourcedById.get(q.id)?.contentHash,hash(q),q.id+' sourced audit mismatch');}
fs.mkdirSync(path.join(root,'work'),{recursive:true});
const temporary=fs.mkdtempSync(path.join(root,'work','math-build-'));
for(const group of manifest){
  const dir=path.join(temporary,group.key);fs.mkdirSync(dir);
  for(const script of ['generate.cjs','verify.cjs'])fs.copyFileSync(path.join(__dirname,'math-generators',group.key,script),path.join(dir,script));
  for(const script of ['generate.cjs','verify.cjs']){
    const r=spawnSync(process.execPath,[path.join(dir,script)],{cwd:dir,encoding:'utf8',maxBuffer:4*1024*1024});
    assert.equal(r.status,0,group.key+' '+script+' failed: '+r.stderr+r.stdout);
  }
  const qs=read(path.join(dir,'questions.json')),ps=read(path.join(dir,'papers.json'));
  const questions=Array.isArray(qs)?qs:qs.questions,papers=Array.isArray(ps)?ps:ps.papers;
  const rawAudit=read(path.join(dir,'audit.json')),audit=Array.isArray(rawAudit)?rawAudit:rawAudit.results;
  const final=read(path.join(dir,group.finalReport)).results;
  assert.equal(questions.length,group.count,group.key+' count mismatch');
  assert.equal(audit.length,group.count);assert.equal(final.length,group.count);
  const byId=new Map(audit.map(a=>[a.id,a])),finalById=new Map(final.map(a=>[a.id,a]));
  assert.equal(byId.size,group.count);assert.equal(finalById.size,group.count);
  for(const q of questions){
    assert.equal(q.origin,'original');assert.equal(q.verification.status,'passed');
    const a=byId.get(q.id),f=finalById.get(q.id);assert.equal(a?.status,'passed',q.id+' initial check');assert.equal(f?.status,'passed',q.id+' final check');
    if(group.addedBatch)q.addedBatch=group.addedBatch;
    entries.push({id:q.id,status:'passed',reviewType:'逐题程序校验及最终题面独立重解',checkedAt:bank.updatedAt,method:q.verification.method,contentHash:hash(q),evidence:a,finalStemCheck:f});
  }
  bank.papers.push(...papers);bank.questions.push(...questions);
  console.log(group.key+': '+questions.length+' questions independently checked');
}
assert.equal(new Set(bank.questions.map(q=>q.id)).size,bank.questions.length,'duplicate question IDs');
assert.equal(new Set(bank.papers.map(p=>p.id)).size,bank.papers.length,'duplicate paper IDs');
const originals=bank.questions.filter(q=>q.origin==='original'),sourced=bank.questions.filter(q=>q.origin==='sourced');
const coverage=['小学','初中','高中'].map(stage=>{
  const qs=originals.filter(q=>q.stage===stage),families=new Map();
  for(const q of qs){if(!families.has(q.family))families.set(q.family,{family:q.family,grade:q.grade,topics:q.topics,count:0});families.get(q.family).count++;}
  return {stage,originalCount:qs.length,families:[...families.values()],gradeCounts:Object.fromEntries([...new Set(qs.map(q=>q.grade))].map(g=>[g,qs.filter(q=>q.grade===g).length])),difficultyCounts:Object.fromEntries([...new Set(qs.map(q=>q.difficulty))].map(d=>[d,qs.filter(q=>q.difficulty===d).length]))};
});
bank.quality={originalCount:originals.length,sourcedCount:sourced.length,checkedAt:bank.updatedAt,auditUrl:'assets/data/math-audit.json'};
const audit={checkedAt:bank.updatedAt,questionCount:bank.questions.length,originalCount:originals.length,sourcedCount:sourced.length,finalStemRecomputed:originals.length,scope:'原创题逐题程序校验及最终题面独立重解；来源题保留原始题面核对与独立数学复核记录。程序校验与交叉审阅不等同专业教师逐题审定。',coverage,results:entries};
fs.writeFileSync(path.join(root,'assets/js/math-data.js'),'/* Sourced and original practice are explicitly separated. See math-quality.html. */\nwindow.MATH_BANK = '+JSON.stringify(bank)+';\n');
fs.writeFileSync(path.join(root,'assets/data/math-audit.json'),JSON.stringify(audit));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('en-US');
const recent=bank.questions.filter(q=>q.addedBatch===bank.latestBatch.id);
const rows=coverage.map(c=>`<tr><th scope="row">${c.stage}</th><td>${fmt(bank.questions.filter(q=>q.stage===c.stage).length)}</td><td>${fmt(c.originalCount)}</td><td>${c.families.length}</td></tr>`).join('');
const sections=coverage.map(c=>`<details><summary>${c.stage}：${c.families.length} 类题型与年级分布</summary><p>${Object.entries(c.gradeCounts).map(([g,n])=>esc(g)+' '+n+' 题').join('；')}。年级为原创练习编排建议，不代表逐单元对齐某一版教材。</p><div class="math-quality-table"><table><thead><tr><th>题型 / 知识点</th><th>建议年级</th><th>变式数</th></tr></thead><tbody>${c.families.map(f=>`<tr><td>${esc(f.topics.join(' / '))}</td><td>${esc(f.grade)}</td><td>${f.count}</td></tr>`).join('')}</tbody></table></div></details>`).join('');
const html=fs.readFileSync(path.join(root,'math.html'),'utf8');
const header=html.slice(0,html.indexOf('  <main ')).replace('<title>上海数学题库 · 小佑</title>','<title>题库编写与检查说明 · 小佑</title>');
const body=`  <main id="main" class="math-main wrap math-quality">
  <header class="math-heading"><div><h1>题库编写与检查说明</h1><p>本次整理：${esc(bank.updatedAt)} · <a href="math.html">返回题库</a></p></div></header>
  <p>现有 ${fmt(bank.questions.length)} 道题：${sourced.length} 道有出处的真题与公开资料题，${fmt(originals.length)} 道本站原创专项练习。原创题不标为上海真题，不虚构考试年份或学校归属；资料目录不计入题量。</p>
  <table><thead><tr><th>学段</th><th>总题数</th><th>原创练习</th><th>原创题型</th></tr></thead><tbody>${rows}</tbody></table>
  <h2>本次增加了什么</h2>
  <p>本轮新增 ${fmt(recent.length)} 道题：小学、初中、高中各增加 600 道原创练习，共 90 类新专项题型；另录入 12 道上海学校及教研网站公开教学题样。<a href="math.html?recent=1">只练本次新增题目</a>。</p>
  <p>新增原创练习包括小升初的逻辑、计数与应用问题，初联入门和自招衔接的数论、几何与组合计数，以及高中函数、解析几何、概率和证明训练。训练方向为本站建议，不代表招生考试范围或历年原题。</p>
  <p>新增资料题来自<a href="https://lnxx.xhedu.sh.cn/cms/app/info/doc/index.php/25248">龙南小学元角分教案</a>、<a href="https://tpd.xhedu.sh.cn/cms/xhedu/201478.pdf#page=12">《徐汇教育》相似与比例线段作业</a>和<a href="https://tpd.xhedu.sh.cn/cms/app/info/doc/down.php?pAttachId=3357#page=21">西南模范中学三角练习附录</a>。具体页码、题号和出处均随题保留；未标年级的资料保持“年级未标”。</p>
  <h2>每道题检查了什么</h2>
  <ul><li>${fmt(originals.length)} 道原创题均进行生成时校验，以及从最终题干重新读取条件、独立求解和答案比对。方法包括逆运算、回代、精确分数、枚举、几何关系和数学恒等式。题卡展示答案、解析与检查方法。</li><li>最终题面校验不以生成器隐藏参数代替题干；另用隔离副本故意改错答案和关键条件，确认代表性的错误能被检出。证明题检查所用恒等关系或严格推导，有限数值抽样不能代替证明。</li><li>全库检查ID、来源关联、题号、重复题干、答案解析完整性、异常数值、来源性质以及逐题审计摘要。新题型另作交叉审阅。</li><li>来源题按原始网页或PDF核对完整条件并独立求解。回忆版、网传身份及不明确的年份标记保留，核对题面不代表确认某次招生考试或学校归属。</li></ul>
  <p>程序校验与 AI 交叉审阅不等同于专业教师逐题审定，也不保证零错误。解析器按已审阅的题面格式工作，不能保证识别任意文字改写中的错误。修订时保留稳定ID，避免影响收藏。</p>
  <h2>练习覆盖范围</h2>
  <p>同一题型包含条件或数据不同的训练变式，便于专项练习。当前选择可用文字完整描述的题目，不录入缺失配图条件的题目。难度是本站分组，尚未通过学生答题数据校准。</p>
  ${sections}
  <h2>查看或复查记录</h2>
  <p><a href="assets/data/math-audit.json" download>下载逐题检查记录（JSON）</a>包含题目ID、方法、结果、内容摘要和最终题面重解证据。<a href="https://github.com/a532354181-del/a532354181-del.github.io/blob/main/MATH_BANK.md">维护说明与复查方法</a>提供可重跑的完整构建和校验命令。</p>
  <p><a href="math.html?origin=sourced">只看真题与公开资料</a> · <a href="math.html?origin=original">只看原创专项练习</a> · <a href="about.html#contact">反馈题目问题</a></p>
  </main><footer class="site-footer math-footer"><div class="wrap"><div class="footer-bottom"><span>小佑 · 上海数学题库</span><a href="math.html">返回题库</a></div></div></footer>
  <script src="assets/js/data.js?v=icon20261102"></script><script src="assets/js/main.js?v=dafeijing069"></script>
</body></html>\n`;
fs.writeFileSync(path.join(root,'math-quality.html'),header+body);
const validation=spawnSync(process.execPath,[path.join(__dirname,'validate-math-data.cjs')],{cwd:root,encoding:'utf8'});
assert.equal(validation.status,0,validation.stderr+validation.stdout);process.stdout.write(validation.stdout);
console.log(JSON.stringify({questions:bank.questions.length,papers:bank.papers.length,recent:recent.length,evidence:temporary}));

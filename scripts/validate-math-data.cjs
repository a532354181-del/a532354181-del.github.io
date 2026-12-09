// Run from any directory: node scripts/validate-math-data.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/math-data.js'), 'utf8'), sandbox, { timeout: 1000 });
const bank = sandbox.window.MATH_BANK;
assert.ok(bank && Array.isArray(bank.questions) && Array.isArray(bank.papers), '缺少题库或来源数组');
const stages = new Set(['小学', '初中', '高中']);
const papers = new Map();
for (const paper of bank.papers) {
  assert.ok(paper.id && !papers.has(paper.id), `来源ID重复或缺失: ${paper.id}`);
  assert.ok(stages.has(paper.stage), `无效学段: ${paper.id}`);
  assert.ok(paper.title && paper.publisher && paper.kind && paper.note, `来源元数据不完整: ${paper.id}`);
  assert.ok(['https:', 'http:'].includes(new URL(paper.url).protocol), `无效来源URL: ${paper.id}`);
  assert.ok(paper.year === null || (Number.isInteger(paper.year) && paper.year >= 1900), `无效年份: ${paper.id}`);
  papers.set(paper.id, paper);
}
const ids = new Set();
const locators = new Set();
const stems = new Map();
const families = new Map();
for (const q of bank.questions) {
  assert.ok(q.id && !ids.has(q.id), `题目ID重复或缺失: ${q.id}`);
  ids.add(q.id);
  const paper = papers.get(q.paperId);
  assert.ok(paper, `题目来源不存在: ${q.id}`);
  assert.equal(q.stage, paper.stage, `学段与来源不一致: ${q.id}`);
  assert.equal(q.year, paper.year, `年份与来源不一致: ${q.id}`);
  assert.ok(q.number && q.grade && q.stem && q.answer && q.sourceNote, `题目字段不完整: ${q.id}`);
  assert.ok(q.verified === true, `未核验题目不可混入公开题库: ${q.id}`);
  assert.ok(['sourced','original'].includes(q.origin), `未标明题目来源性质: ${q.id}`);
  assert.ok(Array.isArray(q.analysis) && q.analysis.length && q.analysis.every(x=>typeof x==='string'&&x.trim()), `缺少可显示的逐步解析: ${q.id}`);
  assert.ok(Array.isArray(q.topics) && q.topics.length && q.topics.every(x=>typeof x==='string'&&x.trim()) && Array.isArray(q.options) && q.options.every(x=>typeof x==='string'&&x.trim()), `缺少解析/标签: ${q.id}`);
  if(q.sourceUrl)assert.ok(['https:','http:'].includes(new URL(q.sourceUrl).protocol),`题目定位链接无效: ${q.id}`);
  assert.ok(!/NaN|undefined|Infinity|\[object Object\]|0\.30000000000000004/.test([q.stem,q.answer,...q.analysis].join(' ')), `无效渲染内容: ${q.id}`);
  const normalizedStem = q.stem.normalize('NFKC').replace(/[\s，。；：、,.;:]/g,'');
  assert.ok(!stems.has(normalizedStem), `题干重复: ${q.id} / ${stems.get(normalizedStem)}`);
  stems.set(normalizedStem,q.id);
  if (q.origin === 'original') {
    assert.equal(paper.kind, '本站原创', `原创性质未标明: ${q.id}`);
    assert.equal(paper.examType, '原创专项练习', `原创题不得混入真题类别: ${q.id}`);
    assert.equal(q.year, null, `原创题不得伪造考试年份: ${q.id}`);
    assert.ok(q.family && ['基础','提高','拓展'].includes(q.difficulty), `原创题型与难度缺失: ${q.id}`);
    assert.ok(q.verification && q.verification.status === 'passed' && q.verification.method && q.verification.checkedAt, `逐题检查记录缺失: ${q.id}`);
    const key=q.stage+':'+q.family;
    families.set(key,(families.get(key)||0)+1);
  }
  const locator = q.paperId + ':' + q.number;
  assert.ok(!locators.has(locator), `原题重复: ${locator}`);
  locators.add(locator);
}
for (const stage of stages) assert.ok(bank.questions.some(q => q.stage === stage), `没有${stage}题目`);
if (bank.questions.some(q=>q.origin==='original')) {
  for (const stage of stages) {
    assert.ok(bank.questions.filter(q=>q.stage===stage).length>=1000, `${stage}不足1000题`);
    assert.ok([...families.keys()].filter(key=>key.startsWith(stage+':')).length>=40, `${stage}实质题型少于40类`);
  }
  for (const [family,count] of families) assert.ok(count<=25, `单一题型变式超过25题: ${family}`);
  const audit=JSON.parse(fs.readFileSync(path.join(root,'assets/data/math-audit.json'),'utf8'));
  const auditById=new Map(audit.results.map(a=>[a.id,a]));
  assert.equal(audit.questionCount,bank.questions.length,'审计题目总数与题库不符');
  assert.equal(audit.originalCount,bank.questions.filter(q=>q.origin==='original').length,'审计原创题量与题库不符');
  assert.equal(audit.sourcedCount,bank.questions.filter(q=>q.origin==='sourced').length,'审计来源题量与题库不符');
  assert.equal(audit.finalStemRecomputed,audit.originalCount,'最终题面重解未覆盖全部原创题');
  assert.equal(audit.results.length,bank.questions.length,'公开审计记录数量不匹配');
  assert.equal(auditById.size,bank.questions.length,'公开审计记录ID重复');
  for (const q of bank.questions) {
    const item=auditById.get(q.id);
    assert.ok(item && item.status==='passed',`缺少通过的审计记录: ${q.id}`);
    const hash=crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
    assert.equal(item.contentHash,hash,`发布题目与审计摘要不一致: ${q.id}`);
    if(q.origin==='original') assert.ok(item.finalStemCheck && item.finalStemCheck.id===q.id && item.finalStemCheck.status==='passed',`缺少最终题面重解记录: ${q.id}`);
  }
}
console.log(`题库数据检查通过：${bank.questions.length}道题，${bank.papers.length}个资料与专题条目；逐题审计摘要一致。`);
console.log([...stages].map(stage => `${stage}: ${bank.questions.filter(q => q.stage === stage).length}`).join(' / '));

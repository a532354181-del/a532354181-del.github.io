// Run from any directory: node scripts/validate-math-data.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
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
for (const q of bank.questions) {
  assert.ok(q.id && !ids.has(q.id), `题目ID重复或缺失: ${q.id}`);
  ids.add(q.id);
  const paper = papers.get(q.paperId);
  assert.ok(paper, `题目来源不存在: ${q.id}`);
  assert.equal(q.stage, paper.stage, `学段与来源不一致: ${q.id}`);
  assert.equal(q.year, paper.year, `年份与来源不一致: ${q.id}`);
  assert.ok(q.number && q.grade && q.stem && q.answer && q.sourceNote, `题目字段不完整: ${q.id}`);
  assert.ok(q.verified === true, `未核验题目不可混入公开题库: ${q.id}`);
  assert.ok(q.analysis.length && q.topics.length && Array.isArray(q.options), `缺少解析/标签: ${q.id}`);
  const locator = q.paperId + ':' + q.number;
  assert.ok(!locators.has(locator), `原题重复: ${locator}`);
  locators.add(locator);
}
for (const stage of stages) assert.ok(bank.questions.some(q => q.stage === stage), `没有${stage}题目`);
console.log(`题库数据检查通过：${bank.questions.length}道题，${bank.papers.length}个来源。`);
console.log([...stages].map(stage => `${stage}: ${bank.questions.filter(q => q.stage === stage).length}`).join(' / '));

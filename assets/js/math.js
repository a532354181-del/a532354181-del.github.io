/* Local, static mathematics bank. No account, remote requests or third-party runtime. */
(function () {
  "use strict";

  var STORAGE_KEY = "xiaoyou.math.records.v1";
  var STAGES = ["小学", "初中", "高中"];
  var PAGE_SIZE = 20;
  function pageNumber(value) { var n = Number(value); return Number.isSafeInteger(n) && n > 0 ? Math.min(n, 100000) : 1; }
  var $ = function (selector) { return document.querySelector(selector); };
  var $$ = function (selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); };
  var text = function (value) { return typeof value === "string" || typeof value === "number" ? String(value) : ""; };
  var esc = function (value) {
    return text(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safeUrl(value) {
    try {
      var url = new URL(text(value));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) { return ""; }
  }
  function strings(value) { return Array.isArray(value) ? value.map(text).filter(Boolean) : []; }
  function unique(values) { return Array.from(new Set(values)); }
  function normalizedYear(value) { return Number.isInteger(value) && value >= 1900 && value <= 2200 ? value : null; }

  function init() {
    if (!$("#math-filters")) return;
    var raw = window.MATH_BANK;
    var loaded = !!raw && Array.isArray(raw.papers) && Array.isArray(raw.questions);
    var seenPapers = new Set();
    var seenQuestions = new Set();
    var papers = ((loaded && raw.papers) || []).filter(function (p) {
      if (!p || !text(p.id) || !text(p.title) || STAGES.indexOf(p.stage) < 0 || seenPapers.has(text(p.id))) return false;
      seenPapers.add(text(p.id));
      return true;
    }).map(function (p) {
      return { id: text(p.id), title: text(p.title), stage: p.stage, year: normalizedYear(p.year), district: text(p.district), examType: text(p.examType), publisher: text(p.publisher), url: safeUrl(p.url), kind: text(p.kind), note: text(p.note), publishedAt: text(p.publishedAt), origin: p.kind === "本站原创" ? "original" : "sourced" };
    });
    var paperMap = new Map(papers.map(function (p) { return [p.id, p]; }));
    var questions = ((loaded && raw.questions) || []).filter(function (q) {
      if (!q || !text(q.id) || !text(q.stem) || STAGES.indexOf(q.stage) < 0 || seenQuestions.has(text(q.id))) return false;
      seenQuestions.add(text(q.id));
      return true;
    }).map(function (q) {
      // All content is rendered as escaped text. Optional markup fields are intentionally ignored.
      return { id: text(q.id), paperId: text(q.paperId), number: text(q.number), stage: q.stage, grade: text(q.grade), year: normalizedYear(q.year), type: text(q.type), topics: strings(q.topics), stem: text(q.stem), options: strings(q.options), answer: text(q.answer), analysis: strings(q.analysis), sourceNote: text(q.sourceNote), sourceUrl: safeUrl(q.sourceUrl), verified: q.verified === true, origin: q.origin === "original" ? "original" : "sourced", difficulty: text(q.difficulty), family: text(q.family), practiceTrack: text(q.practiceTrack), addedBatch: text(q.addedBatch), verification: q.verification && q.verification.status === "passed" ? text(q.verification.method) : "" };
    });
    var latestBatch = raw && raw.latestBatch ? text(raw.latestBatch.id) : "";
    var knownIds = new Set(questions.map(function (q) { return q.id; }));
    var paperCounts = new Map();
    questions.forEach(function (q) { paperCounts.set(q.paperId, (paperCounts.get(q.paperId) || 0) + 1); });
    var state = readUrl();
    var records = readRecords();
    var visibleQuestions = [];
    var pageQuestions = [];
    var lastFilterKey = "";
    var searchTimer;

    function readUrl() {
      var params = new URLSearchParams(window.location.search);
      return {
        view: params.get("view") === "papers" ? "papers" : "questions",
        stage: STAGES.indexOf(params.get("stage")) >= 0 ? params.get("stage") : "",
        q: (params.get("q") || "").slice(0, 120), year: params.get("year") || "",
        topic: params.get("topic") || "", type: params.get("type") || "",
        grade: params.get("grade") || "", category: params.get("category") || "",
        origin: ["original", "sourced"].includes(params.get("origin")) ? params.get("origin") : "", difficulty: params.get("difficulty") || "", page: pageNumber(params.get("page")),
        recent: params.get("recent") === "1", favorite: params.get("favorite") === "1", mistake: params.get("mistake") === "1",
        paper: paperMap.has(params.get("paper")) ? params.get("paper") : ""
      };
    }

    function syncUrl() {
      var url = new URL(window.location.href);
      ["view", "stage", "q", "year", "topic", "type", "grade", "category", "origin", "difficulty", "page", "recent", "favorite", "mistake", "paper"].forEach(function (key) { url.searchParams.delete(key); });
      if (state.view === "papers") url.searchParams.set("view", "papers");
      ["stage", "q", "year", "topic", "type", "grade", "category", "origin", "difficulty", "paper"].forEach(function (key) { if (state[key]) url.searchParams.set(key, state[key]); });
      if (state.view === "questions" && state.page > 1) url.searchParams.set("page", String(state.page));
      if (state.recent) url.searchParams.set("recent", "1");
      if (state.favorite) url.searchParams.set("favorite", "1");
      if (state.mistake) url.searchParams.set("mistake", "1");
      try { window.history.replaceState(null, "", url.href); } catch (error) { /* Browsing from a local file may restrict history. */ }
    }

    function storageNotice(message) {
      var notice = $("#math-storage-notice");
      notice.textContent = message;
      notice.hidden = !message;
    }

    function readRecords() {
      try {
        var stored = window.localStorage.getItem(STORAGE_KEY);
        if (!stored) return { favorites: new Set(), mistakes: new Set() };
        var parsed = JSON.parse(stored);
        if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.favorites) || !Array.isArray(parsed.mistakes)) throw new Error("Invalid local records");
        return { favorites: new Set(parsed.favorites.filter(function (id) { return typeof id === "string" && knownIds.has(id); })), mistakes: new Set(parsed.mistakes.filter(function (id) { return typeof id === "string" && knownIds.has(id); })) };
      } catch (error) {
        storageNotice("本地记录无法读取，已暂时忽略。你可以继续练习，重新标记后会尝试保存。");
        return { favorites: new Set(), mistakes: new Set() };
      }
    }

    function saveRecords() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, favorites: Array.from(records.favorites), mistakes: Array.from(records.mistakes) }));
        storageNotice("");
      } catch (error) {
        storageNotice("浏览器未能保存记录；当前标记仅在本次页面中保留，刷新后可能丢失。");
      }
    }

    function optionList(selector, values, allLabel, key) {
      var node = $(selector);
      node.innerHTML = '<option value="">' + esc(allLabel) + '</option>' + values.map(function (value) { return '<option value="' + esc(value) + '">' + esc(value) + '</option>'; }).join("");
      if (values.indexOf(state[key]) < 0) state[key] = "";
      node.value = state[key];
    }

    function updateFilterChoices() {
      var stageQuestions = questions.filter(function (q) { return (!state.stage || q.stage === state.stage) && (!state.origin || q.origin === state.origin); });
      var stagePapers = papers.filter(function (p) { return (!state.stage || p.stage === state.stage) && (!state.origin || p.origin === state.origin); });
      var base = state.view === "questions" ? stageQuestions : stagePapers;
      optionList("#math-difficulty", ["基础", "提高", "拓展"].filter(function (d) { return stageQuestions.some(function (q) { return q.difficulty === d; }); }), "全部难度", "difficulty");
      optionList("#math-category", unique(stagePapers.map(function (p) { return p.examType; }).filter(Boolean)), "全部类别", "category");
      var gradeOrder = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级", "小升初", "七年级", "八年级", "九年级", "初升高", "高一", "高二", "高三"];
      optionList("#math-grade", unique(stageQuestions.map(function (q) { return q.grade; }).filter(Boolean)).sort(function (a, b) { return gradeOrder.indexOf(a) - gradeOrder.indexOf(b); }), "全部年级", "grade");
      optionList("#math-year", unique(base.map(function (item) { return item.year === null ? "" : String(item.year); }).filter(Boolean)).sort(function (a, b) { return Number(b) - Number(a); }), "全部年份", "year");
      optionList("#math-topic", unique(stageQuestions.reduce(function (all, q) { return all.concat(q.topics); }, [])).sort(function (a, b) { return a.localeCompare(b, "zh-CN"); }), "全部知识点", "topic");
      optionList("#math-type", unique(stageQuestions.map(function (q) { return q.type; }).filter(Boolean)), "全部题型", "type");
    }

    function syncControls() {
      $("#math-origin").value = state.origin;
      $("#math-search").value = state.q;
      $("#math-recent").checked = state.recent;
      $("#math-favorite").checked = state.favorite;
      $("#math-mistake").checked = state.mistake;
      updateFilterChoices();
    }

    function questionMatches(q) {
      var paper = paperMap.get(q.paperId);
      var haystack = [q.stem, q.type, q.stage, q.grade, q.topics.join(" "), q.practiceTrack, paper && paper.title, paper && paper.district, paper && paper.examType].join(" ").toLocaleLowerCase();
      return (!state.recent || (latestBatch && q.addedBatch === latestBatch)) && (!state.origin || q.origin === state.origin) && (!state.difficulty || q.difficulty === state.difficulty) && (!state.stage || q.stage === state.stage) && (!state.grade || q.grade === state.grade) && (!state.category || (paper && paper.examType === state.category)) && (!state.year || String(q.year) === state.year) && (!state.topic || q.topics.indexOf(state.topic) >= 0) && (!state.type || q.type === state.type) && (!state.paper || q.paperId === state.paper) && (!state.favorite || records.favorites.has(q.id)) && (!state.mistake || records.mistakes.has(q.id)) && (!state.q.trim() || haystack.includes(state.q.trim().toLocaleLowerCase()));
    }

    function paperMatches(p) {
      var haystack = [p.title, p.stage, p.district, p.publisher, p.examType, p.kind, p.note].join(" ").toLocaleLowerCase();
      return (!state.origin || p.origin === state.origin) && (!state.stage || p.stage === state.stage) && (!state.category || p.examType === state.category) && (!state.year || String(p.year) === state.year) && (!state.q.trim() || haystack.includes(state.q.trim().toLocaleLowerCase()));
    }

    function markButton(q, kind) {
      var active = records[kind].has(q.id);
      var favorite = kind === "favorites";
      var label = favorite ? (active ? "已收藏" : "收藏") : (active ? "已标错题" : "标记错题");
      var path = favorite ? '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9Z"/>' : '<path d="M5 21V3m0 1c5-3 9 3 14 0v11c-5 3-9-3-14 0"/>';
      return '<button type="button" class="math-mark" data-mark="' + kind + '" data-id="' + esc(q.id) + '" aria-pressed="' + active + '" aria-label="' + esc((active ? "取消" : "添加") + (favorite ? "收藏" : "错题标记") + "：" + questionNumber(q)) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>' + label + '</button>';
    }

    function originalNumber(q) { return /^\d+$/.test(q.number) ? "第 " + q.number + " 题" : " · " + (q.number || "题号待补充"); }
    function questionNumber(q) { return (q.origin === "original" ? "练习" : "原卷") + originalNumber(q); }
    function optionsHtml(q) { return q.options.length ? '<ul class="math-options">' + q.options.map(function (option) { return '<li>' + esc(option) + '</li>'; }).join("") + '</ul>' : ""; }
    function analysisHtml(q) { return q.analysis.length ? q.analysis.map(function (step) { return '<p>' + esc(step) + '</p>'; }).join("") : '<p>解析暂未整理，请查看原卷或原始资料。</p>'; }
    function sourceHtml(q) {
      var p = paperMap.get(q.paperId);
      return '<div class="math-source"><span>出处</span>' + (p ? ((q.sourceUrl || p.url) ? '<a href="' + esc(q.sourceUrl || p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.title) + '</a>' : '<span>' + esc(p.title) + '</span>') : '<span>出处尚未登记</span>') + '<span>' + esc(questionNumber(q)) + '</span>' + (q.sourceNote ? '<span class="math-source-note">' + esc(q.sourceNote) + '</span>' : "") + '</div>';
    }

    function questionHtml(q) {
      var sourcePaper = paperMap.get(q.paperId);
      var meta = [q.stage, q.grade, q.year, q.type, q.difficulty, q.practiceTrack, sourcePaper && sourcePaper.examType, sourcePaper && sourcePaper.kind].filter(Boolean);
      return '<article class="math-question"><div class="math-question-top"><div><div class="math-question-meta">' + meta.map(function (v) { return '<span>' + esc(v) + '</span>'; }).join("") + (q.verified ? '<span class="math-verified">' + (q.origin === 'original' ? '逐题程序校验' : '题面与答案已核对') + '</span>' : '<span>待核对</span>') + '</div><h3 class="math-question-number">' + esc(questionNumber(q)) + '</h3></div><div class="math-question-actions">' + markButton(q, "favorites") + markButton(q, "mistakes") + '</div></div><div class="math-question-content"><p class="math-stem">' + esc(q.stem) + '</p>' + optionsHtml(q) + (q.topics.length ? '<div class="math-topics">' + q.topics.map(function (topic) { return '<span class="math-topic">' + esc(topic) + '</span>'; }).join("") + '</div>' : "") + sourceHtml(q) + '</div><details class="math-solution" data-solution="' + esc(q.id) + '"><summary>查看答案与解析</summary><div class="math-solution-body"><p class="math-solution-label">答案</p><p class="math-answer-value">' + esc(q.answer || "答案暂未整理，请核对原始资料。") + '</p><p class="math-solution-label">解析</p><div class="math-analysis">' + analysisHtml(q) + '</div>' + (q.verification ? '<p class="math-verification-note">本题校验：' + esc(q.verification) + '。<a href="math-quality.html">查看检查说明</a></p>' : '') + '</div></details></article>';
    }

    function paperHtml(p) {
      var count = paperCounts.get(p.id) || 0;
      return '<article class="math-paper"><div class="math-paper-year">' + (p.year ? esc(p.year) : '<small>未标年份</small>') + '<small>' + esc(p.stage) + '</small></div><div><h3>' + esc(p.title) + '</h3><div class="math-paper-meta"><span class="math-paper-kind">' + esc(p.kind || "资料") + '</span>' + [p.examType, p.district, p.publisher, p.publishedAt && "发布于 " + p.publishedAt].filter(Boolean).map(function (v) { return '<span>' + esc(v) + '</span>'; }).join("") + '</div>' + (p.note ? '<p class="math-paper-note">' + esc(p.note) + '</p>' : "") + '<div class="math-paper-actions">' + (p.url ? '<a class="math-paper-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + (p.origin === 'original' ? '查看编写与检查说明' : '查看原始资料') + '</a>' : '<span class="math-paper-unentered">原始链接待补充</span>') + (count ? '<button type="button" class="math-paper-question-link" data-open-paper="' + esc(p.id) + '">练习已录入的 ' + count + ' 道题</button>' : '<span class="math-paper-unentered">仅资料参考 · 未计入题数</span>') + '</div></div></article>';
    }

    function renderEmpty(count) {
      var box = $("#math-empty");
      box.hidden = count > 0;
      if (count) return;
      if (!loaded) {
        box.innerHTML = '<h3>题库数据未能载入</h3><p>请刷新页面重试。若仍然无法载入，请通过页面底部的联系方式反馈。</p><button type="button" data-reload>重新载入</button>';
        return;
      }
      var stageCount = questions.filter(function (q) { var p = paperMap.get(q.paperId); return (!state.origin || q.origin === state.origin) && (!state.stage || q.stage === state.stage) && (!state.category || (p && p.examType === state.category)); }).length;
      var stagePaperCount = papers.filter(function (p) { return (!state.origin || p.origin === state.origin) && (!state.stage || p.stage === state.stage) && (!state.category || p.examType === state.category); }).length;
      var noStageQuestions = state.view === "questions" && !stageCount;
      var title = noStageQuestions ? (state.category || state.stage || "当前") + "：暂无已录入题目" : "没有符合条件的" + (state.view === "papers" ? "资料" : "题目");
      var explanation = noStageQuestions ? (stagePaperCount ? "当前范围已收录 " + stagePaperCount + " 份参考资料。请查看来源页中的访问条件与核验说明，资料条目不计为练习题。" : "当前范围的题目和资料仍在整理中，可以查看其他类别。") : (state.favorite && state.mistake && state.view === "questions" ? "同时勾选时，只显示既已收藏又已标记为错题的题目。试试取消其中一个条件。" : "试试减少筛选条件，或换一个关键词。当前没有匹配内容。");
      box.innerHTML = '<h3>' + esc(title) + '</h3><p>' + esc(explanation) + '</p><button type="button" data-clear>清除筛选</button>' + (state.view === "questions" ? '<button type="button" data-show-sources>查看试卷与来源</button>' : "");
    }

    function renderPagination() {
      var count = visibleQuestions.length;
      var pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
      var nav = $("#math-pagination");
      nav.hidden = state.view !== "questions" || !count;
      $("#math-page-status").textContent = "第 " + state.page + " / " + pages + " 页 · 显示 " + ((state.page - 1) * PAGE_SIZE + 1) + "–" + Math.min(state.page * PAGE_SIZE, count) + " 题";
      $("#math-page-prev").disabled = state.page <= 1;
      $("#math-page-next").disabled = state.page >= pages;
      $("#math-page-input").max = String(pages);
      $("#math-page-input").value = String(state.page);
    }

    function updatePrintControls() {
      var tooMany = $("#math-print-range").value === "all" && visibleQuestions.length > 200;
      $("#math-print").disabled = state.view !== "questions" || !visibleQuestions.length || tooMany;
      $("#math-print-hint").hidden = !tooMany || state.view !== "questions";
    }

    function render() {
      var openSolutions = new Set($$("[data-solution][open]").map(function (node) { return node.dataset.solution; }));
      var isQuestions = state.view === "questions";
      var filterKey = JSON.stringify([state.view, state.stage, state.origin, state.difficulty, state.q, state.year, state.topic, state.type, state.grade, state.category, state.paper, state.recent, state.favorite, state.mistake]);
      if (lastFilterKey && lastFilterKey !== filterKey) state.page = 1;
      lastFilterKey = filterKey;
      visibleQuestions = questions.filter(questionMatches);
      var visiblePapers = papers.filter(paperMatches);
      state.page = Math.min(pageNumber(state.page), Math.max(1, Math.ceil(visibleQuestions.length / PAGE_SIZE)));
      pageQuestions = visibleQuestions.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
      $("#question-total").textContent = String(questions.length);
      $("#paper-total").textContent = String(papers.length);
      $("#recent-count").textContent = String(questions.filter(function (q) { return latestBatch && q.addedBatch === latestBatch; }).length);
      $("#favorite-count").textContent = String(records.favorites.size);
      $("#mistake-count").textContent = String(records.mistakes.size);
      $$("[data-view]").forEach(function (button) {
        var selected = button.dataset.view === state.view;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      $$("[data-stage]").forEach(function (button) {
        var stage = button.dataset.stage;
        button.setAttribute("aria-pressed", String(stage === state.stage));
        button.querySelector("span").textContent = String((isQuestions ? questions : papers).filter(function (entry) { return !stage || entry.stage === stage; }).length);
      });
      $("#math-question-filters").hidden = !isQuestions;
      $("#math-print-controls").hidden = !isQuestions;
      $("#panel-questions").hidden = !isQuestions;
      $("#panel-papers").hidden = isQuestions;
      $("#math-results-heading").textContent = isQuestions ? "题目练习" : "资料与原创专题";
      $("#math-result-count").textContent = isQuestions ? "找到 " + visibleQuestions.length + " 道题 / 共录入 " + questions.length + " 道" : "找到 " + visiblePapers.length + " 份资料 / 共收录 " + papers.length + " 份";
      updatePrintControls();
      renderPagination();
      $("#math-question-list").innerHTML = isQuestions ? pageQuestions.map(questionHtml).join("") : "";
      $$("[data-solution]").forEach(function (node) { node.open = openSolutions.has(node.dataset.solution); });
      $("#math-paper-list").innerHTML = isQuestions ? "" : visiblePapers.map(paperHtml).join("");
      var activePaper = paperMap.get(state.paper);
      $("#math-active-paper").hidden = !isQuestions || !activePaper;
      $("#math-active-paper").innerHTML = activePaper ? '<span>当前试卷：' + esc(activePaper.title) + '</span><button type="button" data-clear-paper>取消限定</button>' : "";
      renderEmpty(isQuestions ? visibleQuestions.length : visiblePapers.length);
      syncUrl();
    }

    function clearFilters() {
      state = { view: state.view, stage: "", q: "", year: "", topic: "", type: "", grade: "", category: "", origin: "", difficulty: "", page: 1, recent: false, favorite: false, mistake: false, paper: "" };
      syncControls();
      render();
    }

    function changeView(view, focus) {
      state.view = view;
      updateFilterChoices();
      render();
      if (focus) $("#tab-" + view).focus();
    }

    function renderPrint() {
      visibleQuestions = questions.filter(questionMatches);
      var includeAnswers = $("#math-print-answers").checked;
      var printQuestions = $("#math-print-range").value === "all" && visibleQuestions.length <= 200 ? visibleQuestions : pageQuestions;
      var filters = [state.stage || "全部学段", state.grade, state.category, state.difficulty, state.origin === "original" ? "原创专项练习" : state.origin === "sourced" ? "真题与公开资料" : "", $("#math-print-range").value === "all" && visibleQuestions.length <= 200 ? "全部筛选结果" : "第 " + state.page + " 页", state.year && state.year + " 年", state.topic, state.type, state.q && "关键词：" + state.q, state.recent && "本次新增", state.favorite && "已收藏", state.mistake && "错题", state.paper && paperMap.get(state.paper).title].filter(Boolean);
      $("#math-print-area").innerHTML = '<h1>上海数学练习</h1><p class="math-print-meta">' + esc(filters.join(" / ")) + '<br>共 ' + printQuestions.length + ' 道题' + (includeAnswers ? ' · 含答案与解析' : ' · 不含答案') + '</p>' + printQuestions.map(function (q, index) {
        var p = paperMap.get(q.paperId);
        var printSourceUrl = q.sourceUrl || (p && p.url);
        return '<article class="math-print-question"><h2>' + (index + 1) + '. ' + esc([q.stage, q.year, q.type].filter(Boolean).join(" / ")) + '</h2><p class="math-stem">' + esc(q.stem) + '</p>' + optionsHtml(q) + '<p class="math-print-source">出处：' + esc(p ? p.title : "尚未登记") + '，' + esc(questionNumber(q)) + (printSourceUrl ? '<br>' + esc(printSourceUrl) : "") + '</p>' + (includeAnswers ? '<div class="math-print-solution"><h3>答案</h3><p class="math-answer-value">' + esc(q.answer || "暂未整理") + '</p><h3>解析</h3><div class="math-analysis">' + analysisHtml(q) + '</div></div>' : '<div class="math-print-space"></div>') + '</article>';
      }).join("");
    }

    var originalCount = questions.filter(function (q) { return q.origin === "original"; }).length;
    $("#math-collection").innerHTML = '<strong>' + questions.length + ' 道题目</strong><br>真题与公开资料题 ' + (questions.length - originalCount) + ' · 原创练习 ' + originalCount + '<br>' + (loaded && text(raw.updatedAt) ? '最近整理 ' + esc(raw.updatedAt) : '数据尚未载入');
    $("#math-filters").addEventListener("submit", function (event) { event.preventDefault(); clearTimeout(searchTimer); state.q = $("#math-search").value; state.page = 1; render(); });
    $("#math-search").addEventListener("input", function () { state.q = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(render, 160); });
    ["year", "topic", "type", "grade", "category", "difficulty"].forEach(function (key) { $("#math-" + key).addEventListener("change", function () { state[key] = this.value; render(); }); });
    ["recent", "favorite", "mistake"].forEach(function (key) { $("#math-" + key).addEventListener("change", function () { state[key] = this.checked; render(); }); });
    $("#math-origin").addEventListener("change", function () { state.origin = this.value; state.paper = ""; updateFilterChoices(); render(); });
    $("#math-print-range").addEventListener("change", updatePrintControls);
    $("#math-reset").addEventListener("click", clearFilters);
    $("#math-stages").addEventListener("click", function (event) {
      var button = event.target.closest("[data-stage]");
      if (!button) return;
      state.stage = button.dataset.stage;
      state.paper = "";
      updateFilterChoices();
      render();
    });
    $(".math-view-tabs").addEventListener("click", function (event) { var button = event.target.closest("[data-view]"); if (button) changeView(button.dataset.view, false); });
    $(".math-view-tabs").addEventListener("keydown", function (event) {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(event.key) < 0) return;
      event.preventDefault();
      changeView(event.key === "Home" ? "questions" : event.key === "End" ? "papers" : state.view === "questions" ? "papers" : "questions", true);
    });
    $(".math-results").addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-mark")) {
        var id = button.dataset.id;
        var kind = button.dataset.mark;
        if (!knownIds.has(id) || ["favorites", "mistakes"].indexOf(kind) < 0) return;
        if (records[kind].has(id)) records[kind].delete(id); else records[kind].add(id);
        saveRecords();
        render();
        var replacement = $$("[data-mark]").find(function (node) { return node.dataset.id === id && node.dataset.mark === kind; });
        if (replacement) replacement.focus(); else $("#panel-questions").focus();
      }
      if (button.hasAttribute("data-open-paper")) {
        var p = paperMap.get(button.dataset.openPaper);
        if (!p) return;
        state = { view: "questions", stage: p.stage, q: "", year: "", topic: "", type: "", grade: "", category: "", origin: p.origin, difficulty: "", page: 1, recent: false, favorite: false, mistake: false, paper: p.id };
        syncControls(); render(); $("#tab-questions").focus();
      }
      if (button.hasAttribute("data-clear")) { clearFilters(); $("#math-search").focus(); }
      if (button.hasAttribute("data-show-sources")) { state.q = ""; state.year = ""; $("#math-search").value = ""; changeView("papers", true); }
      if (button.hasAttribute("data-clear-paper")) { state.paper = ""; state.page = 1; render(); $("#panel-questions").focus(); }
      if (button.hasAttribute("data-reload")) window.location.reload();
    });
    $("#math-pagination").addEventListener("click", function (event) {
      var button = event.target.closest("button[data-page-step]");
      if (!button || button.disabled) return;
      state.page += Number(button.dataset.pageStep); render();
      $("#panel-questions").focus(); $("#math-results-heading").scrollIntoView({ block: "start" });
    });
    $("#math-page-jump").addEventListener("submit", function (event) {
      event.preventDefault(); state.page = pageNumber($("#math-page-input").value); render();
      $("#panel-questions").focus(); $("#math-results-heading").scrollIntoView({ block: "start" });
    });
    $("#math-print").addEventListener("click", function () { clearTimeout(searchTimer); render(); if (!visibleQuestions.length || $("#math-print").disabled) return; renderPrint(); window.print(); });
    window.addEventListener("beforeprint", function () { clearTimeout(searchTimer); render(); renderPrint(); });
    window.addEventListener("afterprint", function () { $("#math-print-area").innerHTML = ""; });
    window.addEventListener("popstate", function () { state = readUrl(); lastFilterKey = ""; syncControls(); render(); });
    window.addEventListener("storage", function (event) { if (event.key === STORAGE_KEY || event.key === null) { records = readRecords(); render(); } });
    syncControls();
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

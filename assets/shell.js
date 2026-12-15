/* FinUU · НИУ ВШЭ — Unified 2-Zone LMS Shell, FinuchLMS State API, Glossary & FX */
(function () {
  'use strict';

  var THEME_KEY = 'finuch-theme';
  var LMS_KEY = 'finuch-lms-v1';
  var VALID_TOPICS = ['1', '2.1', '2.2', '2.3', '3', '4', '5', '6', '7'];
  var VALID_GOALS = { order: true, kr1: true, exam: true };
  var TOOL_PAGES = {
    'exam.html': {
      title: 'Экзамен на бланке',
      ctx: '10 печатных листов · 100 б. · с нуля и 120 мин'
    },
    'simulator.html': {
      title: 'Симулятор учета',
      ctx: 'Модули М1–М5 · Дт/Кт, ОСВ, CVP и БДДС'
    },
    'trainer.html': {
      title: 'Тренажер',
      ctx: '16 задач, карточки и экзамен 80 б.'
    },
    'prokachka.html': {
      title: 'Прокачка по темам',
      ctx: 'Квизы по темам 1–7 · до 3 звезд'
    },
    'cvm.html': {
      title: 'Деловая игра ЦВМ',
      ctx: '10 шагов · до 4 баллов в оценку ВШЭ'
    }
  };

  var TOPIC_META = {
    '1':   { num: 'Тема 1',   short: 'Основы учета' },
    '2.1': { num: 'Тема 2.1', short: 'Внеоборотные активы' },
    '2.2': { num: 'Тема 2.2', short: 'Оборотные активы' },
    '2.3': { num: 'Тема 2.3', short: 'Обязательства и капитал' },
    '3':   { num: 'Тема 3',   short: 'Анализ БФО и ОДДС' },
    '4':   { num: 'Тема 4',   short: 'План счетов и ОСВ' },
    '5':   { num: 'Тема 5',   short: 'Затраты и ОПР' },
    '6':   { num: 'Тема 6',   short: 'CVP, Директ и ABC' },
    '7':   { num: 'Тема 7',   short: 'Бюджеты и отклонения' }
  };

  var root = document.documentElement;

  /* ===================== THEME MANAGEMENT ===================== */
  function systemTheme() {
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function getStoredTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      return (t === 'light' || t === 'dark') ? t : null;
    } catch (e) { return null; }
  }
  function activeTheme() {
    var attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return getStoredTheme() || 'light';
  }
  function applyTheme(t, persist) {
    if (t !== 'light' && t !== 'dark') t = 'light';
    root.setAttribute('data-theme', t);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    }
    syncThemeButtons();
  }
  function toggleTheme() {
    applyTheme(activeTheme() === 'dark' ? 'light' : 'dark', true);
  }

  var initialTheme = getStoredTheme() || 'light';
  root.setAttribute('data-theme', initialTheme);

  /* ===================== URL & EMBED HELPERS ===================== */
  function getSearchParams() {
    try {
      return new URLSearchParams(location.search || '');
    } catch (e) {
      return {
        get: function () { return null; },
        has: function () { return false; }
      };
    }
  }

  function isEmbedMode() {
    return getSearchParams().get('embed') === '1';
  }

  function withEmbed(url) {
    if (!url || !isEmbedMode()) return url;
    var str = String(url);
    if (/^(https?:|mailto:|tel:|javascript:|#)/i.test(str)) return str;
    var hashIdx = str.indexOf('#');
    var hash = hashIdx >= 0 ? str.slice(hashIdx) : '';
    var base = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
    var qIdx = base.indexOf('?');
    var path = qIdx >= 0 ? base.slice(0, qIdx) : base;
    var query = qIdx >= 0 ? base.slice(qIdx + 1) : '';
    var params;
    try {
      params = new URLSearchParams(query);
      params.set('embed', '1');
      var qs = params.toString();
      return path + (qs ? '?' + qs : '') + hash;
    } catch (e) {
      if (/(^|&)embed=1(&|$)/.test(query)) return str;
      return path + '?' + (query ? query + '&embed=1' : 'embed=1') + hash;
    }
  }

  function currentPage() {
    var path = (location.pathname || '').split('/').pop() || 'index.html';
    if (path === '' || path === '/') return 'index.html';
    return path.toLowerCase();
  }

  function syncModeClasses() {
    var params = getSearchParams();
    var embed = params.get('embed') === '1';
    root.classList.toggle('is-embed', embed);
    var page = currentPage();
    var isMaterial = Boolean(TOOL_PAGES[page]) || (page === 'index.html' && Boolean(params.get('topic')));
    root.classList.toggle('is-material', isMaterial);
  }
  syncModeClasses();

  /* ===================== STORAGE & FINUCH LMS API ===================== */
  function safeJson(key, def) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return parsed == null ? def : parsed;
    } catch (e) { return def; }
  }

  function normalizeStepList(val) {
    var out = [];
    if (Array.isArray(val)) {
      for (var i = 0; i < val.length; i++) {
        var n = Number(val[i]);
        if (n >= 1 && n <= 4 && out.indexOf(n) === -1) out.push(n);
      }
    } else if (val && typeof val === 'object') {
      Object.keys(val).forEach(function (k) {
        var n = Number(k);
        if (val[k] && n >= 1 && n <= 4 && out.indexOf(n) === -1) out.push(n);
      });
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function defaultState() {
    return {
      goal: null,
      currentTopic: '1',
      completedSteps: {},
      lastUrl: ''
    };
  }

  function getState() {
    var raw = safeJson(LMS_KEY, null);
    var st = defaultState();
    if (!raw || typeof raw !== 'object') return st;
    if (raw.goal && VALID_GOALS[raw.goal]) st.goal = raw.goal;
    if (raw.currentTopic && VALID_TOPICS.indexOf(String(raw.currentTopic)) !== -1) {
      st.currentTopic = String(raw.currentTopic);
    }
    if (raw.completedSteps && typeof raw.completedSteps === 'object') {
      VALID_TOPICS.forEach(function (tid) {
        if (raw.completedSteps[tid] != null) {
          var list = normalizeStepList(raw.completedSteps[tid]);
          if (list.length) st.completedSteps[tid] = list;
        }
      });
    }
    if (typeof raw.lastUrl === 'string') st.lastUrl = raw.lastUrl;
    return st;
  }

  function saveState(st) {
    try {
      localStorage.setItem(LMS_KEY, JSON.stringify(st));
    } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent('finuch:lms-change', { detail: st }));
      window.dispatchEvent(new Event('finuch:progress'));
    } catch (e) {}
  }

  function isTopicDoneInState(st, id) {
    var tid = String(id || '');
    var arr = normalizeStepList(st.completedSteps && st.completedSteps[tid]);
    return arr.length >= 4;
  }

  function pickDefaultTopicForGoal(goal, st) {
    var seq = goal === 'exam'
      ? ['3', '4', '5', '6', '7', '1', '2.1', '2.2', '2.3']
      : (goal === 'kr1' ? ['1', '2.1', '2.2', '2.3'] : VALID_TOPICS);
    for (var i = 0; i < seq.length; i++) {
      if (!isTopicDoneInState(st, seq[i])) return seq[i];
    }
    return seq[0];
  }

  function setGoal(g) {
    var st = getState();
    var nextGoal = (g && VALID_GOALS[g]) ? g : null;
    st.goal = nextGoal;
    if (nextGoal) {
      var curDone = isTopicDoneInState(st, st.currentTopic);
      var inScope = nextGoal === 'exam'
        ? ['3', '4', '5', '6', '7'].indexOf(st.currentTopic) !== -1
        : (nextGoal === 'kr1' ? ['1', '2.1', '2.2', '2.3'].indexOf(st.currentTopic) !== -1 : true);
      if (curDone || !inScope) {
        st.currentTopic = pickDefaultTopicForGoal(nextGoal, st);
      }
    }
    saveState(st);
    return st;
  }

  function setCurrentTopic(id) {
    var tid = String(id || '');
    if (VALID_TOPICS.indexOf(tid) === -1) return getState();
    var st = getState();
    st.currentTopic = tid;
    st.lastUrl = 'index.html?topic=' + encodeURIComponent(tid);
    saveState(st);
    return st;
  }

  function markStep(topicId, stepIdx, done) {
    var tid = String(topicId || '');
    var idx = Number(stepIdx);
    if (VALID_TOPICS.indexOf(tid) === -1 || !(idx >= 1 && idx <= 4)) return getState();
    var st = getState();
    var list = normalizeStepList(st.completedSteps[tid]);
    var shouldMark = done !== false;
    var pos = list.indexOf(idx);
    if (shouldMark && pos === -1) {
      list.push(idx);
      list.sort(function (a, b) { return a - b; });
    } else if (!shouldMark && pos !== -1) {
      list.splice(pos, 1);
    }
    if (list.length) st.completedSteps[tid] = list;
    else delete st.completedSteps[tid];
    st.currentTopic = tid;
    st.lastUrl = 'index.html?topic=' + encodeURIComponent(tid) + '&step=' + idx;
    saveState(st);
    return st;
  }

  function isTopicDone(id) {
    return isTopicDoneInState(getState(), id);
  }

  /* One-time safe migration for legacy fp-v1 keys */
  function migrateProkachkaStorage() {
    try {
      var raw = localStorage.getItem('fp-v1');
      if (!raw) return;
      var fp = JSON.parse(raw);
      if (!fp || typeof fp !== 'object') return;
      var changed = false;
      if (!fp._m2t3 && fp.best && fp.best['theory:t3'] != null && fp.best['theory:m2_t3'] == null) {
        fp.best['theory:m2_t3'] = fp.best['theory:t3'];
        fp._m2t3 = 1;
        changed = true;
      } else if (!fp._m2t3) {
        fp._m2t3 = 1;
        changed = true;
      }
      if (fp.best && fp.best['theory:hit'] != null && fp.best['theory:core12'] == null) {
        fp.best['theory:core12'] = fp.best['theory:hit'];
        changed = true;
      }
      if (changed) localStorage.setItem('fp-v1', JSON.stringify(fp));
    } catch (e) {}
  }

  function getProgress() {
    migrateProkachkaStorage();

    var st = getState();
    var doneTopics = 0;
    var completedStepsCount = 0;
    VALID_TOPICS.forEach(function (tid) {
      var arr = normalizeStepList(st.completedSteps[tid]);
      completedStepsCount += arr.length;
      if (arr.length >= 4) doneTopics += 1;
    });
    var totalTopics = VALID_TOPICS.length;
    var totalStepsCount = totalTopics * 4;
    var topicsPct = Math.min(100, Math.round((completedStepsCount / totalStepsCount) * 100));

    var plan = safeJson('finuchet-plan', {});
    var planKeys = Object.keys(plan);
    var planDone = planKeys.filter(function (k) { return !!plan[k]; }).length;
    var planTotal = Math.max(24, planKeys.length);

    var ftCards = safeJson('ft-cards', {});
    var ftKeys = Object.keys(ftCards);
    var ftKnown = ftKeys.filter(function (k) { return ftCards[k] && ftCards[k].k; }).length;
    var m2CardsLen = (window.FINUCH_M2 && Array.isArray(window.FINUCH_M2.cards)) ? window.FINUCH_M2.cards.length : 101;
    var ftTotal = Math.max(208 + m2CardsLen, ftKeys.length);

    var ftMock = safeJson('ft-mock', {});
    var ftExam = safeJson('ft-exam', {});
    var mockScore = 0;
    if (ftMock && ftMock.sc) {
      Object.keys(ftMock.sc).forEach(function (k) { mockScore += Number(ftMock.sc[k] || 0); });
    }
    var examScore = 0;
    if (ftExam && ftExam.sc) {
      Object.keys(ftExam.sc).forEach(function (k) { examScore += Number(ftExam.sc[k] || 0); });
    }

    var ftSolve = safeJson('ft-solve-v1', {});
    var solveScores = (ftSolve && ftSolve.scores && typeof ftSolve.scores === 'object') ? ftSolve.scores : {};
    var solveSpecs = (window.FinuchSolver && Array.isArray(window.FinuchSolver.SPECS)) ? window.FinuchSolver.SPECS : null;
    var solveTotal = solveSpecs ? solveSpecs.length : 16;
    var solveEarned = 0;
    var solveDone = 0;
    var solveStarted = 0;
    if (solveSpecs) {
      solveSpecs.forEach(function (sp) {
        var s = Number(solveScores[sp.id] || 0);
        solveEarned += s;
        if (s > 0) solveStarted += 1;
        if (s >= sp.maxPts) solveDone += 1;
      });
    } else {
      Object.keys(solveScores).forEach(function (k) {
        var s = Number(solveScores[k] || 0);
        solveEarned += s;
        if (s > 0) {
          solveStarted += 1;
          solveDone += 1;
        }
      });
    }

    var fp = safeJson('fp-v1', {});
    var fpXp = Number(fp.xp || 0);
    var fpBest = fp.best || {};
    var fpStars = Object.keys(fpBest).reduce(function (acc, k) { return acc + Number(fpBest[k] || 0); }, 0);
    var metaMax = (window.FINUCH_PROKACHKA_META && Number(window.FINUCH_PROKACHKA_META.maxStars)) || 138;
    var fpMaxStars = Math.max(metaMax, Object.keys(fpBest).length * 3);

    var sim = safeJson('finuch-v2', {});
    var simBadges = Array.isArray(sim.badges)
      ? sim.badges.length
      : (sim.badges && typeof sim.badges === 'object' ? Object.keys(sim.badges).filter(function (k) { return !!sim.badges[k]; }).length : 0);
    var simPct = 0;
    if (typeof sim.progressPct === 'number') {
      simPct = Math.max(0, Math.min(100, Math.round(sim.progressPct)));
    } else {
      var simDone = 0;
      if (typeof sim.opsDone === 'number') simDone += sim.opsDone;
      if (typeof sim.matrixDone === 'number') simDone += sim.matrixDone;
      if (sim.cvpExplored || sim.cvpDone) simDone += 1;
      if (sim.budgetDone) simDone += 1;
      simPct = Math.min(100, Math.round(((simDone + simBadges * 2) / 16) * 100));
    }

    var kr1Ids = ['kr1', 'kr2', 'kr3', 'kr4', 'kr5', 'kr6'];
    var kr1Done = 0;
    for (var ki = 0; ki < kr1Ids.length; ki++) {
      if (Number(solveScores[kr1Ids[ki]] || 0) > 0) kr1Done += 1;
    }
    var examSolvePts = 0;
    for (var ei = 1; ei <= 10; ei++) {
      examSolvePts += Number(solveScores['ex' + ei] || 0);
    }
    var examBestPts = Math.min(80, Math.max(examScore, examSolvePts));

    var cvm = safeJson('cvm_sim_v1', {});
    var cvmStepDone = (cvm && cvm.stepDone && typeof cvm.stepDone === 'object') ? cvm.stepDone : {};
    var cvmDone = 0;
    for (var ci = 1; ci <= 10; ci++) {
      if (cvmStepDone[ci] || cvmStepDone[String(ci)]) cvmDone += 1;
    }
    var cvmPts = Math.min(4, Math.round((cvmDone / 10) * 4 * 10) / 10);
    var t3Steps = normalizeStepList(st.completedSteps['3']).length;

    var p1 = Math.max(topicsPct, Math.min(100, Math.round((planDone / planTotal) * 100)));
    var p2 = Math.min(100, Math.round((ftKnown / ftTotal) * 100));
    var p3 = Math.min(100, Math.round((fpStars / fpMaxStars) * 100));
    var overall = Math.round((p1 + p2 + p3 + simPct) / 4);

    return {
      overall: overall,
      doneTopics: doneTopics,
      totalTopics: totalTopics,
      topicsPct: topicsPct,
      completedStepsCount: completedStepsCount,
      totalStepsCount: totalStepsCount,
      plan: { done: planDone, total: planTotal, pct: Math.min(100, Math.round((planDone / planTotal) * 100)) },
      trainer: { known: ftKnown, total: ftTotal, pct: p2, mockScore: mockScore, examScore: examScore },
      solver: { started: solveStarted, done: solveDone, total: solveTotal, earned: solveEarned, kr1Done: kr1Done, kr1Total: 6, examPts: examBestPts },
      prokachka: { xp: fpXp, stars: fpStars, maxStars: fpMaxStars, pct: p3 },
      simulator: { badges: simBadges, pct: simPct },
      cvm: { done: cvmDone, total: 10, pts: cvmPts },
      grade: {
        kr1Done: kr1Done,
        kr1Total: 6,
        examPts: examBestPts,
        examMax: 80,
        caseSteps: t3Steps,
        caseTotal: 4,
        cvmDone: cvmDone,
        cvmTotal: 10,
        cvmPts: cvmPts
      }
    };
  }

  window.FinuchLMS = {
    STORAGE_KEY: LMS_KEY,
    TOPICS: VALID_TOPICS.slice(),
    getState: getState,
    setGoal: setGoal,
    setCurrentTopic: setCurrentTopic,
    markStep: markStep,
    isTopicDone: isTopicDone,
    getProgress: getProgress,
    withEmbed: withEmbed
  };

  /* ===================== HSE LOGOS & ICONS ===================== */
  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var ICON_INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>';

  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg>',
    exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>',
    course: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z"/><path d="M20 5h-5a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5z"/></svg>',
    sim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/></svg>',
    trainer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    prokachka: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    cvm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  var RAIL_ITEMS = [
    { key: 'home', href: 'index.html', label: 'Главная', icon: ICONS.home },
    { key: 'exam', href: 'exam.html', label: 'Экзамен', icon: ICONS.exam },
    { key: 'course', href: 'index.html?view=course', label: 'Мой курс', icon: ICONS.course },
    { key: 'sim', href: 'simulator.html', label: 'Симулятор', icon: ICONS.sim },
    { key: 'trainer', href: 'trainer.html', label: 'Тренажер', icon: ICONS.trainer },
    { key: 'prokachka', href: 'prokachka.html', label: 'Прокачка', icon: ICONS.prokachka },
    { key: 'cvm', href: 'cvm.html', label: 'Игра ЦВМ', icon: ICONS.cvm }
  ];

  var MOBILE_ITEMS = [
    { key: 'home', href: 'index.html', label: 'Главная', icon: ICONS.home },
    { key: 'exam', href: 'exam.html', label: 'Экзамен', icon: ICONS.exam },
    { key: 'course', href: 'index.html?view=course', label: 'Курс', icon: ICONS.course },
    { key: 'sim', href: 'simulator.html', label: 'Симул.', icon: ICONS.sim },
    { key: 'trainer', href: 'trainer.html', label: 'Тренаж.', icon: ICONS.trainer },
    { key: 'prokachka', href: 'prokachka.html', label: 'Прокач.', icon: ICONS.prokachka }
  ];

  var VIEW_TITLES = {
    course: 'Мой курс',
    program: 'Мой курс',
    plan: 'План подготовки (24 шага)',
    judge: 'Управленческое суждение и кейс',
    questions: 'Банк вопросов (302)',
    cheat: 'Памятка ФСБУ и План счетов'
  };

  function activeNavKey() {
    var page = currentPage();
    if (page === 'exam.html') return 'exam';
    if (page === 'simulator.html') return 'sim';
    if (page === 'trainer.html') return 'trainer';
    if (page === 'prokachka.html') return 'prokachka';
    if (page === 'cvm.html') return 'cvm';
    var params = getSearchParams();
    var viewParam = params.get('view');
    var topicParam = params.get('topic');
    if (Boolean(topicParam) || (viewParam && VIEW_TITLES[viewParam])) {
      return 'course';
    }
    return 'home';
  }

  function getNextStepForTopic(st, tid) {
    var done = normalizeStepList(st.completedSteps && st.completedSteps[tid]);
    for (var s = 1; s <= 4; s++) {
      if (done.indexOf(s) === -1) return s;
    }
    return 1;
  }

  function syncRailPocket() {
    var pocket = document.getElementById('fsh-rail-pocket');
    if (!pocket) return;
    var st = getState();
    var prog = getProgress();
    var curId = (st.currentTopic && TOPIC_META[st.currentTopic]) ? st.currentTopic : '1';
    var nextStep = getNextStepForTopic(st, curId);
    var href = withEmbed('index.html?topic=' + encodeURIComponent(curId) + '&step=' + nextStep);
    pocket.setAttribute('href', href);
    pocket.setAttribute('data-pocket-topic', curId);
    pocket.setAttribute('data-pocket-step', String(nextStep));
    pocket.setAttribute('title', 'Пройдено ' + prog.doneTopics + ' из ' + prog.totalTopics + ' тем (' + prog.topicsPct + '%)');

    var pctEl = pocket.querySelector('.fsh-pocket-pct');
    var topicEl = pocket.querySelector('.fsh-pocket-topic');
    var barFill = pocket.querySelector('.fsh-pocket-bar > i');
    if (pctEl) pctEl.textContent = prog.topicsPct + '%';
    if (topicEl) topicEl.textContent = prog.doneTopics + ' из ' + prog.totalTopics + ' тем';
    if (barFill) {
      barFill.style.width = Math.max(0, Math.min(100, prog.topicsPct)) + '%';
      barFill.classList.toggle('is-complete', prog.topicsPct >= 100);
    }
  }

  function syncToolBarMeta() {
    var metaEl = document.getElementById('fsh-tool-meta');
    if (!metaEl) return;
    var page = currentPage();
    var prog = getProgress();
    if (page === 'exam.html') {
      metaEl.textContent = '10 листов · 100 б.';
    } else if (page === 'trainer.html') {
      metaEl.textContent = prog.solver.done + '/' + prog.solver.total + ' задач · ' + prog.grade.examPts + '/80 б.';
    } else if (page === 'prokachka.html') {
      metaEl.textContent = prog.prokachka.stars + '/' + prog.prokachka.maxStars + ' зв.';
    } else if (page === 'cvm.html') {
      metaEl.textContent = prog.cvm.done + '/10 шагов';
    } else if (page === 'simulator.html') {
      metaEl.textContent = 'Прогресс: ' + prog.simulator.pct + '%';
    } else {
      metaEl.textContent = '';
    }
  }

  function syncSummaryBadges() {
    var prog = getProgress();
    var btns = document.querySelectorAll('.fsh-top-summary');
    for (var i = 0; i < btns.length; i++) {
      btns[i].innerHTML = '<span class="fsh-sum-lbl">Сводка · </span>' + prog.overall + '%';
    }
  }

  function renderTopbarRight(extraHtml) {
    var prog = getProgress();
    var cur = activeTheme();
    var icon = cur === 'dark' ? ICON_SUN : ICON_MOON;
    var title = cur === 'dark' ? 'Включить светлую тему' : 'Включить темную тему';
    return (
      '<div class="lms-topbar-r">' +
        (extraHtml || '') +
        '<button type="button" class="fsh-top-btn fsh-top-summary" data-fsh-open-summary="1" title="Открыть общую сводку прогресса ФиУУ"><span class="fsh-sum-lbl">Сводка · </span>' + prog.overall + '%</button>' +
        '<button type="button" class="fsh-top-icon" data-finuch-theme-toggle="icon" aria-label="' + title + '" title="' + title + '">' + icon + '</button>' +
      '</div>'
    );
  }

  function bindTopbarActions(bar) {
    var sumBtn = bar.querySelector('[data-fsh-open-summary]');
    if (sumBtn) sumBtn.addEventListener('click', openSummaryModal);
    var tBtn = bar.querySelector('[data-finuch-theme-toggle="icon"]');
    if (tBtn) tBtn.addEventListener('click', toggleTheme);
  }

  function syncTopbar() {
    var bar = document.getElementById('fsh-topbar');
    if (!bar) return;
    var page = currentPage();
    var params = getSearchParams();
    var topicId = params.get('topic');
    var viewParam = params.get('view');
    var homeHref = withEmbed('index.html');
    var courseHref = withEmbed('index.html?view=course');

    if (page === 'index.html' && topicId && TOPIC_META[topicId]) {
      var meta = TOPIC_META[topicId];
      bar.classList.add('lms-topbar-tool');
      bar.innerHTML =
        '<div class="lms-topbar-l">' +
          '<a class="lms-topbar-back" data-nav-key="course" href="' + courseHref + '">← Мой курс</a>' +
          '<span class="lms-topbar-sep" aria-hidden="true">·</span>' +
          '<span class="lms-topbar-title">' + meta.num + ' · ' + meta.short + '</span>' +
        '</div>' +
        renderTopbarRight('');
      var backCourse = bar.querySelector('.lms-topbar-back[data-nav-key="course"]');
      if (backCourse) backCourse.addEventListener('click', onShellLinkClick);
      bindTopbarActions(bar);
    } else if (page === 'index.html' && viewParam && VIEW_TITLES[viewParam]) {
      bar.classList.add('lms-topbar-tool');
      bar.innerHTML =
        '<div class="lms-topbar-l">' +
          '<a class="lms-topbar-back" data-nav-key="home" href="' + homeHref + '">← Главная</a>' +
          '<span class="lms-topbar-sep" aria-hidden="true">·</span>' +
          '<span class="lms-topbar-title">' + VIEW_TITLES[viewParam] + '</span>' +
        '</div>' +
        renderTopbarRight('');
      var backHome = bar.querySelector('.lms-topbar-back[data-nav-key="home"]');
      if (backHome) backHome.addEventListener('click', onShellLinkClick);
      bindTopbarActions(bar);
    } else if (page === 'index.html') {
      bar.classList.remove('lms-topbar-tool');
      bar.innerHTML =
        '<div class="lms-topbar-l">' +
          '<span class="lms-topbar-ctx">ФиУУ · ВШБ НИУ ВШЭ</span>' +
        '</div>' +
        renderTopbarRight('');
      bindTopbarActions(bar);
    } else {
      var info = TOOL_PAGES[page] || { title: 'ФиУУ · ВШЭ', ctx: '' };
      bar.classList.add('lms-topbar-tool');
      bar.innerHTML =
        '<div class="lms-topbar-l">' +
          '<a class="lms-topbar-back" href="' + homeHref + '">← Главная</a>' +
          '<span class="lms-topbar-sep" aria-hidden="true">·</span>' +
          '<span class="lms-topbar-title">' + info.title + '</span>' +
        '</div>' +
        renderTopbarRight('<span class="lms-topbar-meta lms-mono" id="fsh-tool-meta"></span>');
      syncToolBarMeta();
      bindTopbarActions(bar);
    }
  }

  function syncNav() {
    syncModeClasses();
    var active = activeNavKey();
    var links = document.querySelectorAll('.fsh-rlink[data-nav-key], .fsh-blink[data-nav-key]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.getAttribute('data-nav-key') === active) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
      var rawHref = a.getAttribute('data-raw-href');
      if (rawHref) a.setAttribute('href', withEmbed(rawHref));
    }
    var brands = document.querySelectorAll('.fsh-brand');
    for (var b = 0; b < brands.length; b++) {
      brands[b].setAttribute('href', withEmbed('index.html'));
    }
    syncTopbar();
    syncRailPocket();
    syncToolBarMeta();
    syncSummaryBadges();
  }

  function syncThemeButtons() {
    var cur = activeTheme();
    var label = cur === 'dark' ? 'Светлая тема' : 'Темная тема';
    var title = cur === 'dark' ? 'Включить светлую тему' : 'Включить темную тему';
    var btns = document.querySelectorAll('#fsh-theme-toggle, #fsh-m-theme, [data-finuch-theme-toggle], #themeToggle');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.setAttribute('aria-label', title);
      b.setAttribute('title', title);
      if (b.getAttribute('data-finuch-theme-toggle') === 'icon') {
        b.innerHTML = (cur === 'dark' ? ICON_SUN : ICON_MOON);
      } else {
        b.innerHTML = (cur === 'dark' ? ICON_SUN : ICON_MOON) + '<span>' + label + '</span>';
      }
    }
  }

  /* ===================== LIVE SUMMARY MODAL («Сводка ФиУУ») ===================== */
  function renderSummaryBody() {
    var st = getState();
    var p = getProgress();
    var curId = (st.currentTopic && TOPIC_META[st.currentTopic]) ? st.currentTopic : '1';
    var nextStep = getNextStepForTopic(st, curId);
    var continueHref = withEmbed('index.html?topic=' + encodeURIComponent(curId) + '&step=' + nextStep);
    var examPct = Math.min(100, Math.round((p.grade.examPts / 80) * 100));
    var solvePct = Math.min(100, Math.round((p.solver.done / Math.max(1, p.solver.total)) * 100));
    var cvmPct = Math.min(100, Math.round((p.cvm.done / 10) * 100));

    function barRow(label, meta, pct, href) {
      return (
        '<a class="fsh-sum-row" href="' + withEmbed(href) + '">' +
          '<div class="fsh-sum-row-top"><span>' + label + '</span><em class="lms-mono">' + meta + '</em></div>' +
          '<div class="fsh-sum-bar"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>' +
        '</a>'
      );
    }

    return (
      '<div class="fsh-sum-kpis">' +
        '<div class="fsh-sum-kpi"><b class="lms-mono">' + p.prokachka.stars + '/' + p.prokachka.maxStars + '</b><span>Звезды</span></div>' +
        '<div class="fsh-sum-kpi"><b class="lms-mono">' + p.trainer.known + '/' + p.trainer.total + '</b><span>Карточки</span></div>' +
        '<div class="fsh-sum-kpi"><b class="lms-mono">' + p.prokachka.xp + '</b><span>Опыт XP</span></div>' +
      '</div>' +
      '<div class="fsh-sum-rows">' +
        barRow('Курс · Темы 1–7', p.doneTopics + '/' + p.totalTopics + ' тем (' + p.topicsPct + '%)', p.topicsPct, 'index.html?view=course') +
        barRow('План подготовки (чеклист)', p.plan.done + '/' + p.plan.total + ' шагов', p.plan.pct, 'index.html?view=plan') +
        barRow('Прокачка по темам', p.prokachka.pct + '% · ' + p.prokachka.stars + ' зв.', p.prokachka.pct, 'prokachka.html') +
        barRow('Симулятор учета (М1–М5)', p.simulator.pct + '%', p.simulator.pct, 'simulator.html') +
        barRow('16 задач КР1 и экзамена', p.solver.done + '/' + p.solver.total + ' задач', solvePct, 'trainer.html#solve') +
        barRow('Экзамен на бланке (10 листов)', 'Точные таблицы ВШЭ · 100 б.', examPct, 'exam.html') +
        barRow('Итоговый экзамен (80 б.)', p.grade.examPts + '/80 б.', examPct, 'trainer.html#exam') +
        barRow('Деловая игра ЦВМ', p.cvm.done + '/10 шагов', cvmPct, 'cvm.html') +
      '</div>' +
      '<div class="fsh-sum-actions">' +
        '<a class="lms-cta-btn" href="' + continueHref + '">Продолжить с текущего места →</a>' +
        '<button type="button" class="lms-sec-btn" data-fsh-from-sum-rates="1">Оценка ВШЭ 2026 и ставки</button>' +
      '</div>'
    );
  }

  function openSummaryModal() {
    var existing = document.getElementById('fsh-summary-modal');
    if (existing) {
      var body = existing.querySelector('#fsh-summary-body');
      if (body) body.innerHTML = renderSummaryBody();
      existing.hidden = false;
      var rb = existing.querySelector('[data-fsh-from-sum-rates]');
      if (rb) rb.onclick = function () { closeSummaryModal(); openRatesModal(); };
      var closeBtn = existing.querySelector('.lms-modal-close');
      if (closeBtn) closeBtn.focus();
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'lms-modal-backdrop';
    wrap.id = 'fsh-summary-modal';
    wrap.innerHTML =
      '<div class="lms-modal" role="dialog" aria-modal="true" aria-labelledby="fsh-summary-title">' +
        '<div class="lms-modal-head">' +
          '<h2 id="fsh-summary-title">Сводка ФиУУ</h2>' +
          '<button type="button" class="lms-modal-close" aria-label="Закрыть сводку">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div id="fsh-summary-body">' + renderSummaryBody() + '</div>' +
      '</div>';

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('.lms-modal-close')) {
        closeSummaryModal();
      } else if (e.target.closest('[data-fsh-from-sum-rates]')) {
        closeSummaryModal();
        openRatesModal();
      }
    });
    document.body.appendChild(wrap);
    var cbtn = wrap.querySelector('.lms-modal-close');
    if (cbtn) cbtn.focus();
  }

  function closeSummaryModal() {
    var m = document.getElementById('fsh-summary-modal');
    if (m) m.hidden = true;
  }

  /* ===================== GRADING & TAX RATES 2026 MODAL ===================== */
  function openRatesModal() {
    var existing = document.getElementById('fsh-rates-modal');
    if (existing) {
      existing.hidden = false;
      var closeBtn = existing.querySelector('.lms-modal-close');
      if (closeBtn) closeBtn.focus();
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'lms-modal-backdrop';
    wrap.id = 'fsh-rates-modal';
    wrap.innerHTML =
      '<div class="lms-modal" role="dialog" aria-modal="true" aria-labelledby="fsh-rates-title">' +
        '<div class="lms-modal-head">' +
          '<h2 id="fsh-rates-title">Оценка ВШЭ и налоговые ставки 2026</h2>' +
          '<button type="button" class="lms-modal-close" aria-label="Закрыть окно">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="lms-modal-sec">' +
          '<h3>Формула итоговой оценки (ФиУУ, 2026/2027)</h3>' +
          '<div class="fsh-formula">' +
            '<div class="fsh-fline block"><span>Итоговый экзамен* (80 б., блокирующий)</span><em>40%</em></div>' +
            '<div class="fsh-fline"><span>Контрольная работа 1 (Темы 1–2)</span><em>30%</em></div>' +
            '<div class="fsh-fline"><span>Учебный кейс «Академия Керамики»</span><em>10%</em></div>' +
            '<div class="fsh-fline"><span>Деловая игра ЦВМ и активность</span><em>10%</em></div>' +
            '<div class="fsh-fline"><span>Посещаемость лекций и семинаров</span><em>10%</em></div>' +
          '</div>' +
          '<p class="lms-modal-note">* Экзамен — блокирующий элемент контроля: при оценке ниже 4 баллов из 10 итоговая оценка равна 0 до успешной пересдачи.</p>' +
        '</div>' +
        '<div class="lms-modal-sec">' +
          '<h3>Налоговые ставки РФ (2026 год)</h3>' +
          '<div class="fsh-formula">' +
            '<div class="fsh-fline"><span>НДС основная (расчетная 22 / 122)</span><em>22%</em></div>' +
            '<div class="fsh-fline"><span>Налог на прибыль организаций</span><em>25%</em></div>' +
            '<div class="fsh-fline"><span>НДФЛ (базовая ставка)</span><em>13%</em></div>' +
            '<div class="fsh-fline"><span>Страховые взносы (сверх ФОТ)</span><em>30% + 0,2%</em></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('.lms-modal-close')) {
        closeRatesModal();
      }
    });
    document.body.appendChild(wrap);
    var cbtn = wrap.querySelector('.lms-modal-close');
    if (cbtn) cbtn.focus();
  }

  function closeRatesModal() {
    var m = document.getElementById('fsh-rates-modal');
    if (m) m.hidden = true;
  }

  /* ===================== SHELL BUILDER ===================== */
  function createTopbar() {
    var existing = document.getElementById('fsh-topbar');
    if (existing) return existing;
    var bar = document.createElement('header');
    bar.className = 'lms-topbar';
    bar.id = 'fsh-topbar';
    bar.setAttribute('aria-label', 'Навигация раздела');
    return bar;
  }

  function onPocketClick(e) {
    var a = e.currentTarget;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (currentPage() === 'index.html' && window.FinuchLMSApp && typeof window.FinuchLMSApp.navigate === 'function') {
      e.preventDefault();
      var tid = a.getAttribute('data-pocket-topic') || '1';
      var step = Number(a.getAttribute('data-pocket-step') || 1);
      window.FinuchLMSApp.navigate({ view: 'topic', topic: tid, step: step });
    }
  }

  function onShellLinkClick(e) {
    var a = e.currentTarget;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var key = a.getAttribute('data-nav-key');
    if (currentPage() === 'index.html' && window.FinuchLMSApp && typeof window.FinuchLMSApp.navigate === 'function') {
      if (key === 'home') {
        e.preventDefault();
        window.FinuchLMSApp.navigate({ view: 'home' });
      } else if (key === 'course') {
        e.preventDefault();
        window.FinuchLMSApp.navigate({ view: 'course' });
      }
    }
  }

  function buildShell() {
    syncModeClasses();
    var fb = document.getElementById('sim-fallback-nav');
    if (fb) fb.hidden = true;

    if (!document.getElementById('fsh-rail')) {
      var active = activeNavKey();

      var railLinks = RAIL_ITEMS.map(function (item) {
        var isCur = active === item.key;
        return (
          '<a class="fsh-rlink" data-nav-key="' + item.key + '" data-raw-href="' + item.href +
          '" href="' + withEmbed(item.href) + '" title="' + item.label + '"' +
          (isCur ? ' aria-current="page"' : '') + '>' +
          item.icon + '<span>' + item.label + '</span></a>'
        );
      }).join('');

      var botLinks = MOBILE_ITEMS.map(function (item) {
        var isCur = active === item.key;
        return (
          '<a class="fsh-blink" data-nav-key="' + item.key + '" data-raw-href="' + item.href +
          '" href="' + withEmbed(item.href) + '"' +
          (isCur ? ' aria-current="page"' : '') + '>' +
          item.icon + '<span>' + item.label + '</span></a>'
        );
      }).join('');

      var rail = document.createElement('aside');
      rail.className = 'fsh-rail';
      rail.id = 'fsh-rail';
      rail.setAttribute('aria-label', 'Навигация по курсу');
      rail.innerHTML =
        '<a class="fsh-brand" href="' + withEmbed('index.html') + '" title="ФиУУ · ВШЭ — Главная">' +
          '<img class="fsh-brand-mark" src="assets/hse-logo.svg" alt="" width="40" height="40">' +
          '<span class="fsh-brand-word">ФиУУ · ВШЭ</span>' +
        '</a>' +
        '<nav class="fsh-rail-nav" aria-label="Разделы курса">' + railLinks + '</nav>' +
        '<div class="fsh-rail-foot">' +
          '<div class="fsh-rail-status">' +
            '<div class="fsh-status-me"><i class="fsh-status-dot" aria-hidden="true"></i><b>ВШБ НИУ ВШЭ · ФиУУ 2026</b></div>' +
            '<a class="fsh-status-prog" id="fsh-rail-pocket" href="' + withEmbed('index.html?topic=1&step=1') + '">' +
              '<span class="fsh-status-meta">' +
                '<span class="fsh-pocket-topic">0 из 9 тем</span>' +
                '<span class="fsh-pocket-pct lms-mono">0%</span>' +
              '</span>' +
              '<span class="fsh-pocket-bar" aria-hidden="true"><i style="width:0%"></i></span>' +
            '</a>' +
          '</div>' +
          '<button type="button" class="fsh-rail-btn" id="fsh-rates-btn" title="Оценка и ставки 2026">' +
            ICON_INFO + '<span>Оценка и ставки 2026</span>' +
          '</button>' +
          '<button type="button" class="fsh-rail-btn" id="fsh-theme-toggle" title="Переключить тему">' +
            ICON_MOON + '<span>Темная тема</span>' +
          '</button>' +
        '</div>';

      var topbar = createTopbar();

      var btab = document.createElement('nav');
      btab.className = 'fsh-btab fsh-mob';
      btab.id = 'fsh-btab';
      btab.setAttribute('aria-label', 'Мобильное меню');
      btab.innerHTML = botLinks;

      var mount = document.getElementById('finuch-shell') || document.body;
      mount.appendChild(rail);
      mount.appendChild(topbar);
      mount.appendChild(btab);
      document.body.classList.add('fsh-on');

      var navEls = mount.querySelectorAll('.fsh-rlink[data-nav-key], .fsh-blink[data-nav-key]');
      for (var n = 0; n < navEls.length; n++) {
        navEls[n].addEventListener('click', onShellLinkClick);
      }

      var pocketEl = document.getElementById('fsh-rail-pocket');
      if (pocketEl) pocketEl.addEventListener('click', onPocketClick);

      var brandLinks = mount.querySelectorAll('.fsh-brand');
      for (var bl = 0; bl < brandLinks.length; bl++) {
        brandLinks[bl].setAttribute('data-nav-key', 'home');
        brandLinks[bl].addEventListener('click', onShellLinkClick);
      }

      var rBtn = document.getElementById('fsh-rates-btn');
      if (rBtn) rBtn.addEventListener('click', openRatesModal);
    }

    var tBtns = document.querySelectorAll('#fsh-theme-toggle, #fsh-m-theme, [data-finuch-theme-toggle], #themeToggle');
    for (var i = 0; i < tBtns.length; i++) {
      if (!tBtns[i].dataset.fshBound) {
        tBtns[i].dataset.fshBound = '1';
        tBtns[i].addEventListener('click', toggleTheme);
      }
    }

    syncThemeButtons();
    syncNav();
    initGlossary();
  }

  /* ===================== GLOSSARY HOVER TOOLTIPS ===================== */
  var GLOSSARY = {
    'П/С/Н': {
      t: 'Матрица П / С / Н',
      d: 'Влияние ошибки на отчетность: П — Завышено (больше верного), С — Занижено (меньше верного), Н — Не влияет. В каждой строке соблюдается баланс: ΔА = ΔОб + ΔКап.'
    },
    'П': {
      t: 'П — Завышено (Повышено)',
      d: 'Итоговая цифра в отчете получилась больше, чем при верном учете. Например, забыли списать РБП — актив и прибыль завышены.'
    },
    'С': {
      t: 'С — Занижено (Снижено)',
      d: 'Итоговая цифра в отчете получилась меньше верного значения. Например, забыли провести выручку или списать расход в этом месяце.'
    },
    'Н': {
      t: 'Н — Не влияет',
      d: 'Ошибка никак не задела эту строку отчета — показатель остался точно таким же, как при верном учете.'
    },
    'Дох.': {
      t: 'Доходы (ОФР)',
      d: 'Выручка от продаж (без НДС) и прочие доходы (счета 90.01 и 91.01).'
    },
    'Расх.': {
      t: 'Расходы (ОФР)',
      d: 'Себестоимость, коммерческие и управленческие затраты, амортизация, проценты (счета 90.02, 26, 44, 91.02).'
    },
    'Приб.': {
      t: 'Прибыль',
      d: 'Доходы минус Расходы за период. Если ошибка завышает Прибыль (П), точно так же завышается Капитал (П).'
    },
    'Акт.': {
      t: 'Активы (Баланс)',
      d: 'Имущество и права компании (счета 01, 04, 10, 41, 43, 50, 51, 62 Дт, 97). В сумме равны Обязательствам + Капиталу.'
    },
    'Обяз.': {
      t: 'Обязательства (Пассив)',
      d: 'Долги компании перед банками, поставщиками, бюджетом и работниками (счета 66, 67, 60, 62.02 авансы, 68, 69, 70, 96).'
    },
    'Кап.': {
      t: 'Собственный капитал',
      d: 'Уставный, добавочный, резервный капитал и нераспределенная прибыль (счета 80–84). Знак в матрице всегда повторяет Прибыль.'
    },
    'Дт/Кт': {
      t: 'Дт / Кт — Дебет и Кредит',
      d: 'Две стороны двойной записи. В активных счетах (деньги, запасы) Дт увеличивает остаток, Кт уменьшает; в пассивных (долги, капитал) — наоборот.'
    },
    'Дт': {
      t: 'Дт — Дебет',
      d: 'Левая сторона счета: приход и рост на активных счетах (50, 51, 10, 01) или уменьшение долга/капитала на пассивных счетах (60, 70).'
    },
    'Кт': {
      t: 'Кт — Кредит',
      d: 'Правая сторона счета: списание с активных счетов (51, 10) или рост обязательств, выручки и капитала (60, 70, 90.01).'
    },
    'М1–М5': {
      t: 'Модули М1–М5 симулятора «Вектор-Про»',
      d: '5 этапов сквозного кейса: М1 (проводки Дт/Кт), М2 (матрица ошибок П/С/Н), М3 (амортизация, ОФР и Баланс), М4 (CVP), М5 (косвенный ОДДС и БДДС).'
    },
    'РБП': {
      t: 'РБП — Расходы будущих периодов (сч. 97)',
      d: 'Оплата вперед на несколько месяцев (подписка на ПО, лицензия, страховка). Сначала это актив на сч. 97, который каждый месяц списывают в расходы.'
    },
    'ОСВ': {
      t: 'ОСВ — Оборотно-сальдовая ведомость',
      d: 'Сводная таблица по счетам: сальдо на начало, обороты Дт и Кт и сальдо на конец. Контроль: Сумма Дт = Сумма Кт в каждой паре столбцов.'
    },
    'ОФР': {
      t: 'ОФР — Отчет о финансовых результатах',
      d: 'Показывает доходы, расходы и чистую прибыль за период (счета 90, 91, 99), в отличие от живых денег на счете.'
    },
    'ОДДС': {
      t: 'ОДДС — Отчет о движении денежных средств',
      d: 'Движение живых денег (сч. 50/51) по трем потокам: операционный (CFO), инвестиционный (CFI) и финансовый (CFF).'
    },
    'БДДС': {
      t: 'БДДС — Бюджет движения денежных средств',
      d: 'Плановый календарь поступлений (с учетом отсрочки и графика инкассации) и выплат по месяцам.'
    },
    'CVP': {
      t: 'CVP — Анализ «Затраты — Объем — Прибыль»',
      d: 'Расчет маржинального дохода, точки безубыточности (BEP = Постоянные / Маржа на единицу) и запаса финансовой прочности.'
    },
    'ФСБУ': {
      t: 'ФСБУ — Федеральные стандарты бухучета',
      d: 'Правила учета в РФ: ФСБУ 5/2019 (запасы и НРП), 6/2020 (основные средства и амортизация), 14/2022 (НМА), 4/2023 (формы БФО).'
    },
    'ВНА': {
      t: 'ВНА — Внеоборотные активы',
      d: 'Долгосрочные активы со сроком свыше 12 месяцев: основные средства (сч. 01 − 02), НМА (сч. 04 − 05), капвложения (сч. 08).'
    },
    'ОА': {
      t: 'ОА — Оборотные активы',
      d: 'Активы со сроком до года: запасы (10, 41, 43), дебиторка покупателей (62), входящий НДС (19), РБП (97), деньги (50, 51).'
    },
    'ДЗ': {
      t: 'ДЗ — Дебиторская задолженность',
      d: 'Долги покупателей за отгруженный товар или выданные поставщикам авансы (актив баланса).'
    },
    'КЗ': {
      t: 'КЗ — Кредиторская задолженность',
      d: 'Наши долги поставщикам, персоналу, налоговой и полученные от покупателей авансы (обязательство в пассиве).'
    },
    'СПИ': {
      t: 'СПИ — Срок полезного использования',
      d: 'Срок службы основного средства или НМА, на который равномерно или пропорционально начисляется амортизация.'
    },
    'ЛС': {
      t: 'ЛС — Ликвидационная стоимость',
      d: 'Ожидаемая выручка от выбытия/металлолома в конце СПИ. Вычитается из стоимости до начисления амортизации по ФСБУ 6/2020.'
    },
    'ПС': {
      t: 'ПС — Первоначальная стоимость',
      d: 'Сумма всех затрат на покупку и доведение актива до готовности (без возмещаемого НДС): цена + доставка + монтаж.'
    },
    'КР1': {
      t: 'КР1 — Контрольная работа 1',
      d: 'Весит 30% итоговой оценки: основы учета, элементы БФО, ВНА, ОА, обязательства, доходы, расходы и капитал (Темы 1–2).'
    },
    'КР2': {
      t: 'КР2 — Блок управленческого учета',
      d: 'Задания второй части курса: классификация затрат, ОПР, CVP, цепные подстановки, гибкие бюджеты и БДДС.'
    },
    'БФО': {
      t: 'БФО — Бухгалтерская финансовая отчетность',
      d: 'Комплект форм по ФСБУ 4/2023: Бухгалтерский баланс, ОФР, отчет об изменении капитала (ОИК) и ОДДС.'
    },
    'ОИК': {
      t: 'ОИК — Отчет об изменении капитала',
      d: 'Показывает движение уставного, добавочного, резервного капитала, дивидендов и нераспределенной прибыли за год.'
    },
    'ОПР': {
      t: 'ОПР — Общепроизводственные расходы (сч. 25)',
      d: 'Косвенные затраты цеха (амортизация оборудования, аренда цеха, энергия), распределяемые между видами продукции по базе.'
    },
    'ОХР': {
      t: 'ОХР — Общехозяйственные расходы (сч. 26)',
      d: 'Расходы на управление компанией (дирекция, офис, юристы). В финучете обычно списываются целиком на сч. 90 как расходы периода.'
    },
    'EBITDA': {
      t: 'EBITDA — Прибыль до %, налогов и амортизации',
      d: 'Операционный ориентир денежного заработка до процентов по кредитам, налога на прибыль и неденежной амортизации (EBIT + DA).'
    },
    'ФИФО': {
      t: 'ФИФО (FIFO) — Первый пришел, первый ушел',
      d: 'Метод оценки запасов: сначала в себестоимость списываются самые старые партии, а на складе остаются самые свежие закупки.'
    },
    'WACC': {
      t: 'WACC — Средневзвешенная стоимость капитала',
      d: 'Цена привлечения всех денег компании (свои + заемные). База для расчета остаточной прибыли RI = NOPAT − ИК × WACC.'
    },
    'NOPAT': {
      t: 'NOPAT — Операционная прибыль после налога',
      d: 'Прибыль бизнеса без учета долгов и процентов: EBIT × (1 − ставка налога на прибыль). База для ROI и FCF.'
    },
    'FCF': {
      t: 'FCF — Свободный денежный поток',
      d: 'Деньги, остающиеся у бизнеса после операционной деятельности и капвложений (FCF = CFO − CapEx).'
    },
    'ROI': {
      t: 'ROI / ROIC — Рентабельность инвестиций',
      d: 'Доля возврата на вложенный капитал (обычно NOPAT / Инвестированный капитал, %).'
    },
    'НДС': {
      t: 'НДС — Налог на добавленную стоимость (22% в 2026)',
      d: 'Косвенный налог: из цены «с НДС» выделяется расчетной ставкой 22 / 122 (до 2026 г. применялась ставка 20 / 120).'
    },
    'НДФЛ': {
      t: 'НДФЛ — Налог на доходы физических лиц',
      d: 'Удерживается компанией из начисленной зарплаты сотрудника (Дт 70 Кт 68): базовая ставка 13% (прогрессивная шкала с 2025 г.).'
    }
  };

  var TERM_RE = /(^|[^А-Яа-я\u0401\u0451A-Za-z0-9_])(П\s*\/\s*С\s*\/\s*Н|Дт\s*\/\s*Кт|М1[–-]М5|EBITDA|NOPAT|WACC|FIFO|ФСБУ|БДДС|ОДДС|ФИФО|ОСВ|ОФР|РБП|ВНА|КР1|КР2|СПИ|БФО|ОИК|ОПР|ОХР|НДФЛ|FCF|ROI|CVP|НДС|ДЗ|КЗ|ОА|ПС|ЛС|Дт|Кт)(?=$|[^А-Яа-я\u0401\u0451A-Za-z0-9_])/g;

  function normTermKey(raw) {
    var s = String(raw || '').replace(/\s+/g, '');
    if (s === 'FIFO') return 'ФИФО';
    if (s === 'М1-М5') return 'М1–М5';
    return s;
  }

  var GLOSS_SKIP_SELECTOR =
    '.fsh-sec-hidden, [hidden], [data-no-gloss], #lms-content-pool, details:not([open]), .fsh-term, .fsh-gloss-tip, ' +
    '.pk-banner, .pk-top, .pk-head-row, .pk-tabs, .pk-side, .unit, .unit-txt, .tr-head, .sim-head, .sim-hero, .sim-tabs, .sim-control-bar, ' +
    '.cvm-head, .cvm-bar, .hud, .task-head, .panel-head, header.top, nav.modes, .seg, .lms-track, ' +
    '.lms-topbar, .lms-topbar-tool, .lms-course-strip, .lms-duo, .lms-dtsec, .lms-dtopic, .lms-dpath, .lms-dstep, .lms-dnode, .lms-dbub, .lms-dlabel, .lms-dpeek, .lms-dock, ' +
    '.lms-home-hero, .lms-home-grid, .lms-home-main, .lms-home-side, .lms-video-card, .lms-plan-card, .lms-where-card, .lms-tools-card, .lms-dchip, .lms-plan-row, .lms-tool-row, ' +
    '.lms-hero-console, .lms-hero-scene, .lms-card, .lms-listrow, ' +
    '.lms-prog-sheet, .lms-prog-sticky, .lms-route-header, .lms-route-bar, .lms-lesson-bar, ' +
    '.lms-mat-top, .lms-home, .lms-program, .lms-next-card, .lms-action-card, .lms-modal-backdrop, ' +
    '.fsh-rail, .fsh-rail-status, .fsh-rail-pocket, .fsh-status-prog, .fsh-mob, .fsh-mtop, .fsh-btab, .fsh-tool-bar, ' +
    'h1, h2, h3, h4, button, a, summary, svg, script, style, noscript, textarea, ' +
    'input, select, option, code, pre, video, audio, abbr';

  function hasLayoutSplittingParent(el) {
    if (!el || !window.getComputedStyle) return false;
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var d = window.getComputedStyle(cur).display;
      if (d === 'flex' || d === 'inline-flex' || d === 'grid' || d === 'inline-grid') {
        return true;
      }
      if (d !== 'contents') return false;
      cur = cur.parentElement;
    }
    return false;
  }

  function decorateGlossary(rootNode) {
    if (!rootNode || rootNode.nodeType !== 1 || !rootNode.querySelectorAll) return;
    if (rootNode.namespaceURI === 'http://www.w3.org/2000/svg') return;
    if (rootNode.closest && rootNode.closest(GLOSS_SKIP_SELECTOR)) return;

    var psnBtns = [];
    if (rootNode.matches && rootNode.matches('.psn-btn')) psnBtns.push(rootNode);
    var foundPsn = rootNode.querySelectorAll('.psn-btn');
    for (var i = 0; i < foundPsn.length; i++) psnBtns.push(foundPsn[i]);
    for (var bi = 0; bi < psnBtns.length; bi++) {
      var b = psnBtns[bi];
      var val = b.getAttribute('data-val') || b.getAttribute('data-psn-val') || (b.textContent || '').trim();
      if (GLOSSARY[val] && b.getAttribute('data-term') !== val) {
        b.setAttribute('data-term', val);
      }
    }

    var ths = [];
    if (rootNode.matches && rootNode.matches('.psn-table th, .m2-matrix-table th')) ths.push(rootNode);
    var foundThs = rootNode.querySelectorAll('.psn-table th, .m2-matrix-table th');
    for (var ti = 0; ti < foundThs.length; ti++) ths.push(foundThs[ti]);
    var thMap = {
      'Дох.': 'Дох.', 'Доходы': 'Дох.',
      'Расх.': 'Расх.', 'Расходы': 'Расх.',
      'Приб.': 'Приб.', 'Прибыль': 'Приб.',
      'Акт.': 'Акт.', 'Активы': 'Акт.',
      'Обяз.': 'Обяз.', 'Обязат.': 'Обяз.', 'Обязательства': 'Обяз.',
      'Кап.': 'Кап.', 'Капитал': 'Кап.'
    };
    for (var j = 0; j < ths.length; j++) {
      var thTxt = (ths[j].textContent || '').trim();
      var thKey = thMap[thTxt];
      if (thKey && GLOSSARY[thKey] && ths[j].getAttribute('data-term') !== thKey) {
        ths[j].setAttribute('data-term', thKey);
      }
    }

    if (!document.createTreeWalker) return;
    var walker = document.createTreeWalker(
      rootNode,
      5,
      {
        acceptNode: function (node) {
          if (node.nodeType === 1) {
            if (node.namespaceURI === 'http://www.w3.org/2000/svg') return 2;
            if (node.matches && node.matches(GLOSS_SKIP_SELECTOR)) return 2;
            return 3;
          }
          if (node.nodeType !== 3 || !node.nodeValue || !node.parentElement) return 2;
          var p = node.parentElement;
          if (p.namespaceURI === 'http://www.w3.org/2000/svg') return 2;
          TERM_RE.lastIndex = 0;
          if (!TERM_RE.test(node.nodeValue)) return 2;
          if (p.closest && p.closest(GLOSS_SKIP_SELECTOR)) return 2;
          if (hasLayoutSplittingParent(p)) return 2;
          return 1;
        }
      },
      false
    );

    var nodesToWrap = [];
    var curNode;
    while ((curNode = walker.nextNode())) nodesToWrap.push(curNode);

    for (var k = 0; k < nodesToWrap.length; k++) {
      var tn = nodesToWrap[k];
      var text = tn.nodeValue;
      var parentEl = tn.parentElement;
      if (tn.parentNode && parentEl && !hasLayoutSplittingParent(parentEl)) {
        var inInteractive = !!(parentEl.closest && parentEl.closest('a, button, summary'));
        TERM_RE.lastIndex = 0;
        var frag = document.createDocumentFragment();
        var lastIdx = 0;
        var match;
        var changed = false;
        while ((match = TERM_RE.exec(text)) !== null) {
          var prefix = match[1] || '';
          var tok = match[2];
          var key = normTermKey(tok);
          if (!GLOSSARY[key]) continue;
          var beforeEnd = match.index + prefix.length;
          if (beforeEnd > lastIdx) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx, beforeEnd)));
          }
          var abbr = document.createElement('abbr');
          abbr.className = 'fsh-term';
          abbr.setAttribute('data-term', key);
          if (!inInteractive) abbr.tabIndex = 0;
          abbr.textContent = tok;
          frag.appendChild(abbr);
          lastIdx = match.index + match[0].length;
          changed = true;
        }
        if (changed) {
          if (lastIdx < text.length) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx)));
          }
          tn.parentNode.replaceChild(frag, tn);
        }
      }
    }
  }

  function initGlossary() {
    if (window.__finuchGlossInit) {
      decorateGlossary(document.body);
      return;
    }
    window.__finuchGlossInit = true;

    var tip = document.getElementById('fsh-gloss-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'fsh-gloss-tip';
      tip.className = 'fsh-gloss-tip';
      tip.setAttribute('role', 'tooltip');
      tip.innerHTML = '<div class="fsh-gt-kicker">Определение</div><div class="fsh-gt-title"></div><div class="fsh-gt-desc"></div>';
      document.body.appendChild(tip);
    }
    var tipTitle = tip.querySelector('.fsh-gt-title');
    var tipDesc = tip.querySelector('.fsh-gt-desc');
    var activeAnchor = null;
    var hideTimer = null;

    function positionTip(anchor) {
      if (!anchor || !anchor.getBoundingClientRect) return;
      var r = anchor.getBoundingClientRect();
      var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var tw = tip.offsetWidth || 280;
      var th = tip.offsetHeight || 96;
      var cx = r.left + r.width / 2;
      var left = Math.max(12, Math.min(vw - tw - 12, cx - tw / 2));
      var top = r.top - th - 10;
      if (top < 12) top = Math.min(vh - th - 12, r.bottom + 10);
      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }

    function showTip(anchor) {
      var key = anchor && anchor.getAttribute('data-term');
      var entry = key && GLOSSARY[key];
      if (!entry) return;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      activeAnchor = anchor;
      tipTitle.textContent = entry.t;
      tipDesc.textContent = entry.d;
      tip.classList.add('is-open');
      positionTip(anchor);
    }

    function hideTip(delay) {
      if (hideTimer) clearTimeout(hideTimer);
      if (!delay) {
        activeAnchor = null;
        tip.classList.remove('is-open');
        return;
      }
      hideTimer = setTimeout(function () {
        activeAnchor = null;
        tip.classList.remove('is-open');
      }, delay);
    }

    function findAnchor(el) {
      return el && el.closest ? el.closest('[data-term]') : null;
    }

    document.addEventListener('mouseover', function (e) {
      var anchor = findAnchor(e.target);
      if (anchor) showTip(anchor);
    }, true);

    document.addEventListener('mouseout', function (e) {
      if (!activeAnchor) return;
      var rel = e.relatedTarget ? findAnchor(e.relatedTarget) : null;
      if (rel) showTip(rel);
      else if (findAnchor(e.target) === activeAnchor) hideTip(70);
    }, true);

    document.addEventListener('focusin', function (e) {
      var anchor = findAnchor(e.target);
      if (anchor) showTip(anchor);
    }, true);

    document.addEventListener('focusout', function (e) {
      if (activeAnchor && findAnchor(e.target) === activeAnchor) hideTip(40);
    }, true);

    document.addEventListener('click', function (e) {
      var anchor = findAnchor(e.target);
      if (!anchor) {
        if (activeAnchor) hideTip(0);
        return;
      }
      if (anchor.tagName === 'ABBR' && !anchor.closest('a, button, summary')) {
        if (activeAnchor === anchor && tip.classList.contains('is-open')) hideTip(0);
        else showTip(anchor);
      }
    }, true);

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && tip.classList.contains('is-open')) hideTip(0);
    });
    window.addEventListener('scroll', function () {
      if (activeAnchor && tip.classList.contains('is-open')) positionTip(activeAnchor);
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (activeAnchor && tip.classList.contains('is-open')) positionTip(activeAnchor);
    });

    var isDecorating = false;
    var obs = null;

    function filterTopTargets(list) {
      var unique = [];
      var seen = typeof Set !== 'undefined' ? new Set() : null;
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el || el.nodeType !== 1 || !el.isConnected) continue;
        if (seen) {
          if (seen.has(el)) continue;
          seen.add(el);
        } else if (unique.indexOf(el) !== -1) {
          continue;
        }
        unique.push(el);
      }
      if (unique.length <= 1) return unique;
      var roots = [];
      for (var j = 0; j < unique.length; j++) {
        var cand = unique[j];
        var covered = false;
        if (seen) {
          var p = cand.parentElement;
          while (p) {
            if (seen.has(p)) { covered = true; break; }
            p = p.parentElement;
          }
        } else {
          for (var k = 0; k < unique.length; k++) {
            if (j !== k && unique[k].contains(cand)) { covered = true; break; }
          }
        }
        if (!covered) roots.push(cand);
      }
      return roots;
    }

    function runDecorateTargets(list) {
      if (isDecorating || !list || !list.length) return;
      var roots = filterTopTargets(list);
      if (!roots.length) return;
      isDecorating = true;
      try {
        for (var r = 0; r < roots.length; r++) decorateGlossary(roots[r]);
      } finally {
        if (obs && obs.takeRecords) obs.takeRecords();
        isDecorating = false;
      }
    }

    runDecorateTargets([document.body]);

    document.addEventListener('toggle', function (e) {
      var t = e.target;
      if (t && t.tagName === 'DETAILS' && t.open) runDecorateTargets([t]);
    }, true);

    if (typeof MutationObserver !== 'undefined') {
      obs = new MutationObserver(function (muts) {
        if (isDecorating) return;
        var targets = [];
        for (var m = 0; m < muts.length; m++) {
          var mut = muts[m];
          var t = mut.target;
          if (!t || t.nodeType !== 1) continue;
          if (t.id === 'fsh-gloss-tip' || (t.closest && t.closest('.fsh-gloss-tip'))) continue;
          if (t.id === 'lms-content-pool' || (t.closest && t.closest('#lms-content-pool'))) continue;
          if (mut.type === 'attributes') {
            if (mut.attributeName === 'open' && t.tagName === 'DETAILS' && t.open) targets.push(t);
            else if (mut.attributeName === 'hidden' && !t.hidden && !t.hasAttribute('hidden')) targets.push(t);
            else if (mut.attributeName === 'class' && mut.oldValue && mut.oldValue.indexOf('fsh-sec-hidden') !== -1 && t.classList && !t.classList.contains('fsh-sec-hidden')) targets.push(t);
            continue;
          }
          if (mut.type === 'childList' && mut.addedNodes && mut.addedNodes.length) {
            if (mut.addedNodes.length > 8) {
              targets.push(t);
              continue;
            }
            for (var a = 0; a < mut.addedNodes.length; a++) {
              var an = mut.addedNodes[a];
              if (an.nodeType === 1) {
                if (an.id === 'fsh-gloss-tip' || (an.classList && (an.classList.contains('fsh-fx-dot') || an.classList.contains('fsh-fx-float') || an.classList.contains('fsh-term')))) continue;
                targets.push(an);
              } else if (an.nodeType === 3) {
                targets.push(t);
              }
            }
          }
        }
        if (targets.length) runDecorateTargets(targets);
      });
      obs.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'hidden', 'open'],
        attributeOldValue: true
      });
    }

    window.FinuchGloss = {
      terms: GLOSSARY,
      refresh: function (el) { runDecorateTargets([el || document.body]); },
      show: showTip,
      hide: function () { hideTip(0); }
    };
  }

  /* ===================== LIGHTWEIGHT FX ===================== */
  function reducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function fxBurst(anchorEl, count) {
    if (reducedMotion() || !anchorEl || !anchorEl.getBoundingClientRect) return;
    var r = anchorEl.getBoundingClientRect();
    if (!r.width && !r.height) return;
    var n = Math.min(18, Number(count) || 10);
    var cols = ['#116b57', '#0f6fb8', '#6bb6e8', '#7d5310', '#0d2b45'];
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    for (var i = 0; i < n; i++) {
      var dot = document.createElement('span');
      dot.className = 'fsh-fx-dot';
      var angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      var dist = 26 + Math.random() * 40;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 12;
      var sz = 6 + Math.floor(Math.random() * 3);
      dot.style.cssText =
        'position:fixed;left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + sz +
        'px;border-radius:' + (i % 3 === 0 ? '2px' : '50%') + ';background:' + cols[i % cols.length] +
        ';pointer-events:none;z-index:9999;will-change:transform,opacity;';
      document.body.appendChild(dot);
      if (dot.animate) {
        var anim = dot.animate(
          [
            { transform: 'translate(-50%,-50%) scale(0.95)', opacity: 1 },
            { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),calc(-50% + ' + dy.toFixed(1) + 'px)) scale(0.75)', opacity: 0 }
          ],
          { duration: 280, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
        );
        anim.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(dot);
      } else {
        setTimeout((function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(dot), 280);
      }
    }
  }

  function fxFloat(anchorEl, text, tone) {
    if (reducedMotion() || !anchorEl || !anchorEl.getBoundingClientRect) return;
    var r = anchorEl.getBoundingClientRect();
    if (!r.width && !r.height) return;
    var el = document.createElement('div');
    el.className = 'fsh-fx-float';
    el.textContent = text;
    var bg = tone === 'bad' ? '#9c3a2c' : (tone === 'gold' ? '#7d5310' : '#116b57');
    el.style.cssText =
      'position:fixed;left:' + (r.left + r.width / 2) + 'px;top:' + Math.max(12, r.top - 4) +
      'px;padding:4px 10px;border-radius:8px;font:800 13px/1.2 Manrope,system-ui,sans-serif;background:' + bg +
      ';color:#FFFFFF;pointer-events:none;z-index:9999;white-space:nowrap;will-change:transform,opacity;';
    document.body.appendChild(el);
    if (el.animate) {
      var a = el.animate(
        [
          { transform: 'translate(-50%, 6px) scale(0.92)', opacity: 0.9 },
          { transform: 'translate(-50%, -22px) scale(1)', opacity: 0 }
        ],
        { duration: 280, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
      a.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    } else {
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
    }
  }

  function fxFlash(el, tone) {
    if (!el || reducedMotion() || !el.animate) return;
    var cls = tone === 'bad' ? 'rgba(156,58,44,0.18)' : 'rgba(17,107,87,0.18)';
    el.animate(
      [
        { backgroundColor: cls, transform: 'scale(1.015)' },
        { backgroundColor: 'transparent', transform: 'scale(1)' }
      ],
      { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
    );
  }

  window.FinuchFX = {
    burst: fxBurst,
    floatBadge: fxFloat,
    flash: fxFlash
  };

  window.FinuchShell = {
    getTheme: activeTheme,
    setTheme: function (t) { applyTheme(t, true); },
    toggleTheme: toggleTheme,
    getProgress: getProgress,
    refreshProgress: function () { syncNav(); },
    toggleAside: openSummaryModal,
    openSummaryModal: openSummaryModal,
    closeSummaryModal: closeSummaryModal,
    openRatesModal: openRatesModal,
    closeRatesModal: closeRatesModal,
    syncNav: syncNav,
    setFocus: function (on) {
      document.body.classList.toggle('focus', !!on);
    }
  };

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('fsh-rates-modal');
      if (m && !m.hidden) closeRatesModal();
      var sm = document.getElementById('fsh-summary-modal');
      if (sm && !sm.hidden) closeSummaryModal();
    }
  });
  window.addEventListener('popstate', syncNav);
  window.addEventListener('finuch:nav', syncNav);
  window.addEventListener('finuch:lms-change', function () { syncRailPocket(); syncToolBarMeta(); syncSummaryBadges(); });
  window.addEventListener('finuch:progress', function () { syncRailPocket(); syncToolBarMeta(); syncSummaryBadges(); });
  window.addEventListener('storage', function () { syncRailPocket(); syncToolBarMeta(); syncSummaryBadges(); });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildShell);
  } else {
    buildShell();
  }
})();

/* FinUU · НИУ ВШЭ — LMS App Router & Views (Главная / Программа / Маршрут темы) */
(function () {
  'use strict';

  var STEPS = [
    { idx: 1, short: '1. Суть', title: 'Суть и схемы' },
    { idx: 2, short: '2. Примеры', title: 'Примеры и типовые ошибки' },
    { idx: 3, short: '3. Практика', title: 'Практика и вопросы' },
    { idx: 4, short: '4. Квиз', title: 'Симулятор и квиз' }
  ];

  var TOPICS = [
    {
      id: '1',
      num: 'Тема 1',
      module: 1,
      poolId: 'th1',
      qaId: 'qt1',
      title: 'Основы учета и отчетности',
      desc: 'Баланс, ОФР, ОДДС, метод начисления и кассовый метод, принципы финансового учета.',
      crowMood: 'neutral',
      crowTip: 'Сверь равенство Активы = Обязательства + Капитал перед тем, как переходить к задачам.',
      simHref: 'simulator.html#m1',
      simTitle: 'Симулятор · Модуль М1',
      simDesc: 'Проводки, двойная запись и сборка баланса на сквозном кейсе.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Тема 1',
      pkDesc: 'Короткий квиз по базовым принципам учета на 3 звезды.',
      trainerTaskHint: 'Задачи на баланс, ОФР и метод начисления'
    },
    {
      id: '2.1',
      num: 'Тема 2.1',
      module: 1,
      poolId: 'th21',
      qaId: 'qt21',
      title: 'Внеоборотные активы',
      desc: 'Основные средства (ФСБУ 6/2020), НМА (ФСБУ 14/2022), первоначальная стоимость и амортизация.',
      crowMood: 'thinking',
      crowTip: 'Вычитай ликвидационную стоимость перед расчетом амортизации по ФСБУ 6/2020.',
      simHref: 'simulator.html#m3',
      simTitle: 'Симулятор · Модуль М3',
      simDesc: 'Амортизация, остаточная стоимость ОС и ее влияние на ОФР и баланс.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Внеоборотные активы',
      pkDesc: 'Проверь расчет первоначальной стоимости и 3 способа амортизации.',
      trainerTaskHint: 'Задачи по ФСБУ 6/2020, ФСБУ 14/2022 и НДС 22%'
    },
    {
      id: '2.2',
      num: 'Тема 2.2',
      module: 1,
      poolId: 'th22',
      qaId: 'qt22',
      title: 'Оборотные активы и запасы',
      desc: 'Запасы по ФСБУ 5/2019, оценка ФИФО и по средней, чистая цена продажи, дебиторка и НДС 22%.',
      crowMood: 'thinking',
      crowTip: 'Сравнивай себестоимость запасов с ЧЦП и бери меньшую величину на отчетную дату.',
      simHref: 'simulator.html#m2',
      simTitle: 'Симулятор · Модуль М2',
      simDesc: 'Матрица влияния ошибок П/С/Н на прибыль, запасы и активы баланса.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Оборотные активы',
      pkDesc: 'Быстрый тест по ФИФО, средней стоимости, резерву и НДС 22%.',
      trainerTaskHint: 'Задачи по запасам ФИФО/средней и матрице П/С/Н'
    },
    {
      id: '2.3',
      num: 'Тема 2.3',
      module: 1,
      poolId: 'th23',
      qaId: 'qt23',
      title: 'Обязательства, доходы, расходы и капитал',
      desc: 'Кредиты, резервы, выручка, налог на прибыль 25%, нераспределенная прибыль и структура капитала.',
      crowMood: 'exam',
      crowTip: 'Проверь остаток нераспределенной прибыли на начало периода — частая точка расхождения баланса.',
      simHref: 'simulator.html#m2',
      simTitle: 'Симулятор · Модуль М2',
      simDesc: 'Проверка балансового уравнения и матрицы П/С/Н при ошибках в обязательствах.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Обязательства и капитал',
      pkDesc: 'Закрепи счета капитала, резервы и расчет налога на прибыль 25%.',
      trainerTaskHint: 'Задачи на обязательства, капитал и тренировочный вариант Модуля 1'
    },
    {
      id: '3',
      num: 'Тема 3',
      module: 2,
      poolId: 'm2-t3',
      qaId: 'qt3',
      m2Key: 't3',
      title: 'Анализ БФО и интегрированная отчетность',
      desc: 'Коэффициенты ликвидности и рентабельности, косвенный ОДДС, ESG и кейс «Академия Керамики».',
      crowMood: 'thinking',
      crowTip: 'В косвенном ОДДС рост оборотного актива вычитается, а рост обязательства прибавляется.',
      simHref: 'simulator.html#m5',
      simTitle: 'Симулятор · Модуль М5',
      simDesc: 'Построение косвенного ОДДС и анализ денежного потока компании.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Тема 3',
      pkDesc: 'Тест по коэффициентам анализа БФО, ROE, ROIC и ОДДС.',
      cvmNote: true,
      trainerTaskHint: 'Анализ БФО, ОДДС и разбор кейса «Академия Керамики»'
    },
    {
      id: '4',
      num: 'Тема 4',
      module: 2,
      poolId: 'm2-t4',
      qaId: 'qt4',
      m2Key: 't4',
      title: 'Техника учета и План счетов № 94н',
      desc: 'Двойная запись, активные и пассивные Т-счета, корреспонденция счетов и оборотно-сальдовая ведомость.',
      crowMood: 'neutral',
      crowTip: 'Дебет слева, кредит справа: в каждой проводке сумма Дт равна сумме Кт.',
      simHref: 'simulator.html#m1',
      simTitle: 'Симулятор · Модуль М1',
      simDesc: 'Песочница Плана счетов № 94н, Т-счета и автоматическая ОСВ.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · План счетов и проводки',
      pkDesc: 'Тренировка счетов 01–99 и типовых бухгалтерских проводок.',
      trainerTaskHint: 'Проводки по Плану счетов № 94н и сборка ОСВ'
    },
    {
      id: '5',
      num: 'Тема 5',
      module: 2,
      poolId: 'm2-t5',
      qaId: 'qt5',
      m2Key: 't5',
      title: 'Классификация затрат и себестоимость',
      desc: 'Прямые и косвенные затраты, распределение ОПР, центры ответственности и калькулирование.',
      crowMood: 'thinking',
      crowTip: 'Определяй базу распределения ОПР до деления на объем: машино-часы, зарплата или часы труда.',
      simHref: 'simulator.html#m4',
      simTitle: 'Симулятор · Модуль М4',
      simDesc: 'Интерактивный разбор переменных и постоянных затрат производства.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Затраты и себестоимость',
      pkDesc: 'Квиз по классификации затрат, ОПР, ОХР и центрам ответственности.',
      trainerTaskHint: 'Задачи на распределение ОПР и себестоимость'
    },
    {
      id: '6',
      num: 'Тема 6',
      module: 2,
      poolId: 'm2-t6',
      qaId: 'qt6',
      m2Key: 't6',
      title: 'CVP-анализ, Директ-костинг и ABC',
      desc: 'Маржинальный доход, точка безубыточности, операционный рычаг, Директ vs Абсорпшен и ABC-метод.',
      crowMood: 'exam',
      crowTip: 'Разница прибыли между Абсорпшен и Директ равна ставке постоянных ОПР, умноженной на изменение запасов.',
      simHref: 'simulator.html#m4',
      simTitle: 'Симулятор · Модуль М4 (CVP)',
      simDesc: 'Калькулятор точки безубыточности, запаса прочности и операционного рычага.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · CVP, Директ и ABC',
      pkDesc: 'Проверь формулы ТБУ, маржинальности и распределения затрат по ABC.',
      cvmNote: true,
      trainerTaskHint: 'Задачи на CVP, Директ/Абсорпшен и ABC-калькулирование'
    },
    {
      id: '7',
      num: 'Тема 7',
      module: 2,
      poolId: 'm2-t7',
      qaId: 'qt7',
      m2Key: 't7',
      title: 'Бюджетирование и анализ отклонений',
      desc: 'Мастер-бюджет, БДДС с графиком инкассации, гибкий бюджет и цепные подстановки (Факт − План).',
      crowMood: 'exam',
      crowTip: 'В факторном анализе всегда вычитай План из Факта — знак отклонения покажет экономию или перерасход.',
      simHref: 'simulator.html#m5',
      simTitle: 'Симулятор · Модуль М5 (БДДС)',
      simDesc: 'Интерактивный мастер-бюджет, БДДС и расчет факторных отклонений.',
      pkHref: 'prokachka.html',
      pkTitle: 'Прокачка · Бюджеты и отклонения',
      pkDesc: 'Финальный тест по мастер-бюджету и цепным подстановкам.',
      cvmNote: true,
      trainerTaskHint: 'БДДС, гибкий бюджет и тренировочный экзамен 80 баллов'
    }
  ];

  var TOPIC_MAP = {};
  TOPICS.forEach(function (t) { TOPIC_MAP[t.id] = t; });

  /* Track moved DOM nodes so they always return cleanly to #lms-content-pool without losing listeners */
  var parkedNodes = [];
  var expandedProgramTopic = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function withEmbed(url) {
    if (window.FinuchLMS && typeof window.FinuchLMS.withEmbed === 'function') {
      return window.FinuchLMS.withEmbed(url);
    }
    return url;
  }

  function getLms() {
    return window.FinuchLMS || {
      getState: function () { return { goal: null, currentTopic: '1', completedSteps: {}, lastUrl: '' }; },
      setGoal: function () {},
      setCurrentTopic: function () {},
      markStep: function () {},
      isTopicDone: function () { return false; },
      getProgress: function () { return { doneTopics: 0, totalTopics: 9, topicsPct: 0, overall: 0, solver: { done: 0, total: 16 }, prokachka: { stars: 0, maxStars: 138 } }; },
      withEmbed: function (u) { return u; }
    };
  }

  function restoreParkedNodes() {
    while (parkedNodes.length) {
      var rec = parkedNodes.pop();
      try {
        if (rec.placeholder && rec.placeholder.parentNode) {
          rec.placeholder.parentNode.insertBefore(rec.node, rec.placeholder);
          rec.placeholder.parentNode.removeChild(rec.placeholder);
        } else if (rec.origParent) {
          rec.origParent.appendChild(rec.node);
        }
        if (rec.node && rec.node.classList) {
          rec.node.classList.remove('fsh-sec-hidden');
        }
      } catch (e) {}
    }
  }

  function borrowNode(node, targetContainer) {
    if (!node || !targetContainer || !node.parentNode) return false;
    var ph = document.createComment('lms-park');
    var origParent = node.parentNode;
    origParent.insertBefore(ph, node);
    node.classList.remove('fsh-sec-hidden');
    targetContainer.appendChild(node);
    parkedNodes.push({ node: node, origParent: origParent, placeholder: ph });
    return true;
  }

  function findPoolSection(topic) {
    var pool = document.getElementById('lms-content-pool');
    var scope = pool || document;
    var el = scope.querySelector('[data-lms-topic="' + topic.id + '"]');
    if (!el && topic.poolId) el = document.getElementById(topic.poolId);
    return el;
  }

  function getGoalOrder(goal) {
    if (goal === 'exam') return ['3', '4', '5', '6', '7', '1', '2.1', '2.2', '2.3'];
    if (goal === 'kr1') return ['1', '2.1', '2.2', '2.3'];
    return ['1', '2.1', '2.2', '2.3', '3', '4', '5', '6', '7'];
  }

  function getTopicStepsDone(st, topicId) {
    var arr = (st.completedSteps && st.completedSteps[topicId]) || [];
    return Array.isArray(arr) ? arr : [];
  }

  function getNextIncompleteStep(st, topicId) {
    var done = getTopicStepsDone(st, topicId);
    for (var s = 1; s <= 4; s++) {
      if (done.indexOf(s) === -1) return s;
    }
    return 1;
  }

  function getTopicStatusLabel(st, topicId) {
    var done = getTopicStepsDone(st, topicId);
    if (done.length >= 4) return { text: 'Пройдена', cls: 'is-done' };
    if (done.length > 0 || st.currentTopic === topicId) return { text: 'В работе', cls: 'is-work' };
    return { text: 'Впереди', cls: 'is-todo' };
  }

  function resolveCurrentTopic(st) {
    if (st.currentTopic && TOPIC_MAP[st.currentTopic]) return TOPIC_MAP[st.currentTopic];
    var order = getGoalOrder(st.goal);
    for (var i = 0; i < order.length; i++) {
      if (getTopicStepsDone(st, order[i]).length < 4) return TOPIC_MAP[order[i]];
    }
    return TOPIC_MAP[order[0]] || TOPICS[0];
  }

  function getNextTopicInGoal(goal, currentTopicId) {
    var order = getGoalOrder(goal);
    var idx = order.indexOf(currentTopicId);
    if (idx >= 0 && idx + 1 < order.length) return TOPIC_MAP[order[idx + 1]];
    return null;
  }

  function crowFallbackSvg(size) {
    var sz = Number(size) || 64;
    return (
      '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="30" fill="#0d1f31"/>' +
        '<circle cx="24" cy="27" r="5" fill="#FFFFFF"/><circle cx="25" cy="27" r="2.2" fill="#0d1f31"/>' +
        '<circle cx="40" cy="27" r="5" fill="#FFFFFF"/><circle cx="39" cy="27" r="2.2" fill="#0d1f31"/>' +
        '<path d="M26 37 L38 37 L32 45 Z" fill="#F5B041"/>' +
      '</svg>'
    );
  }

  function renderCrowAvatar(mood, size) {
    if (window.FinuchCrow && typeof window.FinuchCrow.svg === 'function') {
      return window.FinuchCrow.svg(mood || 'neutral', size || 64, { facing: 'left' });
    }
    return crowFallbackSvg(size || 64);
  }

  /* ===================== URL & HISTORY ROUTER ===================== */
  function parseRouteFromLocation() {
    var params;
    try {
      params = new URLSearchParams(location.search || '');
    } catch (e) {
      params = { get: function () { return null; } };
    }
    var topicParam = params.get('topic');
    if (topicParam && TOPIC_MAP[topicParam]) {
      var stepNum = Number(params.get('step') || 0);
      if (!(stepNum >= 1 && stepNum <= 4)) {
        stepNum = getNextIncompleteStep(getLms().getState(), topicParam);
      }
      return { view: 'topic', topic: topicParam, step: stepNum };
    }
    var viewParam = params.get('view');
    if (viewParam === 'program') {
      return { view: 'program' };
    }
    // Support legacy hash deep-links gracefully
    var hash = (location.hash || '').replace(/^#/, '');
    if (hash) {
      if (hash === 'th1' || /^t1-/.test(hash)) return { view: 'topic', topic: '1', step: /^t1-/.test(hash) ? 2 : 1 };
      if (hash === 'th21' || /^t21-/.test(hash)) return { view: 'topic', topic: '2.1', step: /^t21-/.test(hash) ? 2 : 1 };
      if (hash === 'th22' || /^t22-/.test(hash)) return { view: 'topic', topic: '2.2', step: /^t22-/.test(hash) ? 2 : 1 };
      if (hash === 'th23' || /^t23-/.test(hash)) return { view: 'topic', topic: '2.3', step: /^t23-/.test(hash) ? 2 : 1 };
      var m2Match = hash.match(/^m2-t([3-7])/);
      if (m2Match) return { view: 'topic', topic: m2Match[1], step: 1 };
      if (hash === 'theory' || hash === 'questions-bank') return { view: 'topic', topic: getLms().getState().currentTopic || '1', step: 3 };
      if (hash === 'cheat' || hash === 'cheat-sheet') return { view: 'topic', topic: getLms().getState().currentTopic || '1', step: 4 };
    }
    return { view: 'home' };
  }

  function buildRouteUrl(route) {
    var base = 'index.html';
    if (route.view === 'program') {
      base = 'index.html?view=program';
    } else if (route.view === 'topic' && route.topic) {
      base = 'index.html?topic=' + encodeURIComponent(route.topic) + '&step=' + (route.step || 1);
    }
    return withEmbed(base);
  }

  function navigate(route, opts) {
    opts = opts || {};
    var url = buildRouteUrl(route);
    if (route.view === 'topic' && route.topic && TOPIC_MAP[route.topic]) {
      getLms().setCurrentTopic(route.topic);
      expandedProgramTopic = route.topic;
    }
    if (!opts.skipPush) {
      try {
        if (opts.replace) history.replaceState(route, '', url);
        else history.pushState(route, '', url);
      } catch (e) {}
    }
    try {
      window.dispatchEvent(new Event('finuch:nav'));
    } catch (e) {}
    render(route);
    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  /* ===================== VIDEO GUIDE MODAL ===================== */
  function openVideoModal() {
    var existing = document.getElementById('lms-video-modal');
    if (existing) {
      existing.hidden = false;
      var cb = existing.querySelector('.lms-modal-close');
      if (cb) cb.focus();
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'lms-modal-backdrop';
    wrap.id = 'lms-video-modal';
    wrap.innerHTML =
      '<div class="lms-modal lms-modal-wide" role="dialog" aria-modal="true" aria-labelledby="lms-video-title">' +
        '<div class="lms-modal-head">' +
          '<h2 id="lms-video-title">Видео-гид по порталу · 30 секунд</h2>' +
          '<button type="button" class="lms-modal-close" aria-label="Закрыть видео-гид">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="lms-video-wrap">' +
          '<video id="lms-guide-player" controls playsinline preload="metadata" poster="assets/guide-poster.png">' +
            '<source src="video/portal-guide.mp4" type="video/mp4">' +
            '<source src="assets/guide.mp4" type="video/mp4">' +
          '</video>' +
        '</div>' +
        '<p class="lms-modal-note" id="lms-video-note">Краткий обзор разделов: Программа тем 1–7, Симулятор проводок и БДДС, Тренажер на 80 баллов и Прокачка.</p>' +
      '</div>';

    function closeVideo() {
      var player = wrap.querySelector('video');
      if (player && typeof player.pause === 'function') player.pause();
      wrap.hidden = true;
    }

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('.lms-modal-close')) closeVideo();
    });
    document.body.appendChild(wrap);
    var cbtn = wrap.querySelector('.lms-modal-close');
    if (cbtn) cbtn.focus();
  }

  /* ===================== GOAL SWITCHER FRAGMENT ===================== */
  function renderGoalSwitcherHtml(goal) {
    var goals = [
      { id: 'order', label: 'С 1-й темы' },
      { id: 'kr1', label: 'КР1' },
      { id: 'exam', label: 'Экзамен' }
    ];
    var btns = goals.map(function (g) {
      var pressed = goal === g.id ? 'true' : 'false';
      return '<button type="button" class="lms-goal-btn" data-lms-goal="' + g.id + '" aria-pressed="' + pressed + '">' + g.label + '</button>';
    }).join('');
    return '<div class="lms-goal-seg" role="group" aria-label="Цель обучения">' + btns + '</div>';
  }

  /* ===================== VIEW 1: HOME (.lms-home) ===================== */
  function renderHome(mount) {
    var lms = getLms();
    var st = lms.getState();
    var prog = lms.getProgress();
    var cur = resolveCurrentTopic(st);
    var doneSteps = getTopicStepsDone(st, cur.id);
    var nextStep = getNextIncompleteStep(st, cur.id);
    var isFresh = prog.completedStepsCount === 0;
    var ctaLabel = isFresh ? 'Начать с Темы ' + cur.id + ' →' : 'Продолжить маршрут →';
    var eyebrow = 'МОДУЛЬ ' + cur.module + ' · ШАГ ' + nextStep + ' ИЗ 4';

    var segsHtml = STEPS.map(function (sp) {
      var isDone = doneSteps.indexOf(sp.idx) !== -1;
      var isCur = !isDone && sp.idx === nextStep;
      var cls = isDone ? 'is-done' : (isCur ? 'is-cur' : '');
      return (
        '<div class="lms-seg-item ' + cls + '">' +
          '<div class="lms-seg-bar"></div>' +
          '<span class="lms-seg-lbl">' + sp.short + '</span>' +
        '</div>'
      );
    }).join('');

    var stepsListHtml = STEPS.map(function (sp) {
      var isDone = doneSteps.indexOf(sp.idx) !== -1;
      var isCur = !isDone && sp.idx === nextStep;
      var statusTxt = isDone ? 'Пройден' : (isCur ? 'Текущий' : 'Впереди');
      var cls = isDone ? 'is-done' : (isCur ? 'is-cur' : '');
      var href = buildRouteUrl({ view: 'topic', topic: cur.id, step: sp.idx });
      return (
        '<a class="lms-listrow ' + cls + '" href="' + href + '" data-lms-go-topic="' + cur.id + '" data-lms-go-step="' + sp.idx + '">' +
          '<span class="lms-listrow-l">' +
            '<span class="lms-step-num">' + (isDone ? '✓' : sp.idx) + '</span>' +
            '<span class="lms-listrow-name">' + sp.title + '</span>' +
          '</span>' +
          '<span class="lms-listrow-st">' + statusTxt + '</span>' +
        '</a>'
      );
    }).join('');

    var solverMeta = prog.solver ? (prog.solver.done + '/' + prog.solver.total + ' задач') : '16 задач';
    var pkMeta = prog.prokachka ? (prog.prokachka.stars + '/' + prog.prokachka.maxStars + ' зв.') : 'Квизы';

    mount.innerHTML =
      '<div class="lms-home">' +
        '<div class="lms-topbar">' +
          '<div class="lms-topbar-in">' +
            '<div class="lms-topbar-stat">Пройдено тем: <span class="lms-prog-count">' + prog.doneTopics + ' из ' + prog.totalTopics + '</span></div>' +
            renderGoalSwitcherHtml(st.goal) +
          '</div>' +
        '</div>' +

        '<div class="lms-page">' +
          '<section class="lms-hero-console" aria-label="Текущая тема маршрута">' +
            '<div class="lms-hero-main">' +
              '<div class="lms-hero-eyebrow">' + eyebrow + '</div>' +
              '<h1>' + esc(cur.num + '. ' + cur.title) + '</h1>' +
              '<p class="lms-hero-desc">' + esc(cur.desc) + '</p>' +
              '<div class="lms-segs" aria-label="Прогресс по 4 шагам темы">' + segsHtml + '</div>' +
              '<div class="lms-hero-cta-row">' +
                '<a class="lms-hero-btn" href="' + buildRouteUrl({ view: 'topic', topic: cur.id, step: nextStep }) + '" data-lms-go-topic="' + cur.id + '" data-lms-go-step="' + nextStep + '">' + ctaLabel + '</a>' +
                '<a class="lms-hero-sec" href="' + buildRouteUrl({ view: 'program' }) + '" data-lms-go-view="program">Вся программа</a>' +
              '</div>' +
            '</div>' +
            '<div class="lms-hero-crow">' +
              '<div class="lms-hero-crow-art" aria-hidden="true">' + renderCrowAvatar(cur.crowMood, 72) + '</div>' +
              '<p class="lms-hero-note">' + esc(cur.crowTip) + '</p>' +
            '</div>' +
          '</section>' +

          '<div class="lms-grid2">' +
            '<section class="lms-card">' +
              '<div class="lms-card-head">' +
                '<h2>Шаги текущей темы</h2>' +
                '<a href="' + buildRouteUrl({ view: 'program' }) + '" data-lms-go-view="program">Сменить тему</a>' +
              '</div>' +
              '<div class="lms-list">' + stepsListHtml + '</div>' +
            '</section>' +

            '<section class="lms-card">' +
              '<div class="lms-card-head">' +
                '<h2>Инструменты и контроль</h2>' +
              '</div>' +
              '<div class="lms-list">' +
                '<a class="lms-listrow" href="' + withEmbed('simulator.html') + '"><span class="lms-listrow-name">Симулятор учета (М1–М5)</span><span class="lms-listrow-meta">Дт/Кт · CVP · БДДС</span></a>' +
                '<a class="lms-listrow" href="' + withEmbed('trainer.html#solve') + '"><span class="lms-listrow-name">Тренажер и экзамен 80 б.</span><span class="lms-listrow-meta lms-mono">' + solverMeta + '</span></a>' +
                '<a class="lms-listrow" href="' + withEmbed('prokachka.html') + '"><span class="lms-listrow-name">Прокачка по темам</span><span class="lms-listrow-meta lms-mono">' + pkMeta + '</span></a>' +
                '<a class="lms-listrow" href="' + withEmbed('cvm.html') + '"><span class="lms-listrow-name">Деловая игра ЦВМ</span><span class="lms-listrow-meta">Кейс и решения</span></a>' +
                '<button type="button" class="lms-listrow" id="lms-open-video"><span class="lms-listrow-name">Видео-гид 30 с</span><span class="lms-listrow-meta">Смотреть обзор</span></button>' +
              '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +
      '</div>';

    var vBtn = document.getElementById('lms-open-video');
    if (vBtn) vBtn.addEventListener('click', openVideoModal);
  }

  /* ===================== VIEW 2: PROGRAM (.lms-program) ===================== */
  function renderTopicAccordion(topic, st, isOpen) {
    var done = getTopicStepsDone(st, topic.id);
    var status = getTopicStatusLabel(st, topic.id);
    var nextStep = getNextIncompleteStep(st, topic.id);
    var isCurrent = st.currentTopic === topic.id;

    var bodyHtml = '';
    if (isOpen) {
      var stepRows = STEPS.map(function (sp) {
        var isDone = done.indexOf(sp.idx) !== -1;
        var isCur = !isDone && sp.idx === nextStep;
        var href = buildRouteUrl({ view: 'topic', topic: topic.id, step: sp.idx });
        return (
          '<a class="lms-listrow ' + (isDone ? 'is-done' : (isCur ? 'is-cur' : '')) + '" href="' + href + '" data-lms-go-topic="' + topic.id + '" data-lms-go-step="' + sp.idx + '">' +
            '<span class="lms-listrow-l">' +
              '<span class="lms-step-num">' + (isDone ? '✓' : sp.idx) + '</span>' +
              '<span class="lms-listrow-name">' + sp.title + '</span>' +
            '</span>' +
            '<span class="lms-listrow-st">' + (isDone ? 'Пройден' : (isCur ? 'Текущий' : 'Впереди')) + '</span>' +
          '</a>'
        );
      }).join('');

      bodyHtml =
        '<div class="lms-topic-body">' +
          '<p class="lms-topic-desc">' + esc(topic.desc) + '</p>' +
          '<div class="lms-list">' + stepRows + '</div>' +
          '<div class="lms-topic-foot">' +
            '<span class="lms-topic-progress">Шагов выполнено: <span class="lms-mono">' + done.length + ' из 4</span></span>' +
            '<a class="lms-cta-btn" href="' + buildRouteUrl({ view: 'topic', topic: topic.id, step: nextStep }) + '" data-lms-go-topic="' + topic.id + '" data-lms-go-step="' + nextStep + '">Открыть тему →</a>' +
          '</div>' +
        '</div>';
    }

    return (
      '<article class="lms-topic-item ' + (isCurrent ? 'is-active' : '') + (isOpen ? ' is-open' : '') + '">' +
        '<button type="button" class="lms-topic-trigger" data-lms-acc="' + topic.id + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
          '<span class="lms-topic-trigger-l">' +
            '<span class="lms-topic-num">' + esc(topic.id) + '</span>' +
            '<span class="lms-topic-title">' + esc(topic.title) + '</span>' +
          '</span>' +
          '<span class="lms-topic-trigger-r">' +
            '<span class="lms-topic-st ' + status.cls + '">' + status.text + '</span>' +
            '<span class="lms-chev" aria-hidden="true"></span>' +
          '</span>' +
        '</button>' +
        bodyHtml +
      '</article>'
    );
  }

  function renderProgram(mount) {
    var lms = getLms();
    var st = lms.getState();
    var prog = lms.getProgress();
    var cur = resolveCurrentTopic(st);
    var activeId = expandedProgramTopic && TOPIC_MAP[expandedProgramTopic] ? expandedProgramTopic : cur.id;

    var m1Topics = TOPICS.filter(function (t) { return t.module === 1; });
    var m2Topics = TOPICS.filter(function (t) { return t.module === 2; });
    var m1Done = m1Topics.filter(function (t) { return getTopicStepsDone(st, t.id).length >= 4; }).length;
    var m2Done = m2Topics.filter(function (t) { return getTopicStepsDone(st, t.id).length >= 4; }).length;

    mount.innerHTML =
      '<div class="lms-program">' +
        '<div class="lms-topbar">' +
          '<div class="lms-topbar-in">' +
            '<div class="lms-topbar-stat">Пройдено тем: <span class="lms-prog-count">' + prog.doneTopics + ' из ' + prog.totalTopics + '</span></div>' +
            renderGoalSwitcherHtml(st.goal) +
          '</div>' +
        '</div>' +

        '<div class="lms-page">' +
          '<div class="lms-prog-head">' +
            '<h1>Программа курса · Темы 1–7</h1>' +
            '<p>Нажми на любую тему, чтобы раскрыть ее шаги и открыть конспект.</p>' +
          '</div>' +

          '<section class="lms-mod" aria-label="Модуль 1">' +
            '<div class="lms-mod-head">' +
              '<h2>Модуль 1 · Темы 1–2 · КР1</h2>' +
              '<span class="lms-mod-count">' + m1Done + ' из ' + m1Topics.length + '</span>' +
            '</div>' +
            '<div class="lms-prog-sheet">' +
              m1Topics.map(function (t) { return renderTopicAccordion(t, st, t.id === activeId); }).join('') +
            '</div>' +
          '</section>' +

          '<section class="lms-mod" aria-label="Модуль 2">' +
            '<div class="lms-mod-head">' +
              '<h2>Модуль 2 · Темы 3–7 · Экзамен</h2>' +
              '<span class="lms-mod-count">' + m2Done + ' из ' + m2Topics.length + '</span>' +
            '</div>' +
            '<div class="lms-prog-sheet">' +
              m2Topics.map(function (t) { return renderTopicAccordion(t, st, t.id === activeId); }).join('') +
            '</div>' +
          '</section>' +

          '<section class="lms-special-card" aria-label="Деловая игра ЦВМ и учебный кейс">' +
            '<div class="lms-special-copy">' +
              '<h3>Деловая игра ЦВМ и Кейс «Академия Керамики»</h3>' +
              '<p>Командный разбор отчетности и интерактивная деловая игра (вместе до 20% итоговой оценки ВШЭ).</p>' +
            '</div>' +
            '<div class="lms-special-actions">' +
              '<a class="lms-sec-btn" href="' + withEmbed('cvm.html') + '">Открыть Игру ЦВМ →</a>' +
              '<a class="lms-sec-btn" href="' + buildRouteUrl({ view: 'topic', topic: '3', step: 1 }) + '" data-lms-go-topic="3" data-lms-go-step="1">Кейс в Теме 3</a>' +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  /* ===================== VIEW 3: TOPIC ROUTE (.lms-route) ===================== */
  function collectTopicTraps(topic) {
    var items = [];
    var M2 = window.FINUCH_M2 || {};
    if (topic.module === 1 && Array.isArray(M2.kr1Traps) && M2.kr1Traps.length) {
      var perTopic = {
        '1': [0, 1, 2],
        '2.1': [3, 4, 5],
        '2.2': [6, 7, 8],
        '2.3': [9, 10, 11]
      };
      var picks = perTopic[topic.id] || [0, 1, 2];
      picks.forEach(function (idx) {
        var tr = M2.kr1Traps[idx];
        if (tr) items.push({ title: tr.title || tr.q || 'Типовая ошибка', text: tr.rule || tr.text || tr.fix || tr.a || '' });
      });
    }
    if (topic.id === '4' && Array.isArray(M2.accounts)) {
      M2.accounts.slice(0, 6).forEach(function (ac) {
        if (ac.trap) items.push({ title: 'Счет ' + ac.code + ' · ' + ac.name, text: ac.trap });
      });
    }
    if (!items.length) {
      items.push({ title: 'На что обратить внимание в ' + topic.num, text: topic.crowTip });
    }
    return items;
  }

  function mountTopicQuestions(topic, container) {
    var pool = document.getElementById('lms-content-pool') || document;
    var qaRoot = pool.querySelector('#questions-bank') || pool.querySelector('#theory');
    var heading = qaRoot ? qaRoot.querySelector('#' + topic.qaId) : document.getElementById(topic.qaId);
    var movedCount = 0;

    if (heading) {
      var toolbar = document.createElement('div');
      toolbar.className = 'sol-toolbar';
      toolbar.innerHTML =
        '<span>Сначала сформулируй ответ устно, затем раскрой самопроверку.</span>' +
        '<div class="sol-btns">' +
          '<button type="button" class="sol-btn" data-qa-all="open">Раскрыть все ответы</button>' +
          '<button type="button" class="sol-btn" data-qa-all="close">Свернуть все ответы</button>' +
        '</div>';
      container.appendChild(toolbar);

      var cur = heading.nextElementSibling;
      while (cur && !cur.classList.contains('qa-topic') && cur.tagName !== 'H3' && !cur.classList.contains('back')) {
        var next = cur.nextElementSibling;
        if (cur.classList.contains('qa')) {
          borrowNode(cur, container);
          movedCount += 1;
        }
        cur = next;
      }
    }

    if (movedCount === 0 && window.FINUCH_M2 && Array.isArray(window.FINUCH_M2.cards) && topic.m2Key) {
      var list = window.FINUCH_M2.cards.filter(function (c) { return c[0] === topic.m2Key; });
      if (list.length) {
        var box = document.createElement('div');
        box.className = 'lms-step-body';
        var h =
          '<div class="sol-toolbar">' +
            '<span>Контрольных вопросов по теме: ' + list.length + '</span>' +
            '<div class="sol-btns">' +
              '<button type="button" class="sol-btn" data-qa-all="open">Раскрыть все ответы</button>' +
              '<button type="button" class="sol-btn" data-qa-all="close">Свернуть все ответы</button>' +
            '</div>' +
          '</div>';
        list.forEach(function (c) {
          h +=
            '<div class="qa">' +
              '<p class="q">' + esc(c[1]) + '</p>' +
              '<details class="qa-ans"><summary>Показать ответ</summary><div class="qa-ans-body"><p class="a">' + esc(c[2]) + '</p></div></details>' +
            '</div>';
        });
        box.innerHTML = h;
        container.appendChild(box);
        movedCount = list.length;
      }
    }

    if (movedCount === 0) {
      var empty = document.createElement('div');
      empty.className = 'lms-info-box';
      empty.innerHTML =
        '<h3>Контрольные вопросы по теме</h3>' +
        '<p>Все вопросы и карточки для самопроверки по «' + esc(topic.title) + '» доступны в интерактивном Тренажере.</p>';
      container.appendChild(empty);
    }
  }

  function renderTopicRoute(mount, topicId, stepIdx) {
    var lms = getLms();
    var st = lms.getState();
    var topic = TOPIC_MAP[topicId] || TOPICS[0];
    var step = (stepIdx >= 1 && stepIdx <= 4) ? stepIdx : 1;
    var doneSteps = getTopicStepsDone(st, topic.id);
    var isTopicCompleted = doneSteps.length >= 4;
    var nextTopic = getNextTopicInGoal(st.goal, topic.id);

    var trackHtml = STEPS.map(function (sp) {
      var isCur = sp.idx === step;
      var isDone = doneSteps.indexOf(sp.idx) !== -1;
      var href = buildRouteUrl({ view: 'topic', topic: topic.id, step: sp.idx });
      var shortLbl = sp.short.replace(/^\d+\.\s*/, '');
      return (
        '<a class="lms-track-btn ' + (isDone ? 'is-done' : '') + '" href="' + href + '"' +
        (isCur ? ' aria-current="step"' : '') +
        ' data-lms-go-topic="' + topic.id + '" data-lms-go-step="' + sp.idx + '">' +
          '<span class="lms-track-idx">' + (isDone ? '✓' : sp.idx) + '</span>' +
          '<span class="lms-track-lbl">' + shortLbl + '</span>' +
        '</a>'
      );
    }).join('');

    var nextTitle = step < 4
      ? 'Шаг ' + (step + 1) + ' · ' + STEPS[step].title
      : (nextTopic ? nextTopic.num + '. ' + nextTopic.title : 'Возврат в программу курса');
    var nextBtnText = step < 4 ? 'Дальше →' : (nextTopic ? 'К следующей теме →' : 'Завершить и в Программу →');
    var prevBtnHtml = step > 1
      ? '<a class="lms-sec-btn" href="' + buildRouteUrl({ view: 'topic', topic: topic.id, step: step - 1 }) + '" data-lms-go-topic="' + topic.id + '" data-lms-go-step="' + (step - 1) + '">← Назад</a>'
      : '';

    mount.innerHTML =
      '<div class="lms-route-wrap lms-route">' +
        '<div class="lms-mat-top lms-route-bar">' +
          '<div class="lms-mat-row">' +
            '<a class="lms-back-link" href="' + buildRouteUrl({ view: 'program' }) + '" data-lms-go-view="program">← Программа</a>' +
            '<h1 class="lms-mat-title">' + esc(topic.num + '. ' + topic.title) + '</h1>' +
          '</div>' +
          '<nav class="lms-track" aria-label="Шаги темы">' + trackHtml + '</nav>' +
        '</div>' +

        '<div class="lms-step-body" id="lms-step-stage"></div>' +

        '<div class="lms-next-card">' +
          '<div class="lms-next-copy">' +
            '<small>Следующий шаг маршрута</small>' +
            '<b>' + esc(nextTitle) + '</b>' +
          '</div>' +
          '<div class="lms-next-actions">' +
            prevBtnHtml +
            '<button type="button" class="lms-cta-btn" id="lms-next-step-btn">' + nextBtnText + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var stage = document.getElementById('lms-step-stage');
    var sec = findPoolSection(topic);

    if (step === 1) {
      if (sec) {
        var hasKblock = !!sec.querySelector('.kblock, .m2-diagram');
        if (hasKblock) stage.classList.add('lms-mode-theory');
        borrowNode(sec, stage);
      } else {
        stage.innerHTML =
          '<div class="lms-info-box">' +
            '<h2>' + esc(topic.num + '. ' + topic.title) + '</h2>' +
            '<p>' + esc(topic.desc) + '</p>' +
          '</div>';
      }
    } else if (step === 2) {
      if (sec) {
        var hasTasks = !!sec.querySelector('article.task');
        if (hasTasks) {
          stage.classList.add('lms-mode-examples');
          borrowNode(sec, stage);
        } else {
          var noTasks = document.createElement('div');
          noTasks.className = 'lms-info-box';
          noTasks.innerHTML =
            '<h2>Разбор примеров по теме</h2>' +
            '<p>Интерактивные расчетные задачи по этой теме собраны на шаге 3 и в Тренажере.</p>';
          stage.appendChild(noTasks);
        }
      }

      var trapsPool = document.getElementById('m2-traps') || document.getElementById('m2-kr1-traps');
      if (topic.module === 1 && trapsPool && trapsPool.children.length > 0 && trapsPool.closest('#lms-content-pool')) {
        var trapBox = document.createElement('div');
        trapBox.className = 'lms-info-box';
        trapBox.innerHTML = '<h3>Типовые ошибки и проверка перед контрольной</h3>';
        borrowNode(trapsPool, trapBox);
        stage.appendChild(trapBox);
      } else {
        var traps = collectTopicTraps(topic);
        var tWrap = document.createElement('div');
        tWrap.className = 'lms-info-box';
        tWrap.innerHTML =
          '<h3>Типовые ошибки по теме</h3>' +
          '<div class="lms-trap-grid">' +
            traps.map(function (tr) {
              return '<div class="lms-trap-item"><b>' + esc(tr.title) + '</b><p>' + esc(tr.text) + '</p></div>';
            }).join('') +
          '</div>';
        stage.appendChild(tWrap);
      }
    } else if (step === 3) {
      var trainerUrl = withEmbed('trainer.html?from=topic&topic=' + encodeURIComponent(topic.id) + '#solve');
      var cardsUrl = withEmbed('trainer.html?from=topic&topic=' + encodeURIComponent(topic.id) + '#cards');
      var ctaBox = document.createElement('div');
      ctaBox.className = 'lms-action-grid';
      ctaBox.innerHTML =
        '<a class="lms-action-card" href="' + trainerUrl + '">' +
          '<b>Решать задачи в Тренажере</b>' +
          '<span>' + esc(topic.trainerTaskHint) + ' с пошаговой проверкой чисел.</span>' +
          '<em>Перейти в Тренажер →</em>' +
        '</a>' +
        '<a class="lms-action-card" href="' + cardsUrl + '">' +
          '<b>Карточки для повторения</b>' +
          '<span>Самопроверка определений, формул и критериев оценки.</span>' +
          '<em>Открыть карточки →</em>' +
        '</a>';
      stage.appendChild(ctaBox);

      mountTopicQuestions(topic, stage);
    } else if (step === 4) {
      var cardsHtml =
        '<div class="lms-action-grid">' +
          '<a class="lms-action-card" href="' + withEmbed(topic.simHref) + '">' +
            '<b>' + esc(topic.simTitle) + '</b>' +
            '<span>' + esc(topic.simDesc) + '</span>' +
            '<em>Открыть Симулятор →</em>' +
          '</a>' +
          '<a class="lms-action-card" href="' + withEmbed(topic.pkHref) + '">' +
            '<b>' + esc(topic.pkTitle) + '</b>' +
            '<span>' + esc(topic.pkDesc) + '</span>' +
            '<em>Открыть Прокачку →</em>' +
          '</a>' +
          (topic.cvmNote
            ? '<a class="lms-action-card" href="' + withEmbed('cvm.html') + '">' +
                '<b>Деловая игра ЦВМ</b>' +
                '<span>Примени финансовый и управленческий анализ в управленческой симуляции.</span>' +
                '<em>Перейти к Игре ЦВМ →</em>' +
              '</a>'
            : '') +
          '<div class="lms-action-card">' +
            '<b>Статус темы</b>' +
            '<span>' + (isTopicCompleted ? 'Все 4 шага темы отмечены как пройденные.' : 'Отметь тему пройденной, когда закрепишь материал в Симуляторе и Прокачке.') + '</span>' +
            '<button type="button" class="' + (isTopicCompleted ? 'lms-sec-btn' : 'lms-cta-btn') + '" id="lms-toggle-topic-done">' +
              (isTopicCompleted ? 'Тема пройдена ✓ (снять отметку)' : 'Отметить тему пройденной') +
            '</button>' +
          '</div>' +
        '</div>';
      stage.innerHTML = cardsHtml;

      var cheatNode = document.getElementById('cheat-sheet') || document.getElementById('cheat');
      if (cheatNode && cheatNode.closest('#lms-content-pool')) {
        var det = document.createElement('details');
        det.className = 'sol-box';
        det.innerHTML = '<summary>Памятка формул и правил по курсу</summary><div class="sol-body" id="lms-cheat-slot"></div>';
        stage.appendChild(det);
        borrowNode(cheatNode, det.querySelector('#lms-cheat-slot'));
      }

      var doneBtn = document.getElementById('lms-toggle-topic-done');
      if (doneBtn) {
        doneBtn.addEventListener('click', function () {
          var mark = !lms.isTopicDone(topic.id);
          for (var i = 1; i <= 4; i++) lms.markStep(topic.id, i, mark);
          if (mark && window.FinuchFX && window.FinuchFX.burst) {
            window.FinuchFX.burst(doneBtn, 12);
          }
          render({ view: 'topic', topic: topic.id, step: 4 });
        });
      }
    }

    // Wrap bare wide tables inside stage for 375px safety
    var tables = stage.querySelectorAll('table');
    for (var ti = 0; ti < tables.length; ti++) {
      var tbl = tables[ti];
      if (!tbl.closest('.tbl-wrap, .tbl, .psn-wrap')) {
        var tw = document.createElement('div');
        tw.className = 'tbl-wrap';
        tbl.parentNode.insertBefore(tw, tbl);
        tw.appendChild(tbl);
      }
    }

    var nextBtn = document.getElementById('lms-next-step-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        lms.markStep(topic.id, step, true);
        if (step < 4) {
          navigate({ view: 'topic', topic: topic.id, step: step + 1 });
        } else if (nextTopic) {
          navigate({ view: 'topic', topic: nextTopic.id, step: 1 });
        } else {
          navigate({ view: 'program' });
        }
      });
    }
  }

  /* ===================== MASTER RENDER & DELEGATED EVENTS ===================== */
  function render(route) {
    var mount = document.getElementById('lms-root');
    if (!mount) return;
    restoreParkedNodes();

    var r = route || parseRouteFromLocation();
    if (r.view === 'program') {
      renderProgram(mount);
    } else if (r.view === 'topic' && r.topic) {
      renderTopicRoute(mount, r.topic, r.step || 1);
    } else {
      renderHome(mount);
    }

    if (window.FinuchGloss && typeof window.FinuchGloss.refresh === 'function') {
      window.FinuchGloss.refresh(mount);
    }
  }

  function bindGlobalHandlers() {
    var mount = document.getElementById('lms-root');
    if (!mount || mount.dataset.lmsBound) return;
    mount.dataset.lmsBound = '1';

    mount.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      // Goal switcher
      var goalBtn = target.closest('[data-lms-goal]');
      if (goalBtn) {
        var g = goalBtn.getAttribute('data-lms-goal');
        getLms().setGoal(g);
        expandedProgramTopic = getLms().getState().currentTopic;
        render(parseRouteFromLocation());
        return;
      }

      // Program accordion toggle
      var accBtn = target.closest('[data-lms-acc]');
      if (accBtn) {
        var tid = accBtn.getAttribute('data-lms-acc');
        expandedProgramTopic = (expandedProgramTopic === tid) ? null : tid;
        render({ view: 'program' });
        return;
      }

      // Expand/collapse all solutions or Q&A inside stage
      var solBtn = target.closest('[data-sol-all]');
      if (solBtn) {
        var openSol = solBtn.getAttribute('data-sol-all') === 'open';
        var boxes = mount.querySelectorAll('details.sol-box');
        for (var i = 0; i < boxes.length; i++) boxes[i].open = openSol;
        return;
      }
      var qaBtn = target.closest('[data-qa-all]');
      if (qaBtn) {
        var openQa = qaBtn.getAttribute('data-qa-all') === 'open';
        var qas = mount.querySelectorAll('details.qa-ans');
        for (var j = 0; j < qas.length; j++) qas[j].open = openQa;
        return;
      }

      // Internal SPA navigation links
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var goTopic = target.closest('[data-lms-go-topic]');
      if (goTopic) {
        e.preventDefault();
        var tId = goTopic.getAttribute('data-lms-go-topic');
        var sIdx = Number(goTopic.getAttribute('data-lms-go-step') || 1);
        navigate({ view: 'topic', topic: tId, step: sIdx });
        return;
      }
      var goView = target.closest('[data-lms-go-view]');
      if (goView) {
        e.preventDefault();
        var v = goView.getAttribute('data-lms-go-view');
        navigate({ view: v === 'program' ? 'program' : 'home' });
      }
    });

    window.addEventListener('popstate', function () {
      render(parseRouteFromLocation());
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var vm = document.getElementById('lms-video-modal');
        if (vm && !vm.hidden) {
          var player = vm.querySelector('video');
          if (player && typeof player.pause === 'function') player.pause();
          vm.hidden = true;
        }
      }
    });
  }

  function init() {
    var mount = document.getElementById('lms-root');
    if (!mount) return;
    bindGlobalHandlers();
    var initialRoute = parseRouteFromLocation();
    if (initialRoute.view === 'topic' && initialRoute.topic) {
      getLms().setCurrentTopic(initialRoute.topic);
      expandedProgramTopic = initialRoute.topic;
    } else {
      expandedProgramTopic = getLms().getState().currentTopic;
    }
    render(initialRoute);
  }

  window.FinuchLMSApp = {
    TOPICS: TOPICS,
    STEPS: STEPS,
    navigate: navigate,
    render: render,
    openVideoModal: openVideoModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

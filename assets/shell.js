(function(){
  'use strict';

  var THEME_KEY = 'finuch-theme';
  var root = document.documentElement;

  function systemTheme(){
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function getStoredTheme(){
    try {
      var t = localStorage.getItem(THEME_KEY);
      return (t === 'light' || t === 'dark') ? t : null;
    } catch(e){ return null; }
  }
  function activeTheme(){
    return getStoredTheme() || (root.getAttribute('data-theme') === 'dark' ? 'dark' : root.getAttribute('data-theme') === 'light' ? 'light' : systemTheme());
  }
  function applyTheme(t, persist){
    if (t !== 'light' && t !== 'dark') t = systemTheme();
    root.setAttribute('data-theme', t);
    if (persist){
      try { localStorage.setItem(THEME_KEY, t); } catch(e){}
    }
    syncThemeButtons();
  }
  function toggleTheme(){
    var next = activeTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  }

  var initial = getStoredTheme();
  if (initial) root.setAttribute('data-theme', initial);

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var ICON_BRAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 10v10"/></svg>';
  var ICON_CHART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16M7 16v-5M12 16V7M17 16v-8"/></svg>';

  function syncThemeButtons(){
    var cur = activeTheme();
    var label = cur === 'dark' ? 'Светлая' : 'Темная';
    var title = cur === 'dark' ? 'Включить светлую тему' : 'Включить темную тему';
    var btns = document.querySelectorAll('#fsh-theme-toggle, [data-finuch-theme-toggle], #themeToggle');
    for (var i = 0; i < btns.length; i++){
      var b = btns[i];
      b.setAttribute('aria-label', title);
      b.setAttribute('title', title);
      if (b.id === 'fsh-theme-toggle' || b.hasAttribute('data-finuch-theme-toggle')){
        b.innerHTML = (cur === 'dark' ? ICON_SUN : ICON_MOON) + '<span>' + label + '</span>';
      }
    }
  }

  function safeJson(key, def){
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return parsed == null ? def : parsed;
    } catch(e){ return def; }
  }

  function getProgress(){
    var plan = safeJson('finuchet-plan', {});
    var planKeys = Object.keys(plan);
    var planDone = planKeys.filter(function(k){ return !!plan[k]; }).length;
    var planTotal = Math.max(24, planKeys.length);

    var ftCards = safeJson('ft-cards', {});
    var ftKeys = Object.keys(ftCards);
    var ftKnown = ftKeys.filter(function(k){ return ftCards[k] && ftCards[k].k; }).length;
    var m2CardsLen = (window.FINUCH_M2 && Array.isArray(window.FINUCH_M2.cards)) ? window.FINUCH_M2.cards.length : 90;
    var ftTotal = Math.max(208 + m2CardsLen, ftKeys.length);

    var ftMock = safeJson('ft-mock', {});
    var ftExam = safeJson('ft-exam', {});
    var mockScore = 0;
    if (ftMock && ftMock.sc) {
      Object.keys(ftMock.sc).forEach(function(k){ mockScore += Number(ftMock.sc[k] || 0); });
    }
    var examScore = 0;
    if (ftExam && ftExam.sc) {
      Object.keys(ftExam.sc).forEach(function(k){ examScore += Number(ftExam.sc[k] || 0); });
    }

    var fp = safeJson('fp-v1', {});
    var fpXp = Number(fp.xp || 0);
    var fpBest = fp.best || {};
    var fpStars = Object.keys(fpBest).reduce(function(acc, k){ return acc + Number(fpBest[k] || 0); }, 0);
    var fpMaxStars = Math.max(117, Object.keys(fpBest).length * 3);

    var sim = safeJson('finuch-v2', {});
    var simBadges = Array.isArray(sim.badges) ? sim.badges.length : (sim.badges && typeof sim.badges === 'object' ? Object.keys(sim.badges).filter(function(k){ return !!sim.badges[k]; }).length : 0);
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

    var p1 = Math.min(100, Math.round((planDone / planTotal) * 100));
    var p2 = Math.min(100, Math.round((ftKnown / ftTotal) * 100));
    var p3 = Math.min(100, Math.round((fpStars / fpMaxStars) * 100));
    var overall = Math.round((p1 + p2 + p3 + simPct) / 4);

    return {
      overall: overall,
      plan: { done: planDone, total: planTotal, pct: p1 },
      trainer: { known: ftKnown, total: ftTotal, pct: p2, mockScore: mockScore, examScore: examScore },
      prokachka: { xp: fpXp, stars: fpStars, maxStars: fpMaxStars, pct: p3 },
      simulator: { badges: simBadges, pct: simPct }
    };
  }

  function renderProgressPopover(){
    var pop = document.getElementById('fsh-pop');
    var btn = document.getElementById('fsh-prog-btn');
    var data = getProgress();
    if (btn){
      var pctEl = btn.querySelector('.fsh-prog-pct');
      if (pctEl) pctEl.textContent = data.overall + '%';
    }
    if (!pop) return;
    pop.innerHTML =
      '<div class="fsh-pop-head"><b>Прогресс по курсу ФиУУ</b><span>' + data.overall + '%</span></div>' +
      '<div class="fsh-pop-rows">' +
        '<div class="fsh-pop-row"><div class="lbl"><span>План подготовки</span><small>' + data.plan.done + ' / ' + data.plan.total + '</small></div><div class="fsh-pop-bar"><i style="width:' + data.plan.pct + '%"></i></div></div>' +
        '<div class="fsh-pop-row"><div class="lbl"><span>Карточки и формы</span><small>' + data.trainer.known + ' / ' + data.trainer.total + (data.trainer.examScore ? ' · Экз ' + data.trainer.examScore + '/80' : '') + '</small></div><div class="fsh-pop-bar"><i style="width:' + data.trainer.pct + '%"></i></div></div>' +
        '<div class="fsh-pop-row"><div class="lbl"><span>Прокачка</span><small>' + data.prokachka.xp + ' XP · ' + data.prokachka.stars + '★</small></div><div class="fsh-pop-bar"><i style="width:' + data.prokachka.pct + '%"></i></div></div>' +
        '<div class="fsh-pop-row"><div class="lbl"><span>Симулятор</span><small>' + data.simulator.pct + '% · значков: ' + data.simulator.badges + '</small></div><div class="fsh-pop-bar"><i style="width:' + data.simulator.pct + '%"></i></div></div>' +
      '</div>';
  }

  function currentPage(){
    var path = (location.pathname || '').split('/').pop() || 'index.html';
    if (path === '' || path === '/') return 'index.html';
    return path.toLowerCase();
  }

  function buildShell(){
    var cur = currentPage();
    var fb = document.getElementById('sim-fallback-nav');
    if (fb) fb.hidden = true;
    var hasExternalNav = !!document.querySelector('[data-finuch-nav]');
    if (!hasExternalNav && !document.querySelector('.fsh-header')){
      var links = [
        { href: 'index.html', label: 'Курс 1–7' },
        { href: 'simulator.html', label: 'Симулятор' },
        { href: 'trainer.html', label: 'Тренажер и Экзамен' },
        { href: 'prokachka.html', label: 'Прокачка' }
      ];
      var navHtml = links.map(function(l){
        var isCur = cur === l.href;
        return '<a class="fsh-link" href="' + l.href + '"' + (isCur ? ' aria-current="page"' : '') + '>' + l.label + '</a>';
      }).join('');

      var header = document.createElement('header');
      header.className = 'fsh-header';
      header.setAttribute('role', 'banner');
      header.innerHTML =
        '<div class="fsh-in">' +
          '<a class="fsh-brand" href="index.html">' + ICON_BRAND + '<span>ФиУУ · ВШЭ</span></a>' +
          '<nav class="fsh-nav" aria-label="Разделы сайта">' + navHtml + '</nav>' +
          '<div class="fsh-actions">' +
            '<button type="button" class="fsh-prog-btn" id="fsh-prog-btn" aria-expanded="false" aria-controls="fsh-pop">' + ICON_CHART + '<span>Прогресс</span> <span class="fsh-prog-pct">0%</span></button>' +
            '<button type="button" class="fsh-theme-btn" id="fsh-theme-toggle"></button>' +
            '<div class="fsh-pop" id="fsh-pop" hidden></div>' +
          '</div>' +
        '</div>';

      var mount = document.getElementById('finuch-shell');
      if (mount) mount.appendChild(header);
      else if (document.body) document.body.insertBefore(header, document.body.firstChild);
    }

    var tBtns = document.querySelectorAll('#fsh-theme-toggle, [data-finuch-theme-toggle], #themeToggle');
    for (var i = 0; i < tBtns.length; i++){
      if (!tBtns[i].dataset.fshBound){
        tBtns[i].dataset.fshBound = '1';
        tBtns[i].addEventListener('click', toggleTheme);
      }
    }
    syncThemeButtons();

    var pBtn = document.getElementById('fsh-prog-btn');
    var pop = document.getElementById('fsh-pop');
    if (pBtn && pop && !pBtn.dataset.fshBound){
      pBtn.dataset.fshBound = '1';
      pBtn.addEventListener('click', function(e){
        e.stopPropagation();
        var open = pop.hidden;
        if (open) renderProgressPopover();
        pop.hidden = !open;
        pBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function(e){
        if (!pop.hidden && !pop.contains(e.target) && e.target !== pBtn && !pBtn.contains(e.target)){
          pop.hidden = true;
          pBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function(e){
        if (e.key === 'Escape' && !pop.hidden){
          pop.hidden = true;
          pBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    renderProgressPopover();
  }

  window.FinuchShell = {
    getTheme: activeTheme,
    setTheme: function(t){ applyTheme(t, true); },
    toggleTheme: toggleTheme,
    getProgress: getProgress,
    refreshProgress: renderProgressPopover
  };

  window.addEventListener('storage', renderProgressPopover);
  window.addEventListener('finuch:progress', renderProgressPopover);

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', buildShell);
  } else {
    buildShell();
  }
})();

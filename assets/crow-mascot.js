/* FinUU · Живая Вышкинская Ворона (на базе стикеров НИУ ВШЭ × Duolingo)
 * Настроения: neutral | thinking | happy | oops | exam
 * Поддерживает направление взгляда (left/right), парный стикер back-to-back,
 * раздельную хореографию зрачков (.crow-pupil-l / .crow-pupil-r), слежение за указателем/фокусом,
 * клик-реакцию, органичное моргание, дыхание, пар кружки и светлую/темную тему.
 */
(function () {
  'use strict';

  var _seq = 0;
  var _gazeRaf = 0;
  var _gazeIdleTimer = 0;
  var _gazeTarget = null;

  var PAIR_MOODS = ['happy', 'exam', 'thinking', 'oops', 'neutral'];

  var QUIPS = [
    'Дебет слева, кредит справа — остальное сойдется!',
    'Проверь НП на начало периода, там главная ловушка.',
    'По норме 2026 года НДС 22% (÷ 1,22), прибыль 25%.',
    'В цепных подстановках у нас всегда Факт − План!',
    'Все вычитаемые в ФСБУ 4/2023 пишем в скобках (…).',
    'Еще глоток кофе ВШЭ и закрываем задачу на максимум.'
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function reducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function canHoverPointer() {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function normMood(mood, fallback) {
    return (mood === 'neutral' || mood === 'thinking' || mood === 'happy' || mood === 'oops' || mood === 'exam')
      ? mood
      : (fallback || 'neutral');
  }

  function normalizeFacing(opts, fallback) {
    if (opts === true || opts === 'right') return 'right';
    if (opts === false || opts === 'left') return 'left';
    if (opts && typeof opts === 'object') {
      if (opts.facing === 'right' || opts.facing === true || opts.dir === 'right' || opts.flip === true) return 'right';
      if (opts.facing === 'left' || opts.facing === false || opts.dir === 'left' || opts.flip === false) return 'left';
      if (opts.align === 'right') return 'left';
    }
    return fallback === 'right' ? 'right' : 'left';
  }

  function svg(mood, size, opts) {
    if (typeof mood === 'object' && mood !== null) {
      opts = mood;
      mood = opts.mood;
      size = opts.size;
    } else if (typeof size === 'object' && size !== null) {
      opts = size;
      size = opts.size;
    }
    var m = normMood(mood, 'neutral');
    var sz = Number(size) || 74;
    var dir = normalizeFacing(opts, 'left');
    var isRight = (dir === 'right');
    var uid = 'vc' + (++_seq);

    var showMug = (m === 'thinking' || m === 'exam');
    var showCap = (m === 'happy' || m === 'exam');

    var bodyPath = 'M 60,196 C 58,150 61,108 74,73 C 88,36 123,22 150,24 C 180,26 202,60 202,130 L 201,196 C 194,200 130,201 60,196 Z';
    var shadeRect = 'M 157,24 C 182,30 202,62 202,130 L 201,196 C 186,198 172,199 162,199 C 166,142 162,74 157,24 Z';
    var tuftPath = m === 'oops'
      ? 'M 136,27 L 138,7 L 149,19 L 159,4 L 165,20 L 179,8 L 173,31 Z'
      : 'M 140,26 L 148,7 L 155,20 L 162,8 L 166,21 L 177,9 L 172,29 Z';

    var legsPath = 'M 114,199 L 114,234 M 102,237 L 114,233 L 106,240 M 114,233 L 116,241 M 159,198 L 159,233 M 147,236 L 159,232 L 151,239 M 159,232 L 161,240';

    var wingBackPath, wingFrontPath;
    if (showMug) {
      wingBackPath = 'M 67,138 C 46,142 42,175 66,177 C 75,178 86,174 88,167';
      wingFrontPath = 'M 164,132 C 138,136 126,154 109,161 C 109,169 119,175 129,171 C 135,176 147,175 155,170 C 165,173 175,163 173,148';
    } else if (m === 'happy') {
      wingBackPath = 'M 61,134 C 38,116 24,116 28,128 C 20,130 22,140 31,142 C 26,150 38,154 49,149 L 61,147 Z';
      wingFrontPath = 'M 183,136 C 204,118 225,114 221,128 C 231,129 229,140 218,143 C 222,152 208,156 196,150 L 182,149';
    } else {
      wingBackPath = 'M 60,138 C 44,158 34,186 38,195 C 43,198 49,192 53,186 C 56,192 61,188 62,178';
      wingFrontPath = 'M 182,135 C 200,152 224,174 218,184 C 213,187 204,179 199,174 C 198,184 188,184 181,176 C 175,180 166,174 166,162';
    }

    var beakFillPath, beakStrokePath, beakLinePath;
    if (m === 'happy') {
      beakFillPath = 'M 110,74 C 68,71 33,95 21,132 C 50,147 86,150 112,143 C 118,118 117,90 110,74 Z';
      beakStrokePath = 'M 110,74 C 68,71 33,95 21,132 C 48,146 84,150 112,143';
      beakLinePath = 'M 22,132 C 55,132 89,126 112,110 C 115,107 118,103 119,100';
    } else if (m === 'oops') {
      beakFillPath = 'M 110,76 C 68,73 32,99 20,141 C 50,148 87,149 112,142 C 117,118 116,92 110,76 Z';
      beakStrokePath = 'M 110,76 C 68,73 32,99 20,141 C 50,148 87,149 112,142';
      beakLinePath = 'M 23,139 Q 70,126 112,137';
    } else {
      beakFillPath = 'M 111,74 C 68,71 32,98 20,138 C 50,147 87,148 112,142 C 117,118 116,92 111,74 Z';
      beakStrokePath = 'M 111,74 C 68,71 32,98 20,138 C 50,147 87,148 112,142';
      beakLinePath = 'M 21,138 Q 66,131 113,125';
    }

    var pR = 4.7;
    var pLx = 77.5, pLy = 47.5, pRx = 130.5, pRy = 50.5;
    if (m === 'neutral') {
      pR = 4.7;
      pLx = 77.5; pLy = 47.5;
      pRx = 130.5; pRy = 50.5;
    } else if (m === 'thinking' || m === 'exam') {
      pR = 4.7;
      pLx = 77.5; pLy = 49.5;
      pRx = 130.5; pRy = 52.5;
    } else if (m === 'happy') {
      pR = 4.8;
      pLx = 78; pLy = 50.5;
      pRx = 131; pRy = 53.5;
    } else if (m === 'oops') {
      pR = 4;
      pLx = 78; pLy = 49;
      pRx = 133; pRy = 54;
    }

    var brows;
    if (m === 'happy') {
      brows = '<path d="M 67,24 Q 78,19 88,23" fill="none" stroke="#08090B" stroke-width="3.6" stroke-linecap="round"/>' +
              '<path d="M 122,24 Q 133,19 143,24" fill="none" stroke="#08090B" stroke-width="3.6" stroke-linecap="round"/>';
    } else if (m === 'oops') {
      brows = '<path d="M 66,30 L 85,22" fill="none" stroke="#08090B" stroke-width="3.8" stroke-linecap="round"/>' +
              '<path d="M 123,24 L 141,33" fill="none" stroke="#08090B" stroke-width="3.8" stroke-linecap="round"/>';
    } else {
      brows = '<path d="M 69,25 L 86,23" fill="none" stroke="#08090B" stroke-width="3.6" stroke-linecap="round"/>' +
              '<path d="M 122,25 L 138,31" fill="none" stroke="#08090B" stroke-width="3.6" stroke-linecap="round"/>';
    }

    var eyes =
      '<g class="crow-eyes">' +
        '<ellipse cx="79" cy="50" rx="10" ry="13.5" fill="#FFFFFF" stroke="#08090B" stroke-width="3.6"/>' +
        '<ellipse cx="132" cy="53" rx="10.5" ry="14" fill="#FFFFFF" stroke="#08090B" stroke-width="3.6"/>' +
        '<g class="crow-pupils">' +
          '<g class="crow-pupil-l">' +
            '<circle cx="' + pLx + '" cy="' + pLy + '" r="' + pR + '" fill="#08090B"/>' +
            '<circle cx="' + (pLx + 1.5) + '" cy="' + (pLy - 2) + '" r="1.7" fill="#FFFFFF"/>' +
          '</g>' +
          '<g class="crow-pupil-r">' +
            '<circle cx="' + pRx + '" cy="' + pRy + '" r="' + pR + '" fill="#08090B"/>' +
            '<circle cx="' + (pRx + 1.5) + '" cy="' + (pRy - 2) + '" r="1.8" fill="#FFFFFF"/>' +
          '</g>' +
        '</g>' +
        '<rect class="crow-blink crow-blink-l" x="67" y="34" width="24" height="31" rx="10" fill="#B0B0B0"/>' +
        '<rect class="crow-blink crow-blink-r" x="120" y="37" width="25" height="32" rx="10" fill="#B0B0B0"/>' +
        brows +
      '</g>';

    var mugSvg = '';
    if (showMug) {
      mugSvg =
        '<g class="crow-mug">' +
          '<rect x="76" y="148" width="33" height="38" rx="6" fill="#0057A4" stroke="#08090B" stroke-width="4.2"/>' +
          '<path d="M 109,156 C 122,156 122,175 109,175" fill="none" stroke="#08090B" stroke-width="4"/>' +
          '<ellipse cx="92.5" cy="149" rx="14.5" ry="4.5" fill="#2A1B12" stroke="#08090B" stroke-width="2.5"/>' +
          '<path class="crow-steam-1" d="M 86,139 Q 81,130 88,122" fill="none" stroke="#9CA3AF" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path class="crow-steam-2" d="M 99,140 Q 104,131 97,123" fill="none" stroke="#9CA3AF" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="92.5" cy="167" r="5" fill="#FFFFFF" opacity="0.92"/>' +
        '</g>';
    }

    var capSvg = '', capSticker = '';
    if (showCap) {
      var capRot = m === 'exam' ? 'rotate(-3 134 26)' : 'rotate(-6 134 26)';
      capSvg =
        '<g class="crow-cap" transform="' + capRot + '">' +
          '<path d="M 86,25 L 88,37 Q 134,47 176,30 L 175,18 Z" fill="#1F242B" stroke="#08090B" stroke-width="3.6" stroke-linejoin="round"/>' +
          '<polygon points="44,33 136,12 198,6 112,31" fill="#272D36" stroke="#08090B" stroke-width="3.6" stroke-linejoin="round"/>' +
          '<g class="crow-tassel">' +
            '<path d="M 192,7 L 195,28" stroke="#08090B" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M 191,27 L 199,27 L 202,38 L 188,38 Z" fill="#F7B508" stroke="#08090B" stroke-width="2" stroke-linejoin="round"/>' +
          '</g>' +
        '</g>';
      capSticker =
        '<g transform="' + capRot + '">' +
          '<polygon points="44,33 136,12 198,6 112,31" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round"/>' +
          '<path d="M 191,27 L 199,27 L 202,38 L 188,38 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="12" stroke-linejoin="round"/>' +
        '</g>';
    }

    var darkSticker =
      '<g class="crow-dark-halo" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="' + legsPath + '"/>' +
        '<path d="' + wingBackPath + '"/>' +
        '<path d="' + wingFrontPath + '"/>' +
        '<path d="' + bodyPath + '"/>' +
        (showCap ? capSticker : '<path d="' + tuftPath + '"/>') +
        '<path d="' + beakFillPath + '"/>' +
      '</g>';

    var birdCore =
      darkSticker +
      '<g class="crow-rig">' +
        '<path d="' + legsPath + '" stroke="#08090B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<g class="crow-torso">' +
          '<path class="crow-wing-l" d="' + wingBackPath + '" fill="#7C7C7C" stroke="#08090B" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + bodyPath + '" fill="#B0B0B0"/>' +
          '<g clip-path="url(#clip_' + uid + ')"><path d="' + shadeRect + '" fill="#6A6C71"/></g>' +
          '<path d="' + bodyPath + '" fill="none" stroke="#08090B" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          (showCap ? '' : '<path class="crow-tuft" d="' + tuftPath + '" fill="#08090B"/>') +
          capSvg +
          eyes +
          '<g class="crow-beak">' +
            '<path d="' + beakFillPath + '" fill="url(#bk_' + uid + ')"/>' +
            '<path d="' + beakStrokePath + '" fill="none" stroke="#08090B" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="' + beakLinePath + '" fill="none" stroke="#08090B" stroke-width="4.2" stroke-linecap="round"/>' +
          '</g>' +
          mugSvg +
          '<path class="crow-wing-r" d="' + wingFrontPath + '" fill="#7C7C7C" stroke="#08090B" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</g>' +
      '</g>';

    var wrappedCore = isRight
      ? '<g class="crow-dir" transform="translate(244,0) scale(-1,1)">' + birdCore + '</g>'
      : birdCore;

    var fx = '';
    if (m === 'happy') {
      fx = isRight
        ? '<path class="crow-spark crow-spark-1" d="M 220,24 l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#FFC800"/>' +
          '<circle class="crow-spark crow-spark-2" cx="24" cy="46" r="6" fill="#58CC02"/>'
        : '<path class="crow-spark crow-spark-1" d="M 24,24 l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#FFC800"/>' +
          '<circle class="crow-spark crow-spark-2" cx="220" cy="46" r="6" fill="#58CC02"/>';
    } else if (m === 'oops') {
      fx = '<g transform="translate(' + (isRight ? '211,22' : '26,22') + ')">' +
             '<g class="crow-alert">' +
               '<rect x="0" y="0" width="7" height="24" rx="3.5" fill="#FF4B4B"/>' +
               '<circle cx="3.5" cy="32" r="4" fill="#FF4B4B"/>' +
             '</g>' +
           '</g>';
    } else if (m === 'neutral' || m === 'thinking') {
      fx = '<text class="crow-qmark" x="' + (isRight ? '22' : '206') + '" y="42" font-size="27" font-weight="900" fill="#1CB0F6" font-family="Nunito, sans-serif">?</text>';
    }

    return (
      '<svg class="crow-svg crow-mood-' + m + ' crow-facing-' + dir + '" data-crow-mood="' + m + '" data-crow-facing="' + dir + '" width="' + sz + '" height="' + sz + '" viewBox="-6 -14 256 268" aria-hidden="true">' +
        '<defs>' +
          '<clipPath id="clip_' + uid + '"><path d="' + bodyPath + '"/></clipPath>' +
          '<linearGradient id="bk_' + uid + '" x1="0%" y1="0%" x2="80%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFB800"/><stop offset="100%" stop-color="#F2A300"/>' +
          '</linearGradient>' +
        '</defs>' +
        wrappedCore +
        fx +
      '</svg>'
    );
  }

  function bubble(mood, text, size, opts) {
    var m = normMood(mood, 'neutral');
    if (typeof size === 'object' && size !== null) {
      opts = size;
      size = opts.size;
    }
    var sz = Number(size) || 72;
    var dir = normalizeFacing(opts, 'right');
    var alignRight = Boolean(opts && typeof opts === 'object' && opts.align === 'right');
    return (
      '<div class="crow-speech crow-state-' + esc(m) + (alignRight ? ' crow-speech-right' : '') + '" data-crow-mood="' + esc(m) + '" data-crow-size="' + sz + '" data-crow-facing="' + dir + '">' +
        '<button type="button" class="crow-av" aria-label="Вышкинская Ворона — нажми для подсказки" title="Нажми на ворону!">' +
          svg(m, sz, { facing: dir }) +
        '</button>' +
        '<div class="crow-bbl" data-orig-text="' + esc(text) + '">' + esc(text) + '</div>' +
      '</div>'
    );
  }

  function pair(moodL, moodR, size, caption) {
    var mL = normMood(moodL, 'happy');
    var mR = normMood(moodR, 'exam');
    if (typeof size === 'string') {
      caption = size;
      size = 76;
    }
    var sz = Number(size) || 76;
    var capText = caption === undefined ? 'Берешь и делаешь!' : (caption ? String(caption) : '');
    return (
      '<div class="crow-pair" data-crow-size="' + sz + '">' +
        '<div class="crow-pair-birds">' +
          '<button type="button" class="crow-pair-bird" data-crow-side="left" data-crow-mood="' + esc(mL) + '" data-crow-facing="left" aria-label="Вышкинская Ворона слева — нажми для смены направления" title="Нажми на ворону!">' +
            svg(mL, sz, { facing: 'left' }) +
          '</button>' +
          '<button type="button" class="crow-pair-bird" data-crow-side="right" data-crow-mood="' + esc(mR) + '" data-crow-facing="right" aria-label="Вышкинская Ворона справа — нажми для смены направления" title="Нажми на ворону!">' +
            svg(mR, sz, { facing: 'right' }) +
          '</button>' +
        '</div>' +
        (capText ? '<div class="crow-pair-cap">' + esc(capText) + '</div>' : '') +
      '</div>'
    );
  }

  function poke(speechEl, customMood, customText) {
    if (!speechEl) return;
    var av = speechEl.querySelector('.crow-av');
    var bbl = speechEl.querySelector('.crow-bbl');
    var sz = Number(speechEl.getAttribute('data-crow-size')) || 72;
    var dir = speechEl.getAttribute('data-crow-facing') || 'right';
    var prevMood = speechEl.getAttribute('data-crow-mood') || 'neutral';
    var nextMood = customMood || (prevMood === 'happy' ? 'exam' : 'happy');
    speechEl.setAttribute('data-crow-mood', nextMood);
    speechEl.className = speechEl.className.replace(/\bcrow-state-[a-z]+\b/g, 'crow-state-' + nextMood);
    if (av) {
      av.innerHTML = svg(nextMood, sz, { facing: dir });
      if (!reducedMotion() && av.animate) {
        av.animate(
          [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-10px) scale(1.06)' },
            { transform: 'translateY(2px) scale(0.97)' },
            { transform: 'translateY(0) scale(1)' }
          ],
          { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
    }
    if (bbl) {
      var msg = customText || QUIPS[Math.floor(Math.random() * QUIPS.length)];
      bbl.textContent = msg;
      if (!reducedMotion() && bbl.animate) {
        bbl.animate(
          [{ opacity: 0.55, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
    }
    if (window.FinuchFX && window.FinuchFX.burst && av) {
      window.FinuchFX.burst(av, 10);
    }
  }

  function flipPairBird(btn) {
    if (!btn) return;
    var pairEl = btn.closest('.crow-pair');
    var sz = Number((pairEl && pairEl.getAttribute('data-crow-size')) || 76);
    var curDir = btn.getAttribute('data-crow-facing') === 'right' ? 'right' : 'left';
    var curMood = btn.getAttribute('data-crow-mood') || 'happy';
    var nextDir = curDir === 'left' ? 'right' : 'left';
    var idx = PAIR_MOODS.indexOf(curMood);
    var nextMood = PAIR_MOODS[(idx + 1) % PAIR_MOODS.length];
    btn.setAttribute('data-crow-facing', nextDir);
    btn.setAttribute('data-crow-mood', nextMood);
    btn.innerHTML = svg(nextMood, sz, { facing: nextDir });
    if (!reducedMotion() && btn.animate) {
      btn.animate(
        [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-6px) scale(1.06)' },
          { transform: 'translateY(0) scale(1)' }
        ],
        { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
      );
    }
    if (window.FinuchFX && window.FinuchFX.burst) {
      window.FinuchFX.burst(btn, 8);
    }
  }

  function clearAllGaze() {
    if (_gazeRaf) {
      cancelAnimationFrame(_gazeRaf);
      _gazeRaf = 0;
    }
    if (_gazeIdleTimer) {
      clearTimeout(_gazeIdleTimer);
      _gazeIdleTimer = 0;
    }
    if (typeof document === 'undefined') return;
    var svgs = document.querySelectorAll('.crow-svg.crow-gazing');
    for (var i = 0; i < svgs.length; i++) {
      svgs[i].classList.remove('crow-gazing');
      var pl = svgs[i].querySelector('.crow-pupil-l');
      var pr = svgs[i].querySelector('.crow-pupil-r');
      if (pl) pl.style.transform = '';
      if (pr) pr.style.transform = '';
    }
  }

  function applyGaze() {
    _gazeRaf = 0;
    if (reducedMotion()) {
      clearAllGaze();
      return;
    }
    if (!_gazeTarget || typeof document === 'undefined') return;
    var svgs = document.querySelectorAll('.crow-svg.crow-mood-neutral, .crow-svg.crow-mood-thinking, .crow-svg.crow-mood-exam');
    for (var i = 0; i < svgs.length; i++) {
      var s = svgs[i];
      var rect = s.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) continue;
      var facing = s.getAttribute('data-crow-facing') === 'right' ? 'right' : 'left';
      var eyeCx = rect.left + rect.width * (facing === 'right' ? 0.56 : 0.44);
      var eyeCy = rect.top + rect.height * 0.25;
      var vx = _gazeTarget.x - eyeCx;
      var vy = _gazeTarget.y - eyeCy;
      var norm = Math.sqrt(vx * vx + vy * vy + 14400);
      var sx = (vx / norm) * 3.5;
      var sy = (vy / norm) * 3.5;
      var lx = (facing === 'right') ? -sx : sx;
      var ly = sy;
      var tx = 'translate(' + lx.toFixed(2) + 'px, ' + ly.toFixed(2) + 'px)';
      s.classList.add('crow-gazing');
      var pl = s.querySelector('.crow-pupil-l');
      var pr = s.querySelector('.crow-pupil-r');
      if (pl) pl.style.transform = tx;
      if (pr) pr.style.transform = tx;
    }
  }

  function scheduleGaze(x, y, fromFocus) {
    if (reducedMotion()) {
      clearAllGaze();
      return;
    }
    _gazeTarget = { x: x, y: y, fromFocus: Boolean(fromFocus) };
    if (!_gazeRaf && typeof requestAnimationFrame === 'function') {
      _gazeRaf = requestAnimationFrame(applyGaze);
    }
    if (_gazeIdleTimer) clearTimeout(_gazeIdleTimer);
    if (!fromFocus) {
      _gazeIdleTimer = setTimeout(function () {
        var ae = document.activeElement;
        if (ae && ae.matches && ae.matches('input, select, textarea')) return;
        clearAllGaze();
      }, 2200);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var avBtn = target.closest('.crow-av');
      if (avBtn) {
        var speech = avBtn.closest('.crow-speech');
        if (speech) poke(speech);
        return;
      }
      var pairBtn = target.closest('.crow-pair-bird');
      if (pairBtn) {
        flipPairBird(pairBtn);
      }
    });

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      if (!canHoverPointer()) return;
      scheduleGaze(e.clientX, e.clientY, false);
    }, { passive: true });

    document.addEventListener('mousemove', function (e) {
      if (!canHoverPointer()) return;
      scheduleGaze(e.clientX, e.clientY, false);
    }, { passive: true });

    document.addEventListener('focusin', function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches('input, select, textarea')) return;
      var r = el.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return;
      scheduleGaze(r.left + r.width * 0.5, r.top + r.height * 0.5, true);
    });

    document.addEventListener('focusout', function () {
      setTimeout(function () {
        var ae = document.activeElement;
        if (!ae || !ae.matches || !ae.matches('input, select, textarea')) {
          clearAllGaze();
        }
      }, 120);
    });

    document.addEventListener('mouseleave', clearAllGaze);
  }

  if (typeof window !== 'undefined' && window.matchMedia) {
    var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var onRmChange = function () {
      if (rmq.matches) clearAllGaze();
    };
    if (rmq.addEventListener) rmq.addEventListener('change', onRmChange);
    else if (rmq.addListener) rmq.addListener(onRmChange);
  }

  window.FinuchCrow = {
    svg: svg,
    bubble: bubble,
    pair: pair,
    poke: poke
  };
})();

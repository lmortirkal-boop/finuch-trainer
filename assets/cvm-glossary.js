(function () {
  'use strict';
  if (window.__cvmGlossInit) return;
  window.__cvmGlossInit = true;

  var GLOSSARY = {
    'первоначальная стоимость': {
      t: 'Первоначальная стоимость',
      d: 'Полная сумма прямых затрат на покупку и запуск объекта: цена без НДС + доставка + монтаж + пошлины. С нее начинается расчет износа.'
    },
    'ликвидационная стоимость': {
      t: 'Ликвидационная стоимость (ЛС)',
      d: 'Сколько компания рассчитывает выручить за объект в конце срока службы (продать б/у или на запчасти). Вычитается до расчета амортизации.'
    },
    'остаточная стоимость': {
      t: 'Остаточная (балансовая) стоимость',
      d: 'Сколько объект стоит прямо сейчас по документам: Первоначальная стоимость минус вся накопленная амортизация. Именно эта цифра идет в Баланс.'
    },
    'накопленная амортизация': {
      t: 'Накопленная амортизация (сч. 02 / 05)',
      d: 'Общая сумма износа объекта с самого первого месяца работы по сегодняшнюю дату.'
    },
    'амортизация': {
      t: 'Амортизация',
      d: 'Постепенное перенесение цены дорогого оборудования или софта в расходы по частям каждый месяц. Живые деньги при этом со счета не уходят.'
    },
    'спи': {
      t: 'СПИ — Срок полезного использования',
      d: 'Сколько лет или месяцев компания планирует использовать оборудование или программу. На этот срок делится стоимость при расчете амортизации.'
    },
    'основные средства': {
      t: 'Основные средства (ОС, сч. 01)',
      d: 'Физическое имущество, которое служит дольше года: станки, VR-тренажеры, компьютеры, мебель, здания. В Балансе показываются за вычетом износа.'
    },
    'нематериальные активы': {
      t: 'Нематериальные активы (НМА, сч. 04)',
      d: 'Долгосрочные права без физической формы: программы, софт, патенты, товарные знаки. Тоже переносят стоимость в расходы через амортизацию.'
    },
    'вна': {
      t: 'ВНА — Внеоборотные активы',
      d: 'Все имущество и права, которые работают в бизнесе дольше 12 месяцев (Основные средства, НМА, долгосрочные вложения).'
    },
    'оа': {
      t: 'Оборотные активы',
      d: 'Активы, которые быстро оборачиваются (до 12 месяцев): запасы, долги покупателей, авансы выданные, деньги на счете.'
    },
    'входящий ндс': {
      t: 'Входящий НДС (сч. 19)',
      d: 'НДС, который был внутри цены наших покупок у поставщиков. Его можно вычесть из того НДС, который мы должны перечислить в бюджет.'
    },
    'исходящий ндс': {
      t: 'Исходящий НДС (сч. 68)',
      d: 'НДС, который мы начислили поверх нашей выручки и полученных от клиентов авансов. Его нужно отдать государству (за минусом входящего НДС).'
    },
    'вычет ндс': {
      t: 'Принять НДС к вычету (Дт 68 Кт 19)',
      d: 'Уменьшить наш долг перед бюджетом по НДС на сумму входящего НДС с наших покупок. После вычета счет 19 обнуляется.'
    },
    'ндс': {
      t: 'НДС — Налог на добавленную стоимость',
      d: 'Косвенный налог внутри цены (22% в 2026 году, 20% в старых задачах). Из цены «в т.ч. НДС» убирается делением на 1,22 (или 1,20). В выручку и стоимость покупок не входит.'
    },
    'ндфл': {
      t: 'НДФЛ — Налог на доходы физлиц (13%)',
      d: 'Налог самого работника. Компания просто вычитает 13% из начисленной зарплаты и переводит в бюджет. Расходы компании от НДФЛ НЕ растут.'
    },
    'страховые взносы': {
      t: 'Страховые взносы (сч. 69)',
      d: 'Налоги на пенсию и медицину (обычно 30% + 0,2% травматизм), которые компания платит СВЕРХ зарплаты из своего кармана. Увеличивают расходы бизнеса.'
    },
    'дебиторская задолженность': {
      t: 'Дебиторская задолженность (ДЗ, сч. 62)',
      d: 'Сколько денег НАМ должны покупатели (за услуги с отсрочкой, всегда с учетом НДС). Это наш Актив — право получить деньги.'
    },
    'кредиторская задолженность': {
      t: 'Кредиторская задолженность (КЗ, сч. 60)',
      d: 'Сколько денег МЫ должны поставщикам за уже полученные товары и услуги (всегда с учетом НДС). Это обязательство в Пассиве.'
    },
    'сомнительные долги': {
      t: 'Резерв по сомнительным долгам',
      d: 'Сумма долгов покупателей, которую есть риск не получить обратно. Записывается в прочие расходы и уменьшает строку «Дебиторская задолженность» в Балансе.'
    },
    'оценочные обязательства': {
      t: 'Оценочные обязательства (резервы, ПБУ 8/2010)',
      d: 'Будущие вероятные траты (>50% шанса), точная сумма или дата которых еще не известны: отпуска, гарантийный ремонт, проигрыш в суде.'
    },
    'обесценение': {
      t: 'Обесценение активов / запасов',
      d: 'Ситуация, когда рыночная цена продажи стала ниже нашей себестоимости. В Балансе актив снижают до меньшей цены, а потерю записывают в расходы.'
    },
    'авансы полученные': {
      t: 'Авансы полученные (предоплата от клиента)',
      d: 'Деньги, которые клиент прислал заранее за будущий месяц. Пока услугу не оказали — это НЕ выручка, а наш долг клиенту в Пассиве (в Балансе без НДС).'
    },
    'авансы выданные': {
      t: 'Авансы выданные / РБП',
      d: 'Деньги, которые мы сами заплатили наперед (например, за аренду на 3 месяца). Будущие месяцы — это наш Актив, а в расход попадает только текущий месяц.'
    },
    'метод начисления': {
      t: 'Метод начисления',
      d: 'Главное правило бухучета: доходы и расходы признают в том месяце, когда услугу реально оказали или получили, независимо от даты оплаты.'
    },
    'фифо': {
      t: 'ФИФО (First In, First Out)',
      d: '«Первым пришел — первым ушел»: сначала списываем в расходы самые ранние партии со склада (сверху таблицы), а на остатке остаются последние закупки.'
    },
    'средняя себестоимость': {
      t: 'Метод средней себестоимости',
      d: 'Складываем стоимость всех партий без НДС и делим на общее количество литров/штук. По этой средней цене считаем и списание, и остаток.'
    },
    'себестоимость': {
      t: 'Себестоимость продаж',
      d: 'Прямые расходы на оказание услуг или производство: списанные материалы, зарплата и взносы основных работников, амортизация рабочего оборудования, аренда зала.'
    },
    'валовая прибыль': {
      t: 'Валовая прибыль',
      d: 'Выручка минус Себестоимость продаж — сколько бизнес заработал напрямую на своих услугах до офисных и рекламных трат.'
    },
    'управленческие расходы': {
      t: 'Управленческие расходы (сч. 26)',
      d: 'Траты на содержание офиса и управления, не связанные напрямую с производством: зарплата и взносы админов, подбор персонала, аренда офиса, юристы.'
    },
    'коммерческие расходы': {
      t: 'Коммерческие расходы (сч. 44)',
      d: 'Расходы на продвижение и сбыт: реклама, маркетинг, доставка товара покупателям.'
    },
    'прибыль от продаж': {
      t: 'Прибыль от продаж (операционная прибыль)',
      d: 'Валовая прибыль минус Коммерческие и Управленческие расходы — заработок от основного бизнеса до кредитов и налога на прибыль.'
    },
    'прибыль до налогообложения': {
      t: 'Прибыль до налогообложения',
      d: 'Прибыль от продаж с учетом процентов по кредитам и прочих доходов/расходов. Именно от этой суммы берется налог на прибыль (25% или 20%).'
    },
    'налог на прибыль': {
      t: 'Текущий налог на прибыль',
      d: 'Налог государства на заработанную прибыль (25% по нормам РФ 2025–2026 гг., в старых задачах 20%). Снижает прибыль в ОФР и увеличивает долг по налогам в Балансе.'
    },
    'чистая прибыль': {
      t: 'Чистая прибыль',
      d: 'Итоговый заработок компании за месяц после всех расходов и налогов. Прибавляется к строке «Нераспределенная прибыль» в Балансе.'
    },
    'нераспределенная прибыль': {
      t: 'Нераспределенная прибыль (сч. 84)',
      d: 'Вся накопленная за историю бизнеса чистая прибыль, которую собственники не забрали на дивиденды. Главный мостик между ОФР и Балансом.'
    },
    'уставный капитал': {
      t: 'Уставный капитал (сч. 80)',
      d: 'Стартовый взнос учредителей при создании компании. В обычных операциях за месяц не меняется.'
    },
    'офр': {
      t: 'ОФР — Отчет о финансовых результатах',
      d: 'Показывает, сколько компания заработала и потратила ЗА ПЕРИОД (месяц или год), от Выручки до Чистой прибыли.'
    },
    'бухгалтерский баланс': {
      t: 'Бухгалтерский баланс',
      d: 'Снимок бизнеса НА КОНКРЕТНУЮ ДАТУ: слева Актив (что есть), справа Пассив (свой капитал + долги). Итоги Актива и Пассива всегда равны.'
    },
    'капвложения': {
      t: 'Капвложения (сч. 08)',
      d: 'Временный «сборочный» счет для дорогого имущества, пока оно еще едет или монтируется. В день ввода в работу сумма переносится на счет 01.'
    },
    'фсбу': {
      t: 'ФСБУ — Федеральные стандарты бухучета',
      d: 'Официальные правила бухучета в России: ФСБУ 6/2020 (основные средства), 5/2019 (запасы), 14/2022 (НМА), 4/2023 (формы отчетности).'
    },
    'осв': {
      t: 'ОСВ — Оборотно-сальдовая ведомость',
      d: 'Сводная таблица всех счетов: остаток на начало, обороты за месяц и остаток на конец. Дебет и Кредит обязаны сойтись в каждой из трех пар столбцов.'
    },
    'дт': {
      t: 'Дебет (Дт) — левая сторона счета',
      d: 'Для имущества и денег (активных счетов) Дебет означает ПЛЮС (рост). Для долгов и капитала (пассивных счетов) Дебет означает МИНУС (уменьшение долга).'
    },
    'кт': {
      t: 'Кредит (Кт) — правая сторона счета',
      d: 'Для долгов и капитала (пассивных счетов) Кредит означает ПЛЮС (рост долга/капитала). Для имущества и денег (активных счетов) Кредит означает МИНУС (списание).'
    },
    'актив': {
      t: 'Актив Баланса',
      d: 'Левая половина Баланса — все, чем компания владеет и что приносит выгоду: оборудование, софт, запасы, долги покупателей, деньги.'
    },
    'пассив': {
      t: 'Пассив Баланса',
      d: 'Правая половина Баланса — источники денег компании: собственный капитал (взносы + прибыль) и все обязательства (кредиты, долги поставщикам, налоги, зарплаты).'
    },
    'выручка': {
      t: 'Выручка',
      d: 'Доход от основной деятельности за реально оказанные услуги или проданные товары — всегда БЕЗ НДС и без учета предоплат за будущие месяцы.'
    }
  };

  // Patterns ordered longest-first so multi-word phrases win over single words
  var RULES = [
    [/первоначальн[а-я]+\s+стоимост[а-я]+/i, 'первоначальная стоимость'],
    [/ликвидационн[а-я]+\s+стоимост[а-я]+/i, 'ликвидационная стоимость'],
    [/(?:остаточн|балансов)[а-я]+\s+стоимост[а-я]+/i, 'остаточная стоимость'],
    [/накопленн[а-я]+\s+амортизац[а-я]+/i, 'накопленная амортизация'],
    [/срок[а-я]*\s+полезн[а-я]+\s+использовани[а-я]+/i, 'спи'],
    [/основн[а-я]+\s+средств[а-я]*/i, 'основные средства'],
    [/нематериальн[а-я]+\s+актив[а-я]*/i, 'нематериальные активы'],
    [/внеоборотн[а-я]+\s+актив[а-я]*/i, 'вна'],
    [/оборотн[а-я]+\s+актив[а-я]*/i, 'оа'],
    [/вход(?:ящ|н)[а-я]+\s+НДС/i, 'входящий ндс'],
    [/исходящ[а-я]+\s+НДС/i, 'исходящий ндс'],
    [/возмещаем[а-я]+\s+НДС/i, 'входящий ндс'],
    [/к\s+вычету|вычет\s+НДС/i, 'вычет ндс'],
    [/страхов[а-я]+\s+взнос[а-я]*/i, 'страховые взносы'],
    [/дебиторск[а-я]+\s+задолженност[а-я]*/i, 'дебиторская задолженность'],
    [/кредиторск[а-я]+\s+задолженност[а-я]*/i, 'кредиторская задолженность'],
    [/сомнительн[а-я]+\s+долг[а-я]*/i, 'сомнительные долги'],
    [/оценочн[а-я]+\s+обязательств[а-я]*/i, 'оценочные обязательства'],
    [/аванс[а-я]*\s+полученн[а-я]*/i, 'авансы полученные'],
    [/аванс[а-я]*\s+выданн[а-я]*/i, 'авансы выданные'],
    [/расход[а-я]*\s+будущ[а-я]+\s+период[а-я]*/i, 'авансы выданные'],
    [/метод[а-я]*\s+начислени[а-я]+/i, 'метод начисления'],
    [/средн[а-я]+\s+себестоимост[а-я]*/i, 'средняя себестоимость'],
    [/себестоимост[а-я]*\s+продаж/i, 'себестоимость'],
    [/валов[а-я]+\s+прибыл[а-я]*/i, 'валовая прибыль'],
    [/управленческ[а-я]+\s+расход[а-я]*/i, 'управленческие расходы'],
    [/коммерческ[а-я]+\s+расход[а-я]*/i, 'коммерческие расходы'],
    [/прибыл[а-я]*\s+от\s+продаж/i, 'прибыль от продаж'],
    [/прибыл[а-я]*\s+до\s+налогообложени[а-я]*/i, 'прибыль до налогообложения'],
    [/налог[а-я]*\s+на\s+прибыл[а-я]*/i, 'налог на прибыль'],
    [/чист[а-я]+\s+прибыл[а-я]*/i, 'чистая прибыль'],
    [/нераспределенн[а-я]+\s+прибыл[а-я]*/i, 'нераспределенная прибыль'],
    [/уставн[а-я]+\s+капитал[а-я]*/i, 'уставный капитал'],
    [/отчет[а-я]*\s+о\s+финансов[а-я]+\s+результат[а-я]*/i, 'офр'],
    [/бухгалтерск[а-я]+\s+баланс[а-я]*/i, 'бухгалтерский баланс'],
    [/амортизац[а-я]+/i, 'амортизация'],
    [/обесценени[а-я]+/i, 'обесценение'],
    [/себестоимост[а-я]+/i, 'себестоимость'],
    [/капвложени[а-я]+/i, 'капвложения'],
    [/выручк[а-я]+/i, 'выручка'],
    [/Дебет[а-я]*/, 'дт'],
    [/Кредит[а-я]*/, 'кт'],
    [/Актив[а-я]*/, 'актив'],
    [/Пассив[а-я]*/, 'пассив'],
    [/ФИФО|FIFO/, 'фифо'],
    [/ФСБУ/, 'фсбу'],
    [/НДФЛ/, 'ндфл'],
    [/НДС/, 'ндс'],
    [/ВНА/, 'вна'],
    [/НМА/, 'нематериальные активы'],
    [/ОФР/, 'офр'],
    [/ОСВ/, 'осв'],
    [/РБП/, 'авансы выданные'],
    [/ДБП/, 'авансы полученные'],
    [/СПИ/, 'спи'],
    [/ДЗ/, 'дебиторская задолженность'],
    [/КЗ/, 'кредиторская задолженность'],
    [/ОС/, 'основные средства'],
    [/ОА/, 'оа'],
    [/ПС/, 'первоначальная стоимость'],
    [/ЛС/, 'ликвидационная стоимость'],
    [/Дт/, 'дт'],
    [/Кт/, 'кт']
  ];

  // Build one combined regex (case-sensitive where needed via inline check)
  var combinedSrc = '(^|[^А-Яа-яA-Za-z0-9_])(' + RULES.map(function (r) { return r[0].source; }).join('|') + ')(?=$|[^А-Яа-яA-Za-z0-9_])';
  var MASTER_RE = new RegExp(combinedSrc, 'gi');

  function matchKey(tok) {
    for (var i = 0; i < RULES.length; i++) {
      var re = RULES[i][0];
      var anchored = new RegExp('^(?:' + re.source + ')$', re.flags);
      if (anchored.test(tok)) return RULES[i][1];
    }
    return null;
  }

  // Inject CSS matching FinuchGloss (dotted underline on screen, invisible on print!)
  var style = document.createElement('style');
  style.textContent =
    'abbr.fsh-term{' +
      'text-decoration:underline dotted var(--go,#0f6fb8);' +
      'text-decoration-thickness:1.5px;' +
      'text-underline-offset:3px;' +
      'font-variant:normal;cursor:help;border-bottom:0;border-radius:3px;' +
      'transition:background-color 120ms ease-out;' +
    '}' +
    'abbr.fsh-term:hover,abbr.fsh-term:focus-visible,abbr.fsh-term.is-active{' +
      'background:var(--go-soft,#e4eff8);outline:none;' +
    '}' +
    '.task-head abbr.fsh-term{text-decoration-color:rgba(255,255,255,0.78);}' +
    '.task-head abbr.fsh-term:hover,.task-head abbr.fsh-term:focus-visible,.task-head abbr.fsh-term.is-active{background:rgba(255,255,255,0.22);}' +
    '.cvm-gloss-tip{' +
      'position:fixed;left:0;top:0;z-index:9500;' +
      'max-width:min(330px,calc(100vw - 24px));' +
      'padding:10px 13px;border-radius:12px;' +
      'background:var(--paper,#ffffff);color:var(--ink,#0d1f31);' +
      'border:1px solid var(--line-2,#c3d2e0);' +
      'box-shadow:0 12px 28px rgba(15,45,105,0.2);' +
      'font-family:var(--f-body,"Manrope",system-ui,-apple-system,sans-serif);' +
      'pointer-events:none;opacity:0;' +
      'transform:translate3d(0,6px,0) scale(0.98);' +
      'transition:opacity 120ms ease-out,transform 120ms ease-out;' +
    '}' +
    '.fsh-gloss-tip.is-open{opacity:1;transform:translate3d(0,0,0) scale(1);}' +
    '.fsh-gt-title{font-size:13.5px;font-weight:800;line-height:1.25;color:var(--go-text,#0c5d9c);margin-bottom:4px;}' +
    '.fsh-gt-desc{font-size:13px;font-weight:500;line-height:1.42;color:var(--ink,#0d1f31);}' +
    '@media print{' +
      'abbr.fsh-term{text-decoration:none!important;background:none!important;color:inherit!important;}' +
      '.fsh-gloss-tip,.gloss-hint-bar{display:none!important;}' +
    '}';
  document.head.appendChild(style);

  var tip = document.createElement('div');
  tip.id = 'cvm-gloss-tip';
  tip.className = 'cvm-gloss-tip';
  tip.setAttribute('role', 'tooltip');
  tip.innerHTML = '<div class="fsh-gt-title"></div><div class="fsh-gt-desc"></div>';
  document.body.appendChild(tip);

  var tipTitle = tip.querySelector('.fsh-gt-title');
  var tipDesc = tip.querySelector('.fsh-gt-desc');
  var activeAnchor = null;
  var hideTimer = null;

  function positionTip(anchor) {
    if (!anchor || !anchor.getBoundingClientRect) return;
    var r = anchor.getBoundingClientRect();
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var tw = tip.offsetWidth || 280;
    var th = tip.offsetHeight || 88;
    var left = Math.max(12, Math.min(vw - tw - 12, r.left + r.width / 2 - tw / 2));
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
    if (activeAnchor && activeAnchor !== anchor) activeAnchor.classList.remove('is-active');
    activeAnchor = anchor;
    activeAnchor.classList.add('is-active');
    tipTitle.textContent = entry.t;
    tipDesc.textContent = entry.d;
    tip.classList.add('is-open');
    positionTip(anchor);
  }

  function hideTip(delay) {
    if (hideTimer) clearTimeout(hideTimer);
    var doHide = function () {
      if (activeAnchor) activeAnchor.classList.remove('is-active');
      activeAnchor = null;
      tip.classList.remove('is-open');
    };
    if (!delay) { doHide(); return; }
    hideTimer = setTimeout(doHide, delay);
  }

  function decorate(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, 4, {
      acceptNode: function (node) {
        if (!node.nodeValue || !node.parentElement) return 2;
        var p = node.parentElement;
        var tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'INPUT' || tag === 'TEXTAREA' ||
            tag === 'SELECT' || tag === 'OPTION' || tag === 'ABBR' || tag === 'BUTTON' ||
            tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4' ||
            tag === 'LABEL' || tag === 'TH' || tag === 'SVG' || tag === 'TITLE') return 2;
        if (p.closest('h1, h2, h3, h4, button, label, a, summary, th, .fsh-term, .fsh-gloss-tip, .cvm-gloss-tip, #finuch-shell, .fsh-rail, .fsh-mtop, .fsh-btab, .fsh-tool-bar, .lms-topbar, .lms-topbar-l, .lms-topbar-r, .bar, .topbar, .hud, .cvm-bar, .task-head, .setup-title, .sub-h, .q-label, .sheet-head')) return 2;
        MASTER_RE.lastIndex = 0;
        return MASTER_RE.test(node.nodeValue) ? 1 : 2;
      }
    }, false);

    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);

    for (var i = 0; i < nodes.length; i++) {
      var tn = nodes[i];
      var text = tn.nodeValue;
      if (!tn.parentNode) continue;
      MASTER_RE.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var lastIdx = 0;
      var m;
      var changed = false;
      while ((m = MASTER_RE.exec(text)) !== null) {
        var prefix = m[1] || '';
        var tok = m[2];
        var key = matchKey(tok);
        if (!key || !GLOSSARY[key]) continue;
        var start = m.index + prefix.length;
        if (start > lastIdx) frag.appendChild(document.createTextNode(text.slice(lastIdx, start)));
        var abbr = document.createElement('abbr');
        abbr.className = 'fsh-term';
        abbr.setAttribute('data-term', key);
        abbr.tabIndex = 0;
        abbr.textContent = tok;
        frag.appendChild(abbr);
        lastIdx = m.index + m[0].length;
        changed = true;
      }
      if (changed) {
        if (lastIdx < text.length) frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        tn.parentNode.replaceChild(frag, tn);
      }
    }
  }

  function findAnchor(el) { return el && el.closest ? el.closest('abbr.fsh-term') : null; }

  document.addEventListener('mouseover', function (e) {
    var a = findAnchor(e.target);
    if (a) showTip(a);
  }, true);
  document.addEventListener('mouseout', function (e) {
    if (!activeAnchor) return;
    var rel = e.relatedTarget ? findAnchor(e.relatedTarget) : null;
    if (rel) showTip(rel);
    else if (findAnchor(e.target) === activeAnchor) hideTip(80);
  }, true);
  document.addEventListener('focusin', function (e) {
    var a = findAnchor(e.target);
    if (a) showTip(a);
  }, true);
  document.addEventListener('focusout', function (e) {
    if (activeAnchor && findAnchor(e.target) === activeAnchor) hideTip(40);
  }, true);
  document.addEventListener('click', function (e) {
    var a = findAnchor(e.target);
    if (!a) { if (activeAnchor) hideTip(0); return; }
    e.stopPropagation();
    if (activeAnchor === a && tip.classList.contains('is-open')) hideTip(0);
    else showTip(a);
  }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(0); });
  window.addEventListener('scroll', function () { if (activeAnchor && tip.classList.contains('is-open')) positionTip(activeAnchor); }, { passive: true });
  window.addEventListener('resize', function () { if (activeAnchor && tip.classList.contains('is-open')) positionTip(activeAnchor); });

  var busy = false;
  function run() {
    if (busy) return;
    busy = true;
    try { decorate(document.body); } finally { busy = false; }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();

  if (typeof MutationObserver !== 'undefined') {
    var tmr = null;
    var obs = new MutationObserver(function (muts) {
      if (busy) return;
      for (var i = 0; i < muts.length; i++) {
        var tg = muts[i].target;
        if (tg && tg.id !== 'cvm-gloss-tip' && (!tg.closest || !tg.closest('.cvm-gloss-tip'))) {
          if (!tmr) tmr = setTimeout(function () { tmr = null; run(); }, 60);
          break;
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  window.CvmGloss = { refresh: run, terms: GLOSSARY };
})();

/* FinUU · НИУ ВШЭ — LMS App Router & Views (Главная / Мой курс · 3D-тропа / Конспект темы) */
(function () {
  'use strict';

  var STEPS = [
    { idx: 1, short: 'Суть', title: 'Суть и схемы', planLabel: '1. Суть и схемы', planDesc: 'Ключевые понятия, схемы и формулы' },
    { idx: 2, short: 'Примеры', title: 'Примеры и типовые ошибки', planLabel: '2. Примеры с разбором', planDesc: 'Пошаговые задачи и разбор ловушек' },
    { idx: 3, short: 'Практика', title: 'Практика и вопросы', planLabel: '3. Практика', planDesc: 'Вопросы для самопроверки и Тренажер' },
    { idx: 4, short: 'Квиз', title: 'Симулятор и квиз', planLabel: '4. Квиз', planDesc: 'Закрепление в Симуляторе и Прокачке' }
  ];

  var TOPICS = [
    {
      id: '1',
      num: 'Тема 1',
      module: 1,
      kr1: true,
      weight: 'КР1 30%',
      estMin: '15 мин',
      poolId: 'th1',
      qaId: 'qt1',
      title: 'Основы учета и отчетности',
      desc: 'Баланс, ОФР, ОДДС, метод начисления и кассовый метод, принципы финансового учета.',
      crowTip: 'Сверь равенство Активы = Обязательства + Капитал перед переходом к задачам.',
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
      kr1: true,
      weight: 'КР1 30%',
      estMin: '20 мин',
      poolId: 'th21',
      qaId: 'qt21',
      title: 'Внеоборотные активы',
      desc: 'Основные средства (ФСБУ 6/2020), НМА (ФСБУ 14/2022), первоначальная стоимость и амортизация.',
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
      kr1: true,
      weight: 'КР1 30%',
      estMin: '20 мин',
      poolId: 'th22',
      qaId: 'qt22',
      title: 'Оборотные активы и запасы',
      desc: 'Запасы по ФСБУ 5/2019, оценка ФИФО и по средней, чистая цена продажи, дебиторка и НДС 22%.',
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
      kr1: true,
      weight: 'КР1 30%',
      estMin: '20 мин',
      poolId: 'th23',
      qaId: 'qt23',
      title: 'Обязательства, доходы, расходы и капитал',
      desc: 'Кредиты, резервы, выручка, налог на прибыль 25%, нераспределенная прибыль и структура капитала.',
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
      module: 1,
      kr1: false,
      weight: 'Экзамен 40%',
      estMin: '25 мин',
      poolId: 'm2-t3',
      qaId: 'qt3',
      m2Key: 't3',
      title: 'Анализ БФО и интегрированная отчетность',
      desc: 'Коэффициенты ликвидности и рентабельности, косвенный ОДДС, ESG и кейс «Академия Керамики».',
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
      kr1: false,
      weight: 'Экзамен 40%',
      estMin: '20 мин',
      poolId: 'm2-t4',
      qaId: 'qt4',
      m2Key: 't4',
      title: 'Техника учета и План счетов № 94н',
      desc: 'Двойная запись, активные и пассивные Т-счета, корреспонденция счетов и оборотно-сальдовая ведомость.',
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
      kr1: false,
      weight: 'Экзамен 40%',
      estMin: '20 мин',
      poolId: 'm2-t5',
      qaId: 'qt5',
      m2Key: 't5',
      title: 'Классификация затрат и себестоимость',
      desc: 'Прямые и косвенные затраты, распределение ОПР, центры ответственности и калькулирование.',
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
      kr1: false,
      weight: 'Экзамен 40%',
      estMin: '25 мин',
      poolId: 'm2-t6',
      qaId: 'qt6',
      m2Key: 't6',
      title: 'CVP-анализ, Директ-костинг и ABC',
      desc: 'Маржинальный доход, точка безубыточности, операционный рычаг, Директ vs Абсорпшен и ABC-метод.',
      crowTip: 'Разница прибыли между Абсорпшен и Директ равна ставке постоянных ОПР × изменение запасов.',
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
      kr1: false,
      weight: 'Экзамен 40%',
      estMin: '25 мин',
      poolId: 'm2-t7',
      qaId: 'qt7',
      m2Key: 't7',
      title: 'Бюджетирование и анализ отклонений',
      desc: 'Мастер-бюджет, БДДС с графиком инкассации, гибкий бюджет и цепные подстановки (Факт − План).',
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

  var PATH_MODULES = [
    {
      num: 1,
      title: 'Финансовый учет · КР1 (30%)',
      ids: ['1', '2.1', '2.2', '2.3', '3'],
      offsets: [0, 0.72, 1, 0.45, -0.45]
    },
    {
      num: 2,
      title: 'Управленческий учет · Экзамен (40%)',
      ids: ['4', '5', '6', '7'],
      offsets: [-0.85, -0.35, 0.55, 0]
    }
  ];

  var TOPIC_ORDER = ['1', '2.1', '2.2', '2.3', '3', '4', '5', '6', '7'];

  var TOPIC_MAP = {};
  TOPICS.forEach(function (t) { TOPIC_MAP[t.id] = t; });

  /* Filled Phosphor-style SVG icons (24x24, fill=currentColor) for each of the 9 path nodes */
  var TOPIC_ICONS = {
    /* 1: книга */
    '1': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.25 5.4A3.75 3.75 0 0 0 8 4H3.5A1.5 1.5 0 0 0 2 5.5v12A1.5 1.5 0 0 0 3.5 19H8a3.25 3.25 0 0 1 3.25 2.05V5.4Zm1.5 0v15.65A3.25 3.25 0 0 1 16 19h4.5a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 20.5 4H16a3.75 3.75 0 0 0-3.25 1.4Z"/></svg>',
    /* 2.1: весы */
    '2.1': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4.18a2 2 0 1 0-2 0V6H5a1 1 0 1 0 0 2h.38l-2.82 6.1a1 1 0 0 0-.06.34C2.5 16.4 4.1 18 6 18s3.5-1.6 3.5-3.56a1 1 0 0 0-.06-.34L6.62 8H11v11H7.5a1 1 0 1 0 0 2h9a1 1 0 1 0 0-2H13V8h4.38l-2.82 6.1a1 1 0 0 0-.06.34C14.5 16.4 16.1 18 18 18s3.5-1.6 3.5-3.56a1 1 0 0 0-.06-.34L18.62 8H19a1 1 0 1 0 0-2h-6V4.18ZM6 10.65l1.39 3.01H4.61L6 10.65Zm12 0 1.39 3.01h-2.78L18 10.65Z"/></svg>',
    /* 2.2: счета */
    '2.2': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 4A2.5 2.5 0 0 0 2 6.5v11A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 19.5 4h-15Zm1.75 4.25h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5Zm0 3.5h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5Zm0 3.5h3a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5Zm7.25-7h4.25a.75.75 0 0 1 .75.75v6.5a.75.75 0 0 1-.75.75H13.5a.75.75 0 0 1-.75-.75V9a.75.75 0 0 1 .75-.75Z"/></svg>',
    /* 2.3: отчет */
    '2.3': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.41a2 2 0 0 0-.59-1.41l-4.41-4.41A2 2 0 0 0 13.59 2H6Zm7.5 1.9V8h4.1l-4.1-4.1ZM8 12.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75Zm0 3.5a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75Zm0-7a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 8 8.75Z"/></svg>',
    /* 3: налоги */
    '3': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3a2 2 0 0 0-2 2v15.38a.75.75 0 0 0 1.18.61L6.5 19.3l2.32 1.69a.75.75 0 0 0 .88 0L12 19.3l2.3 1.69a.75.75 0 0 0 .88 0l2.32-1.69 2.32 1.69a.75.75 0 0 0 1.18-.61V5a2 2 0 0 0-2-2H5Zm4 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Zm6 5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Zm.53-4.53a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 1 1-1.06-1.06l6-6a.75.75 0 0 1 1.06 0Z"/></svg>',
    /* 4: затраты */
    '4': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C7.58 3 4 4.57 4 6.5S7.58 10 12 10s8-1.57 8-3.5S16.42 3 12 3Zm-8 6.13V12c0 1.93 3.58 3.5 8 3.5s8-1.57 8-3.5V9.13c-1.76 1.3-4.67 2.12-8 2.12s-6.24-.82-8-2.12Zm0 5.5V17.5C4 19.43 7.58 21 12 21s8-1.57 8-3.5v-2.87c-1.76 1.3-4.67 2.12-8 2.12s-6.24-.82-8-2.12Z"/></svg>',
    /* 5: маржа */
    '5': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5A1.5 1.5 0 0 1 5.5 12h2A1.5 1.5 0 0 1 9 13.5V20H4v-6.5Zm6.5-5A1.5 1.5 0 0 1 12 7h2a1.5 1.5 0 0 1 1.5 1.5V20h-5V8.5Zm6.5-4A1.5 1.5 0 0 1 18.5 3h2A1.5 1.5 0 0 1 22 4.5V20h-5V4.5ZM2.75 20h18.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5Z"/></svg>',
    /* 6: бюджет */
    '6': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2a2.5 2.5 0 0 0-2.5 2.5v15A2.5 2.5 0 0 0 6 22h12a2.5 2.5 0 0 0 2.5-2.5v-15A2.5 2.5 0 0 0 18 2H6Zm1.25 3.5h9.5a.75.75 0 0 1 .75.75v2.5a.75.75 0 0 1-.75.75h-9.5a.75.75 0 0 1-.75-.75v-2.5a.75.75 0 0 1 .75-.75ZM8 12a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 8 12Zm4 0a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 12 12Zm4 0a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 16 12ZM8 16.5a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 8 16.5Zm4 0a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 12 16.5Zm4 0a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 16 16.5Z"/></svg>',
    /* 7: корона */
    '7': '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.18 8.33a1.25 1.25 0 0 1 1.79-.26l3.47 2.86 2.58-5.16a1.1 1.1 0 0 1 1.96 0l2.58 5.16 3.47-2.86a1.25 1.25 0 0 1 2.02 1.22l-1.65 8.21A2.5 2.5 0 0 1 16.95 19.5H7.05a2.5 2.5 0 0 1-2.45-2L2.95 9.29a1.25 1.25 0 0 1 .23-.96Z"/></svg>'
  };

  var ICON_EXAM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>';

  var STEP_CHIP_ICONS = {
    1: TOPIC_ICONS['1'],
    2: TOPIC_ICONS['2.3'],
    3: TOPIC_ICONS['6'],
    4: '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 2.1a.9.9 0 0 0-1.5-.3L4.4 12.2a.9.9 0 0 0 .7 1.4h5.3l-.9 7.8a.9.9 0 0 0 1.6.7l8.5-10.7a.9.9 0 0 0-.7-1.5h-5.3V2.1Z"/></svg>',
    done: '<svg class="fp" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 6.3a1.2 1.2 0 0 1 0 1.7l-9.6 9.6a1.2 1.2 0 0 1-1.7 0l-4.7-4.7a1.2 1.2 0 1 1 1.7-1.7l3.85 3.85 8.75-8.75a1.2 1.2 0 0 1 1.7 0Z"/></svg>'
  };

  var PRACTICE_TOOLS = [
    {
      href: 'exam.html',
      title: 'Экзамен на бланке',
      meta: '10 печатных листов · с нуля и 120 мин',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>'
    },
    {
      href: 'simulator.html',
      title: 'Симулятор учета',
      meta: '11 операций и рентген ОСВ',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/></svg>'
    },
    {
      href: 'trainer.html',
      title: 'Тренажер экзамена',
      meta: '16 задач и 80 б.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>'
    },
    {
      href: 'prokachka.html',
      title: 'Прокачка',
      meta: '46 узлов по темам 1–7',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>'
    },
    {
      href: 'cvm.html',
      title: 'Деловая игра ЦВМ',
      meta: '10 шагов',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
    }
  ];

  /* Track moved DOM nodes so they always return cleanly to #lms-content-pool without losing listeners */
  var parkedNodes = [];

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
      getProgress: function () {
        return {
          doneTopics: 0,
          totalTopics: 9,
          topicsPct: 0,
          completedStepsCount: 0,
          totalStepsCount: 36,
          overall: 0,
          solver: { done: 0, total: 16, kr1Done: 0, kr1Total: 6, examPts: 0 },
          prokachka: { stars: 0, maxStars: 138, pct: 0 },
          cvm: { done: 0, total: 10, pts: 0 },
          grade: { kr1Done: 0, kr1Total: 6, examPts: 0, examMax: 80, caseSteps: 0, caseTotal: 4, cvmDone: 0, cvmTotal: 10, cvmPts: 0 }
        };
      },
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

  function getNextTopicInOrder(currentTopicId) {
    var idx = TOPIC_ORDER.indexOf(currentTopicId);
    if (idx >= 0 && idx + 1 < TOPIC_ORDER.length) return TOPIC_MAP[TOPIC_ORDER[idx + 1]];
    return null;
  }

  function computePathStates(st) {
    var states = {};
    var firstTodoId = null;
    var doneCount = 0;
    for (var i = 0; i < TOPIC_ORDER.length; i++) {
      var id = TOPIC_ORDER[i];
      var isDone = getTopicStepsDone(st, id).length >= 4;
      if (isDone) {
        states[id] = 'done';
        doneCount += 1;
      } else if (firstTodoId === null) {
        states[id] = 'now';
        firstTodoId = id;
      } else {
        states[id] = 'todo';
      }
    }
    return {
      states: states,
      nowId: firstTodoId,
      doneCount: doneCount,
      allDone: doneCount === TOPIC_ORDER.length
    };
  }

  /* Original live Vyshka Crow (window.FinuchCrow from crow-mascot.js) */
  function renderCrowImg(size, extraClass) {
    var sz = Number(size) || 56;
    if (window.FinuchCrow && typeof window.FinuchCrow.svg === 'function') {
      return window.FinuchCrow.svg('happy', sz, { interactive: true, className: extraClass || '' });
    }
    return '';
  }

  var EXTRA_VIEWS = { plan: true, questions: true, judge: true, cheat: true };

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
      var rawStep = params.get('step');
      var stepNum;
      if (rawStep === '0') {
        stepNum = 1;
      } else if (rawStep !== null && rawStep !== '') {
        var parsed = Number(rawStep);
        if (parsed >= 1 && parsed <= 4) {
          stepNum = parsed;
        } else {
          stepNum = getNextIncompleteStep(getLms().getState(), topicParam);
        }
      } else {
        stepNum = getNextIncompleteStep(getLms().getState(), topicParam);
      }
      return { view: 'topic', topic: topicParam, step: stepNum };
    }
    var viewParam = params.get('view');
    if (viewParam === 'course' || viewParam === 'program') {
      return { view: 'course' };
    }
    if (viewParam && EXTRA_VIEWS[viewParam]) {
      return { view: viewParam };
    }
    // Support legacy hash deep-links gracefully
    var hash = (location.hash || '').replace(/^#/, '');
    if (hash) {
      if (hash === 'plan') return { view: 'plan' };
      if (hash === 'judge' || hash === 'v1-1' || hash === 'kr' || hash === 'traps' || hash === 'm2-traps') return { view: 'judge' };
      if (hash === 'theory' || hash === 'questions-bank' || /^q(t\d|case|kr1)/.test(hash)) return { view: 'questions' };
      if (hash === 'cheat' || hash === 'cheat-sheet' || hash === 'm2-exam' || /^ex-/.test(hash)) return { view: 'cheat', tab: (hash === 'm2-exam' || /^ex-/.test(hash)) ? 'exam' : 'cheat' };
      if (hash === 'th1' || /^t1-/.test(hash)) return { view: 'topic', topic: '1', step: /^t1-/.test(hash) ? 2 : 1 };
      if (hash === 'th21' || /^t21-/.test(hash)) return { view: 'topic', topic: '2.1', step: /^t21-/.test(hash) ? 2 : 1 };
      if (hash === 'th22' || /^t22-/.test(hash)) return { view: 'topic', topic: '2.2', step: /^t22-/.test(hash) ? 2 : 1 };
      if (hash === 'th23' || /^t23-/.test(hash)) return { view: 'topic', topic: '2.3', step: /^t23-/.test(hash) ? 2 : 1 };
      var m2Match = hash.match(/^m2-t([3-7])/);
      if (m2Match) return { view: 'topic', topic: m2Match[1], step: 1 };
    }
    return { view: 'home' };
  }

  function buildRouteUrl(route) {
    var base = 'index.html';
    if (route && route.view === 'topic' && route.topic) {
      base = 'index.html?topic=' + encodeURIComponent(route.topic) + '&step=' + (route.step || 1);
    } else if (route && route.view === 'course') {
      base = 'index.html?view=course';
    } else if (route && route.view && EXTRA_VIEWS[route.view]) {
      base = 'index.html?view=' + encodeURIComponent(route.view);
    }
    return withEmbed(base);
  }

  function navigate(route, opts) {
    opts = opts || {};
    var normalized;
    if (route && route.view === 'topic' && route.topic && TOPIC_MAP[route.topic]) {
      normalized = { view: 'topic', topic: route.topic, step: route.step || 1 };
    } else if (route && (route.view === 'course' || route.view === 'program')) {
      normalized = { view: 'course' };
    } else if (route && route.view && EXTRA_VIEWS[route.view]) {
      normalized = { view: route.view, tab: route.tab || '' };
    } else {
      normalized = { view: 'home' };
    }
    var url = buildRouteUrl(normalized);
    if (normalized.view === 'topic') {
      getLms().setCurrentTopic(normalized.topic);
    }
    if (!opts.skipPush) {
      try {
        if (opts.replace) history.replaceState(normalized, '', url);
        else history.pushState(normalized, '', url);
      } catch (e) {}
    }
    try {
      window.dispatchEvent(new Event('finuch:nav'));
    } catch (e) {}
    render(normalized);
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
          '<video id="lms-guide-player" controls playsinline preload="metadata" poster="assets/guide-poster.png?v=v3">' +
            '<source src="assets/guide.mp4?v=v3" type="video/mp4">' +
          '</video>' +
        '</div>' +
        '<p class="lms-modal-note" id="lms-video-note">Краткий обзор 5 разделов: 3D-карта курса, Симулятор проводок, Тренажер на 80 баллов, Прокачка и деловая игра ЦВМ.</p>' +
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

  /* ===================== POPOVER HELPERS ===================== */
  function closeAllPeeks(returnFocus) {
    var openSteps = document.querySelectorAll('.lms-dstep.is-open');
    for (var i = 0; i < openSteps.length; i++) {
      var li = openSteps[i];
      li.classList.remove('is-open');
      var btn = li.querySelector('.lms-dnode');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        if (returnFocus && li.contains(document.activeElement)) {
          btn.focus();
        }
      }
      var peek = li.querySelector('.lms-dpeek');
      if (peek) peek.hidden = true;
    }
  }

  function toggleNodePeek(nodeBtn) {
    var li = nodeBtn.closest('.lms-dstep');
    if (!li) return;
    var wasOpen = li.classList.contains('is-open');
    closeAllPeeks(false);
    if (!wasOpen) {
      li.classList.add('is-open');
      nodeBtn.setAttribute('aria-expanded', 'true');
      var peek = li.querySelector('.lms-dpeek');
      if (peek) peek.hidden = false;
    }
  }

  /* ===================== VIEW 1: HOME — «Мой курс» (3D-тропа) ===================== */
  function renderMeterHtml(ids, states, label) {
    var segs = ids.map(function (id) {
      var s = states[id];
      var cls = s === 'done' ? 'on' : (s === 'now' ? 'cur' : '');
      return '<i' + (cls ? ' class="' + cls + '"' : '') + '></i>';
    }).join('');
    var aria = label ? ' aria-label="' + esc(label) + '"' : ' aria-hidden="true"';
    return '<div class="lms-meter"' + aria + '>' + segs + '</div>';
  }

  function renderPathStepHtml(topic, modNum, state, offsetX, todoIndex, st) {
    var doneSteps = getTopicStepsDone(st, topic.id);
    var doneCount = doneSteps.length;
    var isDone = state === 'done';
    var nextStep = isDone ? 1 : getNextIncompleteStep(st, topic.id);
    var safeId = topic.id.replace(/\./g, '-');
    var iconSvg = TOPIC_ICONS[topic.id] || TOPIC_ICONS['1'];
    var stepStyle = '--x:' + offsetX + (state === 'todo' ? ';--i:' + todoIndex : '');

    var stepLinksHtml = STEPS.map(function (sp, zeroIdx) {
      var stepIsDone = doneSteps.indexOf(sp.idx) !== -1;
      var href = withEmbed('index.html?topic=' + encodeURIComponent(topic.id) + '&step=' + zeroIdx);
      return (
        '<a href="' + href + '"' +
        (stepIsDone ? ' class="is-done"' : '') +
        ' data-lms-go-topic="' + esc(topic.id) + '" data-lms-go-step="' + sp.idx + '">' +
        esc(sp.short) +
        '</a>'
      );
    }).join('');

    var openHref = withEmbed('index.html?topic=' + encodeURIComponent(topic.id));
    var goLabel = isDone ? 'Повторить тему' : 'Открыть тему';
    var isFinClass = (topic.id === '7' && isDone) ? ' fin' : '';

    return (
      '<li class="lms-dstep ' + state + isFinClass + '" style="' + stepStyle + '">' +
        (state === 'now' ? '<div class="lms-dbub">Продолжить</div>' : '') +
        '<button class="lms-dnode" type="button" data-topic-id="' + esc(topic.id) + '"' +
          ' aria-expanded="false" aria-controls="lms-peek-' + safeId + '"' +
          ' aria-label="' + esc(topic.num + '. ' + topic.title) + '">' +
          iconSvg +
        '</button>' +
        '<div class="lms-dlabel">' +
          esc(topic.num + '. ' + topic.title) +
          '<small>4 шага · ' + esc(topic.estMin) + '</small>' +
        '</div>' +
        '<div class="lms-dpeek' + (isDone ? ' is-done' : '') + '" id="lms-peek-' + safeId + '" hidden>' +
          '<div class="lms-dpeek-k">Модуль ' + modNum + ' · ' + doneCount + ' из 4 шагов</div>' +
          '<div class="lms-dpeek-t">' + esc(topic.num + '. ' + topic.title) + '</div>' +
          '<p class="lms-dpeek-m">' + esc(topic.desc) + '</p>' +
          '<div class="lms-dpeek-steps">' + stepLinksHtml + '</div>' +
          '<a class="lms-dpeek-go" href="' + openHref + '"' +
            ' data-lms-go-topic="' + esc(topic.id) + '" data-lms-go-step="' + nextStep + '">' +
            goLabel +
          '</a>' +
        '</div>' +
      '</li>'
    );
  }

  /* ===================== VIEW 0: DASHBOARD — «Главная» (Синий лист) ===================== */
  var VIDEO_CHAPTERS = [
    { sec: 0,  label: '0:00 3D-карта' },
    { sec: 9,  label: '0:09 Симулятор' },
    { sec: 15, label: '0:15 Тренажер' },
    { sec: 21, label: '0:21 Квиз и ЦВМ' }
  ];

  function bindHomeVideoChapters(mount) {
    var vid = mount.querySelector('#lms-home-video');
    var btns = mount.querySelectorAll('[data-vid-seek]');
    if (!vid || !btns.length) return;

    function highlight(sec) {
      var activeIdx = 0;
      for (var i = 0; i < VIDEO_CHAPTERS.length; i++) {
        if (sec >= VIDEO_CHAPTERS[i].sec - 0.3) activeIdx = i;
      }
      for (var j = 0; j < btns.length; j++) {
        btns[j].setAttribute('aria-pressed', j === activeIdx ? 'true' : 'false');
      }
    }

    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (e) {
        var sec = Number(e.currentTarget.getAttribute('data-vid-seek') || 0);
        highlight(sec);
        try {
          if (vid.readyState >= 1) {
            vid.currentTime = sec;
            vid.play().catch(function () {});
          } else {
            var onMeta = function () {
              vid.removeEventListener('loadedmetadata', onMeta);
              try { vid.currentTime = sec; } catch (_) {}
              vid.play().catch(function () {});
            };
            vid.addEventListener('loadedmetadata', onMeta);
            vid.load();
          }
        } catch (_) {}
      });
    }

    vid.addEventListener('timeupdate', function () {
      highlight(vid.currentTime || 0);
    });
  }

  function renderDashboard(mount) {
    var lms = getLms();
    var st = lms.getState();
    var prog = lms.getProgress();
    var path = computePathStates(st);

    var curId = path.nowId || '1';
    var curTopic = TOPIC_MAP[curId] || TOPICS[0];
    var curDoneSteps = getTopicStepsDone(st, curTopic.id);
    var curNextStep = path.allDone ? 1 : getNextIncompleteStep(st, curTopic.id);
    var curTopicHref = withEmbed('index.html?topic=' + encodeURIComponent(curTopic.id));
    var courseHref = buildRouteUrl({ view: 'course' });

    var heroDesc = path.allDone
      ? 'Все 9 тем курса пройдены. Можно повторить любую тему или закрепить решение задач на экзамене 80 б.'
      : ('Следующий шаг по программе: 4 шага · ' + curTopic.estMin + '. ' + curTopic.desc);

    var m1Done = PATH_MODULES[0].ids.filter(function (id) { return path.states[id] === 'done'; }).length;
    var m2Done = PATH_MODULES[1].ids.filter(function (id) { return path.states[id] === 'done'; }).length;

    var planRowsHtml = STEPS.map(function (sp, zeroIdx) {
      var isDone = curDoneSteps.indexOf(sp.idx) !== -1;
      var isNow = !isDone && sp.idx === curNextStep;
      var chipState = isDone ? 'done' : (isNow ? 'now' : 'todo');
      var chipIcon = isDone ? STEP_CHIP_ICONS.done : STEP_CHIP_ICONS[sp.idx];
      var stepHref = withEmbed('index.html?topic=' + encodeURIComponent(curTopic.id) + '&step=' + zeroIdx);
      return (
        '<div class="lms-plan-row' + (isNow ? ' is-now' : (isDone ? ' is-done' : '')) + '">' +
          '<span class="lms-dchip ' + chipState + '" aria-hidden="true">' + chipIcon + '</span>' +
          '<div class="lms-plan-copy">' +
            '<b>' + esc(sp.planLabel) + '</b>' +
            '<small>' + esc(sp.planDesc) + '</small>' +
          '</div>' +
          '<a class="lms-plan-open" href="' + stepHref + '"' +
            ' data-lms-go-topic="' + esc(curTopic.id) + '" data-lms-go-step="' + sp.idx + '">' +
            (isDone ? 'Повторить' : 'Открыть') +
          '</a>' +
        '</div>'
      );
    }).join('');

    var liveToolBadges = {
      'exam.html': '10 листов · 100 б.',
      'simulator.html': (prog.simulator ? prog.simulator.pct : 0) + '% · М1–М5',
      'trainer.html': (prog.solver ? prog.solver.done : 0) + '/' + (prog.solver ? prog.solver.total : 16) + ' · ' + (prog.grade ? prog.grade.examPts : 0) + '/80 б.',
      'prokachka.html': (prog.prokachka ? prog.prokachka.stars : 0) + '/' + (prog.prokachka ? prog.prokachka.maxStars : 138) + ' зв.',
      'cvm.html': (prog.cvm ? prog.cvm.done : 0) + '/10 шагов'
    };

    var toolsHtml = PRACTICE_TOOLS.map(function (tl) {
      var badge = liveToolBadges[tl.href] || '';
      return (
        '<a class="lms-tool-row" href="' + withEmbed(tl.href) + '">' +
          '<span class="lms-tool-ico" aria-hidden="true">' + tl.icon + '</span>' +
          '<span class="lms-tool-copy">' +
            '<b>' + esc(tl.title) + '</b>' +
            '<small>' + esc(tl.meta) + '</small>' +
          '</span>' +
          (badge ? '<span class="lms-tool-badge lms-mono">' + esc(badge) + '</span>' : '') +
          '<span class="lms-tool-arr" aria-hidden="true">→</span>' +
        '</a>'
      );
    }).join('');

    var planDone = prog.plan ? prog.plan.done : 0;
    var planTotal = prog.plan ? prog.plan.total : 24;
    var qaTotalEl = document.getElementById('index-qa-count');
    var qaTotal = qaTotalEl ? (qaTotalEl.textContent || '302') : '302';

    var refRowsHtml = [
      { view: 'plan',      title: 'План подготовки по курсу',           meta: '6 этапов М1 + Модуль 2 · чеклист с сохранением',        badge: planDone + '/' + planTotal },
      { view: 'questions', title: 'Банк контрольных вопросов',          meta: 'Темы 1–7 с живым поиском и самопроверкой',              badge: qaTotal + ' вопр.' },
      { view: 'judge',     title: 'Управленческое суждение и кейс 15 б.', meta: 'Метод 5 шагов, комплексный кейс и типовые ошибки',    badge: 'Кейс + М1' },
      { view: 'cheat',     title: 'Памятка ФСБУ 4/2023 и экзамен 80 б.',  meta: 'Формы БФО, План счетов № 94н и разбор 10 задач',      badge: 'ФСБУ + 80 б.' }
    ].map(function (item) {
      return (
        '<a class="lms-tool-row" href="' + buildRouteUrl({ view: item.view }) + '" data-lms-go-view="' + item.view + '">' +
          '<span class="lms-tool-copy">' +
            '<b>' + esc(item.title) + '</b>' +
            '<small>' + esc(item.meta) + '</small>' +
          '</span>' +
          '<span class="lms-tool-badge lms-mono">' + esc(item.badge) + '</span>' +
          '<span class="lms-tool-arr" aria-hidden="true">→</span>' +
        '</a>'
      );
    }).join('');

    var chaptersHtml = VIDEO_CHAPTERS.map(function (ch, idx) {
      return '<button type="button" class="lms-vid-chap" data-vid-seek="' + ch.sec + '" aria-pressed="' + (idx === 0 ? 'true' : 'false') + '">' + esc(ch.label) + '</button>';
    }).join('');

    mount.innerHTML =
      '<div class="lms-home">' +
        '<div class="lms-page lms-page-dashboard">' +
          '<section class="lms-home-hero" aria-label="Текущая тема курса">' +
            '<div class="lms-home-hero-copy">' +
              '<h1>' + esc(curTopic.num + '. ' + curTopic.title) + '</h1>' +
              '<p class="lms-home-hero-desc">' + esc(heroDesc) + '</p>' +
              '<div class="lms-home-hero-actions">' +
                '<a class="lms-hero-btn" href="' + withEmbed('exam.html') + '">Экзамен на бланке (10 листов) →</a>' +
                '<a class="lms-hero-sec" href="' + curTopicHref + '"' +
                  ' data-lms-go-topic="' + esc(curTopic.id) + '" data-lms-go-step="' + curNextStep + '">' +
                  (path.allDone ? 'Повторить тему' : 'Продолжить курс') +
                '</a>' +
              '</div>' +
            '</div>' +
            '<div class="lms-home-hero-art">' +
              '<img src="assets/hero-balance-3d.png" alt="3D-весы баланса ФиУУ" class="lms-hero-3d" decoding="async">' +
            '</div>' +
          '</section>' +

          '<div class="lms-home-grid">' +
            '<div class="lms-home-main">' +
              '<section class="lms-card lms-video-card" aria-label="Гид по порталу">' +
                '<div class="lms-card-head">' +
                  '<h2>Гид по порталу</h2>' +
                  '<span class="lms-card-frac lms-mono">30 сек</span>' +
                '</div>' +
                '<div class="lms-video-body">' +
                  '<p class="lms-card-sub">Как устроены 3D-карта курса, симулятор проводок, тренажер на 80 баллов, прокачка и деловая игра ЦВМ.</p>' +
                  '<video id="lms-home-video" class="lms-guide-video" controls playsinline preload="metadata" poster="assets/guide-poster.png?v=v3">' +
                    '<source src="assets/guide.mp4?v=v3" type="video/mp4">' +
                  '</video>' +
                  '<div class="lms-vid-chaps" role="group" aria-label="Таймкоды видео-гида">' + chaptersHtml + '</div>' +
                '</div>' +
              '</section>' +

              '<section class="lms-card lms-plan-card" aria-label="План текущей темы">' +
                '<div class="lms-card-head">' +
                  '<h2>План текущей темы</h2>' +
                  '<span class="lms-card-frac lms-mono">' + esc(curTopic.num) + ' · ' + curDoneSteps.length + '/4</span>' +
                '</div>' +
                '<div class="lms-plan-list">' + planRowsHtml + '</div>' +
              '</section>' +

              '<section class="lms-card lms-tools-card" aria-label="База курса и материалы">' +
                '<div class="lms-card-head">' +
                  '<h2>База курса и материалы</h2>' +
                  '<span class="lms-card-frac lms-mono">4 раздела</span>' +
                '</div>' +
                '<div class="lms-tools-list">' + refRowsHtml + '</div>' +
              '</section>' +
            '</div>' +

            '<div class="lms-home-side">' +
              '<section class="lms-card lms-where-card" aria-label="Сводка ФиУУ">' +
                '<div class="lms-where-head">' +
                  renderCrowImg(56, 'lms-crow-badge') +
                  '<div class="lms-where-title">' +
                    '<h2>Сводка ФиУУ</h2>' +
                    '<span class="lms-where-count lms-mono">' + path.doneCount + ' из ' + TOPIC_ORDER.length + ' тем · ' + (prog.overall || 0) + '%</span>' +
                  '</div>' +
                '</div>' +
                '<div class="lms-where-body">' +
                  '<div class="lms-sum-kpis">' +
                    '<div class="lms-sum-kpi"><b class="lms-mono">' + (prog.prokachka ? prog.prokachka.stars : 0) + '/' + (prog.prokachka ? prog.prokachka.maxStars : 138) + '</b><span>Звезды</span></div>' +
                    '<div class="lms-sum-kpi"><b class="lms-mono">' + (prog.trainer ? prog.trainer.known : 0) + '/' + (prog.trainer ? prog.trainer.total : 324) + '</b><span>Карточки</span></div>' +
                    '<div class="lms-sum-kpi"><b class="lms-mono">' + (prog.prokachka ? prog.prokachka.xp : 0) + '</b><span>Опыт XP</span></div>' +
                  '</div>' +
                  renderMeterHtml(TOPIC_ORDER, path.states, 'Прогресс: ' + path.doneCount + ' из ' + TOPIC_ORDER.length + ' тем') +
                  '<div class="lms-where-mods">' +
                    '<div class="lms-where-mod">' +
                      '<span>Модуль 1 · Финансовый учет (КР1 30%)</span>' +
                      '<b class="lms-mono">' + m1Done + '/5</b>' +
                    '</div>' +
                    '<div class="lms-where-mod">' +
                      '<span>Модуль 2 · Управленческий учет (Экзамен 40%)</span>' +
                      '<b class="lms-mono">' + m2Done + '/4</b>' +
                    '</div>' +
                    '<div class="lms-where-mod">' +
                      '<span>План подготовки (чеклист)</span>' +
                      '<b class="lms-mono">' + planDone + '/' + planTotal + '</b>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="lms-card-foot">' +
                  '<a class="lms-btn-outline lms-btn-full" href="' + courseHref + '" data-lms-go-view="course">Открыть 3D-карту курса →</a>' +
                '</div>' +
              '</section>' +

              '<section class="lms-card lms-tools-card" aria-label="Инструменты практики">' +
                '<div class="lms-card-head">' +
                  '<h2>Инструменты практики</h2>' +
                '</div>' +
                '<div class="lms-tools-list">' + toolsHtml + '</div>' +
              '</section>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    bindHomeVideoChapters(mount);
  }

  /* ===================== VIEW 1: COURSE — «Мой курс» (3D-тропа) ===================== */
  function renderCoursePath(mount) {
    var lms = getLms();
    var st = lms.getState();
    var prog = lms.getProgress();
    var path = computePathStates(st);

    var todoCounter = 0;
    var modulesHtml = PATH_MODULES.map(function (mod) {
      var modDone = mod.ids.filter(function (id) { return path.states[id] === 'done'; }).length;
      var modTotal = mod.ids.length;
      var hasNow = path.nowId !== null && mod.ids.indexOf(path.nowId) !== -1;
      var modCls;
      if (modDone === modTotal) {
        modCls = 'done';
      } else if (mod.num === 1) {
        modCls = 'now';
      } else {
        modCls = hasNow ? 'now' : 'off';
      }

      var stepsHtml = mod.ids.map(function (id, idx) {
        var topic = TOPIC_MAP[id];
        var state = path.states[id];
        var tIdx = state === 'todo' ? (todoCounter++) : 0;
        return renderPathStepHtml(topic, mod.num, state, mod.offsets[idx], tIdx, st);
      }).join('');

      return (
        '<section class="lms-dtsec" aria-label="Модуль ' + mod.num + '">' +
          '<div class="lms-dtopic ' + modCls + '">' +
            '<div class="lms-dtopic-t">' +
              '<small>Модуль ' + mod.num + ' · ' + modDone + ' из ' + modTotal + ' тем</small>' +
              '<b>' + esc(mod.title) + '</b>' +
            '</div>' +
            '<div class="lms-dtopic-m">' +
              renderMeterHtml(mod.ids, path.states, '') +
            '</div>' +
          '</div>' +
          '<ol class="lms-dpath">' + stepsHtml + '</ol>' +
        '</section>'
      );
    }).join('');

    var curId = path.nowId || '1';
    var curTopic = TOPIC_MAP[curId] || TOPICS[0];
    var curModNum = PATH_MODULES[0].ids.indexOf(curTopic.id) !== -1 ? 1 : 2;
    var curNextStep = path.allDone ? 1 : getNextIncompleteStep(st, curTopic.id);
    var dockPct = Math.max(0, Math.min(100, Number(prog.topicsPct) || 0));
    var dockHref = withEmbed('index.html?topic=' + encodeURIComponent(curTopic.id));

    mount.innerHTML =
      '<div class="lms-home">' +
        '<div class="lms-page lms-page-course">' +
          '<section class="lms-course-strip" aria-label="О курсе">' +
            '<div class="lms-course-ava">' + renderCrowImg(56) + '</div>' +
            '<div class="lms-course-main">' +
              '<h1>Финансовый и управленческий учет</h1>' +
              '<p class="lms-course-meta">9 тем · 4 шага в каждой · 10 задач экзамена · Симулятор · Игра ЦВМ</p>' +
            '</div>' +
            '<div class="lms-course-right">' +
              '<div class="lms-course-stat"><b>' + path.doneCount + '</b> из ' + TOPIC_ORDER.length + ' тем</div>' +
              renderMeterHtml(TOPIC_ORDER, path.states, 'Прогресс: ' + path.doneCount + ' из ' + TOPIC_ORDER.length + ' тем') +
              '<a class="lms-btn-outline" href="' + withEmbed('trainer.html') + '">' +
                ICON_EXAM + '<span>Тренажер экзамена</span>' +
              '</a>' +
            '</div>' +
          '</section>' +

          '<nav class="lms-subbar" aria-label="Материалы курса">' +
            '<a class="lms-subbar-btn is-active" href="' + buildRouteUrl({ view: 'course' }) + '" data-lms-go-view="course">3D-карта (9 тем)</a>' +
            '<a class="lms-subbar-btn" href="' + buildRouteUrl({ view: 'plan' }) + '" data-lms-go-view="plan">План · ' + (prog.plan ? prog.plan.done : 0) + '/' + (prog.plan ? prog.plan.total : 24) + '</a>' +
            '<a class="lms-subbar-btn" href="' + buildRouteUrl({ view: 'questions' }) + '" data-lms-go-view="questions">Вопросы · 302</a>' +
            '<a class="lms-subbar-btn" href="' + buildRouteUrl({ view: 'judge' }) + '" data-lms-go-view="judge">Суждение и кейс 15 б.</a>' +
            '<a class="lms-subbar-btn" href="' + buildRouteUrl({ view: 'cheat' }) + '" data-lms-go-view="cheat">Памятка ФСБУ и экзамен</a>' +
          '</nav>' +

          '<div class="lms-duo" aria-label="Маршрут курса">' +
            modulesHtml +
          '</div>' +

          '<div class="lms-dock" role="region" aria-label="Текущая тема курса">' +
            '<div class="lms-dock-info">' +
              '<div class="lms-dock-k">Модуль ' + curModNum + ' · ' + esc(curTopic.num) + '</div>' +
              '<div class="lms-dock-t">' + esc(curTopic.title) + '</div>' +
              '<div class="lms-dock-bar" aria-hidden="true"><i style="width:' + dockPct + '%"></i></div>' +
            '</div>' +
            '<a class="lms-dock-go" href="' + dockHref + '"' +
              ' data-lms-go-topic="' + esc(curTopic.id) + '" data-lms-go-step="' + curNextStep + '">' +
              (path.allDone ? 'Повторить' : 'Продолжить') +
            '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ===================== VIEW 2: TOPIC ROUTE (.lms-route) ===================== */
  function collectTopicTraps(topic) {
    var items = [];
    var M2 = window.FINUCH_M2 || {};
    if (topic.kr1 && Array.isArray(M2.kr1Traps) && M2.kr1Traps.length) {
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
        var tb = document.createElement('div');
        tb.className = 'sol-toolbar';
        tb.innerHTML =
          '<span>Контрольных вопросов по теме: ' + list.length + '</span>' +
          '<div class="sol-btns">' +
            '<button type="button" class="sol-btn" data-qa-all="open">Раскрыть все ответы</button>' +
            '<button type="button" class="sol-btn" data-qa-all="close">Свернуть все ответы</button>' +
          '</div>';
        container.appendChild(tb);

        var frag = document.createDocumentFragment();
        list.forEach(function (c) {
          var item = document.createElement('div');
          item.className = 'qa';
          item.innerHTML =
            '<p class="q">' + esc(c[1]) + '</p>' +
            '<details class="qa-ans"><summary>Показать ответ</summary><div class="qa-ans-body"><p class="a">' + esc(c[2]) + '</p></div></details>';
          frag.appendChild(item);
        });
        container.appendChild(frag);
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
    var nextTopic = getNextTopicInOrder(topic.id);
    var courseHref = buildRouteUrl({ view: 'course' });

    var trackHtml = STEPS.map(function (sp) {
      var isCur = sp.idx === step;
      var isDone = doneSteps.indexOf(sp.idx) !== -1;
      var href = buildRouteUrl({ view: 'topic', topic: topic.id, step: sp.idx });
      return (
        '<a class="lms-track-btn ' + (isDone ? 'is-done' : '') + '" href="' + href + '"' +
        (isCur ? ' aria-current="step"' : '') +
        ' data-lms-go-topic="' + esc(topic.id) + '" data-lms-go-step="' + sp.idx + '">' +
          '<span class="lms-track-idx">' + (isDone ? '✓' : sp.idx) + '</span>' +
          '<span class="lms-track-lbl">' + esc(sp.short) + '</span>' +
        '</a>'
      );
    }).join('');

    var nextBtnText = step < 4
      ? 'Следующий шаг →'
      : (nextTopic ? 'К следующей теме →' : 'В мой курс →');

    var prevActionHtml = step > 1
      ? '<a class="lms-sec-btn lms-lesson-prev" href="' + buildRouteUrl({ view: 'topic', topic: topic.id, step: step - 1 }) + '" data-lms-go-topic="' + esc(topic.id) + '" data-lms-go-step="' + (step - 1) + '">← Предыдущий шаг</a>'
      : '<a class="lms-sec-btn lms-lesson-prev" href="' + courseHref + '" data-lms-go-view="course">← Мой курс</a>';

    mount.innerHTML =
      '<div class="lms-route">' +
        '<header class="lms-route-header">' +
          '<div class="lms-route-header-in">' +
            '<div class="lms-mat-row">' +
              '<a class="lms-back-link" href="' + courseHref + '" data-lms-go-view="course">← Мой курс</a>' +
              '<h1 class="lms-mat-title">' + esc(topic.num + '. ' + topic.title) + '</h1>' +
              '<span class="lms-mat-meta lms-mono">' + esc(topic.weight + ' · ' + topic.estMin) + '</span>' +
            '</div>' +
            '<nav class="lms-track" aria-label="Шаги темы">' + trackHtml + '</nav>' +
          '</div>' +
        '</header>' +

        '<div class="lms-route-body">' +
          '<div class="lms-step-body" id="lms-step-stage"></div>' +
        '</div>' +

        '<div class="lms-lesson-bar" role="region" aria-label="Навигация по шагам урока">' +
          '<div class="lms-lesson-bar-in">' +
            prevActionHtml +
            '<div class="lms-lesson-pos">' +
              '<span class="lms-mono">Шаг ' + step + ' из 4</span>' +
              '<span class="lms-lesson-step-name">' + esc(STEPS[step - 1].title) + '</span>' +
            '</div>' +
            '<button type="button" class="lms-cta-btn lms-lesson-next" id="lms-next-step-btn">' + nextBtnText + '</button>' +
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
            '<h3>Разбор примеров по теме</h3>' +
            '<p>Интерактивные расчетные задачи по этой теме собраны на шаге 3 и в Тренажере.</p>';
          stage.appendChild(noTasks);
        }
      }

      var trapsPool = document.getElementById('m2-traps') || document.getElementById('m2-kr1-traps');
      if (topic.kr1 && trapsPool && trapsPool.children.length > 0 && trapsPool.closest('#lms-content-pool')) {
        var trapSec = document.createElement('section');
        trapSec.className = 'lms-traps-sec';
        trapSec.style.display = 'grid';
        trapSec.style.gap = '12px';
        trapSec.innerHTML = '<h3>Типовые ошибки и проверка перед контрольной</h3>';
        borrowNode(trapsPool, trapSec);
        stage.appendChild(trapSec);
      } else {
        var traps = collectTopicTraps(topic);
        var tWrap = document.createElement('section');
        tWrap.className = 'lms-traps-sec';
        tWrap.style.display = 'grid';
        tWrap.style.gap = '12px';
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
      // Collect up to 3 topic questions for an interactive self-check mini-quiz right on Step 4
      var quizItems = [];
      var pool = document.getElementById('lms-content-pool') || document;
      var qaRoot = pool.querySelector('#questions-bank') || pool.querySelector('#theory');
      var qHeading = qaRoot ? qaRoot.querySelector('#' + topic.qaId) : document.getElementById(topic.qaId);
      if (qHeading) {
        var qCur = qHeading.nextElementSibling;
        while (qCur && !qCur.classList.contains('qa-topic') && qCur.tagName !== 'H3' && quizItems.length < 3) {
          if (qCur.classList.contains('qa')) {
            var qEl = qCur.querySelector('.q');
            var aEl = qCur.querySelector('.qa-ans-body');
            if (qEl && aEl) {
              quizItems.push({ q: qEl.textContent.trim(), a: aEl.innerHTML });
            }
          }
          qCur = qCur.nextElementSibling;
        }
      }
      if (quizItems.length < 3 && window.FINUCH_M2 && Array.isArray(window.FINUCH_M2.cards) && topic.m2Key) {
        var m2List = window.FINUCH_M2.cards.filter(function (c) { return c[0] === topic.m2Key; });
        for (var qi = 0; qi < m2List.length && quizItems.length < 3; qi++) {
          quizItems.push({ q: m2List[qi][1], a: '<p class="a">' + esc(m2List[qi][2]) + '</p>' });
        }
      }

      var quizHtml = '';
      if (quizItems.length) {
        quizHtml =
          '<section class="lms-mini-quiz" aria-label="Блиц-проверка по теме">' +
            '<div class="lms-mq-head">' +
              '<div><h3>Блиц-проверка: ' + esc(topic.num) + '</h3><p>Вспомни ответ устно, открой эталон и оцени себя по 3 контрольным точкам.</p></div>' +
              '<span class="lms-mq-score lms-mono" id="lms-mq-score">0 / ' + quizItems.length + '</span>' +
            '</div>' +
            '<div class="lms-mq-list">' +
              quizItems.map(function (it, idx) {
                return (
                  '<div class="lms-mq-item" data-mq-idx="' + idx + '">' +
                    '<p class="lms-mq-q"><b>' + (idx + 1) + '.</b> ' + esc(it.q) + '</p>' +
                    '<details class="qa-ans"><summary>Показать эталон</summary><div class="qa-ans-body">' + it.a +
                      '<div class="lms-mq-rate">' +
                        '<button type="button" class="lms-mq-btn is-ok" data-mq-mark="ok">Знаю ✓</button>' +
                        '<button type="button" class="lms-mq-btn is-retry" data-mq-mark="retry">Повторить</button>' +
                      '</div>' +
                    '</div></details>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</section>';
      }

      var cardsHtml =
        quizHtml +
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

      var mqMarks = {};
      stage.querySelectorAll('[data-mq-mark]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = btn.closest('.lms-mq-item');
          if (!item) return;
          var idx = item.getAttribute('data-mq-idx');
          var val = btn.getAttribute('data-mq-mark');
          mqMarks[idx] = val;
          item.classList.toggle('is-ok', val === 'ok');
          item.classList.toggle('is-retry', val === 'retry');
          var okCnt = Object.keys(mqMarks).filter(function (k) { return mqMarks[k] === 'ok'; }).length;
          var sc = document.getElementById('lms-mq-score');
          if (sc) sc.textContent = okCnt + ' / ' + quizItems.length;
        });
      });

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
          navigate({ view: 'course' });
        }
      });
    }
  }

  /* ===================== VIEW 3: DIRECT REFERENCE VIEWS (Plan / Questions / Judge / Cheat) ===================== */
  function renderSubbarHtml(activeView, prog) {
    var planDone = prog.plan ? prog.plan.done : 0;
    var planTotal = prog.plan ? prog.plan.total : 24;
    var items = [
      { view: 'course',    label: '3D-карта (9 тем)' },
      { view: 'plan',      label: 'План · ' + planDone + '/' + planTotal },
      { view: 'questions', label: 'Вопросы · 302' },
      { view: 'judge',     label: 'Суждение и кейс 15 б.' },
      { view: 'cheat',     label: 'Памятка ФСБУ и экзамен' }
    ];
    return '<nav class="lms-subbar" aria-label="Материалы курса">' +
      items.map(function (it) {
        return '<a class="lms-subbar-btn' + (activeView === it.view ? ' is-active' : '') + '" href="' + buildRouteUrl({ view: it.view }) + '" data-lms-go-view="' + it.view + '">' + esc(it.label) + '</a>';
      }).join('') +
    '</nav>';
  }

  function renderExtraView(mount, viewName, activeTab) {
    var lms = getLms();
    var prog = lms.getProgress();
    var pool = document.getElementById('lms-content-pool') || document;

    mount.innerHTML =
      '<div class="lms-home">' +
        '<div class="lms-page lms-page-ref">' +
          renderSubbarHtml(viewName, prog) +
          '<div class="lms-ref-stage" id="lms-ref-stage"></div>' +
        '</div>' +
      '</div>';

    var stage = document.getElementById('lms-ref-stage');

    if (viewName === 'plan') {
      var planSec = pool.querySelector('#plan') || document.getElementById('plan');
      if (planSec) {
        borrowNode(planSec, stage);
        var KEY = 'finuchet-plan';
        var saved = {};
        try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
        var boxes = stage.querySelectorAll('.plan input[type="checkbox"]');
        var progEl = stage.querySelector('#progress');
        function syncPlanProgress() {
          var done = 0;
          for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) done++;
          if (progEl) progEl.textContent = 'Отмечено этапов: ' + done + ' из ' + boxes.length + ' (' + Math.round((done / Math.max(1, boxes.length)) * 100) + '%)';
          var subPlan = mount.querySelector('.lms-subbar-btn[data-lms-go-view="plan"]');
          if (subPlan) subPlan.textContent = 'План · ' + done + '/' + boxes.length;
        }
        for (var i = 0; i < boxes.length; i++) {
          var b = boxes[i];
          b.checked = !!saved[b.id];
          if (!b.dataset.planBound) {
            b.dataset.planBound = '1';
            b.addEventListener('change', function (ev) {
              var cb = ev.currentTarget;
              var cur = {};
              try { cur = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
              cur[cb.id] = cb.checked;
              try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
              syncPlanProgress();
              try { window.dispatchEvent(new Event('finuch:progress')); } catch (e) {}
            });
          }
        }
        syncPlanProgress();
      }
    } else if (viewName === 'questions') {
      var searchWrap = document.createElement('div');
      searchWrap.className = 'lms-qa-search-bar';
      searchWrap.innerHTML =
        '<input type="search" id="lms-qa-search" class="lms-qa-search-inp" placeholder="Поиск по базе из 302 вопросов (например: НДС, ФИФО, амортизация, CVP, ОДДС)...">' +
        '<span class="lms-qa-search-cnt lms-mono" id="lms-qa-search-cnt">Все вопросы</span>';
      stage.appendChild(searchWrap);

      var theorySec = pool.querySelector('#theory') || document.getElementById('theory');
      if (theorySec) {
        borrowNode(theorySec, stage);
      }

      var searchInp = stage.querySelector('#lms-qa-search');
      var searchCnt = stage.querySelector('#lms-qa-search-cnt');
      if (searchInp) {
        var qaNodes = Array.prototype.slice.call(stage.querySelectorAll('.qa'));
        if (searchCnt) searchCnt.textContent = qaNodes.length + ' вопр.';
        searchInp.addEventListener('input', function () {
          var q = (searchInp.value || '').trim().toLowerCase();
          var shown = 0;
          for (var i = 0; i < qaNodes.length; i++) {
            var match = !q || (qaNodes[i].textContent || '').toLowerCase().indexOf(q) !== -1;
            qaNodes[i].hidden = !match;
            if (match) shown++;
          }
          if (searchCnt) searchCnt.textContent = shown + ' из ' + qaNodes.length;
        });
      }
    } else if (viewName === 'judge') {
      var judgeSec = pool.querySelector('#judge') || document.getElementById('judge');
      var trapsSec = pool.querySelector('#m2-traps') || document.getElementById('m2-traps');
      if (judgeSec) borrowNode(judgeSec, stage);
      if (trapsSec && trapsSec.children.length > 0) borrowNode(trapsSec, stage);
    } else if (viewName === 'cheat') {
      var curTab = activeTab === 'exam' ? 'exam' : 'cheat';
      var tabBar = document.createElement('div');
      tabBar.className = 'lms-ref-tabs';
      tabBar.innerHTML =
        '<button type="button" class="lms-ref-tab" data-ref-tab="cheat" aria-pressed="' + (curTab === 'cheat' ? 'true' : 'false') + '">Памятка ФСБУ 4/2023 и План счетов</button>' +
        '<button type="button" class="lms-ref-tab" data-ref-tab="exam" aria-pressed="' + (curTab === 'exam' ? 'true' : 'false') + '">Тренировочный экзамен (80 б. · 10 задач)</button>';
      stage.appendChild(tabBar);

      var pCheat = document.createElement('div');
      pCheat.id = 'lms-ref-pane-cheat';
      var pExam = document.createElement('div');
      pExam.id = 'lms-ref-pane-exam';
      stage.appendChild(pCheat);
      stage.appendChild(pExam);

      var cheatNode = pool.querySelector('#cheat-sheet') || document.getElementById('cheat-sheet') || document.getElementById('cheat');
      var examNode = pool.querySelector('#m2-exam') || document.getElementById('m2-exam');
      if (cheatNode) borrowNode(cheatNode, pCheat);
      if (examNode) borrowNode(examNode, pExam);

      function syncRefTabs(t) {
        pCheat.hidden = (t !== 'cheat');
        pExam.hidden = (t !== 'exam');
        tabBar.querySelectorAll('[data-ref-tab]').forEach(function (btn) {
          btn.setAttribute('aria-pressed', btn.getAttribute('data-ref-tab') === t ? 'true' : 'false');
        });
      }
      syncRefTabs(curTab);
      tabBar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ref-tab]');
        if (b) syncRefTabs(b.getAttribute('data-ref-tab'));
      });
    }

    // Wrap bare wide tables for 375px safety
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
  }

  /* ===================== MASTER RENDER & DELEGATED EVENTS ===================== */
  function render(route) {
    var mount = document.getElementById('lms-root');
    if (!mount) return;
    restoreParkedNodes();

    var r = route || parseRouteFromLocation();
    if (r.view === 'topic' && r.topic && TOPIC_MAP[r.topic]) {
      renderTopicRoute(mount, r.topic, r.step || 1);
    } else if (r.view === 'course') {
      renderCoursePath(mount);
    } else if (r.view && EXTRA_VIEWS[r.view]) {
      renderExtraView(mount, r.view, r.tab || '');
    } else {
      renderDashboard(mount);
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

      // 3D-path node or bubble click -> toggle popover (.lms-dpeek)
      var dnode = target.closest('.lms-dnode');
      if (!dnode) {
        var dbub = target.closest('.lms-dbub');
        if (dbub) {
          var bubStep = dbub.closest('.lms-dstep');
          if (bubStep) dnode = bubStep.querySelector('.lms-dnode');
        }
      }
      if (dnode) {
        e.preventDefault();
        toggleNodePeek(dnode);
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
        closeAllPeeks(false);
        var tId = goTopic.getAttribute('data-lms-go-topic');
        var sIdx = Number(goTopic.getAttribute('data-lms-go-step') || 1);
        navigate({ view: 'topic', topic: tId, step: sIdx });
        return;
      }
      var goView = target.closest('[data-lms-go-view]');
      if (goView) {
        e.preventDefault();
        closeAllPeeks(false);
        var v = goView.getAttribute('data-lms-go-view');
        navigate({ view: (v === 'course' || EXTRA_VIEWS[v]) ? v : 'home' });
        return;
      }

      // Smooth in-page scroll for anchor links inside rendered content (e.g. #t1-1, #q21)
      var anc = target.closest('a[href^="#"]');
      if (anc) {
        var rawId = (anc.getAttribute('href') || '').slice(1);
        if (rawId) {
          var anchorEl = mount.querySelector('#' + rawId) || document.getElementById(rawId);
          if (anchorEl && mount.contains(anchorEl)) {
            e.preventDefault();
            anchorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }
    });

    // Close open path popover when clicking anywhere outside its step
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      if (!target.closest('.lms-dstep.is-open')) {
        closeAllPeeks(false);
      }
    });

    window.addEventListener('popstate', function () {
      render(parseRouteFromLocation());
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllPeeks(true);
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

(function () {
  'use strict';

  var STORAGE_KEY = 'finuch-v2';

  // --- Built-in resilient defaults (mirrors FINUCH_M2 in course_m2.js) ---
  var DEFAULT_ACCOUNTS = [
    { code: '01', name: 'Основные средства', section: 'I. Внеоборотные активы', type: 'А', pair: ['08', '02', '91'], note: 'Первоначальная (или переоцененная) стоимость ОС (ФСБУ 6/2020).', trap: 'Проценты по обычным кредитам в ПС не включаются.' },
    { code: '02', name: 'Амортизация основных средств', section: 'I. Внеоборотные активы', type: 'П', pair: ['20', '25', '26', '44', '01'], note: 'Контрактивный пассивный счет: в балансе вычитается из сч. 01.', trap: 'При временном простое амортизация не останавливается.' },
    { code: '04', name: 'Нематериальные активы', section: 'I. Внеоборотные активы', type: 'А', pair: ['08', '05', '91'], note: 'Исключительные права, лицензии, ПО (ФСБУ 14/2022).', trap: 'Деловая репутация, созданная самой компанией, не признается.' },
    { code: '05', name: 'Амортизация НМА', section: 'I. Внеоборотные активы', type: 'П', pair: ['20', '26', '44', '04'], note: 'Контрактивный счет к сч. 04.', trap: 'По НМА с неопределенным СПИ амортизация не начисляется.' },
    { code: '08', name: 'Вложения во внеоборотные активы', section: 'I. Внеоборотные активы', type: 'А', pair: ['60', '76', '01', '04'], note: 'Калькуляционный счет формирования ПС до ввода в эксплуатацию.', trap: 'Возмещаемый входной НДС идет на 19, а не на 08.' },
    { code: '10', name: 'Материалы', section: 'II. Производственные запасы', type: 'А', pair: ['60', '19', '20', '26'], note: 'Сырье, материалы, топливо по ФСБУ 5/2019.', trap: 'Оценка при отпуске: ФИФО, средневзвешенная или по единице.' },
    { code: '14', name: 'Резервы под снижение стоимости материальных ценностей', section: 'II. Производственные запасы', type: 'П', pair: ['91'], note: 'Отражает обесценение запасов до чистой стоимости продажи (ЧСП).', trap: 'В балансе вычитается из стоимости запасов.' },
    { code: '19', name: 'НДС по приобретенным ценностям', section: 'II. Производственные запасы', type: 'А', pair: ['60', '68'], note: 'Входной НДС от поставщиков до принятия к вычету.', trap: 'Выделение НДС из суммы с НДС: × 22/122 (ставка до 2026: × 20/120).' },
    { code: '20', name: 'Основное производство', section: 'III. Затраты на производство', type: 'А', pair: ['10', '70', '69', '02', '43'], note: 'Прямые производственные затраты; остаток по Дт — НЗП.', trap: 'Управленческие расходы сч. 26 не включаются в с/с запасов по ФСБУ 5/2019.' },
    { code: '25', name: 'Общепроизводственные расходы', section: 'III. Затраты на производство', type: 'А', pair: ['02', '10', '70', '20'], note: 'Цеховые косвенные расходы (аренда цеха, амортизация станков).', trap: 'Ежемесячно распределяются на сч. 20 по выбранной базе.' },
    { code: '26', name: 'Общехозяйственные расходы', section: 'III. Затраты на производство', type: 'А', pair: ['70', '69', '60', '90'], note: 'Расходы заводоуправления, бухгалтерии, офиса.', trap: 'По ФСБУ 5/2019 списываются сразу в Дт 90 (расходы периода).' },
    { code: '41', name: 'Товары', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['60', '90'], note: 'Товары, приобретенные для перепродажи.', trap: 'Для перепродажи — 41, сырье — 10, собственная продукция — 43.' },
    { code: '43', name: 'Готовая продукция', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['20', '90'], note: 'Продукция собственного производства на складе.', trap: 'Списывается в Дт 90.02 при передаче права собственности.' },
    { code: '44', name: 'Расходы на продажу', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['60', '70', '90'], note: 'Коммерческие расходы: реклама, доставка до покупателя, упаковка.', trap: 'В ОФР отражаются отдельной строкой «Коммерческие расходы».' },
    { code: '50', name: 'Касса', section: 'V. Денежные средства', type: 'А', pair: ['51', '71', '62'], note: 'Наличные денежные средства и денежные документы.', trap: 'Не путать кассовый метод учета со счетом 50.' },
    { code: '51', name: 'Расчетные счета', section: 'V. Денежные средства', type: 'А', pair: ['62', '60', '66', '70', '68'], note: 'Безналичные рублевые средства в банках.', trap: 'Кредит Дт 51 Кт 66 — это приток денег, но не доход в ОФР.' },
    { code: '60', name: 'Расчеты с поставщиками и подрядчиками', section: 'VI. Расчеты', type: 'АП', pair: ['10', '41', '51', '19'], note: 'Кт — кредиторская задолженность; Дт — выданные авансы.', trap: 'В балансе Дт и Кт сальдо не сворачиваются.' },
    { code: '62', name: 'Расчеты с покупателями и заказчиками', section: 'VI. Расчеты', type: 'АП', pair: ['90', '51', '63'], note: 'Дт — дебиторская задолженность; Кт — полученные авансы.', trap: 'Аванс полученный (Дт 51 Кт 62.02) — обязательство, не выручка.' },
    { code: '66', name: 'Расчеты по краткосрочным кредитам и займам', section: 'VI. Расчеты', type: 'П', pair: ['51', '91'], note: 'Кредиты и займы до 12 месяцев и проценты по ним.', trap: 'Долгосрочный долг со сроком до погашения <= 12 мес. переносится в краткосрочные.' },
    { code: '67', name: 'Расчеты по долгосрочным кредитам и займам', section: 'VI. Расчеты', type: 'П', pair: ['51', '91'], note: 'Кредиты и займы сроком более 12 месяцев.', trap: 'Проценты начисляются ежемесячно в Дт 91.02, а не при выплате.' },
    { code: '68', name: 'Расчеты по налогам и сборам', section: 'VI. Расчеты', type: 'АП', pair: ['19', '90', '70', '99', '51'], note: 'НДС, налог на прибыль, НДФЛ, налог на имущество.', trap: 'НДФЛ 13% удерживается из зарплаты (Дт 70 Кт 68).' },
    { code: '69', name: 'Расчеты по социальному страхованию и обеспечению', section: 'VI. Расчеты', type: 'П', pair: ['20', '26', '44', '51'], note: 'Страховые взносы (единый тариф 30% + 0,2% травматизм).', trap: 'Взносы начисляются сверх ЗП за счет затрат компании (Дт 20/26 Кт 69).' },
    { code: '70', name: 'Расчеты с персоналом по оплате труда', section: 'VI. Расчеты', type: 'П', pair: ['20', '26', '44', '68', '76', '51'], note: 'Начисленная ЗП (Кт), удержания и выплата (Дт).', trap: 'Лимит удержаний обычно 50% после НДФЛ, алименты — 1-я очередь.' },
    { code: '75', name: 'Расчеты с учредителями', section: 'VI. Расчеты', type: 'АП', pair: ['80', '84', '51'], note: 'Вклады в УК (Дт 75 Кт 80) и начисление дивидендов (Дт 84 Кт 75).', trap: 'Дивиденды уменьшают НП (84) и не являются расходом ОФР.' },
    { code: '76', name: 'Расчеты с разными дебиторами и кредиторами', section: 'VI. Расчеты', type: 'АП', pair: ['51', '70', '91'], note: 'Страхование, претензии, алименты, аренда.', trap: 'Удержание алиментов: Дт 70 Кт 76.' },
    { code: '80', name: 'Уставный капитал', section: 'VII. Капитал', type: 'П', pair: ['75', '83'], note: 'Зафиксированный в уставе номинальный капитал.', trap: 'Изменение сч. 80 требует регистрации в уставе.' },
    { code: '82', name: 'Резервный капитал', section: 'VII. Капитал', type: 'П', pair: ['84'], note: 'Формируется из чистой прибыли (Дт 84 Кт 82).', trap: 'Не путать с оценочными обязательствами (сч. 96).' },
    { code: '83', name: 'Добавочный капитал', section: 'VII. Капитал', type: 'П', pair: ['75', '01'], note: 'Эмиссионный доход и дооценка ОС.', trap: 'Дооценка ОС идет на 83, а не в прибыль.' },
    { code: '84', name: 'Нераспределенная прибыль (непокрытый убыток)', section: 'VII. Капитал', type: 'АП', pair: ['99', '75', '82'], note: 'Накопленная прибыль за вычетом дивидендов и отчислений в РК.', trap: 'НП_к = НП_н + ЧП − Дивиденды − Отчисления в РК.' },
    { code: '90', name: 'Продажи', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['62', '43', '68', '99'], note: 'Выручка (Кт 90.01), с/с (Дт 90.02), НДС (Дт 90.03), УР/КР (Дт 90.07/08).', trap: 'Исходящий НДС (Дт 90.03 Кт 68) уменьшает выручку ОФР, а не увеличивает с/с.' },
    { code: '91', name: 'Прочие доходы и расходы', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['51', '66', '63', '99'], note: 'Проценты, курсовые разницы, продажа ОС, резервы, штрафы.', trap: 'Аренда вне основной деятельности отражается на 91.' },
    { code: '96', name: 'Резервы предстоящих расходов (оценочные обязательства)', section: 'VIII. Финансовые результаты', type: 'П', pair: ['20', '26', '70'], note: 'Оценочные обязательства по ПБУ 8/2010 (отпуска, гарантии).', trap: 'Это обязательство в разделе V, а не капитал.' },
    { code: '99', name: 'Прибыли и убытки', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['90', '91', '68', '84'], note: 'Аккумулирует сальдо 90 и 91 + налог на прибыль.', trap: '31.12 закрывается на сч. 84 (реформация баланса).' },
    { code: '001', name: 'Арендованные основные средства', section: 'Забалансовые счета', type: 'Заб', pair: [], note: 'Учет арендованных ОС при исключениях ФСБУ 25/2018.', trap: 'Простая запись, в валюту баланса не входят.' }
  ];

  var DEFAULT_SIMULATOR = {
    companyName: 'ООО «Вектор-Про»',
    openingBalances: { '01': 800, '02': 160, '51': 1200, '80': 1590, '84': 250 },
    operations: [
      { id: 'op1', title: 'Поступление материалов от поставщика (без НДС)', desc: 'Оприходовано сырье на склад от поставщика на сумму 400 тыс. руб. (без НДС).', amount: 400, vatMode: 'none', dt: '10', kt: '60', impact: 'A+P+', explanation: 'Активы растут по Дт 10 «Материалы», одновременно возникает кредиторская задолженность по Кт 60 (+400). Тип: А+П+.' },
      { id: 'op2', title: 'Отражение входного НДС по материалам', desc: 'Поставщик предъявил счет-фактуру на НДС сверх стоимости сырья 400 тыс. руб. по действующей ставке.', amount: 88, baseNet: 400, vatMode: 'add', dt: '19', kt: '60', impact: 'A+P+', explanation: 'Входной НДС отражается на счете 19 (Дт 19) и увеличивает долг поставщику (Кт 60): 400 × ставка%. Тип: А+П+.' },
      { id: 'op3', title: 'Оплата поставщику за материалы с НДС', desc: 'С расчетного счета перечислена полная оплата поставщику (400 + НДС) за поставленное сырье.', amount: 488, baseNet: 400, vatMode: 'gross_from_net', dt: '60', kt: '51', impact: 'A-P-', explanation: 'Погашается долг поставщику (Дт 60) и списываются деньги с расчетного счета (Кт 51). Тип: А−П−.' },
      { id: 'op4', title: 'Отпуск материалов в основное производство', desc: 'Со склада в цех передано сырье на сумму 260 тыс. руб. для выпуска партии изделий.', amount: 260, vatMode: 'none', dt: '20', kt: '10', impact: 'A+A-', explanation: 'Затраты перетекают из материалов (Кт 10) в незавершенное производство (Дт 20). Валюта не меняется: А+А−.' },
      { id: 'op5', title: 'Начисление амортизации производственного оборудования', desc: 'Начислена ежемесячная амортизация станка, занятого в выпуске партии, на сумму 40 тыс. руб.', amount: 40, vatMode: 'none', dt: '20', kt: '02', impact: 'A+A-', explanation: 'Счет 02 — контрактивный: рост Кт 02 снижает остаточную стоимость ОС в активе (А−), одновременно растет НЗП на сч. 20 (А+). Тип: А+А−.' },
      { id: 'op6', title: 'Выпуск готовой продукции на склад', desc: 'Готовые изделия (260 материалы + 40 амортизация = 300 тыс. руб.) оприходованы на склад.', amount: 300, vatMode: 'none', dt: '43', kt: '20', impact: 'A+A-', explanation: 'Стоимость переходит из НЗП (Кт 20) в готовую продукцию (Дт 43). Валюта не меняется: А+А−.' },
      { id: 'op7', title: 'Списание себестоимости проданной продукции', desc: 'Партия готовой продукции отгружена покупателю; списана фактическая себестоимость 300 тыс. руб. (субсч. 90.02).', amount: 300, vatMode: 'none', dt: '90', kt: '43', subDt: '90.02', impact: 'A-P-', explanation: 'Списывается ГП со склада (Кт 43, А−) в себестоимость продаж (Дт 90.02, снижает прибыль/капитал, П−). Тип: А−П−.' },
      { id: 'op8', title: 'Признание выручки от покупателя (в т.ч. НДС)', desc: 'Покупателю выставлены накладная и счет-фактура: выручка без НДС 550 тыс. руб. + НДС по действующей ставке (субсч. 90.01).', amount: 671, baseNet: 550, vatMode: 'gross_from_net', dt: '62', kt: '90', subKt: '90.01', impact: 'A+P+', explanation: 'Возникает дебиторская задолженность (Дт 62: 671 при 22% или 660 при 20%, А+) и оборот по Кт 90.01 (П+). Тип: А+П+.' },
      { id: 'op9', title: 'Начисление исходящего НДС с реализации', desc: 'Начислен к уплате в бюджет исходящий НДС со стоимости реализации 550 тыс. руб. (субсч. 90.03).', amount: 121, baseNet: 550, vatMode: 'add', dt: '90', kt: '68', subDt: '90.03', impact: 'P+P-', explanation: 'Дт 90.03 очищает выручку от косвенного налога (П−), а Кт 68 отражает обязательство перед бюджетом (П+). Тип: П+П−.' },
      { id: 'op10', title: 'Принятие входного НДС к вычету', desc: 'Принят к вычету ранее отраженный входной НДС по материалам (с базы 400 тыс. руб.).', amount: 88, baseNet: 400, vatMode: 'add', dt: '68', kt: '19', impact: 'A-P-', explanation: 'Вычет снижает долг бюджету по НДС (Дт 68, П−) и списывает возмещенный актив (Кт 19, А−). Тип: А−П−.' },
      { id: 'op11', title: 'Начислены дивиденды учредителям из прибыли', desc: 'Общим собранием объявлены дивиденды участникам за счет нераспределенной прибыли прошлых лет (250 тыс.) на сумму 100 тыс. руб.', amount: 100, vatMode: 'none', dt: '84', kt: '75', impact: 'P+P-', explanation: 'Нераспределенная прибыль снижается (Дт 84: 250 → 150, П−), а долг перед учредителями растет (Кт 75: +100, П+). Тип: П+П−.' }
    ],
    errorMatrix: [
      { id: 'err1', title: 'Не списаны РБП по абонентской плате за ПО', desc: 'Компания не списала в расходы текущего периода часть абонентской платы, числящейся на счете 97.', expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'П', liab: 'Н', equity: 'П' }, explanation: 'Расходы занижены (С) → прибыль и капитал завышены (П). На сч. 97 завис остаток → активы завышены (П).' },
      { id: 'err2', title: 'Не признана выручка при отгрузке в счет аванса', desc: 'Услуги оказаны, но компания забыла признать выручку с ранее полученной предоплаты (сч. 62.02).', expected: { rev: 'С', exp: 'Н', profit: 'С', assets: 'Н', liab: 'П', equity: 'С' }, explanation: 'Выручка не отражена → доходы, прибыль и капитал занижены (С). Предоплата осталась в КЗ → обязательства завышены (П).' },
      { id: 'err3', title: 'Аванс от покупателя ошибочно признан выручкой', desc: 'Выручка признана в момент получения предоплаты на р/с за услуги следующего периода.', expected: { rev: 'П', exp: 'Н', profit: 'П', assets: 'Н', liab: 'С', equity: 'П' }, explanation: 'Доходы, прибыль и капитал завышены (П), а обязательство по авансу (Кт 62.02) не отражено → обязательства занижены (С).' },
      { id: 'err4', title: 'Остановлена амортизация станка при простое 4 мес.', desc: 'Бухгалтер прекратил начислять амортизацию при обычном простое без консервации >3 мес.', expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'П', liab: 'Н', equity: 'П' }, explanation: 'По ФСБУ 6/2020 при обычном простое амортизация продолжается. Расходы занижены (С), прибыль/капитал/ОС завышены (П).' },
      { id: 'err5', title: 'Обучение персонала включено в ПС основного средства', desc: 'Затраты на обучение сотрудников ошибочно капитализированы на сч. 01 вместо текущих расходов.', expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'П', liab: 'Н', equity: 'П' }, explanation: 'Текущие расходы занижены (С) → прибыль, капитал и ВНА в балансе завышены (П).' },
      { id: 'err6', title: 'Не начислен резерв на оплату отпусков (сч. 96)', desc: 'На конец года не сформировано оценочное обязательство по накопленным отпускам.', expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'Н', liab: 'С', equity: 'П' }, explanation: 'Расходы занижены (С) → прибыль и капитал завышены (П), а оценочные обязательства раздела V занижены (С).' }
    ],
    cvpDefaults: {
      price: 2200,
      vcUnit: 1340,
      fc: 75000,
      volume: 150,
      targetProfit: 100000,
      prodUnits: 1000,
      soldUnits: 800,
      fixedOpr: 500000
    },
    cvpPresets: {
      base: { label: 'ПромПрибор (база, CVP)', price: 2200, vcUnit: 1340, fc: 75000, volume: 150, targetProfit: 100000 },
      exam9: { label: 'ПромПрибор (сдвиг: −20% сырья, +15% труда)', price: 2200, vcUnit: 1108.87, fc: 75000, volume: 161, targetProfit: 100000 },
      leverage: { label: 'Высокий операционный рычаг', price: 2200, vcUnit: 700, fc: 180000, volume: 180, targetProfit: 100000 }
    },
    budgetDefaults: {
      quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
      salesUnits: [8000, 12000, 10000, 15000],
      price: 7000,
      endStockPct: 15,
      matPerUnit: 4,
      matEndPct: 25,
      matCost: 130,
      begFgQ1: 500,
      endFgQ4: 0,
      begMatQ1: 10000,
      endMatQ4: 0,
      variance: { qPlan: 1100, qFact: 1150, umPlan: 2.4, umFact: 2.5, cmPlan: 130, cmFact: 125 }
    }
  };

  var DEFAULT_CASE = {
    title: 'ООО «Академия Керамики» (холдинг «Клэйтрэйд»)',
    context: 'Сравнение показателей 2021–2022 гг. против среднеотраслевых ориентиров ФНС (ОКВЭД 46.90) и выбор стратегии развития с учетом налоговых режимов (ОСНО, УСН и образовательная льгота).',
    ratios: [
      { cat: 'Ликвидность', name: 'Коэффициент текущей ликвидности (Ктл)', y2021: 2.31, y2022: 2.17, norm: '1,0–2,0', status: 'Норма', note: 'Оборотные активы уверенно покрывают краткосрочные обязательства.' },
      { cat: 'Ликвидность', name: 'Коэффициент абсолютной ликвидности (Кал)', y2021: 0.33, y2022: 0.48, norm: '≥ 0,20 (но А1 < П1)', status: 'Риск мгновенной ликвидности', note: 'Кал выше 0,20, но А1 < П1 — нужен платежный календарь.' },
      { cat: 'Рентабельность', name: 'Рентабельность продаж (ROS)', y2021: '—', y2022: '14,59%', norm: 'ФНС 1,9%', status: 'Выше отрасли', note: 'Кратное превышение среднеотраслевого уровня.' },
      { cat: 'Финустойчивость', name: 'Коэффициент автономии (СК / Б)', y2021: 0.568, y2022: 0.567, norm: '≥ 0,50', status: 'Норма', note: 'Собственный капитал превышает половину валюты баланса.' }
    ],
    strategies: [
      { id: 's1', name: '1. Массовое производство керамики', pros: 'Масштаб рынка, снижение постоянных затрат на ед.', cons: '16 млн руб. инвестиций, расфокус от импорта.', verdict: 'Высокий риск — допустим только как пилот.' },
      { id: 's2', name: '2. Дошкольная и образовательная керамика', pros: 'Налоговая льгота, высокий потенциал спроса.', cons: 'Отсутствие бюджетного финансирования, перегрузка мастеров.', verdict: 'Запуск только при наличии подтвержденных контрактов.' },
      { id: 's3', name: '3. Национальный интернет-хаб', pros: 'Минимум инвестиций до ТБ (8 млн), синергия с поставками.', cons: 'Сложность кредитования, набор команды.', verdict: 'Наиболее сбалансированный проект роста.' },
      { id: 's4', name: '4. Статус-кво + делегирование', pros: 'Стабильная прибыль, отлаженная структура.', cons: 'Зависимость от личного контроля собственника.', verdict: 'Надежная база для поэтапного запуска хаба.' }
    ]
  };

  var BADGE_DEFS = [
    { id: 'cycle-master', label: 'М1 · Цикл 11 оп.', full: 'Цикл 11 оп. закрыт', mod: 'm1' },
    { id: 'error-hunter', label: 'М2 · П/С/Н', full: 'Детектор П/С/Н', mod: 'm2' },
    { id: 'cvp-strategist', label: 'М3 · CVP', full: 'CVP и костинг', mod: 'm3' },
    { id: 'budget-architect', label: 'М4 · Бюджет', full: 'Бюджет и отклонения', mod: 'm4' },
    { id: 'case-expert', label: 'М5 · Счета 94н', full: 'Знаток № 94н', mod: 'm5' },
    { id: 'vat-pro', label: 'НДС 22/20', full: 'НДС 22% / 20%', mod: null }
  ];

  // --- Numeric & formatting helpers ---
  function round2(n) {
    var x = Number(n);
    if (!Number.isFinite(x)) return 0;
    return Math.round(x * 100) / 100;
  }

  function parseNumInput(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : NaN;
    var s = String(val == null ? '' : val)
      .replace(/[\s\u00A0\u202F]+/g, '')
      .replace(/−/g, '-')
      .replace(',', '.');
    if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function fmt(n, decimals) {
    var d = decimals === undefined ? 2 : decimals;
    var x = Number(n);
    if (!Number.isFinite(x)) return '0';
    var fixed = Math.abs(x) < 0.005 ? 0 : x;
    return fixed.toLocaleString('ru-RU', {
      minimumFractionDigits: Math.abs(fixed % 1) > 0.001 ? d : 0,
      maximumFractionDigits: d
    });
  }

  function fmtSigned(n, decimals) {
    var d = decimals === undefined ? 0 : decimals;
    var x = Number(n);
    if (!Number.isFinite(x) || Math.abs(x) < 0.005) return '0';
    return (x > 0 ? '+' : '−') + fmt(Math.abs(x), d);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function baseCode(code) {
    return String(code || '').split('.')[0].trim();
  }

  function normImpact(imp) {
    return String(imp || '')
      .replace(/А/g, 'A')
      .replace(/П/g, 'P')
      .replace(/−/g, '-')
      .replace(/\s+/g, '')
      .toUpperCase();
  }

  function formatImpactLabel(imp) {
    return normImpact(imp)
      .replace(/A/g, 'А')
      .replace(/P/g, 'П')
      .replace(/-/g, '−');
  }

  function getCourseData() {
    var m2 = window.FINUCH_M2 || {};
    var accounts = Array.isArray(m2.accounts) && m2.accounts.length ? m2.accounts : DEFAULT_ACCOUNTS;
    var sim = m2.simulator || m2.simCompany || {};
    var ops = Array.isArray(sim.operations) && sim.operations.length ? sim.operations : DEFAULT_SIMULATOR.operations;
    var opening = sim.openingBalances && typeof sim.openingBalances === 'object' ? sim.openingBalances : DEFAULT_SIMULATOR.openingBalances;
    var errMatrix = Array.isArray(sim.errorMatrix) && sim.errorMatrix.length ? sim.errorMatrix : DEFAULT_SIMULATOR.errorMatrix;
    var cvpDef = sim.cvpDefaults || DEFAULT_SIMULATOR.cvpDefaults;
    var cvpPresets = m2.cvpPresets || sim.cvpPresets || DEFAULT_SIMULATOR.cvpPresets;
    var budDef = sim.budgetDefaults || DEFAULT_SIMULATOR.budgetDefaults;
    var caseData = m2.ceramicCase || DEFAULT_CASE;

    return {
      companyName: sim.companyName || DEFAULT_SIMULATOR.companyName,
      openingBalances: opening,
      operations: ops,
      errorMatrix: errMatrix,
      cvpDefaults: cvpDef,
      cvpPresets: cvpPresets,
      budgetDefaults: budDef,
      accounts: accounts,
      ceramicCase: caseData
    };
  }

  // --- State persistence ---
  function createDefaultState(data) {
    var bud = data.budgetDefaults || DEFAULT_SIMULATOR.budgetDefaults;
    var cvp = data.cvpDefaults || DEFAULT_SIMULATOR.cvpDefaults;
    var varDef = bud.variance || DEFAULT_SIMULATOR.budgetDefaults.variance;

    return {
      version: 3,
      vatRate: 22,
      activeModule: 'm1',
      vatSwitched: false,
      m1: {
        currentStep: 0,
        posted: {},
        autofilled: false
      },
      m2: {
        answers: {},
        checked: {}
      },
      m3: {
        price: Number(cvp.price) || 2200,
        vcUnit: Number(cvp.vcUnit) || 1340,
        fc: Number(cvp.fc) || 75000,
        volume: Number(cvp.volume) || 150,
        targetProfit: Number(cvp.targetProfit) || 100000,
        prodUnits: Number(cvp.prodUnits) || 1000,
        soldUnits: Number(cvp.soldUnits) || 800,
        fixedOpr: Number(cvp.fixedOpr) || 500000,
        abcSetupsMass: 2,
        abcSetupsSmall: 10,
        bottleneck: {
          capHours: 1000,
          fc: 250000,
          aMp: 1200,
          aHours: 4,
          aDemand: 200,
          bMp: 900,
          bHours: 2,
          bDemand: 300
        },
        exploredCvp: false,
        exploredCosting: false
      },
      m4: {
        qSales: Array.isArray(bud.salesUnits) && bud.salesUnits.length === 4 ? bud.salesUnits.slice() : [8000, 12000, 10000, 15000],
        price: Number(bud.price) || 7000,
        endStockPct: Number(bud.endStockPct) || 15,
        matPerUnit: Number(bud.matPerUnit) || 4,
        matEndPct: Number(bud.matEndPct) || 25,
        matCost: Number(bud.matCost) || 130,
        begFgQ1: Number(bud.begFgQ1) || 500,
        endFgQ4: bud.endFgQ4 != null ? Number(bud.endFgQ4) : 0,
        begMatQ1: Number(bud.begMatQ1) || 10000,
        endMatQ4: bud.endMatQ4 != null ? Number(bud.endMatQ4) : 0,
        editedBudget: false,
        cashBudget: {
          begCash: 120,
          begAr: 500,
          sales: [985, 1341, 1262.5],
          outflows: [1050, 1180, 1350],
          pctCurr: 67,
          pctNext: 33
        },
        varParams: {
          qPlan: Number(varDef.qPlan) || 1100,
          qFact: Number(varDef.qFact) || 1150,
          umPlan: Number(varDef.umPlan) || 2.4,
          umFact: Number(varDef.umFact) || 2.5,
          cmPlan: Number(varDef.cmPlan) || 130,
          cmFact: Number(varDef.cmFact) || 125
        },
        testedVariance: false
      },
      m5: {
        search: '',
        section: 'all',
        type: 'all',
        ratioCat: 'all',
        selectedStrategy: (data.ceramicCase && data.ceramicCase.strategies && data.ceramicCase.strategies[0]) ? data.ceramicCase.strategies[0].id : null,
        inspectedPlan: false,
        inspectedCase: false
      },
      badges: [],
      progressPct: 0
    };
  }

  function loadState(data) {
    var def = createDefaultState(data);
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      // Migrate older schema v2 cleanly so stale 8-op postings or 1200/720 CVP values do not conflict with v3 11-op + ПромПрибор + Факт−План
      if (parsed.version !== 3) {
        def.vatRate = parsed.vatRate === 20 ? 20 : 22;
        def.activeModule = ['m1', 'm2', 'm3', 'm4', 'm5'].indexOf(parsed.activeModule) >= 0 ? parsed.activeModule : 'm1';
        def.vatSwitched = Boolean(parsed.vatSwitched);
        return def;
      }
      var m3Merged = Object.assign({}, def.m3, parsed.m3 || {});
      m3Merged.bottleneck = Object.assign({}, def.m3.bottleneck, (parsed.m3 && parsed.m3.bottleneck) || {});
      var m4Merged = Object.assign({}, def.m4, parsed.m4 || {});
      m4Merged.cashBudget = Object.assign({}, def.m4.cashBudget, (parsed.m4 && parsed.m4.cashBudget) || {});
      m4Merged.varParams = Object.assign({}, def.m4.varParams, (parsed.m4 && parsed.m4.varParams) || {});

      return {
        version: 3,
        vatRate: parsed.vatRate === 20 ? 20 : 22,
        activeModule: ['m1', 'm2', 'm3', 'm4', 'm5'].indexOf(parsed.activeModule) >= 0 ? parsed.activeModule : 'm1',
        vatSwitched: Boolean(parsed.vatSwitched),
        m1: Object.assign({}, def.m1, parsed.m1 || {}),
        m2: Object.assign({}, def.m2, parsed.m2 || {}),
        m3: m3Merged,
        m4: m4Merged,
        m5: Object.assign({}, def.m5, parsed.m5 || {}),
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        progressPct: Number(parsed.progressPct) || 0
      };
    } catch (_) {
      return def;
    }
  }

  function computeAchievementsAndProgress(state, data) {
    var ops = data.operations;
    var postedCount = ops.filter(function (op) { return Boolean(state.m1.posted[op.id]); }).length;
    var m1Ratio = ops.length ? postedCount / ops.length : 0;

    var errCases = data.errorMatrix;
    var errOk = errCases.filter(function (c) {
      if (!state.m2.checked[c.id]) return false;
      var ans = state.m2.answers[c.id] || {};
      return ['rev', 'exp', 'profit', 'assets', 'liab', 'equity'].every(function (k) {
        return ans[k] === c.expected[k];
      });
    }).length;
    var m2Ratio = errCases.length ? errOk / errCases.length : 0;

    var m3Ratio = (state.m3.exploredCvp ? 0.5 : 0) + (state.m3.exploredCosting ? 0.5 : 0);
    var m4Ratio = (state.m4.editedBudget ? 0.5 : 0) + (state.m4.testedVariance ? 0.5 : 0);
    var m5Ratio = (state.m5.inspectedPlan ? 0.5 : 0) + (state.m5.inspectedCase ? 0.5 : 0);

    var badges = [];
    if (postedCount === ops.length && ops.length > 0) badges.push('cycle-master');
    if (errOk === errCases.length && errCases.length > 0) badges.push('error-hunter');
    if (state.m3.exploredCvp && state.m3.exploredCosting) badges.push('cvp-strategist');
    if (state.m4.editedBudget && state.m4.testedVariance) badges.push('budget-architect');
    if (state.m5.inspectedPlan && state.m5.inspectedCase) badges.push('case-expert');
    if (state.vatSwitched) badges.push('vat-pro');

    state.badges = badges;
    state.opsDone = postedCount;
    state.matrixDone = errOk;
    state.cvpExplored = Boolean(state.m3.exploredCvp || state.m3.exploredCosting);
    state.budgetDone = Boolean(state.m4.editedBudget && state.m4.testedVariance);
    state.progressPct = Math.round(((m1Ratio + m2Ratio + m3Ratio + m4Ratio + m5Ratio) / 5) * 100);
    return {
      m1Done: postedCount === ops.length && ops.length > 0,
      m2Done: errOk === errCases.length && errCases.length > 0,
      m3Done: m3Ratio === 1,
      m4Done: m4Ratio === 1,
      m5Done: m5Ratio === 1
    };
  }

  function saveState(state, data) {
    var status = computeAchievementsAndProgress(state, data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event('finuch:progress'));
    } catch (_) {}
    return status;
  }

  // --- Accounting Helpers (Module 1) ---
  function expectedAmountForOp(op, vatRate) {
    var rate = vatRate === 20 ? 20 : 22;
    var mode = op.vatMode || 'none';
    if (mode === 'add' && Number.isFinite(Number(op.baseNet))) {
      return round2(Number(op.baseNet) * rate / 100);
    }
    if (mode === 'gross_from_net' && Number.isFinite(Number(op.baseNet))) {
      return round2(Number(op.baseNet) * (1 + rate / 100));
    }
    if ((mode === 'included' || mode === 'extract') && Number.isFinite(Number(op.baseGross))) {
      return round2(Number(op.baseGross) * rate / (100 + rate));
    }
    if (mode === 'net_from_gross' && Number.isFinite(Number(op.baseGross))) {
      return round2(Number(op.baseGross) / (1 + rate / 100));
    }
    if ((mode === 'included' || mode === 'extract') && Number.isFinite(Number(op.amount))) {
      var impliedGross = Number(op.amount) * 122 / 22;
      return rate === 22 ? round2(op.amount) : round2(impliedGross * rate / (100 + rate));
    }
    if (mode === 'add' && Number.isFinite(Number(op.amount))) {
      var impliedNet = Number(op.amount) * 100 / 22;
      return rate === 22 ? round2(op.amount) : round2(impliedNet * rate / 100);
    }
    return round2(op.amount);
  }

  var ACCOUNT_TYPE_FALLBACK = {
    '01': 'А', '02': 'П', '04': 'А', '05': 'П', '08': 'А',
    '10': 'А', '14': 'П', '19': 'А', '20': 'А', '23': 'А', '25': 'А', '26': 'А',
    '41': 'А', '43': 'А', '44': 'А', '50': 'А', '51': 'А', '52': 'А', '55': 'А', '58': 'А', '59': 'П',
    '60': 'АП', '62': 'АП', '63': 'П', '66': 'П', '67': 'П', '68': 'АП', '69': 'П',
    '70': 'П', '71': 'АП', '73': 'АП', '75': 'АП', '76': 'АП',
    '80': 'П', '82': 'П', '83': 'П', '84': 'АП', '90': 'АП', '91': 'АП', '96': 'П', '97': 'А', '99': 'АП'
  };

  function getAccountInfo(code, data) {
    var clean = String(code || '').trim();
    var base = baseCode(clean);
    var found = data.accounts.find(function (a) { return String(a.code) === clean; }) ||
                data.accounts.find(function (a) { return String(a.code) === base; });
    if (found) return found;
    return {
      code: clean,
      name: 'Счет ' + clean,
      type: ACCOUNT_TYPE_FALLBACK[base] || 'АП',
      section: ''
    };
  }

  function isOpeningCreditAccount(code, data) {
    var base = baseCode(code);
    if (['02', '05', '14', '59', '63', '66', '67', '69', '70', '80', '82', '83', '84', '96', '98'].indexOf(base) >= 0) {
      return true;
    }
    var info = getAccountInfo(code, data);
    return info.type === 'П';
  }

  function buildLedger(state, data) {
    var ledger = {};
    function ensure(code) {
      var k = String(code);
      if (!ledger[k]) {
        var info = getAccountInfo(k, data);
        ledger[k] = {
          code: k,
          name: info.name,
          type: info.type || 'АП',
          obDt: 0,
          obKt: 0,
          turnDt: 0,
          turnKt: 0,
          dtItems: [],
          ktItems: [],
          cbDt: 0,
          cbKt: 0
        };
      }
      return ledger[k];
    }

    Object.keys(data.openingBalances || {}).forEach(function (code) {
      var val = round2(data.openingBalances[code]);
      if (val === 0) return;
      var acc = ensure(code);
      if (isOpeningCreditAccount(code, data)) {
        acc.obKt = round2(acc.obKt + val);
      } else {
        acc.obDt = round2(acc.obDt + val);
      }
    });

    data.operations.forEach(function (op, idx) {
      var entry = state.m1.posted[op.id];
      if (!entry) return;
      var amt = expectedAmountForOp(op, state.vatRate);
      var dtAcc = ensure(entry.dt);
      var ktAcc = ensure(entry.kt);
      dtAcc.turnDt = round2(dtAcc.turnDt + amt);
      dtAcc.dtItems.push({ idx: idx + 1, amt: amt, counter: op.subKt || entry.kt });
      ktAcc.turnKt = round2(ktAcc.turnKt + amt);
      ktAcc.ktItems.push({ idx: idx + 1, amt: amt, counter: op.subDt || entry.dt });
    });

    var rows = Object.keys(ledger).sort().map(function (code) {
      var a = ledger[code];
      var net = round2((a.obDt - a.obKt) + (a.turnDt - a.turnKt));
      if (net > 0) {
        a.cbDt = net;
        a.cbKt = 0;
      } else if (net < 0) {
        a.cbDt = 0;
        a.cbKt = round2(-net);
      } else {
        a.cbDt = 0;
        a.cbKt = 0;
      }
      return a;
    });

    var totals = rows.reduce(function (acc, r) {
      acc.obDt = round2(acc.obDt + r.obDt);
      acc.obKt = round2(acc.obKt + r.obKt);
      acc.turnDt = round2(acc.turnDt + r.turnDt);
      acc.turnKt = round2(acc.turnKt + r.turnKt);
      acc.cbDt = round2(acc.cbDt + r.cbDt);
      acc.cbKt = round2(acc.cbKt + r.cbKt);
      return acc;
    }, { obDt: 0, obKt: 0, turnDt: 0, turnKt: 0, cbDt: 0, cbKt: 0 });

    return { rows: rows, byCode: ledger, totals: totals };
  }

  function buildFinancialStatements(ledger, state, data) {
    var revGross = 0;
    var vatSales = 0;
    var costSales = 0;
    var adminComm = 0;
    var otherInc = 0;
    var otherExp = 0;
    var tax = 0;

    data.operations.forEach(function (op) {
      var p = state.m1.posted[op.id];
      if (!p) return;
      var amt = expectedAmountForOp(op, state.vatRate);
      var dtB = baseCode(p.dt);
      var ktB = baseCode(p.kt);
      var subDt = String(op.subDt || p.subDt || p.dt || '');
      var subKt = String(op.subKt || p.subKt || p.kt || '');

      if (ktB === '90') {
        revGross = round2(revGross + amt);
      }
      if (dtB === '90') {
        if (subDt === '90.03' || ktB === '68') {
          vatSales = round2(vatSales + amt);
        } else if (ktB === '26' || ktB === '44' || subDt === '90.07' || subDt === '90.08') {
          adminComm = round2(adminComm + amt);
        } else {
          costSales = round2(costSales + amt);
        }
      }
      if (ktB === '91') otherInc = round2(otherInc + amt);
      if (dtB === '91') otherExp = round2(otherExp + amt);
      if (dtB === '99' && ktB === '68') tax = round2(tax + amt);
      void subKt;
    });

    var rev = round2(revGross - vatSales);

    var plNet = 0;
    ['90', '91', '99'].forEach(function (pfx) {
      ledger.rows.forEach(function (r) {
        if (baseCode(r.code) === pfx) {
          plNet = round2(plNet + (r.cbKt - r.cbDt));
        }
      });
    });

    var grossProfit = round2(rev - costSales);
    var salesProfit = round2(grossProfit - adminComm);
    var ebt = round2(salesProfit + otherInc - otherExp);
    var netProfit = round2(ebt - tax);

    var nonCurrent = 0;
    var inventory = 0;
    var vatInput = 0;
    var receivables = 0;
    var cash = 0;
    var otherAssets = 0;

    var equityCapital = 0;
    var retainedPrior = 0;
    var longTermLiab = 0;
    var payables = 0;
    var taxAndSocial = 0;
    var otherLiab = 0;

    var bucketCodes = {
      'bs-vna': [],
      'bs-inv': [],
      'bs-vat': [],
      'bs-ar': [],
      'bs-cash': [],
      'bs-other-a': [],
      'bs-eq': [],
      'bs-re': [],
      'bs-pl': ['90', '91', '99'],
      'bs-lt': [],
      'bs-ap': [],
      'bs-tax': [],
      'bs-other-p': []
    };
    function pushCode(bucket, code) {
      if (bucketCodes[bucket].indexOf(code) < 0) bucketCodes[bucket].push(code);
    }

    ledger.rows.forEach(function (r) {
      var b = baseCode(r.code);
      if (b === '90' || b === '91' || b === '99') return;
      var netDt = round2(r.cbDt - r.cbKt);

      if (b === '01' || b === '02' || b === '04' || b === '05' || b === '08' || b === '58' || b === '59') {
        nonCurrent = round2(nonCurrent + netDt);
        pushCode('bs-vna', b);
      } else if (b === '10' || b === '14' || b === '20' || b === '23' || b === '25' || b === '41' || b === '43') {
        inventory = round2(inventory + netDt);
        pushCode('bs-inv', b);
      } else if (b === '19') {
        vatInput = round2(vatInput + netDt);
        pushCode('bs-vat', b);
      } else if (b === '50' || b === '51' || b === '52' || b === '55') {
        cash = round2(cash + netDt);
        pushCode('bs-cash', b);
      } else if (b === '80' || b === '82' || b === '83') {
        equityCapital = round2(equityCapital - netDt);
        pushCode('bs-eq', b);
      } else if (b === '84') {
        retainedPrior = round2(retainedPrior - netDt);
        pushCode('bs-re', b);
      } else if (b === '67') {
        longTermLiab = round2(longTermLiab - netDt);
        pushCode('bs-lt', b);
      } else if (b === '68' || b === '69' || b === '70') {
        if (netDt > 0) {
          receivables = round2(receivables + netDt);
          pushCode('bs-ar', b);
        } else {
          taxAndSocial = round2(taxAndSocial - netDt);
          pushCode('bs-tax', b);
        }
      } else if (b === '60' || b === '62' || b === '63' || b === '71' || b === '75' || b === '76') {
        if (netDt > 0) {
          receivables = round2(receivables + netDt);
          pushCode('bs-ar', b);
        } else {
          payables = round2(payables - netDt);
          pushCode('bs-ap', b);
        }
      } else if (b === '66' || b === '96' || b === '98') {
        otherLiab = round2(otherLiab - netDt);
        pushCode('bs-other-p', b);
      } else {
        if (netDt >= 0) {
          otherAssets = round2(otherAssets + netDt);
          pushCode('bs-other-a', b);
        } else {
          otherLiab = round2(otherLiab - netDt);
          pushCode('bs-other-p', b);
        }
      }
    });

    var totalAssets = round2(nonCurrent + inventory + vatInput + receivables + cash + otherAssets);
    var totalEquity = round2(equityCapital + retainedPrior + plNet);
    var totalLiab = round2(longTermLiab + payables + taxAndSocial + otherLiab);
    var totalPassives = round2(totalEquity + totalLiab);

    return {
      ofr: {
        revGross: revGross,
        vatSales: vatSales,
        rev: rev,
        costSales: costSales,
        grossProfit: grossProfit,
        adminComm: adminComm,
        salesProfit: salesProfit,
        otherInc: otherInc,
        otherExp: otherExp,
        ebt: ebt,
        tax: tax,
        netProfit: netProfit
      },
      bs: {
        nonCurrent: nonCurrent,
        currentAssets: round2(inventory + vatInput + receivables + cash + otherAssets),
        totalEquity: totalEquity,
        totalLiab: totalLiab,
        assets: [
          { id: 'bs-vna', codes: bucketCodes['bs-vna'].length ? bucketCodes['bs-vna'] : ['01', '02'], label: 'I. Внеоборотные активы (01 − 02, 04, 08, 58)', val: nonCurrent },
          { id: 'bs-inv', codes: bucketCodes['bs-inv'].length ? bucketCodes['bs-inv'] : ['10', '20', '43'], label: 'II. Запасы и НЗП (10, 20, 41, 43)', val: inventory },
          { id: 'bs-vat', codes: bucketCodes['bs-vat'].length ? bucketCodes['bs-vat'] : ['19'], label: 'II. НДС по приобретенным ценностям (19)', val: vatInput },
          { id: 'bs-ar', codes: bucketCodes['bs-ar'].length ? bucketCodes['bs-ar'] : ['62'], label: 'II. Дебиторская задолженность (62, авансы 60 Дт)', val: receivables },
          { id: 'bs-cash', codes: bucketCodes['bs-cash'].length ? bucketCodes['bs-cash'] : ['51'], label: 'II. Денежные средства (50, 51)', val: cash }
        ].concat(otherAssets !== 0 ? [{ id: 'bs-other-a', codes: bucketCodes['bs-other-a'], label: 'II. Прочие оборотные активы (26, 44, 97)', val: otherAssets }] : []),
        passives: [
          { id: 'bs-eq', codes: bucketCodes['bs-eq'].length ? bucketCodes['bs-eq'] : ['80'], label: 'III. Уставный / добавочный / резервный капитал (80, 82, 83)', val: equityCapital },
          { id: 'bs-re', codes: bucketCodes['bs-re'].length ? bucketCodes['bs-re'] : ['84'], label: 'III. Нераспределенная прибыль прошлых лет (84)', val: retainedPrior },
          { id: 'bs-pl', codes: bucketCodes['bs-pl'], label: 'III. Финансовый результат отчетного периода (90, 91, 99)', val: plNet },
          { id: 'bs-lt', codes: bucketCodes['bs-lt'].length ? bucketCodes['bs-lt'] : ['67'], label: 'IV. Долгосрочные обязательства (67)', val: longTermLiab },
          { id: 'bs-ap', codes: bucketCodes['bs-ap'].length ? bucketCodes['bs-ap'] : ['60', '75'], label: 'V. Кредиторская задолженность (60, 62 Кт, 75, 76)', val: payables },
          { id: 'bs-tax', codes: bucketCodes['bs-tax'].length ? bucketCodes['bs-tax'] : ['68', '69', '70'], label: 'V. Расчеты по налогам, оплате труда и взносам (68, 69, 70)', val: taxAndSocial }
        ].concat(otherLiab !== 0 ? [{ id: 'bs-other-p', codes: bucketCodes['bs-other-p'], label: 'V. Прочие краткосрочные обязательства (66, 96)', val: otherLiab }] : []),
        totalAssets: totalAssets,
        totalPassives: totalPassives
      }
    };
  }

  // --- Module 1 Interactive X-Ray Trace helpers ---
  var m1Xray = null; // { kind: 'stmt' | 'op' | 'acct', id: string }

  function formatOsvFormula(r) {
    if (!r) return '';
    if (r.type === 'П') {
      return 'Сч. ' + esc(r.code) + ' (' + esc(r.type) + ', ' + esc(r.name) + '): ' +
        '<code>Сальдо кон. Кт = Сальдо нач. Кт (' + fmt(r.obKt) + ') + Об Кт (' + fmt(r.turnKt) + ') − Об Дт (' + fmt(r.turnDt) + ') = ' + fmt(r.cbKt) + '</code>';
    }
    if (r.type === 'АП') {
      if (r.cbKt > 0 || (r.cbDt === 0 && (r.obKt > r.obDt || r.turnKt > r.turnDt))) {
        return 'Сч. ' + esc(r.code) + ' (АП, ' + esc(r.name) + '): ' +
          '<code>Сальдо кон. Кт = (Сн Кт ' + fmt(r.obKt) + ' − Сн Дт ' + fmt(r.obDt) + ') + Об Кт (' + fmt(r.turnKt) + ') − Об Дт (' + fmt(r.turnDt) + ') = ' + fmt(r.cbKt) + '</code>';
      }
      return 'Сч. ' + esc(r.code) + ' (АП, ' + esc(r.name) + '): ' +
        '<code>Сальдо кон. Дт = (Сн Дт ' + fmt(r.obDt) + ' − Сн Кт ' + fmt(r.obKt) + ') + Об Дт (' + fmt(r.turnDt) + ') − Об Кт (' + fmt(r.turnKt) + ') = ' + fmt(r.cbDt) + '</code>';
    }
    return 'Сч. ' + esc(r.code) + ' (' + esc(r.type) + ', ' + esc(r.name) + '): ' +
      '<code>Сальдо кон. Дт = Сальдо нач. Дт (' + fmt(r.obDt) + ') + Об Дт (' + fmt(r.turnDt) + ') − Об Кт (' + fmt(r.turnKt) + ') = ' + fmt(r.cbDt) + '</code>';
  }

  function explainDtKt(op, entry, amt, data) {
    var dtBase = baseCode(entry.dt);
    var ktBase = baseCode(entry.kt);
    var dtInfo = getAccountInfo(entry.dt, data);
    var ktInfo = getAccountInfo(entry.kt, data);
    var dtDisp = op.subDt || entry.subDt || entry.dt;
    var ktDisp = op.subKt || entry.subKt || entry.kt;
    var amtTxt = fmt(amt) + ' тыс. руб.';

    var dtWhy = '';
    if (dtInfo.type === 'А') {
      dtWhy = 'Счет ' + dtDisp + ' («' + dtInfo.name + '») — активный (А): активы увеличиваются по Дебету (+' + amtTxt + '), поэтому ставим в Дт, а не в Кт.';
    } else if (dtInfo.type === 'П') {
      dtWhy = 'Счет ' + dtDisp + ' («' + dtInfo.name + '») — пассивный (П): уменьшение обязательств или капитала отражается по Дебету (−' + amtTxt + ').';
    } else if (dtBase === '90' && dtDisp === '90.03') {
      dtWhy = 'Счет 90.03 («Продажи», АП): начисление исходящего НДС уменьшает выручку ОФР и идет по Дебету (Дт 90.03).';
    } else if (dtBase === '90') {
      dtWhy = 'Счет ' + dtDisp + ' («' + dtInfo.name + '», АП): списание себестоимости/расходов уменьшает прибыль, поэтому отражается по Дебету.';
    } else if (dtBase === '84') {
      dtWhy = 'Счет 84 («' + dtInfo.name + '», АП): распределение прибыли на дивиденды уменьшает собственный капитал, значит идет по Дебету.';
    } else if (dtBase === '62') {
      dtWhy = 'Счет 62 («' + dtInfo.name + '», АП): возникновение дебиторской задолженности покупателя (активная сторона счета) отражается по Дебету.';
    } else {
      dtWhy = 'Счет ' + dtDisp + ' («' + dtInfo.name + '», АП): по Дебету гасится наш долг перед контрагентом/бюджетом или возникает право требования.';
    }

    var ktWhy = '';
    if (ktInfo.type === 'А') {
      ktWhy = 'Счет ' + ktDisp + ' («' + ktInfo.name + '») — активный (А): выбытие или списание актива всегда идет по Кредиту (−' + amtTxt + ').';
    } else if (ktInfo.type === 'П') {
      if (ktBase === '02' || ktBase === '05') {
        ktWhy = 'Счет ' + ktDisp + ' («' + ktInfo.name + '») — контрактивный пассивный (П): накопление износа идет по Кредиту и уменьшает остаточную стоимость ОС в балансе.';
      } else {
        ktWhy = 'Счет ' + ktDisp + ' («' + ktInfo.name + '») — пассивный (П): рост обязательств или капитала отражается по Кредиту (+' + amtTxt + ').';
      }
    } else if (ktBase === '90') {
      ktWhy = 'Счет ' + ktDisp + ' («' + ktInfo.name + '», АП): признание выручки увеличивает финансовый результат и всегда отражается по Кредиту.';
    } else {
      ktWhy = 'Счет ' + ktDisp + ' («' + ktInfo.name + '», АП): по Кредиту возникает или растет наше обязательство перед контрагентом, бюджетом или учредителями.';
    }

    return { dtWhy: dtWhy, ktWhy: ktWhy };
  }

  // --- Module 1 Renderer ---
  function renderModule1(state, data, onUpdate) {
    var ops = data.operations;
    var stepIdx = Math.min(Math.max(0, state.m1.currentStep), ops.length - 1);
    var curOp = ops[stepIdx];

    var compDesc = document.getElementById('m1-company-desc');
    if (compDesc) {
      compDesc.textContent = data.companyName + ': отразите ' + ops.length + ' хозяйственных операций за месяц (Тема 4 + План счетов № 94н). Ставка НДС (' + state.vatRate + '%) и начальные остатки автоматически пересчитывают Т-счета, ОСВ, Баланс и ОФР.';
    }

    var strip = document.getElementById('m1-ops-strip');
    strip.innerHTML = ops.map(function (op, i) {
      var isDone = Boolean(state.m1.posted[op.id]);
      var isCur = i === stepIdx;
      var cls = 'op-pill' + (isCur ? ' current' : '') + (isDone ? ' done' : '');
      return '<button type="button" class="' + cls + '" data-op-idx="' + i + '">' +
        '<span>Шаг ' + (i + 1) + '</span>' +
        (isDone ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>' : '') +
        '</button>';
    }).join('');

    strip.querySelectorAll('[data-op-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.m1.currentStep = Number(btn.getAttribute('data-op-idx'));
        onUpdate();
      });
    });

    var doubleEntryAccounts = data.accounts.filter(function (a) {
      return a.type !== 'Заб' && !/^00\d/.test(String(a.code));
    });
    var postedEntry = state.m1.posted[curOp.id];
    var expectedAmt = expectedAmountForOp(curOp, state.vatRate);
    var displayDesc = curOp.desc;
    if (curOp.vatMode && curOp.vatMode !== 'none') {
      displayDesc += ' (Активная ставка НДС: ' + state.vatRate + '%)';
    }

    var optionsHtml = '<option value="">— Выберите счет —</option>' + doubleEntryAccounts.map(function (a) {
      return '<option value="' + esc(a.code) + '">' + esc(a.code) + ' · ' + esc(a.name) + ' (' + esc(a.type) + ')</option>';
    }).join('');

    var ws = document.getElementById('m1-op-workspace');
    ws.innerHTML =
      '<div class="m1-workspace-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
          '<div style="min-width:0;flex:1">' +
            '<h3>Операция ' + (stepIdx + 1) + ' из ' + ops.length + ': ' + esc(curOp.title) + '</h3>' +
            '<p style="margin:6px 0 0;color:var(--ink);font-size:14.5px;max-width:72ch">' + esc(displayDesc) + '</p>' +
          '</div>' +
          (postedEntry
            ? '<span class="eq-chip ok"><span>Проведено</span></span>'
            : '<span class="eq-chip"><span>Ожидает проводки</span></span>') +
        '</div>' +
        '<div class="m1-form-grid">' +
          '<div class="field">' +
            '<label for="m1-dt">Дебет (Дт)</label>' +
            '<select id="m1-dt">' + optionsHtml + '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="m1-kt">Кредит (Кт)</label>' +
            '<select id="m1-kt">' + optionsHtml + '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="m1-amt">Сумма, тыс. руб.</label>' +
            '<input type="text" inputmode="decimal" class="num-inp" id="m1-amt" placeholder="Сумма, тыс. руб.">' +
          '</div>' +
          '<div class="field">' +
            '<label>Тип влияния на баланс</label>' +
            '<div class="impact-pills" id="m1-impact-group">' +
              ['A+A-', 'P+P-', 'A+P+', 'A-P-'].map(function (imp) {
                var label = formatImpactLabel(imp);
                return '<button type="button" class="impact-btn" data-imp="' + imp + '" aria-pressed="false">' + label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
          '<button type="button" class="btn btn-primary" id="m1-submit-op">' + (postedEntry ? 'Обновить проводку' : 'Провести операцию') + '</button>' +
          '<button type="button" class="btn btn-sm" id="m1-hint-btn">Подсказка</button>' +
          (stepIdx < ops.length - 1 ? '<button type="button" class="btn btn-sm" id="m1-next-op">Следующая операция →</button>' : '') +
        '</div>' +
        '<div id="m1-op-feedback"></div>' +
      '</div>';

    var dtSel = document.getElementById('m1-dt');
    var ktSel = document.getElementById('m1-kt');
    var amtInp = document.getElementById('m1-amt');
    var selectedImp = postedEntry ? normImpact(postedEntry.impact) : '';

    if (postedEntry) {
      dtSel.value = postedEntry.dt;
      ktSel.value = postedEntry.kt;
      amtInp.value = String(expectedAmt);
    }

    function syncImpactButtons() {
      ws.querySelectorAll('.impact-btn').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-imp') === selectedImp ? 'true' : 'false');
      });
    }
    syncImpactButtons();

    ws.querySelectorAll('.impact-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedImp = b.getAttribute('data-imp');
        syncImpactButtons();
      });
    });

    var fb = document.getElementById('m1-op-feedback');
    if (postedEntry) {
      var dtDisp = curOp.subDt || postedEntry.dt;
      var ktDisp = curOp.subKt || postedEntry.kt;
      fb.innerHTML = '<div class="notice ok"><div><strong>Проводка отражена:</strong> <span class="num">Дт ' + esc(dtDisp) + ' Кт ' + esc(ktDisp) + '</span> на <strong>' + fmt(expectedAmt) + ' тыс. руб.</strong> ' + esc(curOp.explanation) + '</div></div>';
    }

    document.getElementById('m1-hint-btn').addEventListener('click', function () {
      var dtInfo = getAccountInfo(curOp.dt, data);
      var ktInfo = getAccountInfo(curOp.kt, data);
      fb.innerHTML = '<div class="notice warn"><div><strong>Подсказка:</strong> проверьте счета <b>' + esc(dtInfo.code) + '</b> («' + esc(dtInfo.name) + '», тип ' + esc(dtInfo.type) + ') и <b>' + esc(ktInfo.code) + '</b> («' + esc(ktInfo.name) + '», тип ' + esc(ktInfo.type) + '). ' +
        (curOp.vatMode && curOp.vatMode !== 'none' ? 'Учтите активную ставку НДС ' + state.vatRate + '%.' : '') + '</div></div>';
    });

    var nextBtn = document.getElementById('m1-next-op');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.m1.currentStep = Math.min(ops.length - 1, stepIdx + 1);
        onUpdate();
      });
    }

    var submitBtn = document.getElementById('m1-submit-op');
    var submitting = false;
    function handleOpSubmit() {
      if (submitting) return;
      var dt = dtSel.value;
      var kt = ktSel.value;
      var rawAmt = parseNumInput(amtInp.value);

      if (!dt || !kt) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Выберите оба счета:</strong> укажите и Дебет, и Кредит проводки.</div></div>';
        return;
      }
      if (dt === kt) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Ошибка двойной записи (Дт = Кт):</strong> нельзя выбрать один счет ' + esc(dt) + ' одновременно по дебету и кредиту.</div></div>';
        if (typeof window.__setSimCrow === 'function') window.__setSimCrow('oops', 'Дт и Кт не могут совпадать на одном счете!');
        if (window.FinuchFX) window.FinuchFX.flash(fb, 'bad');
        return;
      }
      if (!Number.isFinite(rawAmt) || rawAmt <= 0) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Некорректная сумма:</strong> введите положительное число (например, 400 или 1 200,50).</div></div>';
        if (typeof window.__setSimCrow === 'function') window.__setSimCrow('oops', 'Проверь сумму операции перед проведением.');
        return;
      }
      if (!selectedImp) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Укажите тип влияния на баланс:</strong> выберите один из 4 вариантов (А+А−, П+П−, А+П+, А−П−).</div></div>';
        return;
      }

      var errs = [];
      if (baseCode(dt) !== baseCode(curOp.dt) && dt !== curOp.dt) {
        if (baseCode(dt) === baseCode(curOp.kt) && baseCode(kt) === baseCode(curOp.dt)) {
          errs.push('Счета Дт и Кт перепутаны местами: проверьте сторону роста активных и пассивных счетов.');
        } else {
          errs.push('Неверный счет по Дебету (выбран ' + dt + ').');
        }
      }
      if (baseCode(kt) !== baseCode(curOp.kt) && kt !== curOp.kt) {
        errs.push('Неверный счет по Кредиту (выбран ' + kt + ').');
      }
      if (Math.abs(rawAmt - expectedAmt) > 0.5) {
        errs.push('Сумма отличается от расчетной (' + fmt(rawAmt) + ' вместо ' + fmt(expectedAmt) + ' тыс. руб.).' +
          (curOp.vatMode && curOp.vatMode !== 'none' ? ' Проверьте расчет НДС ' + state.vatRate + '%.' : ''));
      }
      if (normImpact(selectedImp) !== normImpact(curOp.impact)) {
        errs.push('Неверный тип влияния на баланс (выбран ' + formatImpactLabel(selectedImp) + ').');
      }

      if (errs.length > 0) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Есть неточности:</strong><ul style="margin:6px 0 0;padding-left:18px">' +
          errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
          '</ul></div></div>';
        if (typeof window.__setSimCrow === 'function') window.__setSimCrow('oops', 'Есть неточность в проводке или типе влияния — поправь по подсказке!');
        if (window.FinuchFX) window.FinuchFX.flash(fb, 'bad');
        return;
      }

      submitting = true;
      state.m1.posted[curOp.id] = {
        dt: curOp.dt,
        kt: curOp.kt,
        subDt: curOp.subDt || '',
        subKt: curOp.subKt || '',
        amount: expectedAmt,
        impact: normImpact(curOp.impact)
      };
      onUpdate();
      var postedCount = Object.keys(state.m1.posted).length;
      if (typeof window.__setSimCrow === 'function') {
        if (postedCount >= data.operations.length) {
          window.__setSimCrow('happy', 'Все 11 операций цикла «Вектор-Про» проведены! ОСВ и Баланс сошлись.', { facing: 'right' });
        } else {
          window.__setSimCrow('happy', 'Проводка ' + curOp.dt + ' → ' + curOp.kt + ' занесена! ОСВ и Баланс пересчитаны.', { facing: 'right' });
        }
      }
      if (window.FinuchFX) {
        var bBtn = document.getElementById('m1-submit-op');
        if (bBtn) {
          window.FinuchFX.burst(bBtn, 12);
          window.FinuchFX.floatBadge(bBtn, 'Проводка верна!', 'ok');
        }
        window.FinuchFX.flash(document.getElementById('m1-osv-checks'), 'ok');
      }
    }

    submitBtn.addEventListener('click', handleOpSubmit);
    amtInp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleOpSubmit();
      }
    });

    // Build ledger & financial statements
    var ledger = buildLedger(state, data);
    var stmts = buildFinancialStatements(ledger, state, data);

    // 3 ОСВ Equalities
    var eq1 = Math.abs(ledger.totals.obDt - ledger.totals.obKt) < 0.05;
    var eq2 = Math.abs(ledger.totals.turnDt - ledger.totals.turnKt) < 0.05;
    var eq3 = Math.abs(ledger.totals.cbDt - ledger.totals.cbKt) < 0.05;
    document.getElementById('m1-osv-checks').innerHTML =
      '<span class="eq-chip ' + (eq1 ? 'ok' : 'bad') + '"><span>1. ΣСн Дт = Кт (' + fmt(ledger.totals.obDt) + ')</span></span>' +
      '<span class="eq-chip ' + (eq2 ? 'ok' : 'bad') + '"><span>2. ΣОб Дт = Кт (' + fmt(ledger.totals.turnDt) + ')</span></span>' +
      '<span class="eq-chip ' + (eq3 ? 'ok' : 'bad') + '"><span>3. ΣСк Дт = Кт (' + fmt(ledger.totals.cbDt) + ')</span></span>';

    // Visual Stacked Balance Equation
    var totA = Math.max(1, stmts.bs.totalAssets);
    var totP = Math.max(1, stmts.bs.totalPassives);
    var vnaPct = Math.max(0, Math.round((stmts.bs.nonCurrent / totA) * 100));
    var oaPct = Math.max(0, 100 - vnaPct);
    var capPct = Math.max(0, Math.min(100, Math.round((stmts.bs.totalEquity / totP) * 100)));
    var liabPct = Math.max(0, 100 - capPct);

    document.getElementById('m1-visuals').innerHTML =
      '<div class="vis-row">' +
        '<div class="vis-head"><span>Активы (ВНА + ОА)</span><span class="num">' + fmt(stmts.bs.totalAssets) + ' тыс. ₽</span></div>' +
        '<div class="vis-bar" role="img" aria-label="Структура активов"><div class="vis-seg vna" style="width:' + vnaPct + '%"></div><div class="vis-seg oa" style="width:' + oaPct + '%"></div></div>' +
      '</div>' +
      '<div class="vis-row">' +
        '<div class="vis-head"><span>Пассивы (Капитал + Обязательства)</span><span class="num">' + fmt(stmts.bs.totalPassives) + ' тыс. ₽</span></div>' +
        '<div class="vis-bar" role="img" aria-label="Структура пассивов"><div class="vis-seg cap" style="width:' + capPct + '%"></div><div class="vis-seg liab" style="width:' + liabPct + '%"></div></div>' +
      '</div>' +
      '<div class="vis-legend">' +
        '<span><i style="background:var(--hse-blue)"></i>ВНА ' + fmt(stmts.bs.nonCurrent, 0) + '</span>' +
        '<span><i style="background:var(--owl)"></i>ОА ' + fmt(stmts.bs.currentAssets, 0) + '</span>' +
        '<span><i style="background:var(--macaw)"></i>Капитал ' + fmt(stmts.bs.totalEquity, 0) + '</span>' +
        '<span><i style="background:var(--fox)"></i>Обязательства ' + fmt(stmts.bs.totalLiab, 0) + '</span>' +
      '</div>';

    // T-accounts
    document.getElementById('m1-t-accounts').innerHTML = ledger.rows.map(function (r) {
      var badgeCls = r.type === 'А' ? 'A' : (r.type === 'П' ? 'P' : 'AP');
      var dtHtml = (r.obDt ? '<div class="t-line"><span>Сн</span><span>' + fmt(r.obDt) + '</span></div>' : '') +
        r.dtItems.map(function (it) { return '<div class="t-line"><span>#' + it.idx + ' (Кт ' + esc(it.counter) + ')</span><span>' + fmt(it.amt) + '</span></div>'; }).join('');
      var ktHtml = (r.obKt ? '<div class="t-line"><span>Сн</span><span>' + fmt(r.obKt) + '</span></div>' : '') +
        r.ktItems.map(function (it) { return '<div class="t-line"><span>#' + it.idx + ' (Дт ' + esc(it.counter) + ')</span><span>' + fmt(it.amt) + '</span></div>'; }).join('');

      return '<div class="t-acc" data-trace-acct="' + esc(baseCode(r.code)) + '">' +
        '<div class="t-acc-head"><span>Сч. ' + esc(r.code) + ' · ' + esc(r.name.slice(0, 18)) + (r.name.length > 18 ? '…' : '') + '</span><span class="acct-badge ' + badgeCls + '">' + esc(r.type) + '</span></div>' +
        '<div class="t-acc-cols">' +
          '<div class="t-col"><div class="t-col-lbl">Дт</div>' + (dtHtml || '<span style="color:var(--muted)">—</span>') + '</div>' +
          '<div class="t-col"><div class="t-col-lbl">Кт</div>' + (ktHtml || '<span style="color:var(--muted)">—</span>') + '</div>' +
        '</div>' +
        '<div class="t-acc-foot"><span>СкД: ' + (r.cbDt ? fmt(r.cbDt) : '—') + '</span><span style="text-align:right">СкК: ' + (r.cbKt ? fmt(r.cbKt) : '—') + '</span></div>' +
      '</div>';
    }).join('');

    // ОСВ Table
    document.getElementById('m1-osv-table').innerHTML =
      '<table><thead><tr><th>Счет</th><th>Название</th><th class="num">Сн Дт</th><th class="num">Сн Кт</th><th class="num">Об Дт</th><th class="num">Об Кт</th><th class="num">Ск Дт</th><th class="num">Ск Кт</th></tr></thead><tbody>' +
      ledger.rows.map(function (r) {
        return '<tr class="xray-clickable" tabindex="0" data-trace-acct="' + esc(baseCode(r.code)) + '"><td class="num"><strong>' + esc(r.code) + '</strong></td><td>' + esc(r.name) + '</td>' +
          '<td class="num">' + (r.obDt ? fmt(r.obDt) : '—') + '</td>' +
          '<td class="num">' + (r.obKt ? fmt(r.obKt) : '—') + '</td>' +
          '<td class="num">' + (r.turnDt ? fmt(r.turnDt) : '—') + '</td>' +
          '<td class="num">' + (r.turnKt ? fmt(r.turnKt) : '—') + '</td>' +
          '<td class="num"><strong>' + (r.cbDt ? fmt(r.cbDt) : '—') + '</strong></td>' +
          '<td class="num"><strong>' + (r.cbKt ? fmt(r.cbKt) : '—') + '</strong></td></tr>';
      }).join('') +
      '<tr class="sum-row"><td colspan="2">Итого (контроль 3 равенств)</td>' +
      '<td class="num">' + fmt(ledger.totals.obDt) + '</td><td class="num">' + fmt(ledger.totals.obKt) + '</td>' +
      '<td class="num">' + fmt(ledger.totals.turnDt) + '</td><td class="num">' + fmt(ledger.totals.turnKt) + '</td>' +
      '<td class="num">' + fmt(ledger.totals.cbDt) + '</td><td class="num">' + fmt(ledger.totals.cbKt) + '</td></tr>' +
      '</tbody></table>';

    // Balance sheet check
    var bsOk = Math.abs(stmts.bs.totalAssets - stmts.bs.totalPassives) < 0.05;
    document.getElementById('m1-bs-check').innerHTML =
      '<span class="eq-chip ' + (bsOk ? 'ok' : 'bad') + '"><span>Активы (' + fmt(stmts.bs.totalAssets) + ') = Пассивы (' + fmt(stmts.bs.totalPassives) + ')</span></span>';

    // Balance table
    var maxRows = Math.max(stmts.bs.assets.length, stmts.bs.passives.length);
    var bsRowsHtml = '';
    for (var ri = 0; ri < maxRows; ri++) {
      var ar = stmts.bs.assets[ri];
      var pr = stmts.bs.passives[ri];
      bsRowsHtml += '<tr>' +
        (ar
          ? '<td class="xray-clickable" tabindex="0" data-trace-stmt="' + esc(ar.id) + '">' + esc(ar.label) + '</td>' +
            '<td class="num xray-clickable" data-trace-stmt="' + esc(ar.id) + '">' + fmt(ar.val) + '</td>'
          : '<td></td><td class="num"></td>') +
        (pr
          ? '<td class="xray-clickable" tabindex="0" data-trace-stmt="' + esc(pr.id) + '">' + esc(pr.label) + '</td>' +
            '<td class="num xray-clickable" data-trace-stmt="' + esc(pr.id) + '">' + fmt(pr.val) + '</td>'
          : '<td></td><td class="num"></td>') +
        '</tr>';
    }
    document.getElementById('m1-balance-table').innerHTML =
      '<table><thead><tr><th>Актив</th><th class="num">Сумма</th><th>Пассив</th><th class="num">Сумма</th></tr></thead><tbody>' +
      bsRowsHtml +
      '<tr class="sum-row"><td>БАЛАНС (Активы)</td><td class="num">' + fmt(stmts.bs.totalAssets) + '</td><td>БАЛАНС (Пассивы)</td><td class="num">' + fmt(stmts.bs.totalPassives) + '</td></tr>' +
      '</tbody></table>';

    // OFR table (with mandatory EBT row and clean VAT-netted Revenue!)
    var o = stmts.ofr;
    var revLabel = o.vatSales > 0
      ? 'Выручка нетто (90.01 ' + fmt(o.revGross, 0) + ' − НДС 90.03 ' + fmt(o.vatSales, 0) + ')'
      : 'Выручка (сч. 90.01 − 90.03)';
    var ofrMeta = [
      { id: 'ofr-rev', label: revLabel, valHtml: fmt(o.rev), codes: ['90'], formula: 'Выручка нетто = Кт 90.01 (' + fmt(o.revGross) + ') − Дт 90.03 НДС (' + fmt(o.vatSales) + ') = ' + fmt(o.rev) },
      { id: 'ofr-cogs', label: 'Себестоимость продаж (сч. 90.02)', valHtml: o.costSales ? '(' + fmt(o.costSales) + ')' : '0', codes: ['90', '43'], formula: 'Себестоимость = оборот Дт 90.02 Кт 43 (' + fmt(o.costSales) + ')' },
      { id: 'ofr-gp', label: 'Валовая прибыль (убыток)', bold: true, valHtml: fmt(o.grossProfit), codes: ['90'], formula: 'Валовая прибыль = Выручка (' + fmt(o.rev) + ') − Себестоимость (' + fmt(o.costSales) + ') = ' + fmt(o.grossProfit) },
      { id: 'ofr-adm', label: 'Коммерческие и управленческие расходы', valHtml: o.adminComm ? '(' + fmt(o.adminComm) + ')' : '0', codes: ['90', '26', '44'], formula: 'КР и УР = обороты Дт 90.07 / 90.08 (' + fmt(o.adminComm) + ')' },
      { id: 'ofr-sp', label: 'Прибыль (убыток) от продаж', bold: true, valHtml: fmt(o.salesProfit), codes: ['90'], formula: 'Прибыль от продаж = Валовая (' + fmt(o.grossProfit) + ') − КР/УР (' + fmt(o.adminComm) + ') = ' + fmt(o.salesProfit) },
      { id: 'ofr-other', label: 'Прочие доходы / (расходы) (сч. 91)', valHtml: fmt(round2(o.otherInc - o.otherExp)), codes: ['91'], formula: 'Сальдо сч. 91 = Прочие доходы (' + fmt(o.otherInc) + ') − Прочие расходы (' + fmt(o.otherExp) + ') = ' + fmt(round2(o.otherInc - o.otherExp)) },
      { id: 'ofr-ebt', label: 'Прибыль (убыток) до налогообложения', bold: true, valHtml: fmt(o.ebt), codes: ['90', '91'], formula: 'Прибыль до налога = Прибыль от продаж (' + fmt(o.salesProfit) + ') + Сальдо сч. 91 (' + fmt(round2(o.otherInc - o.otherExp)) + ') = ' + fmt(o.ebt) },
      { id: 'ofr-tax', label: 'Налог на прибыль', valHtml: o.tax ? '(' + fmt(o.tax) + ')' : '0', codes: ['99', '68'], formula: 'Налог на прибыль = оборот Дт 99 Кт 68 (' + fmt(o.tax) + ')' },
      { id: 'ofr-ni', label: 'Чистая прибыль (убыток)', sumRow: true, valHtml: fmt(o.netProfit), codes: ['90', '91', '99'], formula: 'Чистая прибыль = Прибыль до налога (' + fmt(o.ebt) + ') − Налог (' + fmt(o.tax) + ') = ' + fmt(o.netProfit) + ' → переходит в раздел III Баланса' }
    ];
    document.getElementById('m1-ofr-table').innerHTML =
      '<table><thead><tr><th>Показатель ОФР (ФСБУ 4/2023)</th><th class="num">Сумма</th></tr></thead><tbody>' +
      ofrMeta.map(function (row) {
        var trCls = (row.sumRow ? 'sum-row ' : '') + 'xray-clickable';
        var lbl = row.bold ? '<strong>' + row.label + '</strong>' : row.label;
        var val = row.bold ? '<strong>' + row.valHtml + '</strong>' : row.valHtml;
        return '<tr class="' + trCls + '" tabindex="0" data-trace-stmt="' + row.id + '"><td>' + lbl + '</td><td class="num">' + val + '</td></tr>';
      }).join('') +
      '</tbody></table>';

    // Journal table
    var postedRows = ops.map(function (op, i) {
      var p = state.m1.posted[op.id];
      if (!p) return null;
      var dtLabel = op.subDt || p.subDt || p.dt;
      var ktLabel = op.subKt || p.subKt || p.kt;
      return '<tr class="xray-clickable" tabindex="0" data-trace-op="' + esc(op.id) + '"><td class="num">' + (i + 1) + '</td><td>' + esc(op.title) + '</td><td class="num">' + esc(dtLabel) + '</td><td class="num">' + esc(ktLabel) + '</td><td class="num">' + fmt(expectedAmountForOp(op, state.vatRate)) + '</td><td class="num">' + esc(formatImpactLabel(p.impact)) + '</td></tr>';
    }).filter(Boolean).join('');

    document.getElementById('m1-journal-table').innerHTML =
      '<table><thead><tr><th class="num">№</th><th>Операция</th><th class="num">Дт</th><th class="num">Кт</th><th class="num">Сумма</th><th class="num">Тип</th></tr></thead><tbody>' +
      (postedRows || '<tr><td colspan="6" style="color:var(--muted)">Пока не проведено ни одной операции. Начните с Шага 1 или нажмите «Демо: весь месяц».</td></tr>') +
      '</tbody></table>';

    // --- Interactive X-Ray Trace Engine (Entry <-> OSV <-> Balance/OFR) ---
    var allBsRows = stmts.bs.assets.concat(stmts.bs.passives);
    var stmtById = {};
    allBsRows.forEach(function (r) { stmtById[r.id] = { id: r.id, kind: 'bs', label: r.label, codes: r.codes, val: r.val }; });
    ofrMeta.forEach(function (r) { stmtById[r.id] = { id: r.id, kind: 'ofr', label: r.label, codes: r.codes, formula: r.formula }; });

    function findOpsForCodes(codes) {
      var out = [];
      ops.forEach(function (op, idx) {
        var p = state.m1.posted[op.id];
        if (!p) return;
        if (codes.indexOf(baseCode(p.dt)) >= 0 || codes.indexOf(baseCode(p.kt)) >= 0) {
          out.push({ op: op, idx: idx + 1, entry: p, amt: expectedAmountForOp(op, state.vatRate) });
        }
      });
      return out;
    }

    function findStmtsForCodes(codes) {
      var ids = [];
      allBsRows.forEach(function (r) {
        if (r.codes.some(function (c) { return codes.indexOf(c) >= 0; })) ids.push(r.id);
      });
      ofrMeta.forEach(function (r) {
        if (r.codes.some(function (c) { return codes.indexOf(c) >= 0; })) ids.push(r.id);
      });
      return ids;
    }

    function applyM1Xray() {
      var panelM1 = document.getElementById('panel-m1');
      panelM1.querySelectorAll('.xray-hit').forEach(function (el) { el.classList.remove('xray-hit'); });

      var jHost = document.getElementById('m1-xray-journal');
      var sHost = document.getElementById('m1-xray-stmt');
      var oHost = document.getElementById('m1-xray-osv');
      if (jHost) jHost.innerHTML = '';
      if (sHost) sHost.innerHTML = '';
      if (oHost) oHost.innerHTML = '';

      if (!m1Xray) return;

      var hiAccts = {};
      var hiOps = {};
      var hiStmts = {};
      var clearBtn = '<button type="button" class="btn btn-sm" data-xray-clear>Сбросить подсветку</button>';

      if (m1Xray.kind === 'stmt') {
        var st = stmtById[m1Xray.id];
        if (!st) { m1Xray = null; return; }
        hiStmts[st.id] = true;
        st.codes.forEach(function (c) { hiAccts[c] = true; });
        var linkedOps = findOpsForCodes(st.codes);
        linkedOps.forEach(function (item) { hiOps[item.op.id] = true; });

        var acctRows = ledger.rows.filter(function (r) { return hiAccts[baseCode(r.code)]; });
        var formulasHtml = acctRows.map(function (r) { return '<li>' + formatOsvFormula(r) + '</li>'; }).join('');
        var opsChips = linkedOps.length
          ? linkedOps.map(function (it) {
              var dtL = it.op.subDt || it.entry.dt;
              var ktL = it.op.subKt || it.entry.kt;
              return '<span class="eq-chip"><span>#' + it.idx + ' Дт ' + esc(dtL) + ' Кт ' + esc(ktL) + ' (' + fmt(it.amt) + ')</span></span>';
            }).join('')
          : '<span style="color:var(--muted)">Пока только начальные остатки — проведите операции в журнале.</span>';

        if (sHost) {
          sHost.innerHTML =
            '<div class="xray-card">' +
              '<div class="xray-head"><strong>Рентген строки: ' + esc(st.label) + '</strong>' + clearBtn + '</div>' +
              (st.formula ? '<div><code>' + esc(st.formula) + '</code></div>' : '') +
              (formulasHtml ? '<ul class="xray-formulas">' + formulasHtml + '</ul>' : '<div style="color:var(--muted)">По этим счетам пока нулевые остатки и обороты.</div>') +
              '<div><strong>Связанные проводки журнала:</strong></div>' +
              '<div class="eq-check-row">' + opsChips + '</div>' +
            '</div>';
        }
        if (oHost && formulasHtml) {
          oHost.innerHTML =
            '<div class="xray-card">' +
              '<div class="xray-head"><strong>Подсвечены счета ОСВ для строки «' + esc(st.label) + '»</strong>' + clearBtn + '</div>' +
              '<ul class="xray-formulas">' + formulasHtml + '</ul>' +
            '</div>';
        }
      } else if (m1Xray.kind === 'op') {
        var foundIdx = -1;
        var foundOp = null;
        ops.forEach(function (op, i) { if (op.id === m1Xray.id) { foundOp = op; foundIdx = i + 1; } });
        var entry = foundOp ? state.m1.posted[foundOp.id] : null;
        if (!foundOp || !entry) { m1Xray = null; return; }

        var amt = expectedAmountForOp(foundOp, state.vatRate);
        var dtB = baseCode(entry.dt);
        var ktB = baseCode(entry.kt);
        hiOps[foundOp.id] = true;
        hiAccts[dtB] = true;
        hiAccts[ktB] = true;
        var stmtsHit = findStmtsForCodes([dtB, ktB]);
        stmtsHit.forEach(function (sid) { hiStmts[sid] = true; });

        var why = explainDtKt(foundOp, entry, amt, data);
        var dtL = foundOp.subDt || entry.dt;
        var ktL = foundOp.subKt || entry.kt;
        var osvItems = [ledger.byCode[entry.dt], ledger.byCode[entry.kt]].filter(Boolean);
        var osvHtml = osvItems.map(function (r) { return '<li>' + formatOsvFormula(r) + '</li>'; }).join('');
        var stmtLabels = stmtsHit.map(function (sid) { return stmtById[sid] ? stmtById[sid].label : sid; });

        if (jHost) {
          jHost.innerHTML =
            '<div class="xray-card">' +
              '<div class="xray-head"><strong>Рентген проводки #' + foundIdx + ': Дт ' + esc(dtL) + ' Кт ' + esc(ktL) + ' (' + fmt(amt) + ' тыс. руб.)</strong>' + clearBtn + '</div>' +
              '<ul class="xray-formulas">' +
                '<li><strong>Почему Дт ' + esc(dtL) + ':</strong> ' + esc(why.dtWhy) + '</li>' +
                '<li><strong>Почему Кт ' + esc(ktL) + ':</strong> ' + esc(why.ktWhy) + '</li>' +
              '</ul>' +
              '<div><strong>Куда попало в отчетности:</strong> ' + esc(stmtLabels.slice(0, 4).join(' · ') || 'см. подсвеченные строки ОСВ и Баланса') + '</div>' +
            '</div>';
        }
        if (oHost && osvHtml) {
          oHost.innerHTML =
            '<div class="xray-card">' +
              '<div class="xray-head"><strong>Влияние проводки #' + foundIdx + ' на ОСВ</strong>' + clearBtn + '</div>' +
              '<ul class="xray-formulas">' + osvHtml + '</ul>' +
            '</div>';
        }
      } else if (m1Xray.kind === 'acct') {
        var accCode = m1Xray.id;
        var accRow = ledger.rows.find(function (r) { return baseCode(r.code) === accCode; });
        if (!accRow) { m1Xray = null; return; }
        hiAccts[accCode] = true;
        var opsForAcc = findOpsForCodes([accCode]);
        opsForAcc.forEach(function (it) { hiOps[it.op.id] = true; });
        var stmtsForAcc = findStmtsForCodes([accCode]);
        stmtsForAcc.forEach(function (sid) { hiStmts[sid] = true; });

        if (oHost) {
          oHost.innerHTML =
            '<div class="xray-card">' +
              '<div class="xray-head"><strong>Рентген счета ' + esc(accRow.code) + ' · ' + esc(accRow.name) + '</strong>' + clearBtn + '</div>' +
              '<ul class="xray-formulas"><li>' + formatOsvFormula(accRow) + '</li></ul>' +
              '<div><strong>Связанные строки отчетности:</strong> ' + esc(stmtsForAcc.map(function (sid) { return stmtById[sid] ? stmtById[sid].label : sid; }).join(' · ') || '—') + '</div>' +
            '</div>';
        }
      }

      Object.keys(hiAccts).forEach(function (code) {
        panelM1.querySelectorAll('[data-trace-acct="' + code + '"]').forEach(function (el) { el.classList.add('xray-hit'); });
      });
      Object.keys(hiOps).forEach(function (oid) {
        panelM1.querySelectorAll('[data-trace-op="' + oid + '"]').forEach(function (el) { el.classList.add('xray-hit'); });
      });
      Object.keys(hiStmts).forEach(function (sid) {
        panelM1.querySelectorAll('[data-trace-stmt="' + sid + '"]').forEach(function (el) { el.classList.add('xray-hit'); });
      });

      panelM1.querySelectorAll('[data-xray-clear]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          m1Xray = null;
          applyM1Xray();
        });
      });
    }

    function toggleXray(kind, id) {
      if (m1Xray && m1Xray.kind === kind && m1Xray.id === id) {
        m1Xray = null;
      } else {
        m1Xray = { kind: kind, id: id };
      }
      applyM1Xray();
    }

    function bindTraceSelector(containerId, attr, kind) {
      var host = document.getElementById(containerId);
      if (!host) return;
      host.querySelectorAll('[' + attr + ']').forEach(function (el) {
        el.addEventListener('click', function () {
          toggleXray(kind, el.getAttribute(attr));
        });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleXray(kind, el.getAttribute(attr));
          }
        });
      });
    }

    bindTraceSelector('m1-balance-table', 'data-trace-stmt', 'stmt');
    bindTraceSelector('m1-ofr-table', 'data-trace-stmt', 'stmt');
    bindTraceSelector('m1-journal-table', 'data-trace-op', 'op');
    bindTraceSelector('m1-osv-table', 'data-trace-acct', 'acct');
    applyM1Xray();
  }

  // --- Module 2 Renderer ---
  function renderModule2(state, data, onUpdate) {
    var cols = [
      { key: 'rev', label: 'Доходы' },
      { key: 'exp', label: 'Расходы' },
      { key: 'profit', label: 'Прибыль' },
      { key: 'assets', label: 'Активы' },
      { key: 'liab', label: 'Обязательства' },
      { key: 'equity', label: 'Капитал' }
    ];
    var cases = data.errorMatrix;

    function isRowComplete(ans) {
      return cols.every(function (col) {
        var v = ans[col.key];
        return v === 'П' || v === 'С' || v === 'Н';
      });
    }

    var correctCases = 0;
    var rowsHtml = cases.map(function (c) {
      var ans = state.m2.answers[c.id] || {};
      var isChecked = Boolean(state.m2.checked[c.id]) && isRowComplete(ans);
      var allRight = isChecked && cols.every(function (col) { return ans[col.key] === c.expected[col.key]; });
      if (allRight) correctCases++;

      var cells = cols.map(function (col) {
        var cur = ans[col.key] || '';
        var cellCls = 'm2-col-cell';
        if (isChecked) {
          cellCls += cur === c.expected[col.key] ? ' psn-cell-ok' : ' psn-cell-bad';
        }
        return '<td class="' + cellCls + '" data-label="' + esc(col.label) + '" style="text-align:center">' +
          '<div class="psn-group" role="group" aria-label="' + esc(c.title) + ' — ' + col.label + '">' +
          ['П', 'С', 'Н'].map(function (v) {
            return '<button type="button" class="psn-btn" data-case="' + esc(c.id) + '" data-col="' + col.key + '" data-val="' + v + '" aria-pressed="' + (cur === v ? 'true' : 'false') + '">' + v + '</button>';
          }).join('') +
          '</div></td>';
      }).join('');

      return '<tr>' +
        '<td class="m2-case-desc" style="min-width:220px"><strong>' + esc(c.title) + '</strong><div style="font-size:13px;color:var(--muted);margin-top:3px">' + esc(c.desc) + '</div></td>' +
        cells +
        '<td class="m2-case-act" style="white-space:nowrap"><button type="button" class="btn btn-sm" data-check-case="' + esc(c.id) + '">' + (allRight ? 'Верно' : 'Проверить') + '</button></td>' +
        '</tr>';
    }).join('');

    document.getElementById('m2-score-label').textContent = correctCases + ' / ' + cases.length + ' кейсов верно';
    document.getElementById('m2-matrix-wrap').innerHTML =
      '<table class="m2-matrix-table"><thead><tr><th>Ошибка учета</th>' +
      cols.map(function (c) { return '<th style="text-align:center">' + c.label + '</th>'; }).join('') +
      '<th>Проверка</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>';

    document.getElementById('m2-matrix-wrap').querySelectorAll('.psn-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-case');
        var col = btn.getAttribute('data-col');
        var val = btn.getAttribute('data-val');
        if (!state.m2.answers[cid]) state.m2.answers[cid] = {};
        state.m2.answers[cid][col] = state.m2.answers[cid][col] === val ? '' : val;
        delete state.m2.checked[cid];
        state.m2.warnMsg = '';
        onUpdate();
      });
    });

    document.getElementById('m2-matrix-wrap').querySelectorAll('[data-check-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-check-case');
        var ans = state.m2.answers[cid] || {};
        if (!isRowComplete(ans)) {
          state.m2.warnMsg = 'Выберите П, С или Н для всех 6 показателей выбранного кейса перед проверкой, чтобы не открыть разбор заранее.';
          renderModule2Feedback();
          return;
        }
        state.m2.warnMsg = '';
        state.m2.checked[cid] = true;
        onUpdate();
      });
    });

    function renderModule2Feedback() {
      var warnHtml = state.m2.warnMsg
        ? '<div class="notice warn"><div><strong>Заполните матрицу:</strong> ' + esc(state.m2.warnMsg) + '</div></div>'
        : '';
      var explHtml = cases.filter(function (c) {
        return Boolean(state.m2.checked[c.id]) && isRowComplete(state.m2.answers[c.id] || {});
      }).map(function (c) {
        var ans = state.m2.answers[c.id] || {};
        var ok = cols.every(function (col) { return ans[col.key] === c.expected[col.key]; });
        return '<div class="notice ' + (ok ? 'ok' : 'bad') + '"><div><strong>' + esc(c.title) + ': ' + (ok ? 'все 6 столбцов верны!' : 'есть расхождения.') + '</strong> ' + esc(c.explanation) + '</div></div>';
      }).join('');
      document.getElementById('m2-explanations').innerHTML = warnHtml + explHtml;
    }
    renderModule2Feedback();
  }

  // --- Module 3 Renderer (CVP + Direct/Absorption + ABC + Bottleneck) ---
  function renderModule3(state, data, onUpdate) {
    var m3 = state.m3;
    var slidersDef = [
      { key: 'price', label: 'Цена (P), руб./ед.', min: 200, max: 3500, step: 20, dec: 0 },
      { key: 'vcUnit', label: 'Переменные затраты (VCуд), руб./ед.', min: 100, max: 2800, step: 0.01, dec: 2 },
      { key: 'fc', label: 'Постоянные затраты (FC), руб.', min: 20000, max: 800000, step: 5000, dec: 0 },
      { key: 'volume', label: 'Объем продаж (Q), ед.', min: 20, max: 2000, step: 1, dec: 0 },
      { key: 'targetProfit', label: 'Целевая прибыль (OP), руб.', min: 0, max: 600000, step: 5000, dec: 0 }
    ];

    var slidersHost = document.getElementById('m3-sliders');
    slidersHost.innerHTML = slidersDef.map(function (s) {
      var val = Number(m3[s.key]) || 0;
      return '<div class="slider-item">' +
        '<div class="slider-head"><label for="cvp-r-' + s.key + '">' + s.label + '</label><output class="num" id="cvp-o-' + s.key + '">' + fmt(val, s.dec) + '</output></div>' +
        '<input type="range" id="cvp-r-' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + val + '">' +
        '</div>';
    }).join('');

    function updateCvpVisuals() {
      var P = Number(m3.price) || 0;
      var VC = Number(m3.vcUnit) || 0;
      var FC = Number(m3.fc) || 0;
      var Q = Number(m3.volume) || 0;
      var OP = Number(m3.targetProfit) || 0;

      var mpUnit = round2(P - VC);
      var mpRatio = P > 0 ? mpUnit / P : 0;
      var bepQ = mpUnit > 0 ? FC / mpUnit : Infinity;
      var bepQCeil = Number.isFinite(bepQ) ? Math.ceil(bepQ) : Infinity;
      var bepRev = mpUnit > 0 ? bepQ * P : Infinity;
      var targetQ = mpUnit > 0 ? (FC + OP) / mpUnit : Infinity;
      var targetQCeil = Number.isFinite(targetQ) ? Math.ceil(targetQ) : Infinity;
      var ebit = Q * mpUnit - FC;
      var marginSafetyUnits = Number.isFinite(bepQ) ? Q - bepQ : -Q;
      var marginSafetyPct = (Q > 0 && Number.isFinite(bepQ)) ? ((Q - bepQ) / Q) * 100 : 0;
      var dol = ebit > 0 ? (Q * mpUnit) / ebit : null;

      document.getElementById('m3-kpis').innerHTML =
        '<div class="kpi-cell"><span>Марж. прибыль / ед.</span><strong>' + fmt(mpUnit, 2) + ' ₽</strong></div>' +
        '<div class="kpi-cell"><span>Коэфф. МП (CMR)</span><strong>' + fmt(mpRatio * 100, 1) + '%</strong></div>' +
        '<div class="kpi-cell"><span>Точка безубыточности</span><strong>' + (Number.isFinite(bepQ) ? fmt(bepQ, 1) + ' (' + bepQCeil + ' шт.)' : 'Недостижима') + '</strong></div>' +
        '<div class="kpi-cell"><span>Выручка в ТБ</span><strong>' + (Number.isFinite(bepRev) ? fmt(bepRev, 0) + ' ₽' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Запас прочности</span><strong>' + (Number.isFinite(bepQ) ? fmt(marginSafetyPct, 1) + '% (' + fmt(marginSafetyUnits, 0) + ' ед.)' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Операционная прибыль</span><strong style="color:' + (ebit >= 0 ? 'var(--ok)' : 'var(--cardinal-text)') + '">' + fmt(ebit, 0) + ' ₽</strong></div>' +
        '<div class="kpi-cell"><span>Объем для цели OP</span><strong>' + (Number.isFinite(targetQ) ? fmt(targetQCeil, 0) + ' шт.' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Опер. рычаг (DOL)</span><strong>' + (dol !== null ? fmt(dol, 2) + '×' : 'Убыток') + '</strong></div>';

      var alertHost = document.getElementById('m3-cvp-alert');
      if (mpUnit <= 0) {
        alertHost.innerHTML = '<div class="notice bad"><div><strong>Маржинальная прибыль ≤ 0:</strong> цена не покрывает переменные затраты. Поднимите P или снизьте VCуд.</div></div>';
      } else if (Q < bepQ) {
        alertHost.innerHTML = '<div class="notice warn"><div><strong>Зона убытков:</strong> текущий объем (' + fmt(Q, 0) + ' ед.) ниже ТБ (' + fmt(bepQ, 1) + ' ед.) на ' + fmt(bepQ - Q, 0) + ' ед.</div></div>';
      } else {
        alertHost.innerHTML = '';
      }

      // SVG Break-even Chart
      var W = 640, H = 315, padL = 70, padR = 24, padT = 24, padB = 42;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;
      var qMax = Math.max(Q * 1.4, Number.isFinite(bepQ) ? bepQ * 1.7 : 300, 200);
      var yMax = Math.max(P * qMax, FC + VC * qMax, FC * 1.4, 1000);

      function sx(qVal) { return padL + (Math.min(qVal, qMax) / qMax) * plotW; }
      function sy(yVal) { return padT + plotH - (Math.max(0, Math.min(yVal, yMax)) / yMax) * plotH; }

      var x0 = sx(0), xEnd = sx(qMax);
      var yFc = sy(FC);
      var yTcEnd = sy(FC + VC * qMax);
      var yRevEnd = sy(P * qMax);
      var xCur = sx(Q);

      var zoneHtml = '';
      if (Number.isFinite(bepQ) && bepQ > 0 && bepQ <= qMax) {
        var bx = sx(bepQ), by = sy(bepRev);
        zoneHtml += '<polygon points="' + x0 + ',' + sy(0) + ' ' + x0 + ',' + yFc + ' ' + bx + ',' + by + '" fill="var(--cardinal)" opacity="0.14"/>';
        if (Q > bepQ) {
          zoneHtml += '<polygon points="' + bx + ',' + by + ' ' + xCur + ',' + sy(P * Q) + ' ' + xCur + ',' + sy(FC + VC * Q) + '" fill="var(--owl)" opacity="0.18"/>';
          zoneHtml += '<rect x="' + bx + '" y="' + padT + '" width="' + Math.max(0, xCur - bx) + '" height="' + plotH + '" fill="var(--owl)" opacity="0.06"/>';
        }
      }

      var bepDotHtml = '';
      if (Number.isFinite(bepQ) && bepQ >= 0 && bepQ <= qMax) {
        var bpx = sx(bepQ), bpy = sy(bepRev);
        bepDotHtml =
          '<line x1="' + bpx + '" y1="' + bpy + '" x2="' + bpx + '" y2="' + sy(0) + '" stroke="var(--hse-blue)" stroke-dasharray="4 4" stroke-width="1.6"/>' +
          '<circle cx="' + bpx + '" cy="' + bpy + '" r="6" fill="var(--hse-blue)" stroke="var(--paper)" stroke-width="2"/>' +
          '<text x="' + Math.min(bpx + 8, W - 120) + '" y="' + Math.max(bpy - 10, 20) + '" fill="var(--hse)" font-size="12" font-weight="800">ТБ: ' + fmt(bepQ, 1) + ' ед.</text>';
      }

      var yTicks = [0, 0.25, 0.5, 0.75, 1].map(function (t) {
        var v = yMax * t;
        var yy = sy(v);
        return '<line x1="' + padL + '" y1="' + yy + '" x2="' + xEnd + '" y2="' + yy + '" stroke="var(--border)" stroke-width="1"/>' +
          '<text x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end" fill="var(--muted)" font-size="11" font-family="var(--f-mono)">' + fmt(v / 1000, 0) + 'к</text>';
      }).join('');

      var xTicks = [0, 0.25, 0.5, 0.75, 1].map(function (t) {
        var qv = qMax * t;
        var xx = sx(qv);
        return '<text x="' + xx + '" y="' + (H - 18) + '" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--f-mono)">' + fmt(qv, 0) + '</text>';
      }).join('');

      document.getElementById('m3-svg-host').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="График точки безубыточности CVP">' +
          yTicks + xTicks + zoneHtml +
          '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + sy(0) + '" stroke="var(--ink)" stroke-width="1.6"/>' +
          '<line x1="' + padL + '" y1="' + sy(0) + '" x2="' + xEnd + '" y2="' + sy(0) + '" stroke="var(--ink)" stroke-width="1.6"/>' +
          '<line x1="' + x0 + '" y1="' + yFc + '" x2="' + xEnd + '" y2="' + yFc + '" stroke="var(--fox-text)" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<line x1="' + x0 + '" y1="' + yFc + '" x2="' + xEnd + '" y2="' + yTcEnd + '" stroke="var(--cardinal-text)" stroke-width="2.6"/>' +
          '<line x1="' + x0 + '" y1="' + sy(0) + '" x2="' + xEnd + '" y2="' + yRevEnd + '" stroke="var(--ok)" stroke-width="2.8"/>' +
          '<line x1="' + xCur + '" y1="' + padT + '" x2="' + xCur + '" y2="' + sy(0) + '" stroke="var(--macaw-lip)" stroke-width="1.8" stroke-dasharray="3 3"/>' +
          '<circle cx="' + xCur + '" cy="' + sy(P * Q) + '" r="4.5" fill="var(--ok)"/>' +
          '<circle cx="' + xCur + '" cy="' + sy(FC + VC * Q) + '" r="4.5" fill="var(--cardinal-text)"/>' +
          bepDotHtml +
          '<text x="' + (xEnd - 4) + '" y="' + Math.max(yRevEnd - 6, 18) + '" text-anchor="end" fill="var(--ok)" font-size="12" font-weight="800">Выручка (TR)</text>' +
          '<text x="' + (xEnd - 4) + '" y="' + Math.min(yTcEnd + 14, H - 46) + '" text-anchor="end" fill="var(--cardinal-text)" font-size="12" font-weight="800">Затраты (TC)</text>' +
          '<text x="' + (x0 + 6) + '" y="' + Math.max(yFc - 6, 18) + '" fill="var(--fox-text)" font-size="11.5" font-weight="800">FC = ' + fmt(FC, 0) + '</text>' +
          '<text x="' + (W / 2) + '" y="' + (H - 3) + '" text-anchor="middle" fill="var(--muted)" font-size="11.5" font-weight="700">Объем Q, ед. (тек.: ' + fmt(Q, 0) + ')</text>' +
        '</svg>';
    }

    slidersDef.forEach(function (s) {
      var inp = document.getElementById('cvp-r-' + s.key);
      var out = document.getElementById('cvp-o-' + s.key);
      inp.addEventListener('input', function () {
        m3[s.key] = Number(inp.value);
        out.textContent = fmt(m3[s.key], s.dec);
        m3.exploredCvp = true;
        updateCvpVisuals();
        renderDirectAndAbc();
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    function renderDirectAndAbc() {
      var dcHost = document.getElementById('m3-direct-controls');
      dcHost.innerHTML =
        '<div class="field"><label for="dc-prod">Произведено (ед.)</label><input type="text" inputmode="numeric" class="num-inp" id="dc-prod" value="' + m3.prodUnits + '"></div>' +
        '<div class="field"><label for="dc-sold">Продано (ед.)</label><input type="text" inputmode="numeric" class="num-inp" id="dc-sold" value="' + m3.soldUnits + '"></div>' +
        '<div class="field"><label for="dc-fopr">Пост. ОПР, ₽</label><input type="text" inputmode="numeric" class="num-inp" id="dc-fopr" value="' + m3.fixedOpr + '"></div>';

      ['dc-prod', 'dc-sold', 'dc-fopr'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () {
          var vProd = parseNumInput(document.getElementById('dc-prod').value);
          var vSold = parseNumInput(document.getElementById('dc-sold').value);
          var vFopr = parseNumInput(document.getElementById('dc-fopr').value);
          if (Number.isFinite(vProd) && vProd >= 1) m3.prodUnits = vProd;
          if (Number.isFinite(vSold) && vSold >= 0) m3.soldUnits = vSold;
          if (Number.isFinite(vFopr) && vFopr >= 0) m3.fixedOpr = vFopr;
          m3.exploredCosting = true;
          updateDirectTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      function updateDirectTable() {
        var qp = Math.max(1, Number(m3.prodUnits) || 1);
        var qs = Math.max(0, Number(m3.soldUnits) || 0);
        var fopr = Math.max(0, Number(m3.fixedOpr) || 0);
        var rev = qs * m3.price;
        var varCogs = qs * m3.vcUnit;
        var foprPerUnit = fopr / qp;
        var absCogs = varCogs + qs * foprPerUnit;
        var absProfit = rev - absCogs;
        var dirProfit = rev - varCogs - fopr;
        var deltaStock = qp - qs;
        var profitDelta = absProfit - dirProfit;

        document.getElementById('m3-direct-table').innerHTML =
          '<table><thead><tr><th>Строка ОФР (P=' + fmt(m3.price, 0) + ', VC=' + fmt(m3.vcUnit, 2) + ')</th><th class="num">Директ</th><th class="num">Абсорпшен</th></tr></thead><tbody>' +
          '<tr><td>Выручка (' + fmt(qs, 0) + ' ед.)</td><td class="num">' + fmt(rev, 0) + '</td><td class="num">' + fmt(rev, 0) + '</td></tr>' +
          '<tr><td>Переменная с/с продаж</td><td class="num">(' + fmt(varCogs, 0) + ')</td><td class="num">(' + fmt(varCogs, 0) + ')</td></tr>' +
          '<tr><td>Пост. ОПР в с/с проданной продукции (' + fmt(foprPerUnit, 1) + ' ₽/ед.)</td><td class="num">0</td><td class="num">(' + fmt(qs * foprPerUnit, 0) + ')</td></tr>' +
          '<tr><td>Пост. ОПР, списанные как расход периода</td><td class="num">(' + fmt(fopr, 0) + ')</td><td class="num">0</td></tr>' +
          '<tr class="sum-row"><td>Операционная прибыль</td><td class="num">' + fmt(dirProfit, 0) + '</td><td class="num">' + fmt(absProfit, 0) + '</td></tr>' +
          '<tr><td>ОПР, отложенные в запасах ГП (Δ=' + fmt(deltaStock, 0) + ' ед.)</td><td class="num">0</td><td class="num">' + fmt(profitDelta, 0) + '</td></tr>' +
          '</tbody></table>';

        var noteText = deltaStock > 0
          ? 'Запасы выросли на ' + fmt(deltaStock, 0) + ' ед.: Абсорпшен дает прибыль выше на ' + fmt(profitDelta, 0) + ' ₽ за счет капитализации части цеховых ОПР в остатках ГП.'
          : (deltaStock < 0
            ? 'Запасы снизились (распродано ' + fmt(-deltaStock, 0) + ' ед. из прошлого остатка): Директ-костинг дает прибыль выше на ' + fmt(-profitDelta, 0) + ' ₽.'
            : 'Произведено = Продано: при неизменных запасах прибыль в обоих методах совпадает.');

        document.getElementById('m3-direct-note').innerHTML = '<div class="notice"><div>' + esc(noteText) + '</div></div>';
      }
      updateDirectTable();

      // ABC vs Job-order costing
      var abcHost = document.getElementById('m3-abc-controls');
      abcHost.innerHTML =
        '<div class="field"><label for="abc-setups-mass">Наладок: массовый (1 000 ед.)</label><input type="text" inputmode="numeric" class="num-inp" id="abc-setups-mass" value="' + m3.abcSetupsMass + '"></div>' +
        '<div class="field"><label for="abc-setups-small">Наладок: спецзаказ (100 ед.)</label><input type="text" inputmode="numeric" class="num-inp" id="abc-setups-small" value="' + m3.abcSetupsSmall + '"></div>';

      ['abc-setups-mass', 'abc-setups-small'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () {
          var vM = parseNumInput(document.getElementById('abc-setups-mass').value);
          var vS = parseNumInput(document.getElementById('abc-setups-small').value);
          if (Number.isFinite(vM) && vM >= 1) m3.abcSetupsMass = Math.min(100, vM);
          if (Number.isFinite(vS) && vS >= 1) m3.abcSetupsSmall = Math.min(100, vS);
          m3.exploredCosting = true;
          updateAbcTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      function updateAbcTable() {
        var qMass = 1000, qSmall = 100;
        var directPerUnit = 500;
        var totalOh = 330000;
        var tradOhUnit = totalOh / (qMass + qSmall);
        var tradMass = directPerUnit + tradOhUnit;
        var tradSmall = directPerUnit + tradOhUnit;

        var volPool = 110000;
        var setupPool = 220000;
        var totalSetups = Math.max(1, m3.abcSetupsMass + m3.abcSetupsSmall);
        var volRate = volPool / (qMass + qSmall);
        var ratePerSetup = setupPool / totalSetups;
        var abcMassOh = volRate + (m3.abcSetupsMass * ratePerSetup) / qMass;
        var abcSmallOh = volRate + (m3.abcSetupsSmall * ratePerSetup) / qSmall;
        var abcMass = directPerUnit + abcMassOh;
        var abcSmall = directPerUnit + abcSmallOh;

        document.getElementById('m3-abc-rates').innerHTML =
          '<div class="eq-check-row">' +
            '<span class="eq-chip"><span>Ставка объема: ' + fmt(volRate, 0) + ' ₽/ед.</span></span>' +
            '<span class="eq-chip"><span>Всего наладок: ' + fmt(totalSetups, 0) + '</span></span>' +
            '<span class="eq-chip ok"><span>Ставка наладки: ' + fmt(ratePerSetup, 0) + ' ₽/нал.</span></span>' +
          '</div>';

        document.getElementById('m3-abc-table').innerHTML =
          '<table><thead><tr><th>Продукт</th><th class="num">Позаказный, ₽/ед.</th><th class="num">ABC, ₽/ед.</th><th class="num">Искажение</th></tr></thead><tbody>' +
          '<tr><td>Массовый (1 000 ед., ' + fmt(m3.abcSetupsMass, 0) + ' нал.)</td><td class="num">' + fmt(tradMass, 0) + '</td><td class="num">' + fmt(abcMass, 0) + '</td><td class="num">' + fmtSigned(tradMass - abcMass, 0) + '</td></tr>' +
          '<tr><td>Мелкосерийный спецзаказ (100 ед., ' + fmt(m3.abcSetupsSmall, 0) + ' нал.)</td><td class="num">' + fmt(tradSmall, 0) + '</td><td class="num">' + fmt(abcSmall, 0) + '</td><td class="num" style="color:var(--cardinal-text)">' + fmtSigned(tradSmall - abcSmall, 0) + '</td></tr>' +
          '</tbody></table>';

        document.getElementById('m3-abc-note').innerHTML =
          '<div class="notice warn"><div><strong>Перекрестное субсидирование:</strong> традиционная база по объему занижает себестоимость сложного заказа на ' + fmt(Math.abs(tradSmall - abcSmall), 0) + ' ₽/ед., перекладывая наладки на массовый поток.</div></div>';
      }
      updateAbcTable();
    }

    function renderBottleneck() {
      var bt = m3.bottleneck;
      var host = document.getElementById('m3-bottleneck-controls');
      host.innerHTML =
        '<div class="field"><label for="bt-cap">Лимит ресурса, маш.-ч.</label><input type="text" inputmode="decimal" class="num-inp" id="bt-cap" value="' + bt.capHours + '"></div>' +
        '<div class="field"><label for="bt-fc">Постоянные затраты (FC), ₽</label><input type="text" inputmode="decimal" class="num-inp" id="bt-fc" value="' + bt.fc + '"></div>' +
        '<div class="field"><label for="bt-amp">Товар А: MPуд, ₽/шт.</label><input type="text" inputmode="decimal" class="num-inp" id="bt-amp" value="' + bt.aMp + '"></div>' +
        '<div class="field"><label for="bt-ah">Товар А: маш.-ч./шт. (спрос ' + fmt(bt.aDemand, 0) + ')</label><input type="text" inputmode="decimal" class="num-inp" id="bt-ah" value="' + bt.aHours + '"></div>' +
        '<div class="field"><label for="bt-bmp">Товар Б: MPуд, ₽/шт.</label><input type="text" inputmode="decimal" class="num-inp" id="bt-bmp" value="' + bt.bMp + '"></div>' +
        '<div class="field"><label for="bt-bh">Товар Б: маш.-ч./шт. (спрос ' + fmt(bt.bDemand, 0) + ')</label><input type="text" inputmode="decimal" class="num-inp" id="bt-bh" value="' + bt.bHours + '"></div>';

      function updateBottleneckTable() {
        var cap = Math.max(0, Number(bt.capHours) || 0);
        var fc = Math.max(0, Number(bt.fc) || 0);
        var aH = Math.max(0.1, Number(bt.aHours) || 1);
        var bH = Math.max(0.1, Number(bt.bHours) || 1);
        var aRate = bt.aMp / aH;
        var bRate = bt.bMp / bH;
        var needTotal = bt.aDemand * aH + bt.bDemand * bH;

        var firstIsB = bRate >= aRate;
        var optA = 0, optB = 0;
        if (firstIsB) {
          optB = Math.min(bt.bDemand, Math.floor(cap / bH));
          optA = Math.min(bt.aDemand, Math.floor(Math.max(0, cap - optB * bH) / aH));
        } else {
          optA = Math.min(bt.aDemand, Math.floor(cap / aH));
          optB = Math.min(bt.bDemand, Math.floor(Math.max(0, cap - optA * aH) / bH));
        }
        var optMp = optA * bt.aMp + optB * bt.bMp;
        var optOp = optMp - fc;

        // Naive ranking by unit MP (if different from bottleneck ranking)
        var naiveFirstA = bt.aMp >= bt.bMp;
        var nA = 0, nB = 0;
        if (naiveFirstA) {
          nA = Math.min(bt.aDemand, Math.floor(cap / aH));
          nB = Math.min(bt.bDemand, Math.floor(Math.max(0, cap - nA * aH) / bH));
        } else {
          nB = Math.min(bt.bDemand, Math.floor(cap / bH));
          nA = Math.min(bt.aDemand, Math.floor(Math.max(0, cap - nB * bH) / aH));
        }
        var naiveOp = nA * bt.aMp + nB * bt.bMp - fc;
        var gain = optOp - naiveOp;

        document.getElementById('m3-bottleneck-table').innerHTML =
          '<table><thead><tr><th>Товар</th><th class="num">MPуд, ₽</th><th class="num">маш.-ч./шт.</th><th class="num">MP / маш.-ч.</th><th class="num">Опт. план, шт.</th></tr></thead><tbody>' +
          '<tr><td><strong>Товар А</strong> (спрос ' + fmt(bt.aDemand, 0) + ')</td><td class="num">' + fmt(bt.aMp, 0) + '</td><td class="num">' + fmt(aH, 1) + '</td><td class="num"><strong>' + fmt(aRate, 0) + ' ₽/ч</strong></td><td class="num"><strong>' + fmt(optA, 0) + '</strong></td></tr>' +
          '<tr><td><strong>Товар Б</strong> (спрос ' + fmt(bt.bDemand, 0) + ')</td><td class="num">' + fmt(bt.bMp, 0) + '</td><td class="num">' + fmt(bH, 1) + '</td><td class="num"><strong>' + fmt(bRate, 0) + ' ₽/ч</strong></td><td class="num"><strong>' + fmt(optB, 0) + '</strong></td></tr>' +
          '<tr class="sum-row"><td colspan="3">Совокупная маржа / Опер. прибыль (загрузка ' + fmt(optA * aH + optB * bH, 0) + ' / ' + fmt(cap, 0) + ' ч)</td><td class="num">' + fmt(optMp, 0) + ' ₽</td><td class="num">' + fmt(optOp, 0) + ' ₽</td></tr>' +
          '</tbody></table>';

        var isBottle = needTotal > cap;
        var msg = isBottle
          ? '<strong>Узкое место (дефицит ' + fmt(needTotal - cap, 0) + ' маш.-ч.):</strong> приоритет № 1 — <b>' + (firstIsB ? 'Товар Б' : 'Товар А') + '</b> (' + fmt(Math.max(aRate, bRate), 0) + ' ₽/ч).' +
            (gain > 0 ? ' Наивный выбор по MP за штуку дал бы прибыль ' + fmt(naiveOp, 0) + ' ₽ (на ' + fmt(gain, 0) + ' ₽ меньше!).' : '')
          : '<strong>Дефицита ресурса нет:</strong> доступных ' + fmt(cap, 0) + ' ч хватает на весь спрос (' + fmt(needTotal, 0) + ' ч).';
        document.getElementById('m3-bottleneck-note').innerHTML = '<div class="notice ' + (isBottle ? 'ok' : '') + '"><div>' + msg + '</div></div>';
      }

      [['bt-cap', 'capHours'], ['bt-fc', 'fc'], ['bt-amp', 'aMp'], ['bt-ah', 'aHours'], ['bt-bmp', 'bMp'], ['bt-bh', 'bHours']].forEach(function (pair) {
        document.getElementById(pair[0]).addEventListener('input', function () {
          var v = parseNumInput(document.getElementById(pair[0]).value);
          if (!Number.isFinite(v) || v < 0) return;
          if ((pair[1] === 'aHours' || pair[1] === 'bHours') && v <= 0) return;
          bt[pair[1]] = v;
          m3.exploredCosting = true;
          updateBottleneckTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      updateBottleneckTable();
    }

    updateCvpVisuals();
    renderDirectAndAbc();
    renderBottleneck();
  }

  // --- Module 4 Renderer (Master Budget + Cash Budget БДДС + Chain Substitution Fact - Plan) ---
  function renderModule4(state, data, onUpdate) {
    var b = state.m4;

    function computeCascade() {
      var qSales = b.qSales.map(function (v) { return Math.max(0, Number(v) || 0); });
      var endFg = [], begFg = [], prod = [], matNeed = [], endMat = [], begMat = [], matBuy = [], matCostRub = [], salesRev = [];
      for (var i = 0; i < 4; i++) {
        salesRev[i] = round2(qSales[i] * b.price);
        begFg[i] = i === 0 ? Math.max(0, Number(b.begFgQ1) || 0) : endFg[i - 1];
        endFg[i] = i < 3 ? Math.round(qSales[i + 1] * (b.endStockPct / 100)) : Math.max(0, Number(b.endFgQ4) || 0);
        prod[i] = Math.max(0, qSales[i] + endFg[i] - begFg[i]);
        matNeed[i] = round2(prod[i] * b.matPerUnit);
      }
      for (var j = 0; j < 4; j++) {
        begMat[j] = j === 0 ? Math.max(0, Number(b.begMatQ1) || 0) : endMat[j - 1];
        endMat[j] = j < 3 ? round2(matNeed[j + 1] * (b.matEndPct / 100)) : Math.max(0, Number(b.endMatQ4) || 0);
        matBuy[j] = Math.max(0, round2(matNeed[j] + endMat[j] - begMat[j]));
        matCostRub[j] = round2(matBuy[j] * b.matCost);
      }
      var sum = function (arr) { return round2(arr.reduce(function (s, x) { return s + x; }, 0)); };
      return {
        qSales: qSales, salesRev: salesRev, endFg: endFg, begFg: begFg, prod: prod,
        matNeed: matNeed, endMat: endMat, begMat: begMat, matBuy: matBuy, matCostRub: matCostRub,
        totSales: sum(qSales), totRev: sum(salesRev), totProd: sum(prod),
        totMatNeed: sum(matNeed), totMatBuy: sum(matBuy), totMatRub: sum(matCostRub)
      };
    }

    function updateBudgetTable() {
      var c = computeCascade();
      document.getElementById('m4-budget-table').innerHTML =
        '<div class="budget-bar">' +
          '<div class="field"><label for="b-price">Цена (₽/ед.)</label><input class="tbl-inp num-inp" style="width:100%" type="text" inputmode="decimal" id="b-price" value="' + b.price + '"></div>' +
          '<div class="field"><label for="b-fgpct">Запас ГП, % след. кв.</label><input class="tbl-inp num-inp" style="width:100%" type="text" inputmode="decimal" id="b-fgpct" value="' + b.endStockPct + '"></div>' +
          '<div class="field"><label for="b-norm">Норма мат., кг/ед.</label><input class="tbl-inp num-inp" style="width:100%" type="text" inputmode="decimal" id="b-norm" value="' + b.matPerUnit + '"></div>' +
          '<div class="field"><label for="b-matpct">Запас мат., % след. кв.</label><input class="tbl-inp num-inp" style="width:100%" type="text" inputmode="decimal" id="b-matpct" value="' + b.matEndPct + '"></div>' +
          '<div class="field"><label for="b-mcost">Цена мат., ₽/кг</label><input class="tbl-inp num-inp" style="width:100%" type="text" inputmode="decimal" id="b-mcost" value="' + b.matCost + '"></div>' +
        '</div>' +
        '<div class="tbl-scroll tbl-wrap"><table><thead><tr><th>Статья каскада</th><th class="num">Q1</th><th class="num">Q2</th><th class="num">Q3</th><th class="num">Q4</th><th class="num">Год</th></tr></thead><tbody>' +
        '<tr><td><strong>1. План продаж, ед.</strong> (редакт.)</td>' +
          [0, 1, 2, 3].map(function (i) { return '<td class="num"><input class="tbl-inp num-inp" type="text" inputmode="numeric" data-q-sale="' + i + '" value="' + c.qSales[i] + '"></td>'; }).join('') +
          '<td class="num"><strong>' + fmt(c.totSales, 0) + '</strong></td></tr>' +
        '<tr><td>Выручка от продаж, ₽</td>' + c.salesRev.map(function (v) { return '<td class="num">' + fmt(v, 0) + '</td>'; }).join('') + '<td class="num">' + fmt(c.totRev, 0) + '</td></tr>' +
        '<tr><td>(+) Целевой кон. запас ГП, ед.</td>' + c.endFg.map(function (v) { return '<td class="num">' + fmt(v, 0) + '</td>'; }).join('') + '<td class="num">' + fmt(c.endFg[3], 0) + '</td></tr>' +
        '<tr><td>(−) Нач. запас ГП, ед.</td>' + c.begFg.map(function (v) { return '<td class="num">' + fmt(v, 0) + '</td>'; }).join('') + '<td class="num">' + fmt(c.begFg[0], 0) + '</td></tr>' +
        '<tr class="sum-row"><td>2. План производства, ед.</td>' + c.prod.map(function (v) { return '<td class="num">' + fmt(v, 0) + '</td>'; }).join('') + '<td class="num">' + fmt(c.totProd, 0) + '</td></tr>' +
        '<tr><td>3. Потребность в материалах, кг</td>' + c.matNeed.map(function (v) { return '<td class="num">' + fmt(v, 1) + '</td>'; }).join('') + '<td class="num">' + fmt(c.totMatNeed, 1) + '</td></tr>' +
        '<tr><td>(+) Целевой кон. запас мат., кг</td>' + c.endMat.map(function (v) { return '<td class="num">' + fmt(v, 1) + '</td>'; }).join('') + '<td class="num">' + fmt(c.endMat[3], 1) + '</td></tr>' +
        '<tr><td>(−) Нач. запас материалов, кг</td>' + c.begMat.map(function (v) { return '<td class="num">' + fmt(v, 1) + '</td>'; }).join('') + '<td class="num">' + fmt(c.begMat[0], 1) + '</td></tr>' +
        '<tr class="sum-row"><td>4. План закупок материалов, кг</td>' + c.matBuy.map(function (v) { return '<td class="num">' + fmt(v, 1) + '</td>'; }).join('') + '<td class="num">' + fmt(c.totMatBuy, 1) + '</td></tr>' +
        '<tr><td>Бюджет закупок материалов, ₽</td>' + c.matCostRub.map(function (v) { return '<td class="num">' + fmt(v, 0) + '</td>'; }).join('') + '<td class="num"><strong>' + fmt(c.totMatRub, 0) + '</strong></td></tr>' +
        '</tbody></table></div>';

      var host = document.getElementById('m4-budget-table');
      host.querySelectorAll('[data-q-sale]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var v = parseNumInput(inp.value);
          if (!Number.isFinite(v) || v < 0) return;
          var idx = Number(inp.getAttribute('data-q-sale'));
          b.qSales[idx] = v;
          b.editedBudget = true;
          updateBudgetTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      [['b-price', 'price'], ['b-fgpct', 'endStockPct'], ['b-norm', 'matPerUnit'], ['b-matpct', 'matEndPct'], ['b-mcost', 'matCost']].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (!el) return;
        el.addEventListener('change', function () {
          var v = parseNumInput(el.value);
          if (!Number.isFinite(v) || v < 0) return;
          b[pair[1]] = v;
          b.editedBudget = true;
          updateBudgetTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });
    }

    function updateCashBudgetSection() {
      var cb = b.cashBudget;
      var badPct = Math.max(0, round2(100 - cb.pctCurr - cb.pctNext));
      var host = document.getElementById('m4-cash-controls');
      host.innerHTML =
        '<div class="field"><label for="cb-begar">ДЗ на начало, тыс. ₽</label><input type="text" inputmode="decimal" class="num-inp" id="cb-begar" value="' + cb.begAr + '"></div>' +
        '<div class="field"><label for="cb-begcash">Остаток ДС на нач., тыс. ₽</label><input type="text" inputmode="decimal" class="num-inp" id="cb-begcash" value="' + cb.begCash + '"></div>' +
        '<div class="field"><label for="cb-pcurr">Инкассация в мес. продажи, %</label><input type="text" inputmode="decimal" class="num-inp" id="cb-pcurr" value="' + cb.pctCurr + '"></div>' +
        '<div class="field"><label for="cb-pnext">Инкассация в след. мес., % (непоступ.: ' + fmt(badPct, 1) + '%)</label><input type="text" inputmode="decimal" class="num-inp" id="cb-pnext" value="' + cb.pctNext + '"></div>' +
        '<div class="field"><label for="cb-s1">Выручка Мес. 1 / 2 / 3 (через пробел)</label><input type="text" class="num-inp" id="cb-sales" value="' + cb.sales.join(' ') + '"></div>' +
        '<div class="field"><label for="cb-out">Платежи Мес. 1 / 2 / 3 (через пробел)</label><input type="text" class="num-inp" id="cb-outs" value="' + cb.outflows.join(' ') + '"></div>';

      function calcCash() {
        var p1 = Math.max(0, Math.min(100, Number(cb.pctCurr) || 0)) / 100;
        var p2 = Math.max(0, Math.min(100 - p1 * 100, Number(cb.pctNext) || 0)) / 100;
        var badShare = Math.max(0, round2(1 - p1 - p2));
        var sales = cb.sales;
        var outs = cb.outflows;

        var fromPrior = [], fromCurr = [], inflows = [], netCf = [], endCash = [], endAr = [];
        var curCash = Number(cb.begCash) || 0;
        for (var i = 0; i < 3; i++) {
          fromPrior[i] = i === 0 ? round2(cb.begAr) : round2(sales[i - 1] * p2);
          fromCurr[i] = round2(sales[i] * p1);
          inflows[i] = round2(fromPrior[i] + fromCurr[i]);
          netCf[i] = round2(inflows[i] - outs[i]);
          curCash = round2(curCash + netCf[i]);
          endCash[i] = curCash;
          endAr[i] = round2(sales[i] * p2);
        }
        var totRev = round2(sales[0] + sales[1] + sales[2]);
        var totIn = round2(inflows[0] + inflows[1] + inflows[2]);
        var totOut = round2(outs[0] + outs[1] + outs[2]);
        var minCash = Math.min(endCash[0], endCash[1], endCash[2]);

        document.getElementById('m4-cash-table').innerHTML =
          '<table><thead><tr><th>Строка БДДС, тыс. ₽</th><th class="num">Мес. 1</th><th class="num">Мес. 2</th><th class="num">Мес. 3</th><th class="num">Итого</th></tr></thead><tbody>' +
          '<tr><td>Выручка по отгрузке (Б-ОФР)</td><td class="num">' + fmt(sales[0], 1) + '</td><td class="num">' + fmt(sales[1], 1) + '</td><td class="num">' + fmt(sales[2], 1) + '</td><td class="num">' + fmt(totRev, 1) + '</td></tr>' +
          '<tr><td>(+) Сбор ДЗ прошлых месяцев</td><td class="num">' + fmt(fromPrior[0], 1) + '</td><td class="num">' + fmt(fromPrior[1], 1) + '</td><td class="num">' + fmt(fromPrior[2], 1) + '</td><td class="num">' + fmt(round2(fromPrior[0] + fromPrior[1] + fromPrior[2]), 1) + '</td></tr>' +
          '<tr><td>(+) Оплата текущих продаж (' + fmt(p1 * 100, 0) + '%)</td><td class="num">' + fmt(fromCurr[0], 1) + '</td><td class="num">' + fmt(fromCurr[1], 1) + '</td><td class="num">' + fmt(fromCurr[2], 1) + '</td><td class="num">' + fmt(round2(fromCurr[0] + fromCurr[1] + fromCurr[2]), 1) + '</td></tr>' +
          '<tr class="sum-row"><td>Итого поступления ДС (БДДС)</td><td class="num">' + fmt(inflows[0], 1) + '</td><td class="num">' + fmt(inflows[1], 1) + '</td><td class="num">' + fmt(inflows[2], 1) + '</td><td class="num">' + fmt(totIn, 1) + '</td></tr>' +
          '<tr><td>(−) Плановые выплаты</td><td class="num">(' + fmt(outs[0], 1) + ')</td><td class="num">(' + fmt(outs[1], 1) + ')</td><td class="num">(' + fmt(outs[2], 1) + ')</td><td class="num">(' + fmt(totOut, 1) + ')</td></tr>' +
          '<tr><td><strong>Остаток ДС на конец (нач. ' + fmt(cb.begCash, 0) + ')</strong></td>' +
            endCash.map(function (v) { return '<td class="num" style="color:' + (v < 0 ? 'var(--cardinal-text)' : 'var(--ok)') + '"><strong>' + fmt(v, 1) + '</strong></td>'; }).join('') +
            '<td class="num"><strong>' + fmt(endCash[2], 1) + '</strong></td></tr>' +
          '<tr><td>Переходящая ДЗ на конец (' + fmt(p2 * 100, 0) + '%)</td><td class="num">' + fmt(endAr[0], 1) + '</td><td class="num">' + fmt(endAr[1], 1) + '</td><td class="num">' + fmt(endAr[2], 1) + '</td><td class="num">—</td></tr>' +
          '</tbody></table>';

        var noteEl = document.getElementById('m4-cash-note');
        if (minCash < 0) {
          noteEl.innerHTML = '<div class="notice bad"><div><strong>Обнаружен кассовый разрыв (' + fmt(minCash, 1) + ' тыс. ₽)!</strong> Несмотря на выручку ' + fmt(totRev, 1) + ' тыс. ₽ в ОФР, отсрочка платежей и график выплат уводят остаток денег в минус. Требуется овердрафт или ускорение инкассации.</div></div>';
        } else {
          noteEl.innerHTML = '<div class="notice ok"><div><strong>Разница ОФР и БДДС:</strong> выручка за квартал = ' + fmt(totRev, 1) + ' тыс. ₽, кассовые поступления = <strong>' + fmt(totIn, 1) + ' тыс. ₽</strong>' + (badShare > 0 ? ' (безнадежная доля ' + fmt(badShare * 100, 1) + '% не поступает)' : '') + '. Минимальный остаток ДС = ' + fmt(minCash, 1) + ' тыс. ₽.</div></div>';
        }
      }

      [['cb-begar', 'begAr'], ['cb-begcash', 'begCash'], ['cb-pcurr', 'pctCurr'], ['cb-pnext', 'pctNext']].forEach(function (pair) {
        document.getElementById(pair[0]).addEventListener('change', function () {
          var v = parseNumInput(document.getElementById(pair[0]).value);
          if (!Number.isFinite(v) || v < 0) return;
          cb[pair[1]] = v;
          b.editedBudget = true;
          updateCashBudgetSection();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      function bindTriple(id, key) {
        document.getElementById(id).addEventListener('change', function () {
          var parts = String(document.getElementById(id).value || '').trim().split(/[;\s]+/).map(parseNumInput);
          if (parts.length === 3 && parts.every(function (n) { return Number.isFinite(n) && n >= 0; })) {
            cb[key] = parts;
            b.editedBudget = true;
            calcCash();
            saveState(state, data);
            renderStatusStrip(state, data);
          }
        });
      }
      bindTriple('cb-sales', 'sales');
      bindTriple('cb-outs', 'outflows');

      calcCash();
    }

    function updateVarianceSection() {
      var vp = b.varParams;
      var inputsHost = document.getElementById('m4-var-inputs');
      inputsHost.innerHTML =
        '<div class="controls-grid-2">' +
          '<div class="field"><label for="vp-qp">План выпуска (Qп), ед.</label><input type="text" inputmode="decimal" class="num-inp" id="vp-qp" value="' + vp.qPlan + '"></div>' +
          '<div class="field"><label for="vp-qf">Факт выпуска (Qф), ед.</label><input type="text" inputmode="decimal" class="num-inp" id="vp-qf" value="' + vp.qFact + '"></div>' +
          '<div class="field"><label for="vp-up">План нормы (umп), кг/ед.</label><input type="text" inputmode="decimal" class="num-inp" id="vp-up" value="' + vp.umPlan + '"></div>' +
          '<div class="field"><label for="vp-uf">Факт нормы (umф), кг/ед.</label><input type="text" inputmode="decimal" class="num-inp" id="vp-uf" value="' + vp.umFact + '"></div>' +
          '<div class="field"><label for="vp-cp">План цены (cmп), ₽/кг</label><input type="text" inputmode="decimal" class="num-inp" id="vp-cp" value="' + vp.cmPlan + '"></div>' +
          '<div class="field"><label for="vp-cf">Факт цены (cmф), ₽/кг</label><input type="text" inputmode="decimal" class="num-inp" id="vp-cf" value="' + vp.cmFact + '"></div>' +
        '</div>' +
        '<div class="notice"><div>Правило знака (единый стандарт курса — Темы 5 и 7): отклонение рассчитывается как <strong>Факт − План</strong>. Знак <strong>(+)</strong> означает перерасход (неблагоприятное), знак <strong>(−)</strong> означает экономию (благоприятное).</div></div>';

      function calcVar() {
        var qp = Math.max(0, Number(vp.qPlan) || 0);
        var qf = Math.max(0, Number(vp.qFact) || 0);
        var up = Math.max(0, Number(vp.umPlan) || 0);
        var uf = Math.max(0, Number(vp.umFact) || 0);
        var cp = Math.max(0, Number(vp.cmPlan) || 0);
        var cf = Math.max(0, Number(vp.cmFact) || 0);

        var mcPlan = round2(qp * up * cp);
        var mcFlex = round2(qf * up * cp);
        var mcFact = round2(qf * uf * cf);

        // Unified Course Standard: Fact - Plan ((+) = overrun / unfavorable, (-) = saving / favorable)
        var dQ = round2((qf - qp) * up * cp);
        var dUm = round2(qf * (uf - up) * cp);
        var dCm = round2(qf * uf * (cf - cp));
        var dFlex = round2(mcFact - mcFlex);
        var dTotal = round2(mcFact - mcPlan);

        var maxAbs = Math.max(1, Math.abs(dQ), Math.abs(dUm), Math.abs(dCm), Math.abs(dFlex));
        function barHtml(val) {
          var w = Math.min(100, Math.round((Math.abs(val) / maxAbs) * 100));
          var col = val > 0 ? 'var(--cardinal)' : (val < 0 ? 'var(--owl)' : 'var(--lock)');
          return '<div class="var-bar-track"><div class="var-bar-fill" style="width:' + w + '%;background:' + col + '"></div></div>';
        }
        function varColor(val) {
          return val > 0 ? 'var(--cardinal-text)' : (val < 0 ? 'var(--ok)' : 'var(--ink)');
        }

        document.getElementById('m4-var-table').innerHTML =
          '<table><thead><tr><th>Показатель / Фактор (Факт − План)</th><th class="num">Сумма, ₽</th><th>Оценка</th></tr></thead><tbody>' +
          '<tr><td>Статический бюджет (Qп × umп × cmп)</td><td class="num">' + fmt(mcPlan, 0) + '</td><td>План</td></tr>' +
          '<tr><td>Гибкий бюджет (Qф × umп × cmп)</td><td class="num">' + fmt(mcFlex, 0) + '</td><td>Норма на Qф</td></tr>' +
          '<tr><td>Фактические затраты (Qф × umф × cmф)</td><td class="num">' + fmt(mcFact, 0) + '</td><td>Факт</td></tr>' +
          '<tr><td>ΔQ = (Qф − Qп)·umп·cmп' + barHtml(dQ) + '</td><td class="num" style="color:' + varColor(dQ) + '">' + fmtSigned(dQ, 0) + '</td><td>' + (dQ > 0 ? 'Рост базы выпуска' : (dQ < 0 ? 'Снижение выпуска' : 'Без сдвига Q')) + '</td></tr>' +
          '<tr><td>Δum = Qф·(umф − umп)·cmп' + barHtml(dUm) + '</td><td class="num" style="color:' + varColor(dUm) + '">' + fmtSigned(dUm, 0) + '</td><td>' + (dUm > 0 ? 'Перерасход норм' : (dUm < 0 ? 'Экономия норм' : 'По норме')) + '</td></tr>' +
          '<tr><td>Δcm = Qф·umф·(cmф − cmп)' + barHtml(dCm) + '</td><td class="num" style="color:' + varColor(dCm) + '">' + fmtSigned(dCm, 0) + '</td><td>' + (dCm > 0 ? 'Удорожание цены' : (dCm < 0 ? 'Экономия цены' : 'По плановой цене')) + '</td></tr>' +
          '<tr class="sum-row"><td>По гибкому бюджету (Δum + Δcm)</td><td class="num" style="color:' + varColor(dFlex) + '">' + fmtSigned(dFlex, 0) + '</td><td>' + (dFlex > 0 ? 'Перерасход цеха' : (dFlex < 0 ? 'Экономия цеха' : 'В ноль')) + '</td></tr>' +
          '<tr><td>Совокупное (ΔQ + Δum + Δcm)</td><td class="num" style="color:' + varColor(dTotal) + '"><strong>' + fmtSigned(dTotal, 0) + '</strong></td><td>Факт − Стат. план</td></tr>' +
          '</tbody></table>';

        var diagHtml = '';
        if (dCm < 0 && dUm > 0) {
          diagHtml = '<div class="notice bad"><div><strong>Диагноз: «Ложная экономия»!</strong> Закупщики сэкономили на цене сырья (' + fmtSigned(dCm, 0) + ' ₽), но более дешевый материал дал перерасход норм/брак в цехе (' + fmtSigned(dUm, 0) + ' ₽). ' +
            (dFlex > 0 ? 'Итог по гибкому бюджету — чистый перерасход ' + fmtSigned(dFlex, 0) + ' ₽!' : 'По расходам перекрылось, но проверьте качество выпуска.') + '</div></div>';
        } else if (dCm > 0 && dUm < 0) {
          diagHtml = '<div class="notice ok"><div><strong>Оправданное повышение качества:</strong> более дорогое сырье (' + fmtSigned(dCm, 0) + ' ₽) снизило удельный расход и брак (' + fmtSigned(dUm, 0) + ' ₽). Итог по гибкому бюджету: ' + fmtSigned(dFlex, 0) + ' ₽.</div></div>';
        } else if (dCm <= 0 && dUm <= 0) {
          diagHtml = '<div class="notice ok"><div><strong>Двойная экономия:</strong> выгодная закупка (' + fmtSigned(dCm, 0) + ' ₽) сочетается с экономией расхода в цехе (' + fmtSigned(dUm, 0) + ' ₽).</div></div>';
        } else {
          diagHtml = '<div class="notice warn"><div><strong>Двойной перерасход:</strong> выросли и закупочная цена (' + fmtSigned(dCm, 0) + ' ₽), и удельный расход материала (' + fmtSigned(dUm, 0) + ' ₽). Нужен аудит поставщиков и норм.</div></div>';
        }
        document.getElementById('m4-var-diagnosis').innerHTML = diagHtml;
      }

      [['vp-qp', 'qPlan'], ['vp-qf', 'qFact'], ['vp-up', 'umPlan'], ['vp-uf', 'umFact'], ['vp-cp', 'cmPlan'], ['vp-cf', 'cmFact']].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        el.addEventListener('input', function () {
          var v = parseNumInput(el.value);
          if (!Number.isFinite(v) || v < 0) return;
          vp[pair[1]] = v;
          b.testedVariance = true;
          calcVar();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      calcVar();
    }

    updateBudgetTable();
    updateCashBudgetSection();
    updateVarianceSection();
  }

  // --- Module 5 Renderer (Plan Schetov + Ceramic Case) ---
  function renderModule5(state, data, onUpdate) {
    var m5 = state.m5;
    var accounts = data.accounts;
    var sections = ['all'];
    accounts.forEach(function (a) {
      if (a.section && sections.indexOf(a.section) < 0) sections.push(a.section);
    });

    var typeHost = document.getElementById('m5-type-filters');
    typeHost.innerHTML = ['all', 'А', 'П', 'АП', 'Заб'].map(function (t) {
      return '<button type="button" class="filter-pill" data-type="' + t + '" aria-pressed="' + (m5.type === t ? 'true' : 'false') + '">' + (t === 'all' ? 'Все' : t) + '</button>';
    }).join('');
    typeHost.querySelectorAll('[data-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        m5.type = btn.getAttribute('data-type');
        m5.inspectedPlan = true;
        renderModule5(state, data, onUpdate);
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    var secHost = document.getElementById('m5-sec-filters');
    secHost.innerHTML = sections.map(function (sec) {
      var label = sec === 'all' ? 'Все разделы' : sec;
      return '<button type="button" class="filter-pill" data-sec="' + esc(sec) + '" aria-pressed="' + (m5.section === sec ? 'true' : 'false') + '">' + esc(label) + '</button>';
    }).join('');
    secHost.querySelectorAll('[data-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        m5.section = btn.getAttribute('data-sec');
        m5.inspectedPlan = true;
        renderModule5(state, data, onUpdate);
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    var searchInp = document.getElementById('m5-acct-search');
    if (searchInp.value !== m5.search) searchInp.value = m5.search;

    function drawAccountTable() {
      var q = String(m5.search || '').trim().toLowerCase().replace(/\u0451/g, 'е');
      var filtered = accounts.filter(function (a) {
        if (m5.type !== 'all' && a.type !== m5.type) return false;
        if (m5.section !== 'all' && a.section !== m5.section) return false;
        if (!q) return true;
        var hay = (a.code + ' ' + a.name + ' ' + (a.note || '') + ' ' + (a.trap || '')).toLowerCase().replace(/\u0451/g, 'е');
        return hay.indexOf(q) >= 0;
      });

      document.getElementById('m5-acct-table').innerHTML =
        '<table><thead><tr><th class="num">Счет</th><th>Наименование</th><th>Тип</th><th>Корреспонденции и суть</th><th>Ловушка на КР / экзамене</th></tr></thead><tbody>' +
        (filtered.length ? filtered.map(function (a) {
          var badgeCls = a.type === 'А' ? 'A' : (a.type === 'П' ? 'P' : (a.type === 'АП' ? 'AP' : 'Z'));
          var pairs = Array.isArray(a.pair) && a.pair.length ? 'Корр.: ' + a.pair.join(', ') + '. ' : '';
          return '<tr><td class="num"><strong>' + esc(a.code) + '</strong></td>' +
            '<td><strong>' + esc(a.name) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(a.section || '') + '</div></td>' +
            '<td><span class="acct-badge ' + badgeCls + '">' + esc(a.type) + '</span></td>' +
            '<td>' + esc(pairs + (a.note || '')) + '</td>' +
            '<td style="color:var(--cardinal-text)">' + esc(a.trap || '—') + '</td></tr>';
        }).join('') : '<tr><td colspan="5" style="color:var(--muted)">Счета по запросу не найдены.</td></tr>') +
        '</tbody></table>';
    }

    searchInp.oninput = function () {
      m5.search = searchInp.value;
      m5.inspectedPlan = true;
      drawAccountTable();
      saveState(state, data);
      renderStatusStrip(state, data);
    };
    drawAccountTable();

    // Ceramic Case
    var cData = data.ceramicCase;
    document.getElementById('m5-case-context').textContent = cData.context || DEFAULT_CASE.context;

    var ratioCats = ['all'];
    (cData.ratios || []).forEach(function (r) {
      if (r.cat && ratioCats.indexOf(r.cat) < 0) ratioCats.push(r.cat);
    });

    var rFilterHost = document.getElementById('m5-ratio-filters');
    rFilterHost.innerHTML = ratioCats.map(function (rc) {
      return '<button type="button" class="seg-btn" data-rcat="' + esc(rc) + '" aria-pressed="' + (m5.ratioCat === rc ? 'true' : 'false') + '">' + (rc === 'all' ? 'Все' : esc(rc)) + '</button>';
    }).join('');
    rFilterHost.querySelectorAll('[data-rcat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        m5.ratioCat = btn.getAttribute('data-rcat');
        m5.inspectedCase = true;
        renderModule5(state, data, onUpdate);
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    var filteredRatios = (cData.ratios || []).filter(function (r) {
      return m5.ratioCat === 'all' || !r.cat || r.cat === m5.ratioCat;
    });

    document.getElementById('m5-ratios-table').innerHTML =
      '<table><thead><tr><th>Коэффициент</th><th class="num">2021</th><th class="num">2022</th><th>Ориентир / ФНС</th><th>Статус</th><th>Интерпретация</th></tr></thead><tbody>' +
      filteredRatios.map(function (r) {
        var st = String(r.status || '');
        var isRisk = /риск|ниже|ухудш/i.test(st);
        var cls = isRisk ? 'bad' : 'ok';
        return '<tr><td><strong>' + esc(r.name) + '</strong></td>' +
          '<td class="num">' + esc(r.y2021) + '</td>' +
          '<td class="num"><strong>' + esc(r.y2022) + '</strong></td>' +
          '<td>' + esc(r.norm) + '</td>' +
          '<td><span class="eq-chip ' + cls + '"><span>' + esc(st) + '</span></span></td>' +
          '<td>' + esc(r.note) + '</td></tr>';
      }).join('') +
      '</tbody></table>';

    var strats = cData.strategies || DEFAULT_CASE.strategies;
    if (!m5.selectedStrategy && strats.length) m5.selectedStrategy = strats[0].id;

    var stratHost = document.getElementById('m5-strategy-list');
    stratHost.innerHTML = strats.map(function (s) {
      return '<button type="button" class="strategy-btn" data-strat="' + esc(s.id) + '" aria-pressed="' + (m5.selectedStrategy === s.id ? 'true' : 'false') + '">' +
        '<span>' + esc(s.name) + '</span>' +
        '</button>';
    }).join('');
    stratHost.querySelectorAll('[data-strat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        m5.selectedStrategy = btn.getAttribute('data-strat');
        m5.inspectedCase = true;
        renderModule5(state, data, onUpdate);
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    var activeStrat = strats.find(function (s) { return s.id === m5.selectedStrategy; }) || strats[0];
    document.getElementById('m5-strategy-detail').innerHTML = activeStrat
      ? '<div class="notice"><div><strong>' + esc(activeStrat.name) + '</strong><p style="margin:6px 0 4px"><strong>Плюсы:</strong> ' + esc(activeStrat.pros) + '</p><p style="margin:0 0 4px"><strong>Риски:</strong> ' + esc(activeStrat.cons) + '</p><p style="margin:0;color:var(--hse)"><strong>Вывод:</strong> ' + esc(activeStrat.verdict) + '</p></div></div>'
      : '';
  }

  // --- Status Strip & Tab Sync ---
  function syncSummaryPercent(state) {
    var pctEl = document.getElementById('sim-summary-pct');
    if (!pctEl) return;
    var overall = state.progressPct;
    if (window.FinuchShell && typeof window.FinuchShell.getProgress === 'function') {
      try {
        overall = window.FinuchShell.getProgress().overall;
      } catch (_) {}
    }
    pctEl.textContent = overall + '%';
  }

  function renderStatusStrip(state, data) {
    var status = computeAchievementsAndProgress(state, data);
    var pLbl = document.getElementById('sim-progress-label');
    var pFill = document.getElementById('sim-progress-fill');
    if (pLbl) pLbl.textContent = 'Прогресс: ' + state.progressPct + '%';
    if (pFill) pFill.style.width = state.progressPct + '%';
    syncSummaryPercent(state);

    var badgesRow = document.getElementById('sim-badges-row');
    if (badgesRow) {
      badgesRow.innerHTML = BADGE_DEFS.map(function (b) {
        var unlocked = state.badges.indexOf(b.id) >= 0;
        var tip = b.full || b.label;
        var icon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          (unlocked ? '<path d="M20 6L9 17l-5-5"/>' : '<circle cx="12" cy="12" r="8"/>') +
          '</svg>';
        if (b.mod) {
          return '<button type="button" class="sim-badge' + (unlocked ? ' unlocked' : '') + '" data-goto-mod="' + esc(b.mod) + '" title="' + esc(tip) + '">' +
            icon + '<span>' + esc(b.label) + '</span></button>';
        }
        return '<span class="sim-badge' + (unlocked ? ' unlocked' : '') + '" title="' + esc(tip) + '">' +
          icon + '<span>' + esc(b.label) + '</span></span>';
      }).join('');
    }

    var map = { m1: status.m1Done, m2: status.m2Done, m3: status.m3Done, m4: status.m4Done, m5: status.m5Done };
    document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
      var m = tab.getAttribute('data-module');
      tab.classList.toggle('done', Boolean(map[m]));
    });
  }

  function parseModuleHash() {
    var raw = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
    return ['m1', 'm2', 'm3', 'm4', 'm5'].indexOf(raw) >= 0 ? raw : null;
  }

  // --- Bootstrap ---
  function boot() {
    var data = getCourseData();
    var state = loadState(data);
    var initHash = parseModuleHash();
    if (initHash) state.activeModule = initHash;

    function syncTabs() {
      document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
        var m = tab.getAttribute('data-module');
        var active = m === state.activeModule;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        var panel = document.getElementById('panel-' + m);
        if (panel) panel.hidden = !active;
      });
    }

    function setActiveModule(mod, updateHash) {
      if (['m1', 'm2', 'm3', 'm4', 'm5'].indexOf(mod) < 0) return;
      state.activeModule = mod;
      syncTabs();
      saveState(state, data);
      if (updateHash !== false) {
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', '#' + mod);
          } else {
            window.location.hash = '#' + mod;
          }
        } catch (_) {}
      }
    }

    function syncVatButtons() {
      document.querySelectorAll('[data-vat]').forEach(function (btn) {
        var v = Number(btn.getAttribute('data-vat'));
        btn.setAttribute('aria-pressed', v === state.vatRate ? 'true' : 'false');
      });
    }

    window.__setSimCrow = function (mood, text, opts) {
      var slot = document.getElementById('sim-crow-wrap');
      if (slot && window.FinuchCrow) {
        slot.innerHTML = window.FinuchCrow.bubble(mood || 'thinking', text || 'Заноси проводки «Вектор-Про», проверь ОФР/Баланс, П/С/Н, CVP и БДДС!', 38, opts || { facing: 'right' });
      }
    };

    function refreshAll() {
      saveState(state, data);
      renderStatusStrip(state, data);
      syncTabs();
      syncVatButtons();
      renderModule1(state, data, refreshAll);
      renderModule2(state, data, refreshAll);
      renderModule3(state, data, refreshAll);
      renderModule4(state, data, refreshAll);
      renderModule5(state, data, refreshAll);
    }

    // Module switching (tabs + status pills + URL hash)
    document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setActiveModule(tab.getAttribute('data-module'), true);
      });
    });

    var badgesHost = document.getElementById('sim-badges-row');
    if (badgesHost) {
      badgesHost.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-goto-mod]') : null;
        if (btn) {
          setActiveModule(btn.getAttribute('data-goto-mod'), true);
        }
      });
    }

    window.addEventListener('hashchange', function () {
      var nextMod = parseModuleHash();
      if (nextMod && nextMod !== state.activeModule) {
        setActiveModule(nextMod, false);
      }
    });

    // Summary drawer toggle on < 1360px
    function setSummaryOpen(open) {
      var isOpen = Boolean(open) && window.innerWidth < 1360;
      document.body.classList.toggle('sim-aside-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      var sumBtn = document.getElementById('sim-summary-toggle');
      var bd = document.getElementById('sim-aside-backdrop');
      var cl = document.getElementById('sim-aside-close');
      if (sumBtn) sumBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (bd) bd.hidden = !isOpen;
      if (cl) cl.hidden = !isOpen;
      if (isOpen && window.FinuchShell && typeof window.FinuchShell.refreshProgress === 'function') {
        window.FinuchShell.refreshProgress();
      }
    }

    var summaryBtn = document.getElementById('sim-summary-toggle');
    var summaryBackdrop = document.getElementById('sim-aside-backdrop');
    var summaryClose = document.getElementById('sim-aside-close');
    if (summaryBtn) {
      if (!document.getElementById('fsh-aside')) {
        summaryBtn.hidden = true;
      } else {
        summaryBtn.addEventListener('click', function () {
          setSummaryOpen(!document.body.classList.contains('sim-aside-open'));
        });
      }
    }
    if (summaryBackdrop) summaryBackdrop.addEventListener('click', function () { setSummaryOpen(false); });
    if (summaryClose) summaryClose.addEventListener('click', function () { setSummaryOpen(false); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('sim-aside-open')) {
        setSummaryOpen(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1360 && document.body.classList.contains('sim-aside-open')) {
        setSummaryOpen(false);
      }
    });
    window.addEventListener('finuch:progress', function () {
      syncSummaryPercent(state);
    });

    // VAT switch
    document.querySelectorAll('[data-vat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextVat = Number(btn.getAttribute('data-vat'));
        if (nextVat !== state.vatRate) {
          state.vatRate = nextVat;
          state.vatSwitched = true;
          refreshAll();
        }
      });
    });

    // Module 1 quick actions
    document.getElementById('m1-autofill-btn').addEventListener('click', function () {
      data.operations.forEach(function (op) {
        state.m1.posted[op.id] = {
          dt: op.dt,
          kt: op.kt,
          subDt: op.subDt || '',
          subKt: op.subKt || '',
          amount: expectedAmountForOp(op, state.vatRate),
          impact: normImpact(op.impact)
        };
      });
      state.m1.autofilled = true;
      refreshAll();
      if (typeof window.__setSimCrow === 'function') window.__setSimCrow('happy', 'Все 11 операций цикла «Вектор-Про» проведены! ОСВ и Баланс сошлись.');
      if (window.FinuchFX) window.FinuchFX.burst(document.getElementById('m1-autofill-btn'), 14);
    });

    document.getElementById('m1-reset-btn').addEventListener('click', function () {
      state.m1.posted = {};
      state.m1.currentStep = 0;
      state.m1.autofilled = false;
      m1Xray = null;
      refreshAll();
    });

    // Module 2 check all & reset (spoiler-safe: only checks filled rows)
    document.getElementById('m2-check-all').addEventListener('click', function () {
      var cols = ['rev', 'exp', 'profit', 'assets', 'liab', 'equity'];
      var anyComplete = false;
      data.errorMatrix.forEach(function (c) {
        var ans = state.m2.answers[c.id] || {};
        var okCols = cols.every(function (k) { return ans[k] === 'П' || ans[k] === 'С' || ans[k] === 'Н'; });
        if (okCols) {
          state.m2.checked[c.id] = true;
          anyComplete = true;
        }
      });
      state.m2.warnMsg = anyComplete
        ? ''
        : 'Заполните хотя бы один кейс полностью (все 6 столбцов П / С / Н), чтобы проверить матрицу без подсказок.';
      refreshAll();
      if (anyComplete) {
        if (typeof window.__setSimCrow === 'function') window.__setSimCrow('happy', 'Матрица П/С/Н проверена! Посмотри подсветку и тождество ΔА = ΔОб + ΔКап.');
        if (window.FinuchFX) window.FinuchFX.burst(document.getElementById('m2-check-all'), 12);
      } else if (typeof window.__setSimCrow === 'function') {
        window.__setSimCrow('oops', 'Заполни все 6 столбцов П / С / Н хотя бы в одной строке.');
      }
    });

    document.getElementById('m2-reset-btn').addEventListener('click', function () {
      state.m2.answers = {};
      state.m2.checked = {};
      state.m2.warnMsg = '';
      refreshAll();
    });

    // Module 3 presets (strictly from FINUCH_M2.cvpPresets)
    document.querySelectorAll('[data-cvp-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-cvp-preset');
        var presets = data.cvpPresets || DEFAULT_SIMULATOR.cvpPresets;
        var preset = presets[p] || presets.base;
        if (preset) {
          state.m3.price = Number(preset.price);
          state.m3.vcUnit = Number(preset.vcUnit);
          state.m3.fc = Number(preset.fc);
          state.m3.volume = Number(preset.volume);
          state.m3.targetProfit = Number(preset.targetProfit);
        }
        state.m3.soldUnits = state.m3.volume;
        state.m3.exploredCvp = true;
        refreshAll();
      });
    });

    document.getElementById('m3-sync-cvp-btn').addEventListener('click', function () {
      state.m3.soldUnits = Math.max(0, Number(state.m3.volume) || 0);
      state.m3.fixedOpr = Math.max(0, Number(state.m3.fc) || 0);
      state.m3.exploredCosting = true;
      refreshAll();
    });

    document.getElementById('m3-bot-reset').addEventListener('click', function () {
      state.m3.bottleneck = {
        capHours: 1000,
        fc: 250000,
        aMp: 1200,
        aHours: 4,
        aDemand: 200,
        bMp: 900,
        bHours: 2,
        bDemand: 300
      };
      state.m3.exploredCosting = true;
      refreshAll();
    });

    // Module 4 reset, cash budget presets & variance presets
    document.getElementById('m4-reset-budget').addEventListener('click', function () {
      var defBud = data.budgetDefaults || DEFAULT_SIMULATOR.budgetDefaults;
      state.m4.qSales = (defBud.salesUnits || [8000, 12000, 10000, 15000]).slice();
      state.m4.price = Number(defBud.price) || 7000;
      state.m4.endStockPct = Number(defBud.endStockPct) || 15;
      state.m4.matPerUnit = Number(defBud.matPerUnit) || 4;
      state.m4.matEndPct = Number(defBud.matEndPct) || 25;
      state.m4.matCost = Number(defBud.matCost) || 130;
      refreshAll();
    });

    document.querySelectorAll('[data-cash-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cp = btn.getAttribute('data-cash-preset');
        if (cp === 'bad_debt') {
          state.m4.cashBudget = {
            begCash: 80,
            begAr: 200,
            sales: [1000, 1100, 1200],
            outflows: [950, 1120, 1250],
            pctCurr: 60,
            pctNext: 35
          };
        } else {
          state.m4.cashBudget = {
            begCash: 120,
            begAr: 500,
            sales: [985, 1341, 1262.5],
            outflows: [1050, 1180, 1350],
            pctCurr: 67,
            pctNext: 33
          };
        }
        state.m4.editedBudget = true;
        refreshAll();
      });
    });

    document.querySelectorAll('[data-var-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vp = btn.getAttribute('data-var-preset');
        if (vp === 'false_economy') {
          state.m4.varParams = { qPlan: 1100, qFact: 1150, umPlan: 2.4, umFact: 2.5, cmPlan: 130, cmFact: 125 };
        } else if (vp === 'quality_upgrade') {
          state.m4.varParams = { qPlan: 1100, qFact: 1150, umPlan: 2.4, umFact: 2.1, cmPlan: 130, cmFact: 140 };
        } else {
          state.m4.varParams = { qPlan: 1100, qFact: 1050, umPlan: 2.4, umFact: 2.7, cmPlan: 130, cmFact: 142 };
        }
        state.m4.testedVariance = true;
        refreshAll();
      });
    });

    refreshAll();
    if (typeof window.__setSimCrow === 'function') {
      var doneAllOps = Object.keys(state.m1.posted || {}).length >= (data.operations ? data.operations.length : 11);
      window.__setSimCrow(
        doneAllOps ? 'happy' : 'thinking',
        doneAllOps
          ? 'Цикл «Вектор-Про» собран! Проверь баланс и перейди к Матрице П/С/Н или CVP.'
          : 'Заноси проводки «Вектор-Про», проверь ОФР/Баланс, Матрицу П/С/Н, CVP и БДДС!',
        { facing: 'right' }
      );
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

(function () {
  'use strict';

  var STORAGE_KEY = 'finuch-v2';
  var THEME_KEY = 'finuch-theme';

  // --- Built-in resilient defaults (used if course_m2.js hasn't loaded or lacks fields) ---
  var DEFAULT_ACCOUNTS = [
    { code: '01', name: 'Основные средства', section: 'I. Внеоборотные активы', type: 'А', pair: ['08', '02', '91'], note: 'Первоначальная (или переоцененная) стоимость ОС (ФСБУ 6/2020).', trap: 'Проценты по обычным кредитам в ПС не включаются.' },
    { code: '02', name: 'Амортизация основных средств', section: 'I. Внеоборотные активы', type: 'П', pair: ['20', '25', '26', '44', '01'], note: 'Контрактивный пассивный счет: в балансе вычитается из сч. 01.', trap: 'При временном простое амортизация не останавливается (только при консервации >3 мес. и то по ПС/СПИ).' },
    { code: '04', name: 'Нематериальные активы', section: 'I. Внеоборотные активы', type: 'А', pair: ['08', '05', '91'], note: 'Исключительные права, лицензии, ПО (ФСБУ 14/2022).', trap: 'Деловая репутация (гудвилл), созданная самой компанией, не признается.' },
    { code: '05', name: 'Амортизация НМА', section: 'I. Внеоборотные активы', type: 'П', pair: ['20', '26', '44', '04'], note: 'Контрактивный счет к сч. 04.', trap: 'По НМА с неопределенным СПИ амортизация не начисляется.' },
    { code: '08', name: 'Вложения во внеоборотные активы', section: 'I. Внеоборотные активы', type: 'А', pair: ['60', '76', '01', '04'], note: 'Калькуляционный счет формирования ПС до ввода объекта в эксплуатацию.', trap: 'Входной НДС (если возмещаемый) идет на 19, а не на 08.' },
    { code: '10', name: 'Материалы', section: 'II. Производственные запасы', type: 'А', pair: ['60', '19', '20', '26'], note: 'Сырье, материалы, топливо, тара по ФСБУ 5/2019.', trap: 'Оценка при отпуске: ФИФО, средневзвешенная или по единице.' },
    { code: '14', name: 'Резервы под снижение стоимости материальных ценностей', section: 'II. Производственные запасы', type: 'П', pair: ['91'], note: 'Отражает обесценение запасов до чистой стоимости продажи (ЧСП).', trap: 'В балансе вычитается из стоимости запасов (нетто-оценка).' },
    { code: '19', name: 'НДС по приобретенным ценностям', section: 'II. Производственные запасы', type: 'А', pair: ['60', '68'], note: 'Входной НДС от поставщиков до принятия к вычету.', trap: 'Чтобы выделить НДС из суммы с НДС: × 22/122 (или × 20/120 для архивных задач).' },
    { code: '20', name: 'Основное производство', section: 'III. Затраты на производство', type: 'А', pair: ['10', '70', '69', '02', '43'], note: 'Прямые производственные затраты; остаток по Дт — НЗП.', trap: 'Коммерческие и управленческие расходы не включаются в производственную с/с на сч. 20.' },
    { code: '23', name: 'Вспомогательные производства', section: 'III. Затраты на производство', type: 'А', pair: ['10', '70', '20', '25'], note: 'Ремонтный цех, котельная, транспорт подразделения.', trap: 'Закрывается на основное производство и ОПР.' },
    { code: '25', name: 'Общепроизводственные расходы', section: 'III. Затраты на производство', type: 'А', pair: ['02', '10', '70', '20'], note: 'Цеховые косвенные расходы (аренда цеха, амортизация станков).', trap: 'Ежемесячно полностью распределяются на сч. 20 по выбранной базе (трудочасы, машино-часы).' },
    { code: '26', name: 'Общехозяйственные расходы', section: 'III. Затраты на производство', type: 'А', pair: ['70', '69', '60', '90'], note: 'Расходы заводоуправления, бухгалтерии, офиса.', trap: 'По ФСБУ 5/2019 управленческие расходы списываются сразу в Дт 90 (расходы периода), а не на 20!' },
    { code: '41', name: 'Товары', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['60', '90'], note: 'Товары, приобретенные специально для перепродажи.', trap: 'В торговле для перепродажи — 41, для собственного производства — 10, собственная продукция — 43.' },
    { code: '43', name: 'Готовая продукция', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['20', '90'], note: 'Продукция собственного производства, прошедшая ОТК и сданная на склад.', trap: 'Списывается в Дт 90.02 в момент перехода права собственности покупателю.' },
    { code: '44', name: 'Расходы на продажу', section: 'IV. Готовая продукция и товары', type: 'А', pair: ['60', '70', '90'], note: 'Коммерческие расходы: реклама, доставка до покупателя, упаковка.', trap: 'В ОФР отражаются отдельной строкой «Коммерческие расходы».' },
    { code: '50', name: 'Касса', section: 'V. Денежные средства', type: 'А', pair: ['51', '71', '62'], note: 'Наличные денежные средства и денежные документы.', trap: 'Не путать кассовый метод учета с самим счетом 50 «Касса».' },
    { code: '51', name: 'Расчетные счета', section: 'V. Денежные средства', type: 'А', pair: ['62', '60', '66', '70', '68'], note: 'Безналичные рублевые средства на счетах в банках.', trap: 'Получение кредита Дт 51 Кт 66 — это приток ДС (финансовый поток ОДДС), но НЕ доход в ОФР!' },
    { code: '58', name: 'Финансовые вложения', section: 'V. Денежные средства', type: 'А', pair: ['51', '76', '91'], note: 'Выданные процентные займы, облигации, акции других компаний.', trap: 'Беспроцентные выданные займы не являются финансовыми вложениями (идут на сч. 76).' },
    { code: '59', name: 'Резервы под обесценение финансовых вложений', section: 'V. Денежные средства', type: 'П', pair: ['91'], note: 'Контрактивный счет для оценки некотируемых ФВ.', trap: 'Уменьшает строку ФВ в балансе.' },
    { code: '60', name: 'Расчеты с поставщиками и подрядчиками', section: 'VI. Расчеты', type: 'АП', pair: ['10', '41', '51', '19'], note: 'Кт — кредиторская задолженность за поставки; Дт — выданные авансы.', trap: 'В балансе Дт и Кт сальдо не сворачиваются (развернутое сальдо: авансы выданные в Активе, КЗ в Пассиве).' },
    { code: '62', name: 'Расчеты с покупателями и заказчиками', section: 'VI. Расчеты', type: 'АП', pair: ['90', '51', '63'], note: 'Дт — дебиторская задолженность; Кт — полученные авансы.', trap: 'Полученный аванс (Дт 51 Кт 62.02) — это обязательство, а не выручка!' },
    { code: '63', name: 'Резервы по сомнительным долгам', section: 'VI. Расчеты', type: 'П', pair: ['91'], note: 'Контрактивный счет к дебиторской задолженности.', trap: 'Формирование резерва: Дт 91 Кт 63. В балансе ДЗ показывается за вычетом резерва.' },
    { code: '66', name: 'Расчеты по краткосрочным кредитам и займам', section: 'VI. Расчеты', type: 'П', pair: ['51', '91'], note: 'Кредиты и займы сроком до 12 месяцев и проценты по ним.', trap: 'Если до погашения долгосрочного кредита (сч. 67) осталось <= 12 мес., в балансе он переносится в краткосрочные.' },
    { code: '67', name: 'Расчеты по долгосрочным кредитам и займам', section: 'VI. Расчеты', type: 'П', pair: ['51', '91'], note: 'Кредиты и займы со сроком погашения более 12 месяцев.', trap: 'Начисление процентов отражается в прочих расходах (Дт 91.02 Кт 67), а не в момент уплаты!' },
    { code: '68', name: 'Расчеты по налогам и сборам', section: 'VI. Расчеты', type: 'АП', pair: ['19', '90', '70', '99', '51'], note: 'НДС, налог на прибыль, НДФЛ, налог на имущество.', trap: 'НДФЛ (13%/15%) удерживается из зарплаты (Дт 70 Кт 68), а не за счет расходов компании.' },
    { code: '69', name: 'Расчеты по социальному страхованию и обеспечению', section: 'VI. Расчеты', type: 'П', pair: ['20', '26', '44', '51'], note: 'Страховые взносы (единый тариф 30% в пределах базы).', trap: 'Взносы начисляются сверх ЗП за счет затрат компании (Дт 20/26 Кт 69), а не удерживаются из ЗП!' },
    { code: '70', name: 'Расчеты с персоналом по оплате труда', section: 'VI. Расчеты', type: 'П', pair: ['20', '26', '44', '68', '76', '51'], note: 'Начисленная ЗП (Кт), удержания и выплата (Дт).', trap: 'По ст. 138 ТК и 229-ФЗ лимит удержаний после НДФЛ — обычно 50% (для алиментов до 70%), очередность алиментов 1-я!' },
    { code: '71', name: 'Расчеты с подотчетными лицами', section: 'VI. Расчеты', type: 'АП', pair: ['50', '51', '10', '26'], note: 'Авансы на командировки и хознужды.', trap: 'Затраты признаются только после утверждения авансового отчета.' },
    { code: '75', name: 'Расчеты с учредителями', section: 'VI. Расчеты', type: 'АП', pair: ['80', '84', '51'], note: 'Вклады в УК (Дт 75 Кт 80) и начисление дивидендов (Дт 84 Кт 75).', trap: 'Дивиденды уменьшают нераспределенную прибыль (84), они не являются расходом в ОФР!' },
    { code: '76', name: 'Расчеты с разными дебиторами и кредиторами', section: 'VI. Расчеты', type: 'АП', pair: ['51', '70', '91'], note: 'Страхование, претензии, алименты, аренда, прочие контрагенты.', trap: 'Удержание алиментов: Дт 70 Кт 76.' },
    { code: '80', name: 'Уставный капитал', section: 'VII. Капитал', type: 'П', pair: ['75', '83'], note: 'Зафиксированный в уставе номинальный капитал.', trap: 'Увеличение или уменьшение сч. 80 требует регистрации изменений в уставе.' },
    { code: '82', name: 'Резервный капитал', section: 'VII. Капитал', type: 'П', pair: ['84'], note: 'Создается за счет отчислений из чистой прибыли (Дт 84 Кт 82).', trap: 'Не путать Резервный капитал (сч. 82, капитал) с оценочными обязательствами (сч. 96, обязательства)!' },
    { code: '83', name: 'Добавочный капитал', section: 'VII. Капитал', type: 'П', pair: ['75', '01'], note: 'Эмиссионный доход (цена размещения > номинала) и дооценка ОС.', trap: 'Дооценка ОС идет на 83, а не в прибыль!' },
    { code: '84', name: 'Нераспределенная прибыль (непокрытый убыток)', section: 'VII. Капитал', type: 'АП', pair: ['99', '75', '82'], note: 'Накопленная за все годы прибыль за вычетом дивидендов и отчислений в РК.', trap: 'НП_к = НП_н + ЧП − Дивиденды − Отчисления в РК.' },
    { code: '90', name: 'Продажи', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['62', '43', '68', '99'], note: 'Сопоставление выручки (Кт 90.01) с с/с (Дт 90.02), НДС (Дт 90.03) и УР/КР (Дт 90.07/08).', trap: 'На конец года все субсчета закрываются, сальдо сч. 90 на 01.01 равно 0.' },
    { code: '91', name: 'Прочие доходы и расходы', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['51', '66', '63', '99'], note: 'Проценты к получению/уплате, курсовые разницы, продажа ОС, резервы, штрафы.', trap: 'Аренда, не являющаяся основным видом деятельности, отражается на 91.' },
    { code: '96', name: 'Резервы предстоящих расходов (оценочные обязательства)', section: 'VIII. Финансовые результаты', type: 'П', pair: ['20', '26', '70'], note: 'Оценочные обязательства по ФСБУ / ПБУ 8/2010 (отпуска, гарантийный ремонт).', trap: 'Признается расходом (Дт 20/26 Кт 96) и обязательством в Пассиве, а не капиталом!' },
    { code: '97', name: 'Расходы будущих периодов', section: 'VIII. Финансовые результаты', type: 'А', pair: ['60', '20', '26'], note: 'Оплаченные расходы, относящиеся к будущим отчетным периодам (лицензии, страховки).', trap: 'Нельзя списать всю годовую подписку/страховку сразу в текущий расход — исказится прибыль и активы.' },
    { code: '99', name: 'Прибыли и убытки', section: 'VIII. Финансовые результаты', type: 'АП', pair: ['90', '91', '68', '84'], note: 'Аккумулирует сальдо 90 и 91 + начисление налога на прибыль; 31.12 закрывается на 84.', trap: 'Кт 99 > Дт 99 означает прибыль, Дт 99 > Кт 99 — убыток.' },
    { code: '001', name: 'Арендованные основные средства', section: 'Забалансовые счета', type: 'Заб', pair: [], note: 'Учет ОС, полученных в краткосрочную аренду без права перехода собственности (при исключениях ФСБУ 25/2018).', trap: 'Забалансовые счета ведутся по простой записи (без двойной записи) и не входят в валюту баланса!' },
    { code: '002', name: 'ТМЦ, принятые на ответственное хранение', section: 'Забалансовые счета', type: 'Заб', pair: [], note: 'Чужие товары или забракованные ценности, не принадлежащие компании.', trap: 'Никогда не включаются в строку «Запасы» баланса.' },
    { code: '004', name: 'Товары, принятые на комиссию', section: 'Забалансовые счета', type: 'Заб', pair: [], note: 'Учет у комиссионера без перехода права собственности.', trap: 'Учет по цене договора комиссии.' }
  ];

  var DEFAULT_SIMULATOR = {
    companyName: 'ООО «КерамикПром»',
    openingBalances: { '01': 800, '02': 160, '51': 1200, '80': 1400, '84': 440 },
    operations: [
      {
        id: 'op1',
        title: 'Поступление сырья от поставщика (без НДС)',
        desc: 'Оприходовано сырье на склад от поставщика по накладной на сумму 500 тыс. руб. (без НДС).',
        amount: 500,
        vatMode: 'none',
        dt: '10',
        kt: '60',
        impact: 'A+P+',
        explanation: 'На складе увеличились материалы (Актив, Дт 10), одновременно возникла задолженность перед поставщиком (Обязательство, Кт 60). Тип влияния: А+П+.'
      },
      {
        id: 'op2',
        title: 'Отражение входного НДС по полученному сырью',
        desc: 'Поставщик предъявил счет-фактуру на НДС сверх стоимости 500 тыс. руб. по действующей ставке.',
        amount: 110,
        baseNet: 500,
        vatMode: 'add',
        dt: '19',
        kt: '60',
        impact: 'A+P+',
        explanation: 'Входной НДС отражается на активном счете 19 (Дт 19) и увеличивает долг поставщику (Кт 60): 500 × ставка%. Тип: А+П+.'
      },
      {
        id: 'op3',
        title: 'Оплата поставщику с расчетного счета',
        desc: 'Перечислена полная оплата поставщику за сырье вместе с НДС с расчетного счета.',
        amount: 610,
        baseNet: 500,
        vatMode: 'gross_from_net',
        dt: '60',
        kt: '51',
        impact: 'A-P-',
        explanation: 'Погашается долг поставщику (Пассив уменьшается: Дт 60), деньги уходят с расчетного счета (Актив уменьшается: Кт 51). Тип: А−П−.'
      },
      {
        id: 'op4',
        title: 'Отпуск сырья в основное производство',
        desc: 'Со склада передано в цех сырье на 350 тыс. руб. для изготовления партии изделий.',
        amount: 350,
        vatMode: 'none',
        dt: '20',
        kt: '10',
        impact: 'A+A-',
        explanation: 'Затраты в незавершенном производстве растут (Дт 20), остаток материалов на складе снижается (Кт 10). Структура активов меняется без изменения валюты баланса: А+А−.'
      },
      {
        id: 'op5',
        title: 'Начисление заработной платы производственным рабочим',
        desc: 'Начислена сдельная оплата труда рабочим основного цеха за изготовление партии на 250 тыс. руб.',
        amount: 250,
        vatMode: 'none',
        dt: '20',
        kt: '70',
        impact: 'A+P+',
        explanation: 'Труд формирует себестоимость в незавершенном производстве (Дт 20, Актив +), одновременно возникает обязательство перед персоналом (Кт 70, Пассив +). Тип: А+П+.'
      },
      {
        id: 'op6',
        title: 'Выпуск готовой продукции на склад',
        desc: 'Вся партия изделий (350 + 250 = 600 тыс. руб.) прошла контроль качества и оприходована на склад.',
        amount: 600,
        vatMode: 'none',
        dt: '43',
        kt: '20',
        impact: 'A+A-',
        explanation: 'Стоимость переходит из незавершенного производства (Кт 20) в готовую продукцию (Дт 43). Оба счета активные: А+А−.'
      },
      {
        id: 'op7',
        title: 'Списание себестоимости проданной продукции',
        desc: 'Партия готовой продукции полностью отгружена покупателю; списана фактическая себестоимость 600 тыс. руб.',
        amount: 600,
        vatMode: 'none',
        dt: '90',
        kt: '43',
        impact: 'A-P-',
        explanation: 'Списывается готовая продукция со склада (Кт 43, Актив −) в расходы от продаж (Дт 90, уменьшает финансовый результат/капитал, Пассив −). Тип: А−П−.'
      },
      {
        id: 'op8',
        title: 'Признание выручки от реализации (без НДС)',
        desc: 'Покупателю выставлен акт и накладная; право собственности перешло, признана выручка 900 тыс. руб.',
        amount: 900,
        vatMode: 'none',
        dt: '62',
        kt: '90',
        impact: 'A+P+',
        explanation: 'Возникает дебиторская задолженность покупателя (Дт 62, Актив +) и признается выручка (Кт 90, увеличивает прибыль/капитал, Пассив +). Тип: А+П+.'
      }
    ],
    errorMatrix: [
      {
        id: 'err1',
        title: 'Аванс покупателя (600 тыс.) признан как выручка',
        desc: 'Получена предоплата от покупателя на р/с, но отгрузка еще не состоялась. Бухгалтер сделал Дт 51 Кт 90 вместо Дт 51 Кт 62.02.',
        expected: { rev: 'П', exp: 'Н', profit: 'П', assets: 'Н', liab: 'С', equity: 'П' },
        explanation: 'Выручка не должна признаваться до отгрузки -> Доходы (П), Прибыль (П), Капитал (П). Обязательство по поставке (аванс Кт 62.02) не отражено -> Обязательства (С). Активы (51) отражены верно (Н). Проверка: ΔА(0) = ΔО(−600) + ΔК(+600).'
      },
      {
        id: 'err2',
        title: 'Годовая аренда (300 тыс.) полностью списана в 1-м месяце',
        desc: 'Оплачена аренда вперед за будущие периоды, но бухгалтер сразу отнес всю сумму в Дт 26 вместо сч. 97 (РБП).',
        expected: { rev: 'Н', exp: 'П', profit: 'С', assets: 'С', liab: 'Н', equity: 'С' },
        explanation: 'Расходы текущего периода завышены (П) -> Прибыль (С) -> Капитал (С). При этом в Активах не отражен РБП/аванс выданный -> Активы (С). Проверка: ΔА(−) = ΔО(0) + ΔК(−).'
      },
      {
        id: 'err3',
        title: 'Остановлена амортизация ОС (40 тыс.) при временном простое',
        desc: 'Цех простаивал 2 недели из-за паузы в заказах, и бухгалтер решил не начислять амортизацию за месяц (ФСБУ 6/2020).',
        expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'П', liab: 'Н', equity: 'П' },
        explanation: 'По ФСБУ 6/2020 амортизация при временном простое продолжается. Ее неначисление занижает Расходы (С), завышает Прибыль (П) и Капитал (П), а также не уменьшает остаточную стоимость ОС через сч. 02 -> Активы (П).'
      },
      {
        id: 'err4',
        title: 'Забыли создать резерв на оплату отпусков (120 тыс.)',
        desc: 'Не начислено оценочное обязательство по отпускам (Дт 20/26 Кт 96).',
        expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'Н', liab: 'С', equity: 'П' },
        explanation: 'Расходы занижены (С) -> Прибыль завышена (П) -> Капитал завышен (П). Не признано оценочное обязательство по сч. 96 -> Обязательства (С). Активы не затронуты (Н).'
      },
      {
        id: 'err5',
        title: 'Полученный банковский кредит (500 тыс.) отражен как прочий доход',
        desc: 'Вместо Дт 51 Кт 66 бухгалтер отразил поступление кредита проводкой Дт 51 Кт 91.',
        expected: { rev: 'П', exp: 'Н', profit: 'П', assets: 'Н', liab: 'С', equity: 'П' },
        explanation: 'Кредит — это не доход, а обязательство! Ошибка завысила Доходы (П), Прибыль (П) и Капитал (П), при этом долг банку не попал в баланс -> Обязательства (С). Деньги на 51 счете верны -> Активы (Н).'
      },
      {
        id: 'err6',
        title: 'Не проведена уценка залежавшихся товаров (80 тыс.) до ЧСП',
        desc: 'Рыночная цена товаров упала ниже себестоимости на 80 тыс., но резерв (Дт 91 Кт 14) не сформирован.',
        expected: { rev: 'Н', exp: 'С', profit: 'П', assets: 'П', liab: 'Н', equity: 'П' },
        explanation: 'По ФСБУ 5/2019 запасы оцениваются по наименьшей из с/с и ЧСП. Отсутствие уценки занижает Расходы (С), завышает Прибыль (П), Капитал (П) и балансовую стоимость запасов -> Активы (П).'
      }
    ],
    cvpDefaults: {
      price: 1200,
      vcUnit: 720,
      fc: 240000,
      volume: 700,
      targetProfit: 120000,
      prodUnits: 850,
      soldUnits: 700,
      fixedOpr: 170000
    },
    budgetDefaults: {
      quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
      salesUnits: [1000, 1200, 1500, 1300],
      price: 800,
      endStockPct: 20,
      matPerUnit: 2.5,
      matEndPct: 10,
      matCost: 120,
      begFgQ1: 200,
      endFgQ4: 260,
      begMatQ1: 250,
      endMatQ4: 300,
      variance: { qPlan: 1000, qFact: 1100, umPlan: 2.5, umFact: 2.9, cmPlan: 120, cmFact: 108 }
    }
  };

  var DEFAULT_CASE = {
    title: 'ООО «Академия Керамики» (холдинг «Клэйтрэйд»)',
    context: 'Сравнение показателей 2021–2022 гг. против среднеотраслевых ориентиров ФНС (ОКВЭД 46.90) и выбор стратегии развития с учетом налоговых режимов (ОСНО, УСН и образовательная льгота НДС/прибыль 0%).',
    ratios: [
      { cat: 'Ликвидность', name: 'Коэффициент текущей ликвидности (Ктл)', y2021: 1.18, y2022: 1.42, norm: '≥ 1.50 (ФНС 1.35)', status: 'Улучшение', note: 'Оборотные активы покрывают краткосрочные обязательства, но буфер запаса прочности ниже идеала.' },
      { cat: 'Ликвидность', name: 'Коэффициент быстрой ликвидности (Кбл)', y2021: 0.54, y2022: 0.68, norm: '0.70–1.00', status: 'Риск', note: 'Высокая доля медленнореализуемых запасов (глина, глазурь, готовая керамика) снижает мгновенную платежеспособность.' },
      { cat: 'Ликвидность', name: 'Коэффициент абсолютной ликвидности (Кал)', y2021: 0.11, y2022: 0.18, norm: '≥ 0.20', status: 'Вблизи нормы', note: 'Денежная подушка выросла, но при кассовом разрыве госконтрактов (Ворлдскиллс) нужен платежный календарь.' },
      { cat: 'Рентабельность', name: 'Рентабельность продаж (ROS, %)', y2021: 6.4, y2022: 9.2, norm: 'ФНС 5.8%', status: 'Норма', note: 'Выше среднеотраслевой за счет высокой маржинальности образовательных программ и мастер-классов.' },
      { cat: 'Рентабельность', name: 'Рентабельность активов (ROA, %)', y2021: 8.1, y2022: 12.6, norm: 'ФНС 7.4%', status: 'Норма', note: 'Эффективное использование печей и учебного оборудования.' },
      { cat: 'Рентабельность', name: 'Рентабельность собственного капитала (ROE, %)', y2021: 24.5, y2022: 31.8, norm: '> депозита / WACC', status: 'Норма', note: 'Высокий ROE поддерживается эффектом финансового рычага и льготным налогообложением в контуре УСН/образования.' },
      { cat: 'Финустойчивость', name: 'Коэффициент автономии (СК / Валюта баланса)', y2021: 0.33, y2022: 0.40, norm: '≥ 0.50', status: 'Риск', note: 'Зависимость от заемного финансирования и авансов/кредиторки снижается, но еще ниже целевых 0.50.' },
      { cat: 'Финустойчивость', name: 'Финансовый рычаг (ЗК / СК)', y2021: 2.03, y2022: 1.50, norm: '≤ 1.00–1.50', status: 'Улучшение', note: 'Снижение долговой нагрузки делает бизнес устойчивее к росту ключевой ставки.' }
    ],
    strategies: [
      {
        id: 'mass',
        name: '1. Массовое производство керамики',
        pros: 'Эффект масштаба, снижение условно-постоянных затрат на 1 единицу, рост загрузки печей.',
        cons: 'Потеря ремесленной уникальности, риск утраты права на УСН при превышении лимитов выручки и переход на ОСНО/НДС, рост потребности в оборотном капитале.',
        verdict: 'Умеренный риск: подходит только при наличии подтвержденных оптовых контрактов и контроле порога УСН.'
      },
      {
        id: 'kids',
        name: '2. Дошкольная и образовательная керамика',
        pros: 'Применение образовательной лицензии и налоговой льготы (0% налог на прибыль / без НДС), высокая маржинальность (ROS), лояльная база.',
        cons: 'Сезонность спроса (учебный год), жесткие требования к безопасности материалов и сертификации.',
        verdict: 'Рекомендуемый вектор: максимально защищает маржу и снижает налоговую нагрузку группы.'
      },
      {
        id: 'hub',
        name: '3. Интернет-хаб для мастеров и Ворлдскиллс',
        pros: 'Агентская/комиссионная модель с низким объемом собственных запасов (улучшает Кбл и оборачиваемость), госконтракты.',
        cons: 'Длинные отсрочки платежей по госконтрактам (риск кассовых разрывов), затраты на IT-платформу.',
        verdict: 'Сильное дополнение: требует строгого БДДС и графика инкассации дебиторской задолженности.'
      },
      {
        id: 'statusquo',
        name: '4. Статус-кво (сохранение текущего масштаба)',
        pros: 'Нулевые инвестиционные риски, предсказуемый денежный поток.',
        cons: 'Стагнация доли рынка, инфляция затрат съедает рентабельность при фиксированных тарифах.',
        verdict: 'Базовый сценарий удержания, проигрывает по темпу роста стоимости бизнеса.'
      }
    ]
  };

  var BADGE_DEFS = [
    { id: 'cycle-master', label: 'Цикл закрыт' },
    { id: 'error-hunter', label: 'Детектор П/С/Н' },
    { id: 'cvp-strategist', label: 'CVP-аналитик' },
    { id: 'budget-architect', label: 'Бюджет-мастер' },
    { id: 'case-expert', label: 'Знаток №94н' },
    { id: 'vat-pro', label: 'НДС 22% / 20%' }
  ];

  // --- Helpers ---
  function round2(n) {
    var x = Number(n);
    if (!Number.isFinite(x)) return 0;
    return Math.round(x * 100) / 100;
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
    var sim = m2.simulator || {};
    var ops = Array.isArray(sim.operations) && sim.operations.length ? sim.operations : DEFAULT_SIMULATOR.operations;
    var opening = sim.openingBalances && typeof sim.openingBalances === 'object' ? sim.openingBalances : DEFAULT_SIMULATOR.openingBalances;
    var errMatrix = Array.isArray(sim.errorMatrix) && sim.errorMatrix.length ? sim.errorMatrix : DEFAULT_SIMULATOR.errorMatrix;
    var cvpDef = sim.cvpDefaults || DEFAULT_SIMULATOR.cvpDefaults;
    var budDef = sim.budgetDefaults || DEFAULT_SIMULATOR.budgetDefaults;
    var caseData = m2.ceramicCase || DEFAULT_CASE;

    return {
      companyName: sim.companyName || DEFAULT_SIMULATOR.companyName,
      openingBalances: opening,
      operations: ops,
      errorMatrix: errMatrix,
      cvpDefaults: cvpDef,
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
      version: 2,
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
        price: Number(cvp.price) || 1200,
        vcUnit: Number(cvp.vcUnit) || 720,
        fc: Number(cvp.fc) || 240000,
        volume: Number(cvp.volume) || 700,
        targetProfit: Number(cvp.targetProfit) || 120000,
        prodUnits: Number(cvp.prodUnits) || (Number(cvp.volume) || 700) + (Number(cvp.absorptionStockDelta) || 150),
        soldUnits: Number(cvp.soldUnits) || (Number(cvp.volume) || 700),
        fixedOpr: Number(cvp.fixedOpr) || 170000,
        abcMassQty: 1000,
        abcSmallQty: 100,
        abcSetupsMass: 2,
        abcSetupsSmall: 10,
        exploredCvp: false,
        exploredCosting: false
      },
      m4: {
        qSales: Array.isArray(bud.salesUnits) && bud.salesUnits.length === 4 ? bud.salesUnits.slice() : [1000, 1200, 1500, 1300],
        price: Number(bud.price) || 800,
        endStockPct: Number(bud.endStockPct) || 20,
        matPerUnit: Number(bud.matPerUnit) || 2.5,
        matEndPct: Number(bud.matEndPct) || 10,
        matCost: Number(bud.matCost) || 120,
        begFgQ1: Number(bud.begFgQ1) || 200,
        endFgQ4: Number(bud.endFgQ4) || 260,
        begMatQ1: Number(bud.begMatQ1) || 250,
        endMatQ4: Number(bud.endMatQ4) || 300,
        editedBudget: false,
        varParams: {
          qPlan: Number(varDef.qPlan) || 1000,
          qFact: Number(varDef.qFact) || 1100,
          umPlan: Number(varDef.umPlan) || 2.5,
          umFact: Number(varDef.umFact) || 2.9,
          cmPlan: Number(varDef.cmPlan) || 120,
          cmFact: Number(varDef.cmFact) || 108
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
      return {
        version: 2,
        vatRate: parsed.vatRate === 20 ? 20 : 22,
        activeModule: ['m1', 'm2', 'm3', 'm4', 'm5'].indexOf(parsed.activeModule) >= 0 ? parsed.activeModule : 'm1',
        vatSwitched: Boolean(parsed.vatSwitched),
        m1: Object.assign({}, def.m1, parsed.m1 || {}),
        m2: Object.assign({}, def.m2, parsed.m2 || {}),
        m3: Object.assign({}, def.m3, parsed.m3 || {}),
        m4: Object.assign({}, def.m4, parsed.m4 || {}),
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
    } catch (_) {
      // ignore quota errors
    }
    return status;
  }

  // --- Theme & Shell coordination ---
  function initThemeAndShell() {
    var root = document.documentElement;
    var btn = document.getElementById('sim-theme-toggle');
    var lbl = document.getElementById('sim-theme-label');

    function currentResolvedTheme() {
      var explicit = root.getAttribute('data-theme');
      if (explicit === 'dark' || explicit === 'light') return explicit;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function applyTheme(t) {
      root.setAttribute('data-theme', t);
      try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
      if (lbl) lbl.textContent = t === 'dark' ? 'Светлая' : 'Тёмная';
    }

    try {
      var savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        root.setAttribute('data-theme', savedTheme);
      }
    } catch (_) {}

    if (lbl) lbl.textContent = currentResolvedTheme() === 'dark' ? 'Светлая' : 'Тёмная';

    if (btn) {
      btn.addEventListener('click', function () {
        applyTheme(currentResolvedTheme() === 'dark' ? 'light' : 'dark');
      });
    }

    // Hide fallback top nav only if shell.js mounted its own unified nav
    setTimeout(function () {
      var fallback = document.getElementById('sim-fallback-nav');
      if (!fallback) return;
      var otherNavs = document.querySelectorAll('header:not(#sim-fallback-nav), nav.shell-nav, .finuch-nav, [data-shell-nav]');
      if (otherNavs.length > 0) {
        fallback.hidden = true;
      }
    }, 60);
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
      // Assume course_m2 amount at 22% if baseGross wasn't specified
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
      dtAcc.dtItems.push({ idx: idx + 1, amt: amt, counter: entry.kt });
      ktAcc.turnKt = round2(ktAcc.turnKt + amt);
      ktAcc.ktItems.push({ idx: idx + 1, amt: amt, counter: entry.dt });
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
    // Net credit-minus-debit for 90, 91, 99 yields Period Financial Result
    var rev = 0;
    var costSales = 0;
    var adminComm = 0;
    var otherInc = 0;
    var otherExp = 0;
    var tax = 0;

    // Inspect posted entries for OFR breakdown
    data.operations.forEach(function (op) {
      var p = state.m1.posted[op.id];
      if (!p) return;
      var amt = expectedAmountForOp(op, state.vatRate);
      var dtB = baseCode(p.dt);
      var ktB = baseCode(p.kt);
      if (ktB === '90') rev = round2(rev + amt);
      if (dtB === '90') {
        if (ktB === '26' || ktB === '44') adminComm = round2(adminComm + amt);
        else costSales = round2(costSales + amt);
      }
      if (ktB === '91') otherInc = round2(otherInc + amt);
      if (dtB === '91') otherExp = round2(otherExp + amt);
      if (dtB === '99' && ktB === '68') tax = round2(tax + amt);
    });

    // Also include any direct 26/44 debit turns if not closed to 90 yet? Wait: keep strict ledger balance!
    // Unclosed 90/91/99 net balance:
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

    // Balance sheet buckets ensuring exact A = P identity across all touched accounts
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

    ledger.rows.forEach(function (r) {
      var b = baseCode(r.code);
      if (b === '90' || b === '91' || b === '99') return; // rolled into plNet in Equity
      var netDt = round2(r.cbDt - r.cbKt); // >0 asset, <0 liability/contra-asset

      if (b === '01' || b === '02' || b === '04' || b === '05' || b === '08' || b === '58' || b === '59') {
        nonCurrent = round2(nonCurrent + netDt);
      } else if (b === '10' || b === '14' || b === '20' || b === '23' || b === '25' || b === '41' || b === '43') {
        inventory = round2(inventory + netDt);
      } else if (b === '19') {
        vatInput = round2(vatInput + netDt);
      } else if (b === '50' || b === '51' || b === '52' || b === '55') {
        cash = round2(cash + netDt);
      } else if (b === '80' || b === '82' || b === '83') {
        equityCapital = round2(equityCapital - netDt);
      } else if (b === '84') {
        retainedPrior = round2(retainedPrior - netDt);
      } else if (b === '67') {
        longTermLiab = round2(longTermLiab - netDt);
      } else if (b === '68' || b === '69' || b === '70') {
        if (netDt > 0) receivables = round2(receivables + netDt);
        else taxAndSocial = round2(taxAndSocial - netDt);
      } else if (b === '60' || b === '62' || b === '63' || b === '71' || b === '75' || b === '76') {
        if (netDt > 0) receivables = round2(receivables + netDt);
        else payables = round2(payables - netDt);
      } else if (b === '66' || b === '96' || b === '98') {
        otherLiab = round2(otherLiab - netDt);
      } else {
        if (netDt >= 0) otherAssets = round2(otherAssets + netDt);
        else otherLiab = round2(otherLiab - netDt);
      }
    });

    var totalAssets = round2(nonCurrent + inventory + vatInput + receivables + cash + otherAssets);
    var totalPassives = round2(equityCapital + retainedPrior + plNet + longTermLiab + payables + taxAndSocial + otherLiab);

    return {
      ofr: {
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
        assets: [
          { label: 'I. Внеоборотные активы (01 − 02, 04, 08, 58)', val: nonCurrent },
          { label: 'II. Запасы и НЗП (10, 20, 41, 43)', val: inventory },
          { label: 'II. НДС по приобретенным ценностям (19)', val: vatInput },
          { label: 'II. Дебиторская задолженность (62, авансы 60 Дт)', val: receivables },
          { label: 'II. Денежные средства (50, 51)', val: cash }
        ].concat(otherAssets !== 0 ? [{ label: 'II. Прочие оборотные активы (26, 44, 97)', val: otherAssets }] : []),
        passives: [
          { label: 'III. Уставный / добавочный / резервный капитал (80, 82, 83)', val: equityCapital },
          { label: 'III. Нераспределенная прибыль прошлых лет (84)', val: retainedPrior },
          { label: 'III. Финансовый результат отчетного периода (90, 91, 99)', val: plNet },
          { label: 'IV. Долгосрочные обязательства (67)', val: longTermLiab },
          { label: 'V. Кредиторская задолженность поставщикам и по авансам (60, 62 Кт, 76)', val: payables },
          { label: 'V. Расчеты по оплате труда, налогам и взносам (68, 69, 70)', val: taxAndSocial }
        ].concat(otherLiab !== 0 ? [{ label: 'V. Прочие краткосрочные обязательства и резервы (66, 96)', val: otherLiab }] : []),
        totalAssets: totalAssets,
        totalPassives: totalPassives
      }
    };
  }

  // --- Module 1 Renderer ---
  function renderModule1(state, data, onUpdate) {
    var ops = data.operations;
    var stepIdx = Math.min(Math.max(0, state.m1.currentStep), ops.length - 1);
    var curOp = ops[stepIdx];

    var compDesc = document.getElementById('m1-company-desc');
    if (compDesc) {
      compDesc.textContent = data.companyName + ': отразите 8 хозяйственных операций за месяц (Тема 4 + План счетов №94н). Ставка НДС (' + state.vatRate + '%) и начальные остатки автоматически пересчитывают Т-счета, ОСВ, Баланс и ОФР.';
    }

    var strip = document.getElementById('m1-ops-strip');
    strip.innerHTML = ops.map(function (op, i) {
      var isDone = Boolean(state.m1.posted[op.id]);
      var isCur = i === stepIdx;
      var cls = 'op-pill' + (isCur ? ' current' : '') + (isDone ? ' done' : '');
      return '<button type="button" class="' + cls + '" data-op-idx="' + i + '">' +
        '<span>Шаг ' + (i + 1) + '</span>' +
        (isDone ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>' : '') +
        '</button>';
    }).join('');

    strip.querySelectorAll('[data-op-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.m1.currentStep = Number(btn.getAttribute('data-op-idx'));
        onUpdate();
      });
    });

    // Build account select options (exclude off-balance 001..011 from double entry)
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
      '<div style="display:grid;gap:14px;padding:16px;border-radius:12px;background:var(--calc)">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
          '<div>' +
            '<h3>Операция ' + (stepIdx + 1) + ' из ' + ops.length + ': ' + esc(curOp.title) + '</h3>' +
            '<p style="margin:6px 0 0;color:var(--ink);max-width:72ch">' + esc(displayDesc) + '</p>' +
          '</div>' +
          (postedEntry
            ? '<span class="eq-chip ok">Проведено</span>'
            : '<span class="eq-chip">Ожидает проводки</span>') +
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
            '<input type="number" id="m1-amt" min="0" step="0.01" placeholder="Например: ' + expectedAmt + '">' +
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
          '<button type="button" class="btn btn-sm" id="m1-hint-btn">Подсказка по счетам</button>' +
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
      amtInp.value = expectedAmt;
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
      fb.innerHTML = '<div class="notice ok"><strong>Проводка отражена:</strong> Дт ' + esc(postedEntry.dt) + ' Кт ' + esc(postedEntry.kt) + ' на ' + fmt(expectedAmt) + ' тыс. руб. ' + esc(curOp.explanation) + '</div>';
    }

    document.getElementById('m1-hint-btn').addEventListener('click', function () {
      var dtInfo = getAccountInfo(curOp.dt, data);
      var ktInfo = getAccountInfo(curOp.kt, data);
      fb.innerHTML = '<div class="notice warn"><strong>Подсказка:</strong> посмотрите счета <b>' + esc(dtInfo.code) + '</b> («' + esc(dtInfo.name) + '», тип ' + esc(dtInfo.type) + ') и <b>' + esc(ktInfo.code) + '</b> («' + esc(ktInfo.name) + '», тип ' + esc(ktInfo.type) + '). ' +
        (curOp.vatMode && curOp.vatMode !== 'none' ? 'Не забудьте ставку НДС ' + state.vatRate + '%.' : '') + '</div>';
    });

    var nextBtn = document.getElementById('m1-next-op');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.m1.currentStep = Math.min(ops.length - 1, stepIdx + 1);
        onUpdate();
      });
    }

    document.getElementById('m1-submit-op').addEventListener('click', function () {
      var dt = dtSel.value;
      var kt = ktSel.value;
      var rawAmt = Number(String(amtInp.value).replace(',', '.'));

      if (!dt || !kt) {
        fb.innerHTML = '<div class="notice bad"><strong>Выберите оба счета:</strong> укажите и Дебет, и Кредит проводки.</div>';
        return;
      }
      if (dt === kt) {
        fb.innerHTML = '<div class="notice bad"><strong>Ошибка двойной записи (Дт = Кт):</strong> нельзя указать один и тот же счет ' + esc(dt) + ' одновременно по дебету и кредиту.</div>';
        return;
      }
      if (!Number.isFinite(rawAmt) || rawAmt <= 0) {
        fb.innerHTML = '<div class="notice bad"><strong>Некорректная сумма:</strong> введите положительное число в тыс. руб. (без букв и NaN).</div>';
        return;
      }
      if (!selectedImp) {
        fb.innerHTML = '<div class="notice bad"><strong>Укажите тип влияния на баланс:</strong> выберите один из 4 вариантов (А+А−, П+П−, А+П+, А−П−).</div>';
        return;
      }

      var errs = [];
      if (baseCode(dt) !== baseCode(curOp.dt) && dt !== curOp.dt) {
        if (baseCode(dt) === baseCode(curOp.kt) && baseCode(kt) === baseCode(curOp.dt)) {
          errs.push('Счета Дт и Кт перепутаны местами: вспомните правило увеличения/уменьшения активных и пассивных счетов.');
        } else {
          errs.push('Неверный счет по Дебету (выбран ' + dt + '). Проверьте экономический смысл операции.');
        }
      }
      if (baseCode(kt) !== baseCode(curOp.kt) && kt !== curOp.kt) {
        errs.push('Неверный счет по Кредиту (выбран ' + kt + ').');
      }
      if (Math.abs(rawAmt - expectedAmt) > 0.5) {
        errs.push('Сумма отличается от расчетной (' + fmt(rawAmt) + ' вместо ' + fmt(expectedAmt) + ' тыс. руб.).' +
          (curOp.vatMode && curOp.vatMode !== 'none' ? ' Проверьте расчет НДС при ставке ' + state.vatRate + '%.' : ''));
      }
      if (normImpact(selectedImp) !== normImpact(curOp.impact)) {
        errs.push('Неверный тип влияния на баланс (выбран ' + formatImpactLabel(selectedImp) + '). Оцените, растут или снижаются Активы и Пассивы.');
      }

      if (errs.length > 0) {
        fb.innerHTML = '<div class="notice bad"><div><strong>Есть неточности:</strong><ul style="margin:6px 0 0;padding-left:18px">' +
          errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
          '</ul></div></div>';
        return;
      }

      state.m1.posted[curOp.id] = {
        dt: curOp.dt,
        kt: curOp.kt,
        amount: expectedAmt,
        impact: normImpact(curOp.impact)
      };
      onUpdate();
    });

    // Render T-accounts, ОСВ, Balance Sheet, OFR, Journal
    var ledger = buildLedger(state, data);
    var stmts = buildFinancialStatements(ledger, state, data);

    // 3 ОСВ Equalities
    var eq1 = Math.abs(ledger.totals.obDt - ledger.totals.obKt) < 0.05;
    var eq2 = Math.abs(ledger.totals.turnDt - ledger.totals.turnKt) < 0.05;
    var eq3 = Math.abs(ledger.totals.cbDt - ledger.totals.cbKt) < 0.05;
    document.getElementById('m1-osv-checks').innerHTML =
      '<span class="eq-chip ' + (eq1 ? 'ok' : 'bad') + '">1. ΣСн Дт = ΣСн Кт (' + fmt(ledger.totals.obDt) + ')</span>' +
      '<span class="eq-chip ' + (eq2 ? 'ok' : 'bad') + '">2. ΣОб Дт = ΣОб Кт (' + fmt(ledger.totals.turnDt) + ')</span>' +
      '<span class="eq-chip ' + (eq3 ? 'ok' : 'bad') + '">3. ΣСк Дт = ΣСк Кт (' + fmt(ledger.totals.cbDt) + ')</span>';

    // T-accounts
    document.getElementById('m1-t-accounts').innerHTML = ledger.rows.map(function (r) {
      var badgeCls = r.type === 'А' ? 'A' : (r.type === 'П' ? 'P' : 'AP');
      var dtHtml = (r.obDt ? '<div class="t-line"><span>Сн</span><span>' + fmt(r.obDt) + '</span></div>' : '') +
        r.dtItems.map(function (it) { return '<div class="t-line"><span>#' + it.idx + ' (Кт ' + esc(it.counter) + ')</span><span>' + fmt(it.amt) + '</span></div>'; }).join('');
      var ktHtml = (r.obKt ? '<div class="t-line"><span>Сн</span><span>' + fmt(r.obKt) + '</span></div>' : '') +
        r.ktItems.map(function (it) { return '<div class="t-line"><span>#' + it.idx + ' (Дт ' + esc(it.counter) + ')</span><span>' + fmt(it.amt) + '</span></div>'; }).join('');

      return '<div class="t-acc">' +
        '<div class="t-acc-head"><span>Сч. ' + esc(r.code) + ' · ' + esc(r.name.slice(0, 20)) + (r.name.length > 20 ? '…' : '') + '</span><span class="acct-badge ' + badgeCls + '">' + esc(r.type) + '</span></div>' +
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
        return '<tr><td class="num"><strong>' + esc(r.code) + '</strong></td><td>' + esc(r.name) + '</td>' +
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
      '<span class="eq-chip ' + (bsOk ? 'ok' : 'bad') + '">Активы (' + fmt(stmts.bs.totalAssets) + ') = Пассивы (' + fmt(stmts.bs.totalPassives) + ')</span>';

    // Balance table
    var maxRows = Math.max(stmts.bs.assets.length, stmts.bs.passives.length);
    var bsRowsHtml = '';
    for (var ri = 0; ri < maxRows; ri++) {
      var ar = stmts.bs.assets[ri];
      var pr = stmts.bs.passives[ri];
      bsRowsHtml += '<tr>' +
        '<td>' + (ar ? esc(ar.label) : '') + '</td>' +
        '<td class="num">' + (ar ? fmt(ar.val) : '') + '</td>' +
        '<td>' + (pr ? esc(pr.label) : '') + '</td>' +
        '<td class="num">' + (pr ? fmt(pr.val) : '') + '</td>' +
        '</tr>';
    }
    document.getElementById('m1-balance-table').innerHTML =
      '<table><thead><tr><th>Актив</th><th class="num">Сумма</th><th>Пассив</th><th class="num">Сумма</th></tr></thead><tbody>' +
      bsRowsHtml +
      '<tr class="sum-row"><td>БАЛАНС (Активы)</td><td class="num">' + fmt(stmts.bs.totalAssets) + '</td><td>БАЛАНС (Пассивы)</td><td class="num">' + fmt(stmts.bs.totalPassives) + '</td></tr>' +
      '</tbody></table>';

    // OFR table
    var o = stmts.ofr;
    document.getElementById('m1-ofr-table').innerHTML =
      '<table><thead><tr><th>Показатель ОФР</th><th class="num">Значение</th></tr></thead><tbody>' +
      '<tr><td>Выручка (сч. 90 Кт)</td><td class="num">' + fmt(o.rev) + '</td></tr>' +
      '<tr><td>Себестоимость продаж (сч. 90 Дт)</td><td class="num">' + (o.costSales ? '(' + fmt(o.costSales) + ')' : '0') + '</td></tr>' +
      '<tr><td><strong>Валовая прибыль (убыток)</strong></td><td class="num"><strong>' + fmt(o.grossProfit) + '</strong></td></tr>' +
      '<tr><td>Коммерческие и управленческие расходы</td><td class="num">' + (o.adminComm ? '(' + fmt(o.adminComm) + ')' : '0') + '</td></tr>' +
      '<tr><td><strong>Прибыль (убыток) от продаж</strong></td><td class="num"><strong>' + fmt(o.salesProfit) + '</strong></td></tr>' +
      '<tr><td>Прочие доходы / (расходы) (сч. 91)</td><td class="num">' + fmt(round2(o.otherInc - o.otherExp)) + '</td></tr>' +
      '<tr><td>Налог на прибыль</td><td class="num">' + (o.tax ? '(' + fmt(o.tax) + ')' : '0') + '</td></tr>' +
      '<tr class="sum-row"><td>Чистая прибыль (убыток)</td><td class="num">' + fmt(o.netProfit) + '</td></tr>' +
      '</tbody></table>';

    // Journal table
    var postedRows = ops.map(function (op, i) {
      var p = state.m1.posted[op.id];
      if (!p) return null;
      return '<tr><td class="num">' + (i + 1) + '</td><td>' + esc(op.title) + '</td><td class="num">' + esc(p.dt) + '</td><td class="num">' + esc(p.kt) + '</td><td class="num">' + fmt(expectedAmountForOp(op, state.vatRate)) + '</td><td class="num">' + esc(formatImpactLabel(p.impact)) + '</td></tr>';
    }).filter(Boolean).join('');

    document.getElementById('m1-journal-table').innerHTML =
      '<table><thead><tr><th class="num">№</th><th>Операция</th><th class="num">Дт</th><th class="num">Кт</th><th class="num">Сумма</th><th class="num">Тип</th></tr></thead><tbody>' +
      (postedRows || '<tr><td colspan="6" style="color:var(--muted)">Пока не проведено ни одной операции. Начните с Шага 1 или нажмите «Демо: провести весь месяц».</td></tr>') +
      '</tbody></table>';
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

    var correctCases = 0;
    var rowsHtml = cases.map(function (c) {
      var ans = state.m2.answers[c.id] || {};
      var isChecked = Boolean(state.m2.checked[c.id]);
      var allRight = isChecked && cols.every(function (col) { return ans[col.key] === c.expected[col.key]; });
      if (allRight) correctCases++;

      var cells = cols.map(function (col) {
        var cur = ans[col.key] || '';
        var cellCls = '';
        if (isChecked) {
          cellCls = cur === c.expected[col.key] ? 'psn-cell-ok' : 'psn-cell-bad';
        }
        return '<td class="' + cellCls + '" style="text-align:center">' +
          '<div class="psn-group" role="group" aria-label="' + esc(c.title) + ' — ' + col.label + '">' +
          ['П', 'С', 'Н'].map(function (v) {
            return '<button type="button" class="psn-btn" data-case="' + esc(c.id) + '" data-col="' + col.key + '" data-val="' + v + '" aria-pressed="' + (cur === v ? 'true' : 'false') + '">' + v + '</button>';
          }).join('') +
          '</div></td>';
      }).join('');

      return '<tr>' +
        '<td style="min-width:230px"><strong>' + esc(c.title) + '</strong><div style="font-size:0.8rem;color:var(--muted);margin-top:3px">' + esc(c.desc) + '</div></td>' +
        cells +
        '<td style="white-space:nowrap"><button type="button" class="btn btn-sm" data-check-case="' + esc(c.id) + '">' + (allRight ? 'Верно' : 'Проверить') + '</button></td>' +
        '</tr>';
    }).join('');

    document.getElementById('m2-score-label').textContent = correctCases + ' / ' + cases.length + ' кейсов верно';
    document.getElementById('m2-matrix-wrap').innerHTML =
      '<table><thead><tr><th>Ошибка учета</th>' +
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
        onUpdate();
      });
    });

    document.getElementById('m2-matrix-wrap').querySelectorAll('[data-check-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-check-case');
        state.m2.checked[cid] = true;
        onUpdate();
      });
    });

    var explHtml = cases.filter(function (c) { return state.m2.checked[c.id]; }).map(function (c) {
      var ans = state.m2.answers[c.id] || {};
      var ok = cols.every(function (col) { return ans[col.key] === c.expected[col.key]; });
      return '<div class="notice ' + (ok ? 'ok' : 'bad') + '"><div><strong>' + esc(c.title) + ': ' + (ok ? 'все 6 столбцов верны!' : 'есть расхождения.') + '</strong> ' + esc(c.explanation) + '</div></div>';
    }).join('');
    document.getElementById('m2-explanations').innerHTML = explHtml;
  }

  // --- Module 3 Renderer (CVP + Costing) ---
  function renderModule3(state, data, onUpdate) {
    var m3 = state.m3;
    var slidersDef = [
      { key: 'price', label: 'Цена (P), руб./ед.', min: 200, max: 3000, step: 20 },
      { key: 'vcUnit', label: 'Переменные затраты (VCуд), руб./ед.', min: 100, max: 2500, step: 20 },
      { key: 'fc', label: 'Постоянные затраты (FC), руб.', min: 20000, max: 800000, step: 10000 },
      { key: 'volume', label: 'Объем продаж (Q), ед.', min: 50, max: 2000, step: 10 },
      { key: 'targetProfit', label: 'Целевая прибыль (OP), руб.', min: 0, max: 600000, step: 10000 }
    ];

    var slidersHost = document.getElementById('m3-sliders');
    slidersHost.innerHTML = slidersDef.map(function (s) {
      var val = Number(m3[s.key]) || 0;
      return '<div class="slider-item">' +
        '<div class="slider-head"><label for="cvp-r-' + s.key + '">' + s.label + '</label><output class="num" id="cvp-o-' + s.key + '">' + fmt(val, 0) + '</output></div>' +
        '<input type="range" id="cvp-r-' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + val + '">' +
        '</div>';
    }).join('');

    function updateCvpVisuals() {
      var P = Number(m3.price) || 0;
      var VC = Number(m3.vcUnit) || 0;
      var FC = Number(m3.fc) || 0;
      var Q = Number(m3.volume) || 0;
      var OP = Number(m3.targetProfit) || 0;

      var mpUnit = P - VC;
      var mpRatio = P > 0 ? mpUnit / P : 0;
      var bepQ = mpUnit > 0 ? FC / mpUnit : Infinity;
      var bepRev = mpUnit > 0 ? bepQ * P : Infinity;
      var targetQ = mpUnit > 0 ? (FC + OP) / mpUnit : Infinity;
      var ebit = Q * mpUnit - FC;
      var marginSafetyUnits = Number.isFinite(bepQ) ? Q - bepQ : -Q;
      var marginSafetyPct = (Q > 0 && Number.isFinite(bepQ)) ? ((Q - bepQ) / Q) * 100 : 0;
      var dol = ebit > 0 ? (Q * mpUnit) / ebit : null;

      document.getElementById('m3-kpis').innerHTML =
        '<div class="kpi-cell"><span>Марж. прибыль / ед.</span><strong>' + fmt(mpUnit, 0) + ' ₽</strong></div>' +
        '<div class="kpi-cell"><span>Коэфф. МП (CMR)</span><strong>' + fmt(mpRatio * 100, 1) + '%</strong></div>' +
        '<div class="kpi-cell"><span>Точка безубыточности</span><strong>' + (Number.isFinite(bepQ) ? fmt(bepQ, 1) + ' ед.' : 'Недостижима') + '</strong></div>' +
        '<div class="kpi-cell"><span>Выручка в ТБ</span><strong>' + (Number.isFinite(bepRev) ? fmt(bepRev, 0) + ' ₽' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Запас прочности</span><strong>' + (Number.isFinite(bepQ) ? fmt(marginSafetyPct, 1) + '% (' + fmt(marginSafetyUnits, 0) + ' ед.)' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Операционная прибыль</span><strong style="color:' + (ebit >= 0 ? 'var(--pos)' : 'var(--neg)') + '">' + fmt(ebit, 0) + ' ₽</strong></div>' +
        '<div class="kpi-cell"><span>Объем для цели OP</span><strong>' + (Number.isFinite(targetQ) ? fmt(targetQ, 0) + ' ед.' : '—') + '</strong></div>' +
        '<div class="kpi-cell"><span>Опер. рычаг (DOL)</span><strong>' + (dol !== null ? fmt(dol, 2) + '×' : 'Убыток') + '</strong></div>';

      var alertHost = document.getElementById('m3-cvp-alert');
      if (mpUnit <= 0) {
        alertHost.innerHTML = '<div class="notice bad"><strong>Маржинальная прибыль ≤ 0:</strong> каждая проданная единица не покрывает даже собственные переменные затраты. Точка безубыточности не существует — поднимите цену или снизьте VCуд.</div>';
      } else if (Q < bepQ) {
        alertHost.innerHTML = '<div class="notice warn"><strong>Зона убытков:</strong> текущий объем (' + fmt(Q, 0) + ' ед.) ниже точки безубыточности (' + fmt(bepQ, 1) + ' ед.) на ' + fmt(bepQ - Q, 0) + ' ед.</div>';
      } else {
        alertHost.innerHTML = '';
      }

      // SVG Break-even Chart
      var W = 680, H = 330, padL = 74, padR = 26, padT = 24, padB = 42;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;
      var qMax = Math.max(Q * 1.35, Number.isFinite(bepQ) ? bepQ * 1.6 : 1000, 500);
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
        // Loss polygon (from 0 to BEP)
        zoneHtml += '<polygon points="' + x0 + ',' + sy(0) + ' ' + x0 + ',' + yFc + ' ' + bx + ',' + by + '" fill="var(--neg)" opacity="0.11"/>';
        // Safety margin / profit zone between BEP and Q if Q > bepQ
        if (Q > bepQ) {
          zoneHtml += '<polygon points="' + bx + ',' + by + ' ' + xCur + ',' + sy(P * Q) + ' ' + xCur + ',' + sy(FC + VC * Q) + '" fill="var(--pos)" opacity="0.16"/>';
          zoneHtml += '<rect x="' + bx + '" y="' + padT + '" width="' + Math.max(0, xCur - bx) + '" height="' + plotH + '" fill="var(--pos)" opacity="0.06"/>';
        }
      }

      var bepDotHtml = '';
      if (Number.isFinite(bepQ) && bepQ >= 0 && bepQ <= qMax) {
        var bpx = sx(bepQ), bpy = sy(bepRev);
        bepDotHtml =
          '<line x1="' + bpx + '" y1="' + bpy + '" x2="' + bpx + '" y2="' + sy(0) + '" stroke="var(--accent)" stroke-dasharray="4 4" stroke-width="1.4"/>' +
          '<circle cx="' + bpx + '" cy="' + bpy + '" r="6" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/>' +
          '<text x="' + Math.min(bpx + 8, W - 120) + '" y="' + Math.max(bpy - 10, 20) + '" fill="var(--accent)" font-size="11.5" font-weight="800">ТБ: ' + fmt(bepQ, 0) + ' ед.</text>';
      }

      var yTicks = [0, 0.25, 0.5, 0.75, 1].map(function (t) {
        var v = yMax * t;
        var yy = sy(v);
        return '<line x1="' + padL + '" y1="' + yy + '" x2="' + xEnd + '" y2="' + yy + '" stroke="var(--line)" stroke-width="1"/>' +
          '<text x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end" fill="var(--muted)" font-size="10.5" font-family="var(--f-mono)">' + fmt(v / 1000, 0) + 'к</text>';
      }).join('');

      var xTicks = [0, 0.25, 0.5, 0.75, 1].map(function (t) {
        var qv = qMax * t;
        var xx = sx(qv);
        return '<text x="' + xx + '" y="' + (H - 18) + '" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--f-mono)">' + fmt(qv, 0) + '</text>';
      }).join('');

      document.getElementById('m3-svg-host').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="График точки безубыточности CVP">' +
          yTicks + xTicks + zoneHtml +
          '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + sy(0) + '" stroke="var(--ink)" stroke-width="1.4"/>' +
          '<line x1="' + padL + '" y1="' + sy(0) + '" x2="' + xEnd + '" y2="' + sy(0) + '" stroke="var(--ink)" stroke-width="1.4"/>' +
          '<line x1="' + x0 + '" y1="' + yFc + '" x2="' + xEnd + '" y2="' + yFc + '" stroke="var(--warn)" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<line x1="' + x0 + '" y1="' + yFc + '" x2="' + xEnd + '" y2="' + yTcEnd + '" stroke="var(--neg)" stroke-width="2.6"/>' +
          '<line x1="' + x0 + '" y1="' + sy(0) + '" x2="' + xEnd + '" y2="' + yRevEnd + '" stroke="var(--pos)" stroke-width="2.8"/>' +
          '<line x1="' + xCur + '" y1="' + padT + '" x2="' + xCur + '" y2="' + sy(0) + '" stroke="var(--accent-2)" stroke-width="1.8" stroke-dasharray="3 3"/>' +
          '<circle cx="' + xCur + '" cy="' + sy(P * Q) + '" r="4.5" fill="var(--pos)"/>' +
          '<circle cx="' + xCur + '" cy="' + sy(FC + VC * Q) + '" r="4.5" fill="var(--neg)"/>' +
          bepDotHtml +
          '<text x="' + (xEnd - 4) + '" y="' + Math.max(yRevEnd - 6, 18) + '" text-anchor="end" fill="var(--pos)" font-size="11.5" font-weight="800">Выручка (TR)</text>' +
          '<text x="' + (xEnd - 4) + '" y="' + Math.min(yTcEnd + 14, H - 46) + '" text-anchor="end" fill="var(--neg)" font-size="11.5" font-weight="800">Затраты (TC)</text>' +
          '<text x="' + (x0 + 6) + '" y="' + Math.max(yFc - 6, 18) + '" fill="var(--warn)" font-size="11" font-weight="700">FC = ' + fmt(FC, 0) + '</text>' +
          '<text x="' + (W / 2) + '" y="' + (H - 3) + '" text-anchor="middle" fill="var(--muted)" font-size="11" font-weight="700">Объем реализации Q, ед. (тек.: ' + fmt(Q, 0) + ')</text>' +
        '</svg>';
    }

    slidersDef.forEach(function (s) {
      var inp = document.getElementById('cvp-r-' + s.key);
      var out = document.getElementById('cvp-o-' + s.key);
      inp.addEventListener('input', function () {
        m3[s.key] = Number(inp.value);
        out.textContent = fmt(m3[s.key], 0);
        if (s.key === 'volume') m3.soldUnits = m3.volume;
        m3.exploredCvp = true;
        updateCvpVisuals();
        renderDirectAndAbc();
        saveState(state, data);
        renderStatusStrip(state, data);
      });
    });

    function renderDirectAndAbc() {
      // Direct vs Absorption Costing
      var dcHost = document.getElementById('m3-direct-controls');
      if (!dcHost.hasChildNodes()) {
        dcHost.innerHTML =
          '<div class="field"><label for="dc-prod">Произведено (ед.)</label><input type="number" id="dc-prod" min="1" step="10" value="' + m3.prodUnits + '"></div>' +
          '<div class="field"><label for="dc-sold">Продано (ед.)</label><input type="number" id="dc-sold" min="0" step="10" value="' + m3.soldUnits + '"></div>' +
          '<div class="field"><label for="dc-fopr">Пост. ОПР, ₽</label><input type="number" id="dc-fopr" min="0" step="5000" value="' + m3.fixedOpr + '"></div>';

        ['dc-prod', 'dc-sold', 'dc-fopr'].forEach(function (id) {
          document.getElementById(id).addEventListener('input', function () {
            m3.prodUnits = Math.max(1, Number(document.getElementById('dc-prod').value) || 1);
            m3.soldUnits = Math.max(0, Number(document.getElementById('dc-sold').value) || 0);
            m3.fixedOpr = Math.max(0, Number(document.getElementById('dc-fopr').value) || 0);
            m3.exploredCosting = true;
            updateDirectTable();
            saveState(state, data);
            renderStatusStrip(state, data);
          });
        });
      } else {
        document.getElementById('dc-prod').value = m3.prodUnits;
        document.getElementById('dc-sold').value = m3.soldUnits;
        document.getElementById('dc-fopr').value = m3.fixedOpr;
      }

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
          '<table><thead><tr><th>Строка ОФР</th><th class="num">Директ-костинг</th><th class="num">Абсорпшен</th></tr></thead><tbody>' +
          '<tr><td>Выручка (' + fmt(qs, 0) + ' ед.)</td><td class="num">' + fmt(rev, 0) + '</td><td class="num">' + fmt(rev, 0) + '</td></tr>' +
          '<tr><td>Переменная с/с продаж</td><td class="num">(' + fmt(varCogs, 0) + ')</td><td class="num">(' + fmt(varCogs, 0) + ')</td></tr>' +
          '<tr><td>Пост. ОПР в с/с проданной продукции</td><td class="num">0</td><td class="num">(' + fmt(qs * foprPerUnit, 0) + ')</td></tr>' +
          '<tr><td>Пост. ОПР, списанные как расход периода</td><td class="num">(' + fmt(fopr, 0) + ')</td><td class="num">0</td></tr>' +
          '<tr class="sum-row"><td>Операционная прибыль</td><td class="num">' + fmt(dirProfit, 0) + '</td><td class="num">' + fmt(absProfit, 0) + '</td></tr>' +
          '<tr><td>ОПР, «капитализированные» в запасах ГП</td><td class="num">0</td><td class="num">' + fmt(profitDelta, 0) + '</td></tr>' +
          '</tbody></table>';

        var noteText = deltaStock > 0
          ? 'Запасы выросли на ' + fmt(deltaStock, 0) + ' ед.: Абсорпшен показывает прибыль выше на ' + fmt(profitDelta, 0) + ' ₽, так как часть постоянных ОПР «спряталась» в остатках ГП на складе.'
          : (deltaStock < 0
            ? 'Запасы сократились (распроданы прошлые остатки на ' + fmt(-deltaStock, 0) + ' ед.): Директ-костинг дает прибыль выше на ' + fmt(-profitDelta, 0) + ' ₽.'
            : 'Произведено = Продано: при неизменных запасах оба метода дают одинаковую прибыль.');

        document.getElementById('m3-direct-note').innerHTML = '<div class="notice"><span>' + esc(noteText) + '</span></div>';
      }
      updateDirectTable();

      // ABC vs Job-order costing
      var abcHost = document.getElementById('m3-abc-controls');
      if (!abcHost.hasChildNodes()) {
        abcHost.innerHTML =
          '<div class="field"><label for="abc-setups-mass">Наладок: массовый товар (ед. 1000)</label><input type="number" id="abc-setups-mass" min="1" max="50" value="' + m3.abcSetupsMass + '"></div>' +
          '<div class="field"><label for="abc-setups-small">Наладок: спецзаказ (ед. 100)</label><input type="number" id="abc-setups-small" min="1" max="50" value="' + m3.abcSetupsSmall + '"></div>';

        ['abc-setups-mass', 'abc-setups-small'].forEach(function (id) {
          document.getElementById(id).addEventListener('input', function () {
            m3.abcSetupsMass = Math.max(1, Number(document.getElementById('abc-setups-mass').value) || 1);
            m3.abcSetupsSmall = Math.max(1, Number(document.getElementById('abc-setups-small').value) || 1);
            m3.exploredCosting = true;
            updateAbcTable();
            saveState(state, data);
            renderStatusStrip(state, data);
          });
        });
      }

      function updateAbcTable() {
        var qMass = 1000, qSmall = 100;
        var directPerUnit = 500; // 500 руб. прямых затрат на ед.
        var totalOh = 330000; // 330 000 руб. накладных (поровну: 220к машино-часы/объем и 110к наладки, или 330к распределяем)
        // Traditional: proportional to volume (1000 vs 100 -> 300 руб./ед.)
        var tradOhUnit = totalOh / (qMass + qSmall);
        var tradMass = directPerUnit + tradOhUnit;
        var tradSmall = directPerUnit + tradOhUnit;

        // ABC: 110 000 руб. по объему (100 руб/ед.) + 220 000 руб. по числу наладок
        var volPool = 110000;
        var setupPool = 220000;
        var totalSetups = m3.abcSetupsMass + m3.abcSetupsSmall;
        var ratePerSetup = setupPool / totalSetups;
        var abcMassOh = (volPool / (qMass + qSmall)) + (m3.abcSetupsMass * ratePerSetup) / qMass;
        var abcSmallOh = (volPool / (qMass + qSmall)) + (m3.abcSetupsSmall * ratePerSetup) / qSmall;
        var abcMass = directPerUnit + abcMassOh;
        var abcSmall = directPerUnit + abcSmallOh;

        document.getElementById('m3-abc-table').innerHTML =
          '<table><thead><tr><th>Продукт</th><th class="num">Позаказный (по объему), ₽/ед</th><th class="num">ABC (по драйверам), ₽/ед</th><th class="num">Искажение</th></tr></thead><tbody>' +
          '<tr><td>Массовый (1 000 ед., ' + m3.abcSetupsMass + ' нал.)</td><td class="num">' + fmt(tradMass, 0) + '</td><td class="num">' + fmt(abcMass, 0) + '</td><td class="num">' + fmt(tradMass - abcMass, 0) + '</td></tr>' +
          '<tr><td>Мелкосерийный спецзаказ (100 ед., ' + m3.abcSetupsSmall + ' нал.)</td><td class="num">' + fmt(tradSmall, 0) + '</td><td class="num">' + fmt(abcSmall, 0) + '</td><td class="num" style="color:var(--neg)">' + fmt(tradSmall - abcSmall, 0) + '</td></tr>' +
          '</tbody></table>';

        document.getElementById('m3-abc-note').innerHTML =
          '<div class="notice warn"><span><strong>Эффект перекрестного субсидирования:</strong> традиционная база по объему завышает с/с массового товара и резко занижает (' + fmt(tradSmall - abcSmall, 0) + ' ₽/ед.) с/с сложного мелкого заказа с ' + m3.abcSetupsSmall + ' переналадками.</span></div>';
      }
      updateAbcTable();
    }

    updateCvpVisuals();
    renderDirectAndAbc();
  }

  // --- Module 4 Renderer (4Q Master Budget + Chain Substitution Variance) ---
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
        '<div style="display:flex;gap:12px;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--line);background:var(--calc)">' +
          '<div class="field" style="width:140px"><label for="b-price">Цена (₽/ед.)</label><input class="tbl-inp" style="width:100%" type="number" id="b-price" value="' + b.price + '"></div>' +
          '<div class="field" style="width:150px"><label for="b-fgpct">Запас ГП, % след. кв.</label><input class="tbl-inp" style="width:100%" type="number" id="b-fgpct" value="' + b.endStockPct + '"></div>' +
          '<div class="field" style="width:140px"><label for="b-norm">Норма мат., кг/ед.</label><input class="tbl-inp" style="width:100%" type="number" step="0.1" id="b-norm" value="' + b.matPerUnit + '"></div>' +
          '<div class="field" style="width:150px"><label for="b-matpct">Запас мат., % след. кв.</label><input class="tbl-inp" style="width:100%" type="number" id="b-matpct" value="' + b.matEndPct + '"></div>' +
          '<div class="field" style="width:140px"><label for="b-mcost">Цена мат., ₽/кг</label><input class="tbl-inp" style="width:100%" type="number" id="b-mcost" value="' + b.matCost + '"></div>' +
        '</div>' +
        '<table><thead><tr><th>Статья каскада</th><th class="num">Q1</th><th class="num">Q2</th><th class="num">Q3</th><th class="num">Q4</th><th class="num">Год</th></tr></thead><tbody>' +
        '<tr><td><strong>1. План продаж, ед.</strong> (редакт.)</td>' +
          [0, 1, 2, 3].map(function (i) { return '<td class="num"><input class="tbl-inp" type="number" data-q-sale="' + i + '" value="' + c.qSales[i] + '"></td>'; }).join('') +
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
        '</tbody></table>';

      var host = document.getElementById('m4-budget-table');
      host.querySelectorAll('[data-q-sale]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var idx = Number(inp.getAttribute('data-q-sale'));
          b.qSales[idx] = Math.max(0, Number(inp.value) || 0);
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
          b[pair[1]] = Math.max(0, Number(el.value) || 0);
          b.editedBudget = true;
          updateBudgetTable();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });
    }

    function updateVarianceSection() {
      var vp = b.varParams;
      var inputsHost = document.getElementById('m4-var-inputs');
      inputsHost.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">' +
          '<div class="field"><label for="vp-qp">План выпуска (Qп), ед.</label><input type="number" id="vp-qp" value="' + vp.qPlan + '" min="1"></div>' +
          '<div class="field"><label for="vp-qf">Факт выпуска (Qф), ед.</label><input type="number" id="vp-qf" value="' + vp.qFact + '" min="1"></div>' +
          '<div class="field"><label for="vp-up">План нормы (umп), кг/ед.</label><input type="number" step="0.1" id="vp-up" value="' + vp.umPlan + '" min="0.1"></div>' +
          '<div class="field"><label for="vp-uf">Факт нормы (umф), кг/ед.</label><input type="number" step="0.1" id="vp-uf" value="' + vp.umFact + '" min="0.1"></div>' +
          '<div class="field"><label for="vp-cp">План цены (cmп), ₽/кг</label><input type="number" id="vp-cp" value="' + vp.cmPlan + '" min="1"></div>' +
          '<div class="field"><label for="vp-cf">Факт цены (cmф), ₽/кг</label><input type="number" id="vp-cf" value="' + vp.cmFact + '" min="1"></div>' +
        '</div>' +
        '<div class="notice"><span>Правило знака (Темы 5 и 7): отклонение рассчитывается как <strong>План − Факт</strong>. Знак <strong>(+)</strong> означает экономию, знак <strong>(−)</strong> означает перерасход.</span></div>';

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

        // Chain substitution: Plan -> Fact
        var dQ = round2((qp - qf) * up * cp);          // volume effect
        var dUm = round2(qf * (up - uf) * cp);         // usage/quantity variance (= Δкол)
        var dCm = round2(qf * uf * (cp - cf));         // price variance (= Δцена)
        var dFlex = round2(mcFlex - mcFact);           // flexible budget variance = dUm + dCm
        var dTotal = round2(mcPlan - mcFact);          // static budget variance = dQ + dUm + dCm

        document.getElementById('m4-var-table').innerHTML =
          '<table><thead><tr><th>Показатель / Фактор</th><th class="num">Сумма, ₽</th><th>Оценка</th></tr></thead><tbody>' +
          '<tr><td>Статический бюджет (Qп × umп × cmп)</td><td class="num">' + fmt(mcPlan, 0) + '</td><td>План</td></tr>' +
          '<tr><td>Гибкий бюджет (Qф × umп × cmп)</td><td class="num">' + fmt(mcFlex, 0) + '</td><td>База для Qф</td></tr>' +
          '<tr><td>Фактические затраты (Qф × umф × cmф)</td><td class="num">' + fmt(mcFact, 0) + '</td><td>Факт</td></tr>' +
          '<tr><td>ΔQ (фактор объема выпуска)</td><td class="num" style="color:' + (dQ >= 0 ? 'var(--pos)' : 'var(--neg)') + '">' + (dQ >= 0 ? '+' : '') + fmt(dQ, 0) + '</td><td>' + (dQ >= 0 ? 'Меньше выпуск' : 'Рост объема') + '</td></tr>' +
          '<tr><td>Δum / Δкол (фактор расхода норм)</td><td class="num" style="color:' + (dUm >= 0 ? 'var(--pos)' : 'var(--neg)') + '">' + (dUm >= 0 ? '+' : '') + fmt(dUm, 0) + '</td><td>' + (dUm >= 0 ? 'Экономия норм' : 'Перерасход сырья') + '</td></tr>' +
          '<tr><td>Δcm / Δцена (фактор цены закупки)</td><td class="num" style="color:' + (dCm >= 0 ? 'var(--pos)' : 'var(--neg)') + '">' + (dCm >= 0 ? '+' : '') + fmt(dCm, 0) + '</td><td>' + (dCm >= 0 ? 'Экономия цены' : 'Удорожание') + '</td></tr>' +
          '<tr class="sum-row"><td>Отклонение по гибкому бюджету (Δum + Δcm)</td><td class="num" style="color:' + (dFlex >= 0 ? 'var(--pos)' : 'var(--neg)') + '">' + (dFlex >= 0 ? '+' : '') + fmt(dFlex, 0) + '</td><td>' + (dFlex >= 0 ? 'Экономия пр-ва' : 'Перерасход пр-ва') + '</td></tr>' +
          '<tr><td>Совокупное отклонение (ΔQ + Δum + Δcm)</td><td class="num"><strong>' + (dTotal >= 0 ? '+' : '') + fmt(dTotal, 0) + '</strong></td><td>Контроль сверки</td></tr>' +
          '</tbody></table>';

        var diagHtml = '';
        if (dCm > 0 && dUm < 0) {
          diagHtml = '<div class="notice bad"><div><strong>Диагноз: «Ложная экономия»!</strong> Закупщики сэкономили на цене сырья (+' + fmt(dCm, 0) + ' ₽), но более дешевый материал дал повышенный брак/расход в цехе (' + fmt(dUm, 0) + ' ₽). ' +
            (dFlex < 0 ? 'Итоговый эффект по гибкому бюджету отрицательный: чистый перерасход ' + fmt(-dFlex, 0) + ' ₽!' : 'По расходам перекрылось, но необходимо проверить качество готовой продукции.') + '</div></div>';
        } else if (dCm < 0 && dUm > 0) {
          diagHtml = '<div class="notice ok"><div><strong>Оправданное удорожание качества:</strong> более дорогое сырье (' + fmt(dCm, 0) + ' ₽) снизило удельный расход и брак (+' + fmt(dUm, 0) + ' ₽). Чистый производственный эффект: ' + (dFlex >= 0 ? '+' : '') + fmt(dFlex, 0) + ' ₽.</div></div>';
        } else if (dCm >= 0 && dUm >= 0) {
          diagHtml = '<div class="notice ok"><div><strong>Истинная двойная экономия:</strong> выгодная закупка (+' + fmt(dCm, 0) + ' ₽) сочетается с бережным расходом в цехе (+' + fmt(dUm, 0) + ' ₽).</div></div>';
        } else {
          diagHtml = '<div class="notice warn"><div><strong>Двойной перерасход:</strong> выросла и закупочная цена (' + fmt(dCm, 0) + ' ₽), и удельный расход материала (' + fmt(dUm, 0) + ' ₽). Требуется аудит поставщиков и технологии.</div></div>';
        }
        document.getElementById('m4-var-diagnosis').innerHTML = diagHtml;
      }

      [['vp-qp', 'qPlan'], ['vp-qf', 'qFact'], ['vp-up', 'umPlan'], ['vp-uf', 'umFact'], ['vp-cp', 'cmPlan'], ['vp-cf', 'cmFact']].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        el.addEventListener('input', function () {
          vp[pair[1]] = Math.max(0, Number(el.value) || 0);
          b.testedVariance = true;
          calcVar();
          saveState(state, data);
          renderStatusStrip(state, data);
        });
      });

      calcVar();
    }

    updateBudgetTable();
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
      var q = String(m5.search || '').trim().toLowerCase();
      var filtered = accounts.filter(function (a) {
        if (m5.type !== 'all' && a.type !== m5.type) return false;
        if (m5.section !== 'all' && a.section !== m5.section) return false;
        if (!q) return true;
        var hay = (a.code + ' ' + a.name + ' ' + (a.note || '') + ' ' + (a.trap || '')).toLowerCase();
        return hay.indexOf(q) >= 0;
      });

      document.getElementById('m5-acct-table').innerHTML =
        '<table><thead><tr><th class="num">Счет</th><th>Наименование</th><th>Тип</th><th>Корреспонденции и суть</th><th>Ловушка на КР / экзамене</th></tr></thead><tbody>' +
        (filtered.length ? filtered.map(function (a) {
          var badgeCls = a.type === 'А' ? 'A' : (a.type === 'П' ? 'P' : (a.type === 'АП' ? 'AP' : 'Z'));
          var pairs = Array.isArray(a.pair) && a.pair.length ? 'Корр.: ' + a.pair.join(', ') + '. ' : '';
          return '<tr><td class="num"><strong>' + esc(a.code) + '</strong></td>' +
            '<td><strong>' + esc(a.name) + '</strong><div style="font-size:0.76rem;color:var(--muted)">' + esc(a.section || '') + '</div></td>' +
            '<td><span class="acct-badge ' + badgeCls + '">' + esc(a.type) + '</span></td>' +
            '<td>' + esc(pairs + (a.note || '')) + '</td>' +
            '<td style="color:var(--neg)">' + esc(a.trap || '—') + '</td></tr>';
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
          '<td><span class="eq-chip ' + cls + '">' + esc(st) + '</span></td>' +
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
      ? '<div class="notice"><div><strong>' + esc(activeStrat.name) + '</strong><p style="margin:6px 0 4px"><strong>Плюсы:</strong> ' + esc(activeStrat.pros) + '</p><p style="margin:0 0 4px"><strong>Риски:</strong> ' + esc(activeStrat.cons) + '</p><p style="margin:0;color:var(--accent)"><strong>Вывод:</strong> ' + esc(activeStrat.verdict) + '</p></div></div>'
      : '';
  }

  // --- Status Strip & Tab Sync ---
  function renderStatusStrip(state, data) {
    var status = computeAchievementsAndProgress(state, data);
    var pLbl = document.getElementById('sim-progress-label');
    var pFill = document.getElementById('sim-progress-fill');
    if (pLbl) pLbl.textContent = 'Прогресс: ' + state.progressPct + '%';
    if (pFill) pFill.style.transform = 'scaleX(' + (state.progressPct / 100) + ')';

    var badgesRow = document.getElementById('sim-badges-row');
    if (badgesRow) {
      badgesRow.innerHTML = BADGE_DEFS.map(function (b) {
        var unlocked = state.badges.indexOf(b.id) >= 0;
        return '<span class="sim-badge' + (unlocked ? ' unlocked' : '') + '" title="' + esc(b.label) + '">' +
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          (unlocked ? '<path d="M20 6L9 17l-5-5"/>' : '<circle cx="12" cy="12" r="8"/>') +
          '</svg>' +
          '<span>' + esc(b.label) + '</span></span>';
      }).join('');
    }

    var map = { m1: status.m1Done, m2: status.m2Done, m3: status.m3Done, m4: status.m4Done, m5: status.m5Done };
    document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
      var m = tab.getAttribute('data-module');
      tab.classList.toggle('done', Boolean(map[m]));
    });
  }

  // --- Bootstrap ---
  function boot() {
    initThemeAndShell();
    var data = getCourseData();
    var state = loadState(data);

    function syncTabs() {
      document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
        var m = tab.getAttribute('data-module');
        var active = m === state.activeModule;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        var panel = document.getElementById('panel-' + m);
        if (panel) panel.hidden = !active;
      });
    }

    function syncVatButtons() {
      document.querySelectorAll('[data-vat]').forEach(function (btn) {
        var v = Number(btn.getAttribute('data-vat'));
        btn.setAttribute('aria-pressed', v === state.vatRate ? 'true' : 'false');
      });
    }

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

    // Module switching
    document.querySelectorAll('.sim-tab[data-module]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.activeModule = tab.getAttribute('data-module');
        syncTabs();
        saveState(state, data);
      });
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
          amount: expectedAmountForOp(op, state.vatRate),
          impact: normImpact(op.impact)
        };
      });
      state.m1.autofilled = true;
      refreshAll();
    });

    document.getElementById('m1-reset-btn').addEventListener('click', function () {
      state.m1.posted = {};
      state.m1.currentStep = 0;
      state.m1.autofilled = false;
      refreshAll();
    });

    // Module 2 check all & reset
    document.getElementById('m2-check-all').addEventListener('click', function () {
      data.errorMatrix.forEach(function (c) {
        state.m2.checked[c.id] = true;
      });
      refreshAll();
    });

    document.getElementById('m2-reset-btn').addEventListener('click', function () {
      state.m2.answers = {};
      state.m2.checked = {};
      refreshAll();
    });

    // Module 3 presets
    document.querySelectorAll('[data-cvp-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-cvp-preset');
        if (p === 'base') {
          state.m3.price = 1200; state.m3.vcUnit = 720; state.m3.fc = 240000; state.m3.volume = 700; state.m3.targetProfit = 120000;
        } else if (p === 'exam9') {
          // -20% material cost, +15% volume/productivity
          state.m3.price = 1200; state.m3.vcUnit = 580; state.m3.fc = 240000; state.m3.volume = 805; state.m3.targetProfit = 180000;
        } else if (p === 'leverage') {
          state.m3.price = 1500; state.m3.vcUnit = 500; state.m3.fc = 550000; state.m3.volume = 700; state.m3.targetProfit = 250000;
        }
        state.m3.soldUnits = state.m3.volume;
        state.m3.exploredCvp = true;
        refreshAll();
      });
    });

    // Module 4 reset & variance presets
    document.getElementById('m4-reset-budget').addEventListener('click', function () {
      var defBud = data.budgetDefaults || DEFAULT_SIMULATOR.budgetDefaults;
      state.m4.qSales = (defBud.salesUnits || [1000, 1200, 1500, 1300]).slice();
      state.m4.price = Number(defBud.price) || 800;
      state.m4.endStockPct = Number(defBud.endStockPct) || 20;
      state.m4.matPerUnit = Number(defBud.matPerUnit) || 2.5;
      state.m4.matEndPct = Number(defBud.matEndPct) || 10;
      state.m4.matCost = Number(defBud.matCost) || 120;
      refreshAll();
    });

    document.querySelectorAll('[data-var-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vp = btn.getAttribute('data-var-preset');
        if (vp === 'false_economy') {
          state.m4.varParams = { qPlan: 1000, qFact: 1100, umPlan: 2.5, umFact: 2.9, cmPlan: 120, cmFact: 108 };
        } else if (vp === 'quality_upgrade') {
          state.m4.varParams = { qPlan: 1000, qFact: 1100, umPlan: 2.5, umFact: 2.1, cmPlan: 120, cmFact: 132 };
        } else {
          state.m4.varParams = { qPlan: 1000, qFact: 950, umPlan: 2.5, umFact: 2.8, cmPlan: 120, cmFact: 135 };
        }
        state.m4.testedVariance = true;
        refreshAll();
      });
    });

    refreshAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

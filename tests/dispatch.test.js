const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBot } = require('./helpers');
const B = loadBot();
const J = x => JSON.parse(JSON.stringify(x));

const shopPic = u => ({ thumbnail: 'https://morningstar.api.keycrm.app/file-storage/remote?url=' + encodeURIComponent(u) });
const prod = (name, extra) => Object.assign({ name, sku: 'SK1', quantity: 1, picture: shopPic('https://cdn.shopify.com/x/' + encodeURIComponent(name) + '.jpg'), properties: [], comment: null }, extra || {});

const MAP = [
  { print: 'F1 TREE', product: 'Футболка Monoclo Formula 1 Christmas Tree', check: 'ок', placement: 'позаду', notes: '', others: '', ids: ['idTreeW_____________1', 'idTreeB_____________1'] },
  { print: 'glases', product: 'Футболка Monoclo Verstappen Glasses', check: 'ок', placement: 'позаду', notes: 'ПОЛУТОН', others: '', ids: ['idGlases____________1'] },
  { print: 'simply lovely', product: 'Худі Monoclo Verstappen Simply Lovely', check: 'ок', placement: 'як на візуалі (перед+зад)', notes: 'ДВА', others: '', ids: ['idSlB_______________1', 'idSlFrontB__________1'] },
  { print: 'NORRIS KISS (W)', product: 'Худі Monoclo Infiniti FX37', check: 'перевірити товар', placement: 'позаду', notes: '', others: '', ids: ['idNorris____________1'] },
  { print: 'FC BARCA (PERED) W - ПЕРЕД', product: 'Худі Monoclo Camp Nou', check: 'ок', placement: 'як на візуалі (перед+зад)', notes: '', others: '', ids: ['idBarcaW____________1', 'idCampW_____________1'] },
  { print: 'camp nou + FC BARCA', product: 'Худі Monoclo Camp Nou', check: 'ок', placement: 'як на візуалі (перед+зад)', notes: '', others: '', ids: ['idCampB_____________1', 'idBarcaB____________1'] }
];

test('Назва товару KeyCRM → назва Shopify, тип, колір, розмір', () => {
  const t = B.bot_dsItemInfo(prod('Футболка Monoclo Anfield - Чорний / XL'));
  assert.equal(t.kind, 'print'); assert.equal(t.title, 'Футболка Monoclo Anfield'); assert.equal(t.type, 'Футболка');
  assert.equal(t.color, 'Чорний'); assert.equal(t.size, 'XL');
  assert.equal(t.picture, 'https://cdn.shopify.com/x/' + encodeURIComponent('Футболка Monoclo Anfield - Чорний / XL') + '.jpg');
  const h = B.bot_dsItemInfo(prod('Худі Monoclo F1 Happy Holidays - Чорний / M / Фліс (утеплений)'));
  assert.equal(h.type, 'Худі фліс'); assert.equal(h.size, 'M');
  assert.equal(B.bot_dsItemInfo(prod('Худі Monoclo X - Білий / L / Без флісу')).type, 'Худі не утеплене');
  assert.equal(B.bot_dsItemInfo(prod('Худі Monoclo X - Білий / L')).type, 'Худі фліс');         // товар без вибору «Матеріал» = фліс
  assert.equal(B.bot_dsItemInfo(prod('Худі Monoclo X')).kind, 'unknown');                       // зовсім без варіанта — невідомо
  // властивості варіанта з KeyCRM, коли в назві немає « - »
  const v = B.bot_dsItemInfo(prod('Футболка Monoclo NAVI', { properties: [{ name: 'Variant', value: 'Білий / S' }] }));
  assert.equal(v.color, 'Білий'); assert.equal(v.size, 'S');
  // «Матеріал» лише у властивостях позиції (47363, Юрій 16.12)
  const m = B.bot_dsItemInfo(prod('Худі Monoclo BMW E34 Silver Timeless Performance', { properties: [{ name: 'Колір', value: 'Чорний' }, { name: 'Розмір', value: 'M' }, { name: 'Матеріал', value: 'Фліс (утеплений)' }] }));
  assert.equal(m.kind, 'print'); assert.equal(m.type, 'Худі фліс'); assert.equal(m.color, 'Чорний'); assert.equal(m.size, 'M');
  assert.equal(B.bot_dsItemInfo(prod('Худі Monoclo X', { offer: { properties: [{ name: 'Матеріал', value: '3х нитка (не утеплений)' }] } })).type, 'Худі не утеплене');
});

test('Графітові худі Саші не подаються: замовлення «вручну» (Юрій, 28.12)', () => {
  const T = 'Худі Monoclo F1 Happy Holidays - ';
  const names = [T + 'Графітовий / M / Фліс (утеплений)', T + 'Графітовий / M / Без флісу (не утеплений)', 'Худі оверсайз Blank No Logo - Графітовий / M / Фліс (утеплений)'];
  names.forEach(n => {
    const it = B.bot_dsItemInfo(prod(n));
    assert.equal(it.kind, 'unknown', n); assert.match(it.reason, /графітове худі/);
  });
  const ind = sku => prod('Індивідуальний Принт Monoclo', { sku, properties: [{ name: 'Колір', value: 'Графітовий' }, { name: 'Розмір', value: 'M' }] });
  assert.equal(B.bot_dsItemInfo(ind('IND-MC-0019')).kind, 'unknown');
  assert.equal(B.bot_dsItemInfo(ind('noflis03')).kind, 'unknown');
  assert.equal(B.bot_dsItemInfo(ind('IND-MC-TS-15')).kind, 'custom', 'футболка — як раніше');
  assert.equal(B.bot_dsItemInfo(prod(T + 'Сірий / M / Фліс (утеплений)')).kind, 'print');

  const idx = B.bot_dsMapIndex(MAP);
  // разом з іншою річчю: усе замовлення вручну, бо посилка одна
  const p = J(B.bot_dsPlan({ id: 1, products: [prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), prod(names[0])], shipping: { tracking_code: '20451617040213' } }, idx));
  assert.equal(p.action, 'manual'); assert.match(p.reason, /графітове худі/);

  // людина в хабі обрала «як сіру» — подається
  const o = { products: [{ name: names[0], properties: [] }] };
  B.bot_dsApplyOverrides(o, [{ name: names[0], color: 'Сірий' }]);
  assert.equal(B.bot_dsItemInfo(o.products[0]).kind, 'print');
});

test('Кепки не подаються, графітові футболки — як сірі (18.12); аксесуари пропускаються; індивідуальні — вручну', () => {
  assert.equal(B.bot_dsItemInfo(prod('Кепка Red Bull Racing Washed Graphite')).kind, 'excluded');
  assert.equal(B.bot_dsItemInfo(prod('Кепка з вишивкою Monoclo F1')).kind, 'excluded');
  assert.equal(B.bot_dsItemInfo(prod('Футболка Monoclo Formula 1 Happy Holidays Drivers - Графітовий / S')).kind, 'print');
  assert.equal(B.bot_dsWantInk('Графітовий'), 'B');
  const gf = [{ id: 'w', name: 'X - W.png' }, { id: 'b', name: 'X - B.png' }];
  assert.deepEqual(J(B.bot_dsPickFiles(gf, 'Графітовий')).files.map(f => f.id), ['b']);
  assert.equal(B.bot_dsItemInfo(prod('Стікерпак Monoclo «Для водія» — Подарунок барабана')).kind, 'extra');
  assert.equal(B.bot_dsItemInfo(prod('Листівка Monoclo «З Новим роком» (Ялинка)')).kind, 'extra');
  assert.equal(B.bot_dsItemInfo(prod('Подарункова коробка Monoclo')).kind, 'skip');
  assert.equal(B.bot_dsItemInfo(prod('Індивідуальний магніт | Monoclo Racing')).kind, 'skip');
  assert.equal(B.bot_dsItemInfo(prod('Індивідуальний Принт Monoclo', { sku: 'IND-MC-TS-14' })).kind, 'custom');
  assert.match(B.bot_dsItemInfo(prod('Худі з принтом — Подарунок барабана - Чорний / L')).reason, /барабана/);
  assert.equal(B.bot_dsItemInfo(prod('Худі індивідуальний MonoClo Без Флісу', { sku: 'noflis03' })).kind, 'custom');
});

test('Мапа: беремо лише перевірені рядки, рядки одного товару зливаються', () => {
  const idx = B.bot_dsMapIndex(MAP);
  assert.ok(idx[B.bot_dsKey('Футболка Monoclo Formula 1 Christmas Tree')]);
  assert.equal(idx[B.bot_dsKey('Худі Monoclo Infiniti FX37')], undefined);          // «перевірити товар» — не беремо
  assert.equal(idx[B.bot_dsKey('Худі Monoclo Camp Nou')].ids.length, 4);
  assert.deepEqual(J(B.bot_dsIds('1QnWAthR44XcPPm8FIE1cu1re00pcJMAh, 1nKiP-aC3eWT4DfNDlG_fazGEinTexac0')),
    ['1QnWAthR44XcPPm8FIE1cu1re00pcJMAh', '1nKiP-aC3eWT4DfNDlG_fazGEinTexac0']);
});

test('Вибір файлів під колір речі (W — для чорної, B — для білої)', () => {
  const F = (...names) => names.map((n, i) => ({ id: 'id' + i, name: n }));
  const pick = (files, color) => { const r = J(B.bot_dsPickFiles(files, color)); return r.error ? r.error : r.files.map(f => f.name); };
  assert.deepEqual(pick(F('F1-TREE-w.png', 'F1-TREE-B.png'), 'Чорний'), ['F1-TREE-w.png']);
  assert.deepEqual(pick(F('F1-TREE-w.png', 'F1-TREE-B.png'), 'Білий'), ['F1-TREE-B.png']);
  // лого спереду без позначки — і для чорної, і для білої
  assert.deepEqual(pick(F('F1-HOLIDAYS-W.png', 'F1-HOLIDAYS-B.png', 'F1-LOGO-PERED.png'), 'Білий'), ['F1-HOLIDAYS-B.png', 'F1-LOGO-PERED.png']);
  // файл без позначки, у якого є B-двійник, — це W-версія
  assert.deepEqual(pick(F('PORSCHE PINK  PIG.png', 'PORSCHE PINK  PIG - B.png'), 'Білий'), ['PORSCHE PINK  PIG - B.png']);
  assert.deepEqual(pick(F('PORSCHE PINK  PIG.png', 'PORSCHE PINK  PIG - B.png'), 'Чорний'), ['PORSCHE PINK  PIG.png']);
  // «BLACK»/«WHITE» усередині назви
  assert.deepEqual(pick(F('SENNA WHITE.png', 'SENNA BLACK norm.png'), 'Чорний'), ['SENNA WHITE.png']);
  assert.deepEqual(pick(F('buenos_dias(WHITE).png', 'buenos_dias(BLACK).png'), 'Білий'), ['buenos_dias(BLACK).png']);
  // кольоровий файл без позначок — на будь-яку річ
  assert.deepEqual(pick(F('glases.png'), 'Білий'), ['glases.png']);
  // є лише W-файл, а річ біла → вручну
  assert.match(pick(F('IDEAL-RB-W.png'), 'Білий'), /немає файлу для білої/);
  assert.deepEqual(pick(F('IDEAL-RB-W.png', 'IDEAL-RB-B.png'), 'Сірий'), ['IDEAL-RB-B.png']);   // сіре = файл B
  assert.match(pick(F('IDEAL-RB-W.png'), 'Хакі'), /немає правила/);
});

test('Підпис для групи розбирається ботом так само, як підпис менеджера', () => {
  const idx = B.bot_dsMapIndex(MAP);
  const tee = B.bot_dsItemInfo(prod('Футболка Monoclo Verstappen Glasses - Білий / M'));
  const hoodie = B.bot_dsItemInfo(prod('Худі Monoclo Verstappen Simply Lovely - Білий / XL / Фліс (утеплений)'));
  const caption = B.bot_dsCaption([
    B.bot_dsItemLines(3401, idx[tee.key], tee),
    B.bot_dsItemLines(3402, idx[hoodie.key], hoodie)
  ], '20451618182643', true);
  assert.equal(caption,
    '3401. Принт glases\nФутболка біла\nM\nПринт позаду\n‼️ПОЛУТОН\n\n' +
    '3402. Принт simply lovely ‼️ДВА\nХуді біле з флісом\nXL\nПринт як на візуалі\n\n20451618182643\n❗️ТЕРМІНОВО');
  const parsed = J(B.bot_parseOrderMessage(caption));
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed.map(p => [p.no, p.type, p.color, p.size, p.placement, p.ttn, p.prints, p.issues.length]), [
    [3401, 'Футболка', 'Білий', 'M', 'Позаду', '20451618182643', 1, 0],
    [3402, 'Худі фліс', 'Білий', 'XL', 'Як на візуалі', '20451618182643', 2, 0]
  ]);
});

test('Рішення по замовленню: подати / пропустити / вручну', () => {
  const idx = B.bot_dsMapIndex(MAP);
  const order = (products, extra) => Object.assign({ id: 47414, status_id: 1, payment_status: 'paid', source_id: 212,
    created_at: '2026-12-16T10:00:00.000000Z', shipping: { tracking_code: '20451618182643' }, tags: [], products }, extra || {});

  let p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'),
    prod('Стікерпак Monoclo «Для водія»')]), idx));
  assert.equal(p.action, 'post'); assert.equal(p.items.length, 2); assert.equal(p.urgent, false);
  assert.equal(p.items[1].extra, true, 'стікерпак іде в ту саму посилку, після принта');

  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L', { quantity: 2 })], { tags: [{ name: '😈 ПРІОРІТЕТ 😈' }] }), idx));
  assert.equal(p.items.length, 2); assert.equal(p.urgent, true);

  p = J(B.bot_dsPlan(order([prod('Кепка Washed Grey')]), idx));
  assert.equal(p.action, 'skip');

  // 47611: чорна + графітова футболка → обидві в подачі, графітова з файлом B
  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / XL'), prod('Футболка Monoclo Formula 1 Christmas Tree - Графітовий / XL')]), idx));
  assert.equal(p.action, 'post'); assert.equal(p.items.length, 2); assert.deepEqual(p.excluded, []);
  assert.equal(p.items[1].item.color, 'Графітовий');
  assert.deepEqual(B.bot_dsItemLines(3656, p.items[1].entry, p.items[1].item).slice(0, 3).join(' / ').match(/графітова/) !== null, true);

  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { tags: [{ name: 'З ЗАЛИШКІВ' }] }), idx));
  assert.equal(p.action, 'skip', 'тег «З ЗАЛИШКІВ» = зі складу, не друкуємо'); assert.match(p.reason, /ЗАЛИШКІВ/);

  // подарункова карта (Юрій, 21.12, 47761): усе замовлення — вручну
  p = J(B.bot_dsPlan(order([prod('Листівка Monoclo «З Новим роком» (Ялинка)'), prod('Подарункова карта Monoclo')]), idx));
  assert.equal(p.action, 'manual'); assert.match(p.reason, /подарункова карта/);
  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), prod('Подарункова карта Monoclo')]), idx));
  assert.equal(p.action, 'manual');

  // худі без принта (Юрій, 18.12, 47564): «N. Принт не потрібен / Худі чорне без флісу / S», без файлів
  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), prod('Худі оверсайз Blank No Logo - S / Без флісу (не утеплений)')]), idx));
  assert.equal(p.action, 'post'); assert.equal(p.items.length, 2);
  const bl = p.items[1]; assert.equal(bl.extra, true); assert.equal(bl.item.blank, true); assert.equal(bl.item.color, 'Чорний');
  assert.deepEqual(J(B.bot_dsExtraLines(3615, bl.item)), ['3615. Принт не потрібен', 'Худі чорне без флісу', 'S']);
  p = J(B.bot_dsPlan(order([prod('Худі оверсайз Blank No Logo - Фліс (утеплений)')]), idx));
  assert.equal(p.action, 'manual'); assert.match(p.reason, /невідомий розмір/);

  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Невідомий Принт - Чорний / M'), prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]), idx));
  assert.equal(p.action, 'manual'); assert.match(p.reason, /немає в «Мапі принтів»/);

  p = J(B.bot_dsPlan(order([prod('Худі Monoclo Infiniti FX37 - Чорний / M / Фліс (утеплений)')]), idx));
  assert.equal(p.action, 'manual');                                               // рядок «перевірити товар»

  p = J(B.bot_dsPlan(order([prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { shipping: { tracking_code: null } }), idx));
  assert.equal(p.action, 'manual'); assert.equal(p.reason, 'немає ТТН');
});

test('Тригер: «Готово до друку» або оплачене замовлення з сайту з ТТН після дати запуску', () => {
  const cfg = { readyStatusId: 46, autoSources: [212, 216], sinceMs: Date.parse('2026-12-16T00:00:00Z') };
  const o = x => Object.assign({ status_id: 1, payment_status: 'paid', source_id: 212, created_at: '2026-12-16T10:00:00.000000Z', shipping: { tracking_code: '20451618182643' } }, x);
  assert.equal(B.bot_dsTrigger(o({}), cfg), 'paid');
  assert.equal(B.bot_dsTrigger(o({ status_id: 46, payment_status: 'not_paid', source_id: 198 }), cfg), 'ready');
  assert.equal(B.bot_dsTrigger(o({ payment_status: 'part_paid' }), cfg), '');       // передоплата 200 — через менеджера
  assert.equal(B.bot_dsTrigger(o({ source_id: 198 }), cfg), '');                   // Instagram — через менеджера
  assert.equal(B.bot_dsTrigger(o({ shipping: { tracking_code: null } }), cfg), '');
  assert.equal(B.bot_dsTrigger(o({ created_at: '2026-12-15T10:00:00.000000Z' }), cfg), '');   // старі не чіпаємо
  assert.equal(B.bot_dsTrigger(o({ status_id: 44 }), cfg), '');                    // уже передано на друк
});

test('Тригер: передоплата і ТТН (Юрій, 22.12); тег «Друк: На Валерія» — ніколи', () => {
  const at = s => Date.parse(s);
  const cfg = { readyStatusId: 46, autoSources: [212, 216], sinceMs: at('2026-12-16T00:00:00Z'), prepaidSources: [212, 216, 198], prepaidSinceMs: at('2026-12-22T19:50:00Z'), nowMs: at('2026-12-22T21:00:00Z') };
  const o = x => Object.assign({ status_id: 1, payment_status: 'part_paid', source_id: 198, created_at: '2026-12-22T20:22:00.000000Z', updated_at: '2026-12-22T20:26:00.000000Z', shipping: { tracking_code: '20451625544551' } }, x);
  const site = 'Prepayment: Yes\nPrepayment total: 300 UAH\nPrepayment status: prepayment_paid';
  assert.equal(B.bot_dsTrigger(o({}), cfg), 'prepaid');                                                    // 47878
  assert.equal(B.bot_dsTrigger(o({ source_id: 212, payment_status: 'not_paid', manager_comment: site }), cfg), 'prepaid');   // 47877
  assert.equal(B.bot_dsTrigger(o({ payment_status: 'not_paid' }), cfg), '');
  assert.equal(B.bot_dsTrigger(o({ payment_status: 'not_paid', manager_comment: 'Prepayment status: prepayment_pending' }), cfg), '');
  assert.equal(B.bot_dsTrigger(o({ shipping: { tracking_code: null } }), cfg), '');
  assert.equal(B.bot_dsTrigger(o({ source_id: 5 }), cfg), '');                                             // Morning Star
  assert.equal(B.bot_dsTrigger(o({ created_at: '2026-12-22T10:00:00.000000Z' }), cfg), '');               // старі не чіпаємо
  assert.equal(B.bot_dsTrigger(o({ updated_at: '2026-12-22T20:55:00.000000Z' }), cfg), '');               // щойно змінили — чекаємо
  assert.equal(B.bot_dsTrigger(o({}), Object.assign({}, cfg, { prepaidSinceMs: 0 })), '');                 // вимкнено
  const tag = { tags: [{ name: 'Друк: На Валерія' }] };
  assert.equal(B.bot_dsTrigger(o(tag), cfg), '');
  assert.equal(B.bot_dsTrigger(o(Object.assign({ source_id: 212, payment_status: 'paid' }, tag)), cfg), '');
  assert.equal(B.bot_dsTrigger(o(Object.assign({ status_id: 46 }, tag)), cfg), '');
});

test('Наступний № і години роботи', () => {
  assert.equal(B.bot_dsNextNo([{ no: 3385 }, { no: '' }, { no: 3400 }]), 3401);
  assert.equal(B.bot_dsInHours('08:00-21:00', 7 * 60 + 59), false);
  assert.equal(B.bot_dsInHours('08:00-21:00', 8 * 60), true);
  assert.equal(B.bot_dsInHours('', 3 * 60), true);
});

test('Принт-хаб: хаб перемагає «Мапу», рядки бібліотеки для хабу', () => {
  const hub = B.bot_dsMapIndex([{ print: 'hub print', product: 'Футболка Monoclo Verstappen Glasses', check: 'ок', placement: 'Позаду', notes: '', others: '', ids: ['idHub_______________1'] }]);
  const sheet = B.bot_dsMapIndex(MAP);
  const m = J(B.bot_hubMergeIndex(hub, sheet));
  const k = B.bot_dsKey('Футболка Monoclo Verstappen Glasses');
  assert.equal(m[k].print, 'hub print');
  assert.deepEqual(m[k].ids, ['idHub_______________1']);
  assert.equal(m[B.bot_dsKey('Футболка Monoclo Formula 1 Christmas Tree')].print, 'F1 TREE', 'товари, яких немає в хабі, — з «Мапи»');
  const rows = J(B.bot_hubLibraryRows([
    ['Код', 'Назва принта', 'Фарба', 'Тип файлу', 'Ширина, px', 'Висота, px', 'DPI на 29 см', 'DPI на 11 см', 'Розмір, МБ', 'Папка', 'Змінено', 'ID файлу', 'Посилання', 'Назва файлу'],
    ['MONOCLO-1', 'x', 'W', 'png', 3425, 4000, 300, 791, 1.2, 'Принти / F1', '2026-12-01', 'fileId1', 'https://…', 'MONOCLO-1 - x - W.png'],
    ['', '', '', '', '', '', '', '', '', '', '', '', '', '']
  ]));
  assert.deepEqual(rows, [{ id: 'fileId1', name: 'MONOCLO-1 - x - W.png', folder: 'Принти / F1', width: 3425, height: 4000, size_mb: 1.2 }]);
});

test('Позиції для журналу хабу: без пакування, з кольором і розміром', () => {
  const items = J(B.bot_hubDispatchItems({ products: [prod('Футболка Monoclo Anfield - Чорний / XL'), prod('Пакування подарункове')] }));
  assert.equal(items[0].title, 'Футболка Monoclo Anfield');
  assert.equal(items[0].color, 'Чорний');
  assert.equal(items[0].size, 'XL');
  assert.ok(items.length >= 1);
});

test('Продажі для хабу: штуки за назвами Shopify, лише свої джерела', () => {
  const rows = J(B.bot_hubSalesRows([
    { source_id: 212, products: [prod('Футболка Monoclo Anfield - Чорний / XL', { quantity: 2 }), prod('Худі Monoclo Anfield - Білий / M / Фліс (утеплений)')] },
    { source_id: 216, products: [prod('Футболка Monoclo Anfield - Білий / S')] },
    { source_id: 166, products: [prod('Футболка Monoclo Anfield - Білий / S')] }
  ], ['212', '216']));
  const m = Object.fromEntries(rows.map((r) => [r.title, r.n]));
  assert.equal(m['Футболка Monoclo Anfield'], 3);
  assert.equal(m['Худі Monoclo Anfield'], 1);
});

test('Супутні речі (стікерпак, листівка, шкарпетки): підпис як у менеджера, розбір таблицею без зауважень', () => {
  const cases = [
    ['Стікерпак Monoclo «Для водія» — Подарунок барабана', 'Стікерпак Для водія', 'Стікерпак'],
    ['Листівка Monoclo «З Новим роком» (Ялинка)', 'Листівка Ялинка', 'Листівка'],
    ['Листівка PIT PASS 2027 — Подарунок барабана', 'Листівка PIT PASS 2027', 'Листівка'],
    ['Листівка Monoclo PIT PASS 2027 — Подарунок', 'Листівка PIT PASS 2027', 'Листівка'],
    ['Шкарпетки Monoclo — Подарунок - Новорічні темно-сині', 'Шкарпетки новорічні темно-сині', 'Шкарпетки новорічні']
  ];
  for (const [name, label, type] of cases) {
    const it = B.bot_dsItemInfo(prod(name));
    assert.equal(it.kind, 'extra', name); assert.equal(it.label, label, name);
    const lines = B.bot_dsExtraLines(3500, it);
    const r = J(B.bot_parseOrderMessage(B.bot_dsCaption([lines], '20451618470900', false)))[0];
    assert.equal(r.type, type, name); assert.deepEqual(r.issues, [], name);
  }
  assert.equal(B.bot_dsExtraLabel('Футболка Monoclo NAVI'), '');
});

test('Кепка разом з річчю до друку → усе замовлення вручну (Юрій 02.01, 47986)', () => {
  const idx = B.bot_dsMapIndex(MAP);
  const plan = (...products) => J(B.bot_dsPlan({ id: 47986, status_id: 1, payment_status: 'paid', source_id: 212, shipping: { tracking_code: '20451618182643' }, tags: [], products }, idx));
  const cap = prod('Кепка Red Bull Racing Washed Graphite'), tee = prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L');
  for (const p of [plan(tee, cap), plan(cap, tee), plan(tee, cap, prod('Стікерпак Monoclo «Для водія»')),
    plan(cap, prod('Індивідуальний Принт Monoclo - Чорний / L', { sku: 'IND-MC-0022' })),
    plan(cap, prod('Худі оверсайз Blank No Logo - Чорний / L / Фліс')), plan(cap, prod('Футболка Monoclo Якої Немає - Чорний / L'))]) {
    assert.equal(p.action, 'manual'); assert.match(p.reason, /є кепка/); assert.ok(!p.items, 'жодної речі в подачу');
  }
  assert.equal(plan(cap).action, 'skip', 'сама кепка — як раніше, без сповіщення');
  assert.equal(plan(tee).action, 'post');
});

test('Замовлення лише із супутніх речей подається; з кепкою — ні (кепку подаєте самі)', () => {
  const idx = B.bot_dsMapIndex(MAP);
  const order = (products) => ({ id: 1, status_id: 1, payment_status: 'paid', source_id: 212, shipping: { tracking_code: '20451618182643' }, tags: [], products });
  let p = J(B.bot_dsPlan(order([prod('Листівка Monoclo «З Новим роком» (Ялинка)', { quantity: 2 })]), idx));
  assert.equal(p.action, 'post'); assert.equal(p.items.length, 2);
  p = J(B.bot_dsPlan(order([prod('Кепка Washed Grey'), prod('Стікерпак Monoclo «Для водія»')]), idx));
  assert.equal(p.action, 'skip');
});

test('Файли: однаковий файл для кількох речей — один раз, підпис з усіма номерами', () => {
  const a = { id: 'A', name: 'a-W.png' }, b = { id: 'B', name: 'b-B.png' }, u = { id: 'U', name: 'logo.png' };
  const r = J(B.bot_dsFileSends([
    { no: 1, ink: 'W', files: [a, u] }, { no: 2, ink: 'W', files: [a, u] }, { no: 3, ink: 'B', files: [b, u] }
  ]));
  assert.deepEqual(r.map(x => x.name + ' · ' + x.label), [
    'a-W.png · 1, 2 · на чорну річ', 'logo.png · 1, 2 · на чорну річ; 3 · на білу річ', 'b-B.png · 3 · на білу річ'
  ]);
});

test('підпис з розміткою: текст той самий, коментар цитатою', () => {
  const plain = '3401. Принт X ‼️ДВА\nФутболка чорна\nM\nПринт позаду\nКоментар: <без> & лого\n\n20451618187002\n❗️ТЕРМІНОВО';
  const html = B.bot_dsCaptionHtml(plain);
  assert.equal(html, '<b>3401. Принт X ‼️ДВА</b>\nФутболка чорна\nM\nПринт позаду\n<blockquote>Коментар: &lt;без&gt; &amp; лого</blockquote>\n<code>20451618187002</code>\n<b>❗️ТЕРМІНОВО</b>');
  assert.equal(B.bot_dsFileLabelHtml('1, 2 · на чорну річ; 3 · на білу річ'), '<b>1, 2</b> · на чорну річ; <b>3</b> · на білу річ');
  const o = { products: [{ name: 'Футболка Monoclo X - Графітовий / M', properties: [] }, { name: 'Інше', properties: [] }] };
  B.bot_dsApplyOverrides(o, [{ name: 'Футболка Monoclo X - Графітовий / M', color: 'Сірий' }]);
  assert.equal(B.bot_dsItemInfo(o.products[0]).color, 'Сірий');
  assert.equal(B.bot_dsItemInfo(o.products[0]).kind, 'print');
  assert.equal(B.bot_hubDispatchItems(o)[0].color_from, 'Графітовий');
});

test('тест таблицею (rich message): колаж, рядки, ТТН, файли', () => {
  const items = [{ no: 7, item: { type: 'Футболка', color: 'Чорний', size: 'M', picture: 'https://cdn/a.jpg' }, entry: { print: 'F1 <TREE>', placement: 'позаду', notes: 'ПОЛУТОН' }, files: [{ id: 'f1', name: 'tree-w.png' }] },
    { no: 8, extra: true, item: { label: 'Листівка Ялинка', picture: 'https://cdn/b.jpg' } }];
  const h = B.bot_dsRichHtml(items, '20451618445362', true, 'Т');
  assert.match(h, /<tg-collage><img src="https:\/\/cdn\/a.jpg"><img src="https:\/\/cdn\/b.jpg"><\/tg-collage>/);
  assert.match(h, /<td><b>7<\/b><\/td><td>F1 &lt;TREE&gt;<b> ‼️ПОЛУТОН<\/b><\/td><td>Футболка чорна<\/td><td><b>M<\/b><\/td><td>позаду<\/td>/);
  assert.match(h, /<td colspan="3">Листівка Ялинка<\/td><td>у посилку<\/td>/);
  assert.doesNotMatch(h, /Коментар/);
  assert.doesNotMatch(h, /blockquote/);
  items[0].item.comment = 'без лого';
  assert.match(B.bot_dsRichHtml(items, '1', false, ''), /<blockquote><p><b>7<\/b>: без лого<\/p><\/blockquote>/);
  assert.match(h, /ТТН <code>20451618445362<\/code> · <b>❗️ТЕРМІНОВО<\/b>/);
  assert.match(h, /<summary>Файли \(1\)<\/summary><p><b>7<\/b> · на чорну річ · tree-w.png<\/p>/);
});

test('Назва файлу для Telegram без лапок і «Копія»', () => {
  assert.equal(B.bot_dsSafeFileName('Копія "MONOCLO-3148 - Life for Tuning - 39-2.png"'), 'MONOCLO-3148 - Life for Tuning - 39-2.png');
  assert.equal(B.bot_dsSafeFileName('audi-a6c4-2005(W).png'), 'audi-a6c4-2005(W).png');
  assert.equal(B.bot_dsSafeFileName('"x"'), 'x.png');
  assert.equal(B.bot_dsSafeFileName(''), 'print.png');
});

test('Фарба файлу з хаба важливіша за назву (файли без W/B у назві)', () => {
  const idx = B.bot_dsMapIndex([{ print: 'Life for Tuning', product: 'Худі Monoclo Toyota Supra Life for Tuning', check: 'ок', placement: 'позаду', ids: ['idTuneB_____________1', 'idTuneW_____________1'], inks: { idTuneB_____________1: 'B', idTuneW_____________1: 'W' } }]);
  const e = Object.values(idx)[0];
  const files = [{ id: 'idTuneB_____________1', name: 'Копія "MONOCLO-3148 - Life for Tuning - 39-2.png"' }, { id: 'idTuneW_____________1', name: 'Копія "MONOCLO-3164 - Life for Tuning - 39.png"' }];
  assert.deepEqual(J(B.bot_dsPickFiles(B.bot_dsWithInks(files, e.inks), 'Сірий').files.map(f => f.id)), ['idTuneB_____________1']);
  assert.deepEqual(J(B.bot_dsPickFiles(B.bot_dsWithInks(files, e.inks), 'Чорний').files.map(f => f.id)), ['idTuneW_____________1']);
  assert.match(B.bot_dsPickFiles(files, 'Сірий').error, /кілька файлів на спину/, 'без фарби з хаба — не вгадуємо (Юрій, 16.12)');
});

test('Перевірка фарби: перед + спина — ок; два файли на спину — вручну; сторона з хаба', () => {
  const fr = [{ id: 'a', name: 'F1 TREE - W.png' }, { id: 'b', name: 'F1-LOGO-PERED.png' }];
  assert.deepEqual(J(B.bot_dsPickFiles(fr, 'Чорний').files.map(f => f.id)), ['a', 'b']);
  const two = [{ id: 'a', name: 'X - W.png' }, { id: 'c', name: 'X logo.png' }];
  assert.match(B.bot_dsPickFiles(two, 'Чорний').error, /X - W\.png, X logo\.png/);
  const idx = B.bot_dsMapIndex([{ print: 'X', product: 'Худі X', check: 'ок', ids: ['a', 'c'], inks: { a: 'W' }, sides: { c: 'front' } }]);
  const e = Object.values(idx)[0];
  assert.deepEqual(J(e.sides), { c: 'front' });
  assert.deepEqual(J(B.bot_dsPickFiles(B.bot_dsWithInks(two, e.inks, e.sides), 'Чорний').files.map(f => f.id)), ['a', 'c']);
  assert.match(B.bot_dsPickFiles([{ id: 'b', name: 'Y - B.png' }], 'Чорний').error, /немає файлу для чорної/);
});

test('Скасовані після подачі: статуси, план по повідомленнях, текст', () => {
  assert.deepEqual(J(B.bot_dsCancelStatuses([{ id: 1, name: 'Новий' }, { id: 7, name: 'Скасовано' }, { id: 9, name: 'X', alias: 'canceled' }, { id: 44, name: 'Передано на друк' }])), [7, 9]);
  const now = Date.parse('2026-12-16T18:00:00Z');
  const ms = (r) => Date.parse(r.d);
  const rows = [
    { _row: 10, no: 3493, print: 'Принт Jaguar', size: 'XXL', ttn: '20451619453105', status: 'В роботі', paid: 'Не оплачено', msgId: '900', d: '2026-12-16' },
    { _row: 11, no: 3494, print: 'Принт Jaguar', size: 'M', ttn: '20451619453105', status: 'В роботі', paid: 'Не оплачено', msgId: '900#1', d: '2026-12-16' },
    { _row: 12, no: 3400, print: 'Старе', ttn: '20451619000001', status: 'В роботі', paid: 'Не оплачено', msgId: '800', d: '2026-12-01' },
    { _row: 13, no: 3480, print: 'Передано', ttn: '20451619000002', status: 'В роботі', paid: 'Не оплачено', msgId: '850', d: '2026-12-16', handoff: '16.12.2026' },
    { _row: 14, no: 3481, print: 'Не скасоване', ttn: '20451619000003', status: 'В роботі', paid: 'Не оплачено', msgId: '860', d: '2026-12-16' }
  ];
  const cancelled = [{ id: 47481, shipping: { tracking_code: '20451619453105' } }, { id: 1, shipping: { tracking_code: '20451619000001' } }, { id: 2, shipping: { tracking_code: '20451619000002' } }];
  const plan = B.bot_dsCancelPlan(rows, cancelled, now, 3, ms);
  assert.equal(plan.length, 1);
  assert.equal(plan[0].msg, '900'); assert.equal(plan[0].orderId, '47481');
  assert.deepEqual(J(plan[0].nos), [3493, 3494]);
  const t = B.bot_dsCancelText(plan[0]);
  assert.match(t, /СКАСОВАНО — не друкувати/); assert.match(t, /№3493 · Принт Jaguar · XXL/); assert.match(t, /20451619453105/);
});

test('Дубль ручної подачі: та сама ТТН, принт, тип і розмір з іншого повідомлення', () => {
  const orders = [{ no: 3493, print: 'Принт Jaguar XFR X250', type: 'Футболка', size: 'XXL', ttn: '20451619453105', status: 'В роботі', msgId: '900' }];
  const p = { no: 3497, print: 'Принт jaguar xfr x250', type: 'Футболка', size: 'XXL', ttn: '20451619453105' };
  assert.equal(B.bot_dsDupTwin(orders, p, '950').no, 3493);
  assert.equal(B.bot_dsDupTwin(orders, p, '900'), null, 'те саме повідомлення');
  assert.equal(B.bot_dsDupTwin(orders, { ...p, size: 'M' }, '950'), null, 'інший розмір — ще одна річ у посилці');
  assert.equal(B.bot_dsDupTwin([{ ...orders[0], color: 'Чорний' }], { ...p, color: 'Графітовий' }, '950'), null, 'інший колір — ще одна річ (47611)');
  assert.equal(B.bot_dsDupTwin([{ ...orders[0], status: 'Скасовано' }], p, '950'), null);
  assert.equal(B.bot_dsDupTwin(orders, { ...p, ttn: '' }, '950'), null);
});

test('Індивідуальні: тип з артикулу, план «ind», файл дизайнера з повідомлення', () => {
  const ip = (sku, color, size, name) => prod(name || 'Індивідуальний Принт Monoclo', { sku, properties: [{ name: 'Колір', value: color }, { name: 'Розмір', value: size }] });
  assert.equal(B.bot_dsItemInfo(ip('IND-MC-TS-15', 'Білий', 'XS')).type, 'Футболка');
  assert.equal(B.bot_dsItemInfo(ip('IND-MC-0020', 'Чорний', 'S')).type, 'Худі фліс');
  assert.equal(B.bot_dsItemInfo(ip('noflis-12', 'Чорний', 'S')).type, 'Худі не утеплене');
  const o = { id: 1, products: [ip('IND-MC-TS-1', 'Білий', 'XS'), prod('Листівка Monoclo «З Новим роком» (Ялинка)')], shipping: { tracking_code: '20451618420162' }, tags: [] };
  const plan = B.bot_dsPlan(o, B.bot_dsMapIndex(MAP));
  assert.equal(plan.action, 'ind');
  assert.equal(plan.items.length, 2);
  assert.deepEqual(J(B.bot_dsIndLines(3501, plan.items[0].item)), ['3501. Принт нижче', 'Футболка біла', 'XS', 'Принт як на візуалі']);
  assert.equal(B.bot_dsPlan(Object.assign({}, o, { shipping: {} }), B.bot_dsMapIndex(MAP)).reason, 'немає ТТН');
  assert.match(B.bot_dsPlan({ products: [ip('IND-MC-1', 'Чорний', '')], shipping: o.shipping }, {}).reason, /невідомий розмір/);
  assert.equal(B.bot_dsIsInd(o), true);
  assert.equal(B.bot_dsTrigger(Object.assign({ status_id: 1, payment_status: 'paid', source_id: 198, created_at: '2026-12-16 18:00:00' }, o), { autoSources: [212], sinceMs: Date.parse('2026-12-16T10:00:00Z'), ind: true }), 'paid');
  assert.equal(B.bot_dsTrigger(Object.assign({ status_id: 1, payment_status: 'paid', source_id: 198, created_at: '2026-12-16 18:00:00' }, o), { autoSources: [212], sinceMs: Date.parse('2026-12-16T10:00:00Z'), ind: false }), '');
  const f = B.bot_indFileInfo({ message_id: 5, date: 1, chat: { id: -1 }, from: { id: 7, first_name: 'Ліза' }, document: { file_id: 'a', file_unique_id: 'b', file_name: 'x.tif', mime_type: 'image/tiff', file_size: 9 } });
  assert.equal(f.kind, 'document'); assert.equal(f.name, 'x.tif'); assert.equal(f.from_name, 'Ліза');
  assert.equal(B.bot_indFileInfo({ message_id: 6, chat: { id: -1 }, text: 'привіт' }), null);
  assert.equal(B.bot_indFileInfo({ message_id: 6, chat: { id: -1 }, document: { file_id: 'a', file_unique_id: 'b', file_name: 'x.zip', mime_type: 'application/zip' } }), null);
});

test('Принт-хаб: файл не пройшов перевірку (непрозорий фон, мокап) → вручну з причиною', () => {
  const rows = [{ print: 'F1 TREE', product: 'Футболка Monoclo Formula 1 Christmas Tree', check: 'ок', placement: 'позаду', notes: '', others: '',
    ids: ['idTreeW_____________1'], blocked: 'файл не пройшов перевірку в хабі: tree-W.png (фон не прозорий)' }];
  const idx = B.bot_dsMapIndex(rows);
  const p = J(B.bot_dsPlan({ id: 1, products: [prod('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], shipping: { tracking_code: '20451618182643' }, tags: [] }, idx));
  assert.equal(p.action, 'manual');
  assert.match(p.reason, /не пройшов перевірку.*tree-W\.png/);
  assert.equal(B.bot_dsMapIndex([Object.assign({}, rows[0], { blocked: '' })])[B.bot_dsKey(rows[0].product)].blocked, undefined);
});

test('Однакова назва, різні принти: беремо принт за фото позиції, без збігу фото — вручну (Dentist, 19.12)', () => {
  const rows = [
    { print: 'dentist', product: 'Футболка Monoclo Dentist', check: 'ок', placement: 'Позаду', notes: '', others: '', ids: ['idDentW_____________1'], inks: { 'idDentW_____________1': 'W' },
      image: 'https://cdn.shopify.com/s/files/1/0727/8778/7997/files/futbolka-monoclo-dentist-2265967.jpg?v=1' },
    { print: 'Dentist Doctor', product: 'Футболка Monoclo Dentist', check: 'ок', placement: 'Спереду і позаду', notes: '', others: '', ids: ['idPoster____________1', 'idLogo______________1'], sides: { 'idLogo______________1': 'front' },
      image: 'https://cdn.shopify.com/s/files/1/0727/8778/7997/files/futbolka-monoclo-dentist-cornii-6818920.png?v=2' }
  ];
  const idx = B.bot_dsMapIndex(rows);
  assert.equal(B.bot_dsImageKey(shopPic('https://cdn.shopify.com/s/files/1/0727/8778/7997/files/futbolka-monoclo-dentist-cornii-6818920.png?v=9')), 'futbolka-monoclo-dentist-cornii-6818920');
  const pic = u => shopPic('https://cdn.shopify.com/s/files/1/0727/8778/7997/files/' + u);
  const order = (picture) => ({ id: 1, status_id: 1, payment_status: 'paid', source_id: 212, shipping: { tracking_code: '20451621617800' }, tags: [],
    products: [prod('Футболка Monoclo Dentist - Чорний / M', { picture: pic(picture) })] });
  const pNew = B.bot_dsPlan(order('futbolka-monoclo-dentist-cornii-6818920.png'), idx);
  assert.equal(pNew.action, 'post');
  assert.equal(pNew.items[0].entry.print, 'Dentist Doctor');
  const pOld = B.bot_dsPlan(order('futbolka-monoclo-dentist-2265967.jpg'), idx);
  assert.equal(pOld.items[0].entry.print, 'dentist');
  const pNone = B.bot_dsPlan(order('something-else.jpg'), idx);
  assert.equal(pNone.action, 'manual');
  assert.match(pNone.reason || JSON.stringify(pNone), /однаковою назвою|кілька товарів/);
});

test('Нова ТТН після подачі (Юрій, 21.12, 47746): останній запис «надіслано»/«ТТН змінено» за 3 дні проти ТТН у KeyCRM', () => {
  const now = Date.parse('2026-12-22T00:00:00Z');
  const log = [
    { at: now - 3600e3 * 26, orderId: '47746', result: 'надіслано', nos: '3792', ttn: '20451622997533' },
    { at: now - 3600e3 * 20, orderId: '47700', result: 'надіслано', nos: '3760, 3761', ttn: '20451620000001' },
    { at: now - 3600e3 * 10, orderId: '47700', result: 'ТТН змінено', nos: '3760, 3761', ttn: '20451620000002' },
    { at: now - 864e5 * 5, orderId: '47500', result: 'надіслано', nos: '3500', ttn: '20451610000001' },
    { at: now - 3600e3, orderId: '47801', result: 'вручну', nos: '', ttn: '20451630000001' }
  ];
  const kc = (id, ttn) => ({ id, shipping: { tracking_code: ttn } });
  const ch = J(B.bot_dsTtnChanges(log, [kc(47746, '20451623721422'), kc(47700, '20451620000002'), kc(47500, '20451610000009'), kc(47801, '20451630000009'), kc(47999, '20451640000001')], now, 3));
  assert.deepEqual(ch.map(c => [c.orderId, c.oldTtn, c.newTtn, c.nos]), [['47746', '20451622997533', '20451623721422', [3792]]]);
  // ТТН прибрали (порожня) — не чіпаємо
  assert.equal(B.bot_dsTtnChanges(log, [kc(47746, '')], now, 3).length, 0);
  assert.match(B.bot_dsTtnChangeText(ch[0]), /НОВА ТТН.*№3792.*20451623721422[\s\S]*Стара 20451622997533/);
  // час з журналу: «дд.мм гг:хх» без року
  const ms = B.bot_dsLogMs('21.12 19:53', now);
  assert.ok(Math.abs(ms - Date.parse('2026-12-21T17:53:00Z')) < 3 * 3600e3);
  assert.ok(B.bot_dsLogMs('31.12 10:00', Date.parse('2027-01-02T00:00:00Z')) < Date.parse('2027-01-01T00:00:00Z'), 'грудень у січні — минулий рік');
  assert.equal(B.bot_dsLogMs('', now), 0);
});

test('Заміни в CRM (Юрій 22.12): додаємо артикул за ціною заглушки з тим самим кольором і розміром', () => {
  const ph = (id, sku, color, size, price, extra = {}) => ({ id, name: 'Індивідуальний Принт Monoclo', sku, price, quantity: 1, properties: [{ name: 'Колір', value: color }, { name: 'Розмір', value: size }], ...extra });
  const order = { id: 47783, products: [ph(1, 'IND-MC-0022', 'Чорний', 'L', 1999, { discount_amount: 100 }), ph(2, 'IND-MC-TS-3', 'Білий', 'M', 1450)] };
  let r = J(B.bot_dsReplacePlan(order, { sku: '5552179953', color: 'Чорний', size: 'L', type: 'Худі фліс' }));
  assert.equal(r.line.id, 1);
  assert.deepEqual(r.body, { products: [{ sku: '5552179953', quantity: 1, price: 1999, discount_amount: 100 }] });
  r = J(B.bot_dsReplacePlan(order, { sku: 'X1', color: 'Білий', size: 'M', type: 'Футболка' }));
  assert.equal(r.line.id, 2);
  assert.match(B.bot_dsReplacePlan(order, { sku: 'X1', color: 'Сірий', size: 'M' }).error, /немає заглушки/);
  const done = { products: order.products.concat([{ id: 3, sku: '5552179953', name: 'Худі Monoclo Camp Nou - Чорний / L / Фліс' }]) };
  assert.equal(B.bot_dsReplacePlan(done, { sku: '5552179953', color: 'Чорний', size: 'L' }).already, true, 'повторне натискання не додає вдруге');
  assert.equal(B.bot_dsPlan(done, {}).action, 'manual', 'поки заглушка є — не подаємо');
});

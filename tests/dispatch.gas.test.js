// Автоподача на друк на імітації Apps Script: KeyCRM → (тест: власнику | робочий: група + таблиця + статус KeyCRM).
const test = require('node:test');
const assert = require('node:assert/strict');
const { newEnv } = require('./gasmock');

const OWNER = 111, GROUP = -1001234567890, ORD_T = 5;
const shop = n => ({ thumbnail: 'https://morningstar.api.keycrm.app/file-storage/remote?url=' + encodeURIComponent('https://cdn.shopify.com/' + n + '.jpg') });

const DRIVE = {
  idTreeW_____________1: 'F1-TREE-w.png', idTreeB_____________1: 'F1-TREE-B.png',
  idHolW______________1: 'F1-HOLIDAYS-W.png', idHolB______________1: 'F1-HOLIDAYS-B.png', idLogo______________1: 'F1-LOGO-PERED.png'
};
const MAP_HEAD = ['№', 'Принт (як у чаті)', 'Подач за 3 міс', 'Подач усього', 'Остання подача', 'Футболок/худі', 'Товар Shopify (перевірено по ТТН)', 'Перевірка',
  'Звідки замовлення', 'Розміщення', 'Позначки', 'Файл для чорної речі (W)', 'Файл для білої речі (B)', 'Інші файли (перед/лого)', 'Файл на Диску (W)',
  'Файл на Диску (B)', 'Ширина друку, см', 'Інші товари цього принта', 'ID файлів на Диску', 'Якість файлів (≥300 dpi)'];
const mapRow = (no, print, product, check, placement, notes, ids) => [no, print, 1, 1, '', '', product, check, '', placement, notes, '', '', '', '', '', '29', '', ids, 'ок'];

function setup() {
  const env = newEnv({ driveNames: DRIVE });
  env.setup();
  env.props.TG_TOKEN = '123:ABCDEFGHIJKLMNOPQRSTUVWXYZ'; env.props.BOT_ENABLED = '1'; env.props.KEYCRM_KEY = 'test-key';
  env.ctx.bot_setSetting('OWNER_IDS', String(OWNER));
  env.ctx.bot_setSetting('GROUP_CHAT_ID', GROUP);
  env.ctx.bot_setSetting('ORDERS_THREAD_ID', ORD_T);
  env.ctx.bot_setSetting('DISPATCH_RICH', 'ні');                       // старі тести — підписом; таблиця — окремим тестом
  env.setNow('2026-10-07T07:00:00Z');                                   // 10:00 за Києвом
  const map = env.ss.insertSheet('Мапа принтів');
  map.getRange(1, 1, 4, MAP_HEAD.length).setValues([MAP_HEAD,
    mapRow(1, 'F1 TREE', 'Футболка Monoclo Formula 1 Christmas Tree', 'ок', 'позаду', '', 'idTreeW_____________1, idTreeB_____________1'),
    mapRow(2, 'f1 holidays + f1 logo pered', 'Худі Monoclo F1 Happy Holidays', 'ок', 'як на візуалі (перед+зад)', 'ПОЛУТОН', 'idHolW______________1, idHolB______________1, idLogo______________1'),
    mapRow(3, 'NORRIS KISS (W)', 'Худі Monoclo Infiniti FX37', 'перевірити товар', 'позаду', '', 'idTreeW_____________1')]);
  // одне замовлення менеджер уже подав руками (№3400)
  env.ctx.bot_appendOrderRow({ no: 3400, date: new Date(), print: 'Принт X', type: 'Футболка', color: 'Чорний', size: 'M', placement: 'Позаду', prints: 1, ttn: '20450000000001', cost: 420, status: 'В роботі', paid: 'Не оплачено', msgId: '1' }, []);

  env.kc = { orders: [], puts: [] };
  env.state.keycrm = (method, path, body) => {
    if (/^\/order\/status/.test(path)) return { data: [{ id: 44, name: 'Передано на друк' }, { id: 46, name: 'Готово до друку' }] };
    if (method === 'put') { env.kc.puts.push({ path, body }); const id = Number(path.split('/')[2]); env.kc.orders.forEach(o => { if (o.id === id) o.status_id = body.status_id; }); return { id }; }
    const st = Number((path.match(/filter\[status_id\]=(\d+)/) || [])[1]);
    return { data: env.kc.orders.filter(o => o.status_id === st) };
  };
  return env;
}

const order = (id, products, extra) => Object.assign({ id, status_id: 1, payment_status: 'paid', source_id: 212, created_at: '2026-10-07T07:30:00.000000Z',
  shipping: { tracking_code: '2045161818' + String(id).slice(-4) }, tags: [], products }, extra || {});
const P = (name, qty) => ({ name, sku: 'S', quantity: qty || 1, picture: shop(name.length), properties: [] });

test('Тестовий режим: подача лише власнику в особисті, таблиця і KeyCRM не змінюються, повтору немає', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('тест');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47001, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  const out = env.ctx.bot_dispatchRun();
  assert.match(out, /#47001: тест №3401/);
  const toOwner = env.tg.sent.filter(s => String(s.chat_id) === String(OWNER));
  const photo = toOwner.find(s => s.method === 'sendPhoto');
  assert.ok(photo, 'візуал надіслано');
  assert.match(photo.caption, /^🧪 ТЕСТ/);
  assert.match(photo.caption, /3401\. Принт F1 TREE\nФутболка чорна\nL\nПринт позаду\n\n20451618187001/);
  assert.deepEqual(toOwner.filter(s => s.method === 'sendDocument').map(s => s.document), ['F1-TREE-w.png']);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0, 'у групу нічого');
  assert.equal(env.ctx.bot_readOrders().length, 1, 'у таблицю нічого');
  assert.equal(env.kc.puts.length, 0, 'KeyCRM не чіпаємо');
  const n = env.tg.sent.length;
  env.ctx.bot_dispatchRun();
  assert.equal(env.tg.sent.length, n, 'вдруге те саме не надсилаємо');
});

test('Робочий режим: худі чи футболка з кепкою в групу не йдуть, власник отримує «вручну» (02.01)', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47986, [P('Кепка Red Bull Racing Washed Graphite'), P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47986: вручну/);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0, 'у групу нічого');
  assert.equal(env.ctx.bot_readOrders().length, 1, 'у таблицю нічого');
  assert.ok(env.tg.sent.some(s => String(s.chat_id) === String(OWNER) && /#47986[\s\S]*є кепка/.test(s.text || '')));
});

test('Робочий режим: група + рядки «Замовлення» + статус KeyCRM 44; два товари, ПОЛУТОН, ТЕРМІНОВО, файли під колір', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47002, [
    P('Футболка Monoclo Formula 1 Christmas Tree - Білий / M'),
    P('Худі Monoclo F1 Happy Holidays - Чорний / XL / Фліс (утеплений)')
  ], { status_id: 46, payment_status: 'not_paid', source_id: 198, tags: [{ name: '😈 ПРІОРІТЕТ 😈' }] }));
  const out = env.ctx.bot_dispatchRun();
  assert.match(out, /#47002: надіслано №3401, 3402/);

  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  const first = group.find(s => s.method === 'sendMediaGroup' && s.caption);
  assert.ok(first, 'два різні фото — альбомом');
  assert.equal(Number(first.message_thread_id), ORD_T);
  assert.equal(first.caption, '3401. Принт F1 TREE\nФутболка біла\nM\nПринт позаду\n\n' +
    '3402. Принт f1 holidays + f1 logo pered\nХуді чорне з флісом\nXL\nПринт як на візуалі\n‼️ПОЛУТОН\n\n20451618187002\n❗️ТЕРМІНОВО');
  assert.equal(first.caption_html, '<b>3401. Принт F1 TREE</b>\nФутболка біла\nM\nПринт позаду\n\n' +
    '<b>3402. Принт f1 holidays + f1 logo pered</b>\nХуді чорне з флісом\nXL\nПринт як на візуалі\n<b>‼️ПОЛУТОН</b>\n\n<code>20451618187002</code>\n<b>❗️ТЕРМІНОВО</b>', 'розмітка: номер жирним, ТТН моноширинним');
  // три файли — одним блоком документів, у кожного свій підпис
  const docs = group.filter(s => s.method === 'sendMediaGroup' && s.type === 'document');
  assert.deepEqual(docs.map(s => s.document + ' · ' + s.caption),
    ['F1-TREE-B.png · 3401 · на білу річ', 'F1-HOLIDAYS-W.png · 3402 · на чорну річ', 'F1-LOGO-PERED.png · 3402 · на чорну річ']);
  assert.equal(docs[0].caption_html, '<b>3401</b> · на білу річ');
  assert.equal(group.filter(s => s.method === 'sendDocument').length, 0);

  const rows = env.ctx.bot_readOrders().filter(o => o.no >= 3401);
  assert.deepEqual(JSON.parse(JSON.stringify(rows.map(r => [r.no, r.type, r.color, r.size, r.ttn, r.cost, r.status]))), [
    [3401, 'Футболка', 'Білий', 'M', '20451618187002', 420, 'В роботі'],
    [3402, 'Худі фліс', 'Чорний', 'XL', '20451618187002', 740, 'В роботі']
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(env.kc.puts)), [{ path: '/order/47002', body: { status_id: 44 } }]);

  const n = env.tg.sent.length;
  env.ctx.bot_dispatchRun();
  assert.equal(env.tg.sent.length, n, 'статус уже 44 і є в журналі — повтору немає');
});

test('Вручну: товару немає в «Мапі» / рядок не перевірено → лише повідомлення власнику; ТТН уже в таблиці → не дублюємо', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47003, [P('Худі Monoclo Infiniti FX37 - Чорний / M / Фліс (утеплений)')]));
  env.kc.orders.push(order(47004, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { shipping: { tracking_code: '20450000000001' } }));
  env.kc.orders.push(order(47005, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { created_at: '2026-10-06T10:00:00.000000Z' }));
  env.ctx.bot_dispatchRun();
  const owner = env.tg.sent.filter(s => String(s.chat_id) === String(OWNER)).map(s => s.text);
  assert.equal(owner.length, 1);
  assert.match(owner[0], /#47003<\/b> треба подати на друк вручну.*Infiniti FX37.*немає в «Мапі принтів»/);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0);
  assert.equal(env.kc.puts.length, 0);
  const log = env.rows('Автоподача').map(r => r[1] + ' ' + r[3]);
  assert.deepEqual(log, ['47003 вручну', '47004 вже в таблиці']);           // 47005 створено до запуску — не чіпаємо
  env.ctx.bot_dispatchRun();
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(OWNER)).length, 1, 'повідомлення «вручну» — один раз');
});

test('Вимкнено або без ключа — тиша', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('вимкнено');
  env.kc.orders.push(order(47006, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.props.DISPATCH_LAST_TS = '0';
  env.ctx.bot_dispatchTick();
  assert.equal(env.tg.sent.length, 0);
  assert.equal((env.state.kcCalls || []).length, 0);
});

test('Принт-хаб: подачі й «вручну» записуються в хаб, «Спробувати ще раз» знову планує замовлення', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const calls = []; let retry = [];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/map') return { ok: true, rows: [] };
    if (path === '/api/retry') return { ok: true, orders: retry };
    return { ok: true, saved: 1 };
  };
  env.ctx.bot_dsSetMode_('тест');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47010, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.kc.orders.push(order(47011, [P('Худі Monoclo Невідомий принт - Чорний / M / Фліс (утеплений)')]));
  env.ctx.bot_dispatchRun();
  const posts = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(posts.map(r => [r.order_id, r.result]), [['47010', 'тест'], ['47011', 'вручну']]);
  assert.equal(posts[0].items[0].title, 'Футболка Monoclo Formula 1 Christmas Tree');
  assert.equal(posts[0].items[0].size, 'L');
  assert.ok(env.tg.sent.some(s => /Черга в хабі: https:\/\/hub\.test\/queue/.test(s.text || '')), 'посилання на чергу у сповіщенні');
  // без повтору — не чіпаємо
  calls.length = 0;
  env.ctx.bot_dispatchRun();
  assert.equal(calls.filter(c => c.path === '/api/dispatches').length, 0);
  // повтор з хабу
  retry = ['47011'];
  env.ctx.bot_dispatchRun();
  assert.deepEqual(calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0].order_id), ['47011']);
  // хаб упав — подача не ламається
  env.ctx.bot_hub = () => { throw new Error('HTTP 502'); };
  env.kc.orders.push(order(47012, [P('Футболка Monoclo Formula 1 Christmas Tree - Білий / S')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47012: тест/);
});

test('Принт-хаб: «Подати в групу» — робочий режим лише для цього замовлення, у будь-яку годину; помилка повертає в чергу', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const calls = []; let submit = ['47020'];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/map') return { ok: true, rows: [] };
    if (path === '/api/submit') return { ok: true, orders: submit };
    if (path === '/api/retry') return { ok: true, orders: [] };
    return { ok: true, saved: 1 };
  };
  const kc = env.state.keycrm;
  env.state.keycrm = (method, path, body) => {
    const m = method === 'get' && path.match(/^\/order\/(\d+)\?/);
    if (m) { const o = env.kc.orders.find(x => x.id === Number(m[1])); return o || { __code: 404, message: 'not found' }; }
    return kc(method, path, body);
  };
  env.ctx.bot_dsSetMode_('тест');
  env.setNow('2026-10-07T21:30:00Z');                                   // 00:30 за Києвом — поза годинами автоподачі
  env.kc.orders.push(Object.assign(order(47020, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]), { tags: [{ name: '😈 ПРІОРІТЕТ 😈' }] }));
  env.ctx.bot_dispatchTick();
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  assert.ok(group.some(s => s.method === 'sendPhoto' && /^3401\. Принт F1 TREE/.test(s.caption)), 'візуал у групі без позначки ТЕСТ');
  assert.deepEqual(group.filter(s => s.method === 'sendDocument').map(s => s.document), ['F1-TREE-w.png']);
  assert.equal(env.ctx.bot_readOrders().length, 2, 'рядок у «Замовленнях»');
  assert.deepEqual(env.kc.puts.map(p => p.body.status_id), [44]);
  const rep = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(rep.map(r => [r.order_id, r.mode, r.result]), [['47020', 'робочий', 'надіслано']]);
  assert.equal(rep[0].urgent, true, 'хаб ставить термінове першим');
  assert.equal(rep[0].items[0].kind, 'print');
  assert.equal(env.ctx.bot_dsMode_(), 'тест', 'режим не змінився');
  // хаб ще раз надіслав той самий запит — дубля в групі немає (ТТН уже в таблиці)
  const n = group.length;
  env.ctx.bot_dispatchTick();
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, n);
  // замовлення не знайдено → у хаб «вручну» з причиною, власнику попередження
  submit = ['47999']; calls.length = 0;
  env.ctx.bot_dispatchTick();
  const bad = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(bad.map(r => [r.order_id, r.result]), [['47999', 'вручну']]);
  assert.match(bad[0].details, /не вдалося подати з хабу/);
  assert.ok(env.tg.sent.some(s => /#47999<\/b> з Принт-хабу не подано/.test(s.text || '')));
});

test('Робочий режим: листівка в тому ж підписі окремим номером, без файлу; рядок «Листівка» в таблиці', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47030, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), P('Листівка Monoclo «З Новим роком» (Ялинка)')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47030: надіслано №3401, 3402/);
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  const media = group.filter(s => s.method === 'sendMediaGroup');
  assert.equal(media.length, 2, 'фото футболки й фото листівки одним альбомом');
  assert.match(media[0].caption, /3401\. Принт F1 TREE\nФутболка чорна\nL\nПринт позаду\n\n3402\. Листівка Ялинка\n\n20451618187030/);
  assert.deepEqual(group.filter(s => s.method === 'sendDocument').map(s => s.document), ['F1-TREE-w.png']);
  const rows = env.ctx.bot_readOrders().filter(o => o.ttn === '20451618187030');
  assert.deepEqual(JSON.parse(JSON.stringify(rows.map(o => [o.no, o.type]))), [[3401, 'Футболка'], [3402, 'Листівка']]);
});

test('Принт-хаб: продажі за 30 днів раз на добу', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const sent = [];
  env.ctx.bot_hub = (method, path, body) => { sent.push({ path, body }); return { ok: true }; };
  const now = Date.parse('2026-10-07T07:00:00Z');
  const iso = (d) => new Date(now - d * 864e5).toISOString().replace('Z', '000Z');
  env.state.keycrm = (method, path) => {
    const page = Number((path.match(/page=(\d+)/) || [])[1]);
    if (page === 1) return { data: [order(1, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L', 2)], { created_at: iso(1) }), order(2, [P('Футболка Monoclo Formula 1 Christmas Tree - Білий / S')], { created_at: iso(10) })] };
    if (page === 2) return { data: [order(3, [P('Футболка Monoclo Formula 1 Christmas Tree - Білий / S')], { created_at: iso(40) })] };
    return { data: [] };
  };
  env.ctx.bot_hubSalesTick();
  const s = sent.find((x) => x.path === '/api/sales');
  assert.ok(s, 'надіслано');
  assert.deepEqual(J2(s.body.rows), [{ title: 'Футболка Monoclo Formula 1 Christmas Tree', n: 3 }]);
  sent.length = 0;
  env.ctx.bot_hubSalesTick();
  assert.equal(sent.length, 0, 'вдруге за день не надсилаємо');
});
function J2(x) { return JSON.parse(JSON.stringify(x)); }

test('Робочий режим: два однакові худі — два фото, а спільний файл один раз з обома номерами (Юрій, 16.12)', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47031, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / M'), P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47031: надіслано №3401, 3402/);
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  assert.equal(group.filter(s => s.method === 'sendMediaGroup').length, 2, 'фото на кожну річ');
  assert.deepEqual(group.filter(s => s.method === 'sendDocument').map(s => s.document + ' · ' + s.caption), ['F1-TREE-w.png · 3401, 3402 · на чорну річ']);
});

test('Принт-хаб: «Підготувати» і заміна кольору (графітова як сіра) — тест власнику, у хаб із color_from', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const calls = []; let prep = ['47040'], submit = [];
  const ov = { '47040': [{ name: 'Футболка Monoclo Formula 1 Christmas Tree - Графітовий / M', color: 'Сірий' }] };
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/map') return { ok: true, rows: [] };
    if (path === '/api/prepare-orders') return { ok: true, orders: prep, overrides: ov };
    if (path === '/api/submit') return { ok: true, orders: submit, overrides: ov };
    if (path === '/api/retry') return { ok: true, orders: [] };
    return { ok: true, saved: 1 };
  };
  const kc = env.state.keycrm;
  env.state.keycrm = (method, path, body) => {
    const m = method === 'get' && path.match(/^\/order\/(\d+)\?/);
    if (m) { const o = env.kc.orders.find(x => x.id === Number(m[1])); return o ? JSON.parse(JSON.stringify(o)) : { __code: 404, message: 'not found' }; }
    return kc(method, path, body);
  };
  env.ctx.bot_dsSetMode_('вимкнено');
  env.kc.orders.push(order(47040, [P('Футболка Monoclo Formula 1 Christmas Tree - Графітовий / M')]));
  env.ctx.bot_dispatchTick();
  const owner = env.tg.sent.filter(s => String(s.chat_id) === String(OWNER));
  assert.ok(owner.some(s => /Футболка сіра/.test(s.caption || '')), 'тест власнику як сіра');
  assert.deepEqual(owner.filter(s => s.method === 'sendDocument').map(s => s.document), ['F1-TREE-B.png'], 'файл B для сірої');
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0, 'у групу нічого');
  const rep = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(rep.map(r => [r.order_id, r.mode, r.result]), [['47040', 'тест', 'тест']]);
  assert.equal(rep[0].items[0].color, 'Сірий');
  assert.equal(rep[0].items[0].color_from, 'Графітовий');
  assert.ok(env.kc.orders[0].products[0].properties === undefined || !env.kc.orders[0].products[0].properties.some(p => p.name === 'color'), 'KeyCRM-копія не змінена');
  // без заміни графітова теж подається — як сіра, файл B (Юрій, 18.12)
  prep = ['47041']; calls.length = 0;
  env.kc.orders.push(order(47041, [P('Футболка Monoclo Formula 1 Christmas Tree - Графітовий / L')]));
  env.ctx.bot_dispatchTick();
  const r2 = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(r2.map(r => [r.order_id, r.result]), [['47041', 'тест']]);
  assert.equal(r2[0].items[0].color, 'Графітовий');
  // «Подати в групу» з тією ж заміною
  prep = []; submit = ['47040'];
  env.ctx.bot_dispatchTick();
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  assert.ok(group.some(s => /Футболка сіра/.test(s.caption || '')));
});

test('Подача таблицею (rich message) у групу; Telegram не прийняв — звичайний підпис', () => {
  const env = setup();
  env.ctx.bot_setSetting('DISPATCH_RICH', 'так');
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47050, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), P('Листівка Monoclo «З Новим роком» (Ялинка)')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47050: надіслано №3401, 3402/);
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  const rich = group.filter(s => s.method === 'sendRichMessage');
  assert.equal(rich.length, 1);
  assert.equal(Number(rich[0].message_thread_id), ORD_T);
  assert.match(rich[0].rich_message.html, /<tg-collage>/);
  assert.match(rich[0].rich_message.html, /<td><b>3401<\/b><\/td><td>F1 TREE<\/td><td>Футболка чорна<\/td><td><b>L<\/b><\/td>/);
  assert.doesNotMatch(rich[0].rich_message.html, /ТЕСТ/);
  assert.equal(group.filter(s => s.method === 'sendMediaGroup' && s.type === 'photo').length, 0, 'без окремого альбому фото');
  assert.deepEqual(group.filter(s => s.method === 'sendDocument').map(s => s.document), ['F1-TREE-w.png']);
  assert.equal(env.ctx.bot_readOrders().filter(o => o.ttn === '20451618187050').length, 2, 'рядки в таблиці як раніше');
  // Telegram не прийняв таблицю → старий підпис з фото
  env.state.richFail = true;
  env.kc.orders.push(order(47051, [P('Футболка Monoclo Formula 1 Christmas Tree - Білий / S')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47051: надіслано №3403/);
  const g2 = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP) && s.method === 'sendPhoto');
  assert.ok(g2.some(s => /^3403\. Принт F1 TREE/.test(s.caption)));
});

test('Кеш Telegram file_id: повторна подача файлів без обробки й завантаження; швидкий цикл питає хаб, поки є робота', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  if (!env.ctx.Utilities.base64Encode) env.ctx.Utilities.base64Encode = (b) => Buffer.from(b).toString('base64');
  const calls = [];
  let pending = [{ ok: true, hot: true, submit: 1 }, { ok: true, hot: false }];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push(path);
    if (path === '/api/prepare') return { ok: true, unchanged: true };
    if (path === '/api/pending') return pending.shift() || { ok: true, hot: false };
    if (path === '/api/submit') return { ok: true, orders: [] };
    return { ok: true };
  };
  const sends = [{ id: 'idTreeW_____________1', label: '1 · на чорну річ' }, { id: 'idLogo______________1', label: '1 · перед' }];
  env.ctx.bot_dsSendFiles_(OWNER, '', sends);
  assert.equal(calls.filter(p => p === '/api/prepare').length, 2, 'перший раз — обробка в хабі');
  env.ctx.bot_dsSendFiles_(OWNER, '', sends);
  env.ctx.bot_dsSendFile_(OWNER, '', 'idTreeW_____________1', '2 · на чорну річ');
  assert.equal(calls.filter(p => p === '/api/prepare').length, 2, 'вдруге — з кешу');
  const docs = env.tg.sent.filter(s => s.type === 'document' || s.method === 'sendDocument').map(s => s.document);
  assert.deepEqual(docs, ['F1-TREE-w.png', 'F1-LOGO-PERED.png', 'tgfile:F1-TREE-w.png', 'tgfile:F1-LOGO-PERED.png', 'tgfile:F1-TREE-w.png']);

  env.props.KEYCRM_KEY = 'test-key';
  calls.length = 0;
  env.ctx.bot_dsFastLoop_(Date.now());
  assert.deepEqual(calls.filter(p => p === '/api/pending' || p === '/api/submit'), ['/api/pending', '/api/submit', '/api/pending'], 'гаряче → подача → холодно → вихід');
});

test('Швидка подача хабом: пакет із тесту, копія номерів, запис подачі хабу в таблицю без дублів', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  if (!env.ctx.Utilities.base64Encode) env.ctx.Utilities.base64Encode = (b) => Buffer.from(b).toString('base64');
  const calls = []; let prep = ['47050'], outbox = [];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/map') return { ok: true, rows: [] };
    if (path === '/api/prepare-orders') return { ok: true, orders: prep, overrides: {} };
    if (path === '/api/submit') return { ok: true, orders: [] };
    if (path === '/api/retry') return { ok: true, orders: [] };
    if (path === '/api/outbox') return { ok: true, rows: outbox };
    if (path === '/api/prepare') return { ok: true, unchanged: true };
    return { ok: true, saved: 1 };
  };
  const kc = env.state.keycrm;
  env.state.keycrm = (method, path, body) => {
    const m = method === 'get' && path.match(/^\/order\/(\d+)\?/);
    if (m) { const o = env.kc.orders.find(x => x.id === Number(m[1])); return o ? JSON.parse(JSON.stringify(o)) : { __code: 404, message: 'not found' }; }
    return kc(method, path, body);
  };
  env.ctx.bot_dsSetMode_('тест');
  env.kc.orders.push(order(47050, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.ctx.bot_dispatchTick();
  // копія номерів пішла в хаб
  const mir = calls.filter(c => c.path === '/api/mirror').map(c => c.body);
  assert.equal(mir[0].max_no, 3400);
  assert.equal(String(mir[0].group_chat), String(GROUP));
  assert.ok(mir[0].ttns.includes('20450000000001'));
  // тестова підготовка → пакет із заглушками і file_id файлу (щойно надісланого власнику)
  const rep = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  const pkg = rep[0].package;
  assert.equal(rep[0].result, 'тест');
  assert.equal(pkg.n, 1);
  assert.match(pkg.caption, /^990000\. Принт F1 TREE/);
  assert.match(pkg.caption_html, /<b>990000\. Принт F1 TREE<\/b>/);
  assert.deepEqual(JSON.parse(JSON.stringify(pkg.files.map(f => [f.name, f.tg, f.label]))), [['F1-TREE-w.png', 'tgfile:F1-TREE-w.png', '990000 · на чорну річ']]);

  // хаб подав у групу як №3401 → бот пише рядок, статус 44, журнал, «done»
  const caption = pkg.caption.replace(/\b990000\b/g, '3401');
  outbox = [{ id: 7, order_id: '47050', nos: '3401', first_no: 3401, n: 1, ttn: pkg.ttn, caption, files: [], files_ok: true, details: pkg.details,
    msg: { message_id: 5000, date: Math.floor(Date.now() / 1000), chat: { id: GROUP, type: 'supergroup' }, message_thread_id: ORD_T, is_topic_message: true } }];
  prep = []; calls.length = 0;
  env.ctx.bot_dsOutboxTick_();
  const rows = env.ctx.bot_readOrders();
  assert.equal(rows.length, 2);
  assert.equal(rows[1].no, 3401);
  assert.equal(rows[1].msgId, '5000');
  assert.deepEqual(env.kc.puts.map(p => p.body.status_id), [44]);
  assert.ok(calls.some(c => c.path === '/api/outbox/7/done'));
  const rep2 = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  assert.deepEqual(JSON.parse(JSON.stringify(rep2.map(r => [r.order_id, r.mode, r.result, r.nos]))), [['47050', 'робочий', 'надіслано', '3401']]);
  assert.equal(calls.filter(c => c.path === '/api/mirror').pop().body.max_no, 3401, 'копія номерів одразу оновлена');
  // хаб ще раз віддав той самий запис → дубля в таблиці немає
  env.ctx.bot_dsOutboxTick_();
  assert.equal(env.ctx.bot_readOrders().length, 2);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0, 'у групу бот нічого не слав — подав хаб');
});

test('Скасовані після подачі (Юрій, 16.12): відповідь у групі «не друкувати», рядки «Скасовано» з собівартістю 0, один раз', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47002, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.ctx.bot_dispatchRun();
  const row = env.ctx.bot_readOrders().find(o => o.no === 3401);
  assert.equal(row.status, 'В роботі');
  const state = env.state.keycrm;
  env.state.keycrm = (method, path, body) => {
    if (/^\/order\/status/.test(path)) return { data: [{ id: 44, name: 'Передано на друк' }, { id: 46, name: 'Готово до друку' }, { id: 19, name: 'Скасовано' }] };
    return state(method, path, body);
  };
  env.kc.orders[0].status_id = 19;                                    // скасували в KeyCRM
  env.setNow('2026-10-07T09:00:00Z');
  env.ctx.bot_dsCancelTick_();
  const r2 = env.ctx.bot_readOrders().find(o => o.no === 3401);
  assert.equal(r2.status, 'Скасовано'); assert.equal(r2.cost, 0);
  assert.match(r2.note, /Скасовано в KeyCRM #47002/);
  const g = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP) && /СКАСОВАНО/.test(s.text || ''));
  assert.equal(g.length, 1);
  assert.equal(g[0].reply_parameters.message_id, Number(row.msgId));
  assert.ok(env.tg.sent.some(s => String(s.chat_id) === String(OWNER) && /скасували після подачі/.test(s.text || '')));
  env.setNow('2026-10-07T09:30:00Z');
  env.ctx.bot_dsCancelTick_();
  assert.equal(env.tg.sent.filter(s => /СКАСОВАНО/.test(s.text || '')).length, 1, 'повтору немає');
  // старе замовлення №3400 (без замовлення KeyCRM у скасованих) не чіпаємо
  assert.equal(env.ctx.bot_readOrders().find(o => o.no === 3400).status, 'В роботі');
});

test('Нова ТТН після подачі (Юрій, 21.12): таблиця, підпис посту, відповідь «НОВА ТТН», один раз', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47002, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.ctx.bot_dispatchRun();
  const row = env.ctx.bot_readOrders().find(o => o.no === 3401);
  const oldTtn = row.ttn;
  const state = env.state.keycrm; let lists = 0;
  env.state.keycrm = (method, path, body) => {
    if (/filter\[updated_between\]/.test(path)) { lists++; return { data: env.kc.orders.map(o => JSON.parse(JSON.stringify(o))) }; }
    const m = path.match(/^\/order\/(\d+)/);
    if (m) return JSON.parse(JSON.stringify(env.kc.orders.find(x => x.id === Number(m[1]))));
    return state(method, path, body);
  };
  env.setNow('2026-10-07T09:00:00Z');
  env.ctx.bot_dsTtnTick_();
  assert.equal(lists, 1);
  assert.equal(env.ctx.bot_readOrders().find(o => o.no === 3401).ttn, oldTtn, 'ТТН та сама — нічого');
  env.kc.orders[0].shipping.tracking_code = '20459999999999';               // менеджер створив нову ТТН
  env.setNow('2026-10-07T09:20:00Z');
  env.ctx.bot_dsTtnTick_();
  const r2 = env.ctx.bot_readOrders().find(o => o.no === 3401);
  assert.equal(r2.ttn, '20459999999999');
  assert.match(r2.note, new RegExp('ТТН змінено з ' + oldTtn));
  const ed = env.tg.calls.filter(c => c.method === 'editMessageCaption');
  assert.equal(ed.length, 1);
  assert.equal(ed[0].payload.message_id, Number(row.msgId));
  assert.match(ed[0].payload.caption, /<b>3401\. Принт F1 TREE<\/b>[\s\S]*<code>20459999999999<\/code>/);
  const g = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP) && /НОВА ТТН/.test(s.text || ''));
  assert.equal(g.length, 1);
  assert.equal(g[0].reply_parameters.message_id, Number(row.msgId));
  assert.ok(env.tg.sent.some(s => String(s.chat_id) === String(OWNER) && /нова ТТН/.test(s.text || '') && /Підпис посту в групі виправив/.test(s.text || '')));
  env.setNow('2026-10-07T09:40:00Z');
  env.ctx.bot_dsTtnTick_();
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP) && /НОВА ТТН/.test(s.text || '')).length, 1, 'повтору немає');
});

test('Заміни в CRM (22.12): хаб просить → бот додає артикул у KeyCRM за ціною заглушки → відповідь у хаб', () => {
  const env = setup();
  const o = { id: 47783, products: [{ id: 1, name: 'Індивідуальний Принт Monoclo', sku: 'IND-MC-0022', price: 1999, quantity: 1, properties: [{ name: 'Колір', value: 'Чорний' }, { name: 'Розмір', value: 'L' }] }], shipping: { tracking_code: '20451600000001' } };
  const puts = [];
  env.state.keycrm = (method, path, body) => {
    if (method === 'get' && /^\/order\/47783/.test(path)) return JSON.parse(JSON.stringify(o));
    if (method === 'get' && /^\/offers\?filter\[sku\]=5552179953/.test(path)) return { data: [{ id: 9, sku: '5552179953' }] };
    if (method === 'get' && /^\/offers/.test(path)) return { data: [] };
    if (method === 'put') { puts.push([path, body]); o.products.push({ id: 2, sku: body.products[0].sku, price: body.products[0].price, quantity: 1, name: 'Худі Monoclo Camp Nou - Чорний / L / Фліс' }); return { id: 47783 }; }
    throw new Error('неочікувано ' + method + ' ' + path);
  };
  const hubCalls = [];
  env.ctx.bot_hubEnabled_ = () => true;
  env.ctx.bot_hub = (method, path, body) => {
    hubCalls.push([method, path, body]);
    if (path === '/api/crm-replace') return { ok: true, rows: [{ id: 5, order_id: '47783', sku: '5552179953', color: 'Чорний', size: 'L', type: 'Худі фліс' }, { id: 6, order_id: '47783', sku: 'NOPE', color: 'Чорний', size: 'L' }] };
    return { ok: true };
  };
  assert.equal(env.ctx.bot_dsReplaceTick_(), 2);
  assert.equal(puts.length, 1);
  assert.deepEqual(J2(puts[0]), ['/order/47783', { products: [{ sku: '5552179953', quantity: 1, price: 1999 }] }]);
  const res = hubCalls.filter(c => /^\/api\/crm-replace\/\d+$/.test(c[1])).map(c => [c[1], c[2]]);
  assert.deepEqual(J2(res[0]), ['/api/crm-replace/5', { ok: true, price: 1999 }]);
  assert.match(res[1][1].error, /NOPE не знайдено/);
});

test('Індивідуальні (Юрій, 16.12): файли з гілки дизайнера → хаб; оплачене індивідуальне → хаб з підписом «Принт нижче» і картинкою KeyCRM; запис подачі хабу з файлами з Telegram', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const calls = []; let outbox = [];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/map') return { ok: true, rows: [] };
    if (/^\/api\/(prepare-orders|submit|retry)$/.test(path)) return { ok: true, orders: [], overrides: {} };
    if (path === '/api/outbox') return { ok: true, rows: outbox };
    return { ok: true, saved: 1 };
  };
  const kc = env.state.keycrm;
  env.state.keycrm = (method, path, body) => {
    const m = method === 'get' && path.match(/^\/order\/(\d+)\?/);
    if (m) { const o = env.kc.orders.find(x => x.id === Number(m[1])); return o ? JSON.parse(JSON.stringify(o)) : { __code: 404, message: 'not found' }; }
    return kc(method, path, body);
  };

  // 1) /bind ind у гілці дизайнера іншої групи; фото й файли звідти → черга → хаб пачкою
  const IND = -1009999, IND_T = 9;
  const gmsg = (id, extra) => Object.assign({ message_id: id, date: 1765900000 + id, chat: { id: IND, type: 'supergroup' }, message_thread_id: IND_T, is_topic_message: true, from: { id: 77, first_name: 'Денис' } }, extra);
  env.ctx.bot_handleUpdate({ message: gmsg(1, { text: '/bind ind', from: { id: OWNER } }) });
  assert.equal(String(env.ctx.bot_setting('IND_CHAT_ID')), String(IND));
  assert.equal(String(env.ctx.bot_setting('GROUP_CHAT_ID')), String(GROUP), 'група виробництва не змінилась');
  env.ctx.bot_handleUpdate({ message: gmsg(2, { photo: [{ file_id: 'small', file_unique_id: 's', width: 90, height: 90 }, { file_id: 'PH1', file_unique_id: 'uPH1', width: 1280, height: 1600, file_size: 200000 }] }) });
  env.ctx.bot_handleUpdate({ message: gmsg(3, { document: { file_id: 'DOC1', file_unique_id: 'uDOC1', file_name: 'tyareg.png', mime_type: 'image/png', file_size: 5e6 } }) });
  env.ctx.bot_handleUpdate({ message: gmsg(4, { text: 'просто текст' }) });
  env.ctx.bot_handleUpdate({ message: gmsg(5, { document: { file_id: 'DOC2', file_unique_id: 'uDOC2', file_name: 'tyareg.tif', mime_type: 'image/tiff', file_size: 24e6 } }) });
  env.ctx.bot_handleUpdate({ message: gmsg(6, { message_thread_id: 3, document: { file_id: 'X', file_unique_id: 'uX', file_name: 'other.png', mime_type: 'image/png' } }) });
  assert.equal(env.ctx.bot_indFlush_(), 3);
  const sentFiles = calls.find(c => c.path === '/api/ind-files').body.files;
  assert.deepEqual(J2(sentFiles.map(f => [f.kind, f.file_id, f.name, f.from_name])), [['photo', 'PH1', '', 'Денис'], ['document', 'DOC1', 'tyareg.png', 'Денис'], ['document', 'DOC2', 'tyareg.tif', 'Денис']]);
  assert.equal(env.ctx.bot_indFlush_(), 0, 'черга порожня');
  assert.equal(env.ctx.bot_readOrders().length, 1, 'файли дизайнера не стають замовленнями');
  // 1б) /bind designs у гілці «Готові дизайни | Файли» (Юрій 22.12): лише PNG-документи → хаб
  env.ctx.bot_handleUpdate({ message: gmsg(20, { message_thread_id: 3, text: '/bind designs', from: { id: OWNER } }) });
  assert.equal(String(env.ctx.bot_setting('DESIGNS_THREAD_ID')), '3');
  env.ctx.bot_handleUpdate({ message: gmsg(21, { message_thread_id: 3, document: { file_id: 'D1', file_unique_id: 'uD1', file_name: 'LECLERC 3.png', mime_type: 'image/png', file_size: 4e6 } }) });
  env.ctx.bot_handleUpdate({ message: gmsg(22, { message_thread_id: 3, document: { file_id: 'D2', file_unique_id: 'uD2', file_name: 'LECLERC 3.psd', mime_type: 'image/vnd.adobe.photoshop' } }) });
  env.ctx.bot_handleUpdate({ message: gmsg(23, { message_thread_id: 3, photo: [{ file_id: 'P', file_unique_id: 'uP', width: 900, height: 900 }] }) });
  assert.equal(env.ctx.bot_designsFlush_(), 1);
  assert.deepEqual(J2(calls.find(c => c.path === '/api/design-files').body.files.map(f => [f.file_id, f.name])), [['D1', 'LECLERC 3.png']]);
  assert.equal(env.ctx.bot_indFlush_(), 0, 'у індивідуалки не потрапило');

  // 2) оплачене індивідуальне з Instagram (джерело 198) → «вручну» в хаб з пакетом і картинкою
  env.ctx.bot_dsSetMode_('робочий');
  env.ctx.bot_setSetting('DISPATCH_SINCE', '07.10.2026 09:00');
  env.kc.orders.push(order(47060, [{ name: 'Індивідуальний Принт Monoclo', sku: 'IND-MC-TS-1', quantity: 1, price: 1450, properties: [{ name: 'Колір', value: 'Білий' }, { name: 'Розмір', value: 'XS' }] }],
    { source_id: 198, tags: [{ name: 'Індивідуальне замовлення | Monoclo' }], attachments: [{ file: { url: 'https://keycrm.s3.test/v.jpg', mime_type: 'image/jpeg' } }, { file: { url: 'https://keycrm.s3.test/a.pdf', mime_type: 'application/pdf' } }] }));
  env.kc.orders.push(order(47061, [{ name: 'Індивідуальний Принт Monoclo', sku: 'IND-MC-0022', quantity: 1, properties: [{ name: 'Колір', value: 'Чорний' }, { name: 'Розмір', value: 'L' }] }, P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { source_id: 198 }));
  calls.length = 0;
  const out = env.ctx.bot_dispatchRun();
  assert.match(out, /#47060: індивідуальне → хаб/);
  assert.match(out, /#47061: вручну/, 'змішане — вручну');
  const rows = calls.filter(c => c.path === '/api/dispatches').map(c => c.body.rows[0]);
  const r0 = rows.find(r => r.order_id === '47060');
  assert.equal(r0.result, 'вручну');
  assert.match(r0.details, /^індивідуальне замовлення/);
  assert.deepEqual(J2(r0.ind.attachments), ['https://keycrm.s3.test/v.jpg']);
  assert.equal(r0.ind.package.caption, '990000. Принт нижче\nФутболка біла\nXS\nПринт як на візуалі\n\n' + r0.ttn);
  assert.equal(r0.ind.package.n, 1);
  assert.match(rows.find(r => r.order_id === '47061').details, /індивідуальний принт разом з іншими/);
  assert.equal(env.tg.sent.filter(s => /47060/.test(s.text || '')).length, 0, 'власнику «вручну» не пишемо — шукає хаб');
  assert.equal(env.kc.puts.length, 0);

  // 3) хаб подав у групу з файлами дизайнера (файли не дійшли) → рядок у таблиці, статус 44, файли з Telegram
  const caption = r0.ind.package.caption.replace(/\b990000\b/g, '3401');
  outbox = [{ id: 9, order_id: '47060', nos: '3401', first_no: 3401, n: 1, ttn: r0.ttn, caption, files_ok: false, details: 'x',
    files: [{ drive_id: '', name: 'tyareg.png', tg: 'DOC1', label: '3401 · від дизайнера' }],
    msg: { message_id: 5100, date: Math.floor(Date.now() / 1000), chat: { id: GROUP, type: 'supergroup' }, message_thread_id: ORD_T, is_topic_message: true } }];
  env.ctx.bot_dsOutboxTick_();
  const rws = env.ctx.bot_readOrders();
  assert.equal(rws.length, 2);
  assert.equal(rws[1].no, 3401);
  assert.equal(rws[1].type, 'Футболка');
  assert.equal(rws[1].color, 'Білий');
  assert.equal(rws[1].size, 'XS');
  assert.equal(rws[1].cost, 420);
  const doc = env.tg.sent.find(s => s.method === 'sendDocument' && s.document === 'DOC1');
  assert.ok(doc, 'файл дизайнера дослано з Telegram');
  assert.equal(doc.caption, '3401 · від дизайнера');
  assert.deepEqual(env.kc.puts.map(p => [p.path, p.body.status_id]), [['/order/47060', 44]]);
});

test('Без фото пост у групу не йде (Юрій 19.12): немає фото → вручну; фото не надіслалось → нічого в групі, № не зайнято', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  const noPic = Object.assign(P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L'), { picture: null });
  env.kc.orders.push(order(47031, [noPic]));
  env.ctx.bot_dispatchRun();
  assert.match(env.tg.sent.filter(s => String(s.chat_id) === String(OWNER)).map(s => s.text).join('\n'), /#47031<\/b> треба подати на друк вручну: немає фото товару/);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0);
  // фото є, але Telegram його не бере, а скачати не вдається
  env.tg.fail.sendPhoto = 'Bad Request: failed to get HTTP URL content';
  env.kc.orders.push(order(47032, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  env.ctx.bot_dispatchRun();
  const group = env.tg.sent.filter(s => String(s.chat_id) === String(GROUP));
  assert.equal(group.length, 0, 'ні тексту, ні файлів у групі');
  assert.equal(env.ctx.bot_readOrders().length, 1, 'рядка в «Замовленнях» немає (лише старий №3400)');
  assert.equal(env.kc.puts.length, 0, 'статус у KeyCRM не змінено');
});

// 47869 (22.12): запуск обірвався між фото й файлом → №3923–3924 без файлу, а потім те саме замовлення подано вдруге
const groupSent = (env, method) => env.tg.sent.filter(s => String(s.chat_id) === String(GROUP) && s.method === method);
function resumeEnv(id) {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(id, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  const list = env.state.keycrm;
  env.state.keycrm = (m, path, body) => (m === 'get' && path.indexOf('/order/' + id) === 0 ? JSON.parse(JSON.stringify(env.kc.orders[0])) : list(m, path, body));
  return env;
}

for (const [name, fn] of [['до запису в таблицю', 'bot_handleOrderMessage'], ['перед файлом', 'bot_dsSendFiles_']]) {
  test('Обрив подачі ' + name + ': наступні запуски досилають файл, другого посту немає', () => {
    const env = resumeEnv(47041), orig = env.ctx[fn];
    env.ctx[fn] = () => { throw new Error('Google обірвав запуск'); };
    env.ctx.bot_dispatchRun();
    if (fn === 'bot_dsSendFiles_') { const k = 'DISPATCH_OPEN_47041', p = JSON.parse(env.props[k]); p.failed = false; p.tries = 0; env.props[k] = JSON.stringify(p); }   // справжній обрив: catch не виконався
    env.ctx[fn] = orig;
    assert.equal(groupSent(env, 'sendPhoto').length, 1);
    assert.equal(groupSent(env, 'sendDocument').length, 0);

    env.setNow('2026-10-07T08:02:00Z');                                  // старий запуск ще може працювати — чекаємо
    env.ctx.bot_dispatchTick();
    env.ctx.bot_dispatchRun();
    assert.equal(groupSent(env, 'sendPhoto').length, 1);
    assert.equal(groupSent(env, 'sendDocument').length, 0);

    env.setNow('2026-10-07T08:07:00Z');
    env.ctx.bot_dispatchTick();
    env.ctx.bot_dispatchRun();
    assert.equal(groupSent(env, 'sendPhoto').length, 1, 'посту вдруге немає');
    assert.deepEqual(groupSent(env, 'sendDocument').map(s => s.document), ['F1-TREE-w.png'], 'файл дослано один раз');
    assert.deepEqual(Array.from(env.ctx.bot_readOrders().map(o => o.no)), [3400, 3401]);
    assert.deepEqual(env.kc.puts.map(p => p.body.status_id), [44]);
    assert.ok(!Object.keys(env.props).some(k => k.indexOf('DISPATCH_OPEN_') === 0));
  });
}

test('Файл не надсилається: три спроби без нового посту, далі — повідомлення власнику', () => {
  const env = resumeEnv(47042);
  env.ctx.bot_dsSendFiles_ = () => { throw new Error('Telegram недоступний'); };
  env.ctx.bot_dispatchRun();
  for (let i = 0; i < 4; i++) env.ctx.bot_dispatchTick();
  assert.equal(groupSent(env, 'sendPhoto').length, 1);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(OWNER) && /файли не надсилаються/.test(s.text || '')).length, 1);
  assert.deepEqual(env.kc.puts.map(p => p.body.status_id), [44]);
});

test('Запуск працює вже понад 200 с: нову подачу не починаємо, її робить наступний запуск', () => {
  const env = resumeEnv(47043);
  env.ctx.BOT_DS_RUN_T0_ = new Date('2026-10-07T07:56:00Z').getTime();
  assert.match(env.ctx.bot_dispatchRun(), /відкладено/);
  assert.equal(groupSent(env, 'sendPhoto').length, 0);
  env.ctx.BOT_DS_RUN_T0_ = new Date('2026-10-07T08:00:00Z').getTime();
  assert.match(env.ctx.bot_dispatchRun(), /#47043: надіслано №3401/);
});

test('Передоплата із сайту + ТТН: бот подає сам; без DISPATCH_PREPAID_SINCE — ні', () => {
  const env = setup();
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  env.kc.orders.push(order(47051, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')], { payment_status: 'not_paid', manager_comment: 'Prepayment status: prepayment_paid', updated_at: '2026-10-07T07:40:00.000000Z' }));
  assert.match(env.ctx.bot_dispatchRun(), /Нових замовлень/);
  env.ctx.bot_setSetting('DISPATCH_PREPAID_SINCE', '07.10.2026 10:00');
  assert.match(env.ctx.bot_dispatchRun(), /#47051: надіслано №3401/);
});

test('Хаб уже подав замовлення, а в таблиці його ще немає → автоподача не дублює (48060, 26.12)', () => {
  const env = setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  env.ctx.bot_dsSetMode_('робочий');
  env.setNow('2026-10-07T08:00:00Z');
  const asked = [];
  let posted = '3401–3402';
  env.ctx.bot_hub = (method, path, body) => {
    if (path === '/api/reserve-no') { asked.push(body); return posted ? { ok: true, posted } : { ok: true, first: body.sheet_next, n: body.n }; }
    return { ok: true, orders: [], rows: [] };
  };
  env.kc.orders.push(order(47060, [P('Футболка Monoclo Formula 1 Christmas Tree - Чорний / L')]));
  assert.match(env.ctx.bot_dispatchRun(), /#47060: вже подав хаб/);
  assert.equal(asked[0].auto, true);
  assert.equal(env.tg.sent.filter(s => String(s.chat_id) === String(GROUP)).length, 0, 'у групу вдруге нічого');
  assert.equal(env.ctx.bot_readOrders().length, 1);
  assert.equal(env.kc.puts.length, 0, 'статус поставить запис подачі хабу');
  posted = '';
  assert.match(env.ctx.bot_dispatchRun(), /#47060: надіслано №3401/, 'хаб не подавав → бот подає як завжди');
});

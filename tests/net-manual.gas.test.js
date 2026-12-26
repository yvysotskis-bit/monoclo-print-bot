// Ліміт запитів Google (один запит до хабу замість шести, лічильник) і облік ручної подачі (Юрій, 26.12).
const test = require('node:test');
const assert = require('node:assert/strict');
const { newEnv } = require('./gasmock');

const OWNER = 111, GROUP = -1001234567890;
const plain = (x) => JSON.parse(JSON.stringify(x));

function setup() {
  const env = newEnv({});
  env.setup();
  Object.assign(env.props, { TG_TOKEN: '123:ABCDEFGHIJKLMNOPQRSTUVWXYZ', BOT_ENABLED: '1', KEYCRM_KEY: 'k', HUB_URL: 'https://hub.test/', HUB_KEY: 'k' });
  env.ctx.bot_setSetting('OWNER_IDS', String(OWNER));
  env.ctx.bot_setSetting('GROUP_CHAT_ID', GROUP);
  env.ctx.bot_setSetting('ORDERS_THREAD_ID', 5);
  env.setNow('2026-10-07T09:00:00Z');
  env.ctx.bot_dsSetMode_('робочий');
  env.orders = {};
  env.state.keycrm = (method, path) => {
    if (/^\/order\/status/.test(path)) return { data: [{ id: 44, name: 'Передано на друк' }, { id: 46, name: 'Готово до друку' }] };
    const m = path.match(/^\/order\/(\d+)/);
    if (m) return plain(env.orders[m[1]]);
    if (/updated_between/.test(path)) return { data: Object.values(env.orders).map(plain) };
    return { data: [] };
  };
  env.hub = [];
  env.pending = () => ({ ok: true, submit: 0, prepare: 0, uploads: 0, outbox: 0, jobs: 0, replace: 0, hot: false });
  env.ctx.bot_hub = (method, path) => { env.hub.push(path); return path === '/api/pending' ? env.pending() : { ok: true, orders: [], rows: [], uploads: [], jobs: [] }; };
  return env;
}
const LISTS = ['/api/outbox', '/api/submit', '/api/prepare-orders', '/api/uploads', '/api/file-jobs?n=4', '/api/crm-replace'];
const lists = (env) => env.hub.filter(p => LISTS.includes(p));

test('Хаб: у звичайну хвилину один спільний запит; окремі списки лише для того, що чекає', () => {
  const env = setup();
  env.props.HUB_SWEEP_TS = String(Date.parse('2026-10-07T08:59:00Z'));
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), []);
  assert.equal(env.hub.filter(p => p === '/api/pending').length, 1);
  env.ctx.bot_dsFastLoop_(Date.parse('2026-10-07T09:00:00Z'));
  assert.equal(env.hub.filter(p => p === '/api/pending').length, 1, 'щойно питали — швидкий цикл не повторює');
  env.hub.length = 0;
  env.pending = () => ({ ok: true, submit: 1, prepare: 0, uploads: 2, outbox: 0, jobs: 0, replace: 0, hot: true });
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), ['/api/submit', '/api/uploads']);
});

test('Хаб: раз на 10 хв і зі старим хабом питаємо все окремо; хаб мовчить — не питаємо нічого', () => {
  const env = setup();
  env.ctx.bot_dispatchTick();                                          // повного обходу ще не було
  assert.deepEqual(lists(env), LISTS);
  env.hub.length = 0;
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), []);
  env.setNow('2026-10-07T09:10:00Z');
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), LISTS);
  env.hub.length = 0;
  env.pending = () => { throw new Error('Принт-хаб /api/pending: HTTP 404'); };
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), LISTS);
  env.hub.length = 0;
  env.pending = () => { throw new Error('Address unavailable'); };
  env.ctx.bot_dispatchTick();
  assert.deepEqual(lists(env), []);
});

test('Лічильник: вікно 24 год, підсумок у «Лог» раз на добу, одне попередження біля ліміту', () => {
  const env = setup();
  const H = 3600e3, hours = plain(env.ctx.bot_netAdd({ 1: { hub: 5 }, 30: { tg: 7 } }, { hub: 2 }, 31 * H));
  assert.deepEqual(hours, { 30: { tg: 7 }, 31: { hub: 2 } });
  assert.equal(env.ctx.bot_netSum(hours).total, 9);
  env.poll();
  assert.ok(env.ctx.bot_netSum(JSON.parse(env.props.NET_HOURS)).tg >= 1, 'getUpdates пораховано');
  const h = Math.floor(Date.parse('2026-10-07T09:00:00Z') / H);
  env.props.NET_HOURS = JSON.stringify({ [h]: { hub: 16500 } });
  env.poll(); env.poll();
  assert.equal(env.sentTo(OWNER).filter(s => /Google дозволяє 20 000/.test(s.text || '')).length, 1);
  assert.equal(env.rows('Лог').filter(r => /запити в інтернет за 24 год/.test(r.join(' '))).length, 1);
});

const P = (name, sku) => ({ name, sku: sku || 'S', quantity: 1, properties: [] });
const ord = (id, status, group, tags, products) => ({ id, status_id: status, status_group_id: group, tags: (tags || []).map(name => ({ name })), products, shipping: { tracking_code: '204516181' + id } });

test('Ручна подача: питаємо лише про передані на друк, яких немає в таблиці; теги пишемо самі; повтору немає', () => {
  const env = setup();
  const list = [
    ord(47101, 44, 3, [], [P('Футболка Monoclo Lviv - Чорний / L'), P('Кепка Washed Grey'), P('Листівка Monoclo «PIT PASS»')]),
    ord(47102, 1, 1, [], [P('Футболка Monoclo Lviv - Чорний / L')]),
    ord(47103, 44, 3, ['Друк: На Валерія'], [P('Худі Monoclo X - Чорний / L / Фліс (утеплений)')]),
    ord(47104, 9, 4, [], [P('Футболка Monoclo Lviv - Чорний / M')]),
    ord(47105, 46, 3, [], [P('Футболка Monoclo Lviv - Чорний / M')])
  ];
  list.forEach(o => { env.orders[o.id] = o; env.ctx.bot_dsLog_(o.id, 'робочий', 'вручну', '', o.shipping.tracking_code, 'немає в «Мапі»'); });
  env.ctx.bot_appendOrderRow({ no: 3400, date: new Date(), print: 'Принт X', type: 'Футболка', color: 'Чорний', size: 'M', placement: 'Позаду', prints: 1, ttn: '20451618147104', cost: 420, status: 'В роботі', paid: 'Не оплачено', msgId: '1' }, []);
  const before = env.ctx.bot_readOrders().length;
  env.ctx.bot_dsTtnTick_();
  const asked = env.sentTo(OWNER).filter(s => /Хто друкує/.test(s.text || ''));
  assert.equal(asked.length, 1);
  assert.match(asked[0].text, /#47101/);
  assert.deepEqual(plain(asked[0].reply_markup.inline_keyboard[0].map(b => b.text)), ['Саша', 'Валера', 'Склад']);
  let rows = env.rows('Ручна подача');
  assert.deepEqual(rows.map(r => [String(r[1]), r[3], r[6]]), [['47101', '', ''], ['47103', 'Валера', 800]]);
  assert.equal(rows[0][5], 'Футболка×1; Кепка×1');
  env.setNow('2026-10-07T09:20:00Z');
  env.ctx.bot_dsTtnTick_();
  assert.equal(env.sentTo(OWNER).filter(s => /Хто друкує/.test(s.text || '')).length, 1);
  assert.equal(env.ctx.bot_readOrders().length, before, '«Замовлення» не чіпаємо');
});

test('Ручна подача: відповідь кнопкою пише хто й собівартість, помилку можна виправити; /manual питає решту', () => {
  const env = setup();
  env.orders[47201] = ord(47201, 44, 3, [], [P('Футболка Monoclo Lviv - Чорний / L')]);
  env.orders[47202] = ord(47202, 1, 1, [], [P('Футболка Monoclo Lviv - Чорний / L')]);
  [47201, 47202].forEach(id => env.ctx.bot_dsLog_(id, 'робочий', 'вручну', '', env.orders[id].shipping.tracking_code, 'x'));
  env.ctx.bot_cmdManual(OWNER);
  assert.match(env.lastSent().text, /Питаю про 1[\s\S]*#47202/);
  const tap = (from, k) => { env.update({ callback_query: { id: 'c', from: { id: from, first_name: 'Ю' }, data: 'mn|47201|' + k, message: { message_id: 9, chat: { id: OWNER } } } }); env.poll(); };
  tap(999, 's');
  assert.equal(env.rows('Ручна подача')[0][3], '', 'чужий тап не працює');
  tap(OWNER, 's');
  const price = env.ctx.bot_priceFor(env.ctx.bot_readPriceRows(), 'Футболка', env.ctx.bot_today(), env.ctx.bot_today());
  assert.ok(price > 0);
  assert.deepEqual(plain(env.rows('Ручна подача')[0].slice(3, 4).concat(env.rows('Ручна подача')[0].slice(6))), ['Саша', price, 'Ю']);
  tap(OWNER, 'v');
  assert.deepEqual([env.rows('Ручна подача')[0][3], env.rows('Ручна подача')[0][6]], ['Валера', 380]);
  tap(OWNER, 'z');
  assert.deepEqual([env.rows('Ручна подача').length, env.rows('Ручна подача')[0][3], env.rows('Ручна подача')[0][6]], [1, 'Склад', 0]);
  assert.ok(env.tg.edits.length >= 3 && env.tg.edits.at(-1).reply_markup.inline_keyboard[0].length === 3);
});

test('Собівартість: якщо для якоїсь речі ціни немає — порожньо, а не неповна сума', () => {
  const env = setup();
  const own = env.ctx.bot_mnPrices('Футболка:380; Худі фліс : 800');
  assert.equal(env.ctx.bot_mnCost('Футболка×2; Худі фліс×1', t => own[t]), 1560);
  assert.equal(env.ctx.bot_mnCost('Футболка×2; Кепка×1', t => own[t]), '');
});

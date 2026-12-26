// Парна частина п'яти покращень хабу (Юрій, 26.12): статуси KeyCRM для черги, файли з групи на Диск, своя ширина принта.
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
  env.orders = {}; env.kcGets = [];
  env.state.keycrm = (method, path) => {
    env.kcGets.push(path);
    if (/^\/order\/status/.test(path)) return { data: [{ id: 44, name: 'Передано на друк' }, { id: 46, name: 'Готово до друку' }] };
    const m = path.match(/^\/order\/(\d+)/);
    if (m) return env.orders[m[1]] ? plain(env.orders[m[1]]) : { __code: 404, message: 'not found' };
    if (/updated_between/.test(path)) return { data: Object.values(env.orders).map(plain) };
    return { data: [] };
  };
  env.calls = []; env.crmAsk = []; env.map = () => ({ ok: true, rows: [] });
  env.ctx.bot_hub = (method, path, body) => {
    env.calls.push({ path, body: body && plain(body) });
    if (path === '/api/pending') return { ok: true, submit: 0, prepare: 0, uploads: 0, outbox: 0, jobs: 0, replace: 0, hot: false, crm: env.crmAsk };
    if (path === '/api/map') return env.map();
    if (path === '/api/prepare') return { ok: true, unchanged: true };
    return { ok: true, orders: [], rows: [], uploads: [], jobs: [] };
  };
  env.sentTo = (path) => env.calls.filter((c) => c.path === path).map((c) => c.body);
  return env;
}
const O = (id, status_id, status_group_id) => ({ id, status_id, status_group_id, products: [], tags: [] });

test('стан KeyCRM словами хабу', () => {
  const { ctx } = setup();
  const s = (st, g) => ctx.bot_crmState({ status_id: st, status_group_id: g }, 44, 46);
  assert.deepEqual([s(44, 3), s(44, 2), s(50, 3), s(51, 4), s(52, 5), s(60, 6)], ['передано', 'передано', 'виробництво', 'доставка', 'виконано', 'скасовано']);
  assert.deepEqual([s(46, 3), s(1, 1), s(20, 2)], ['', '', ''], '«Готово до друку» ще чекає, хоч і в групі виробництва');
  assert.equal(ctx.bot_crmRow_({ id: 5 }), null, 'без статусу не судимо');
});

test('хаб питає про замовлення з черги → бот відповідає одним запитом; видалене не перепитується щохвилини', () => {
  const env = setup();
  env.props.HUB_SWEEP_TS = String(Date.parse('2026-10-07T08:59:00Z'));
  Object.assign(env.orders, { 47936: O(47936, 44, 3), 48077: O(48077, 46, 3) });
  env.crmAsk = ['47936', '48077', '40000'];
  env.ctx.bot_dispatchTick();
  assert.deepEqual(env.sentTo('/api/crm-state')[0].rows, [{ id: '47936', state: 'передано' }, { id: '48077', state: '' }, { id: '40000', state: '' }]);
  // раз на 15 хв бот і сам привозить статуси всіх нещодавно змінених замовлень
  assert.deepEqual(env.sentTo('/api/crm-state')[1].rows.map((r) => r.id), ['47936', '48077']);
  // KeyCRM недоступний: не довбаємо всі вісім
  env.kcGets.length = 0;
  const kc = env.state.keycrm;
  env.state.keycrm = (m, p) => (/^\/order\/\d/.test(p) ? (env.kcGets.push(p), { __code: 500, message: 'x' }) : kc(m, p));
  const before = env.sentTo('/api/crm-state').length;
  env.ctx.bot_crmAskTick_(['1', '2', '3']);
  assert.equal(env.sentTo('/api/crm-state').length, before);
  assert.ok(!env.kcGets.some((p) => /\/order\/2/.test(p)), 'після помилки зупиняємось');
});

test('старий хаб без /api/crm-state нічого не ламає', () => {
  const env = setup();
  const hub = env.ctx.bot_hub;
  env.ctx.bot_hub = (m, p, b) => { if (p === '/api/crm-state') throw new Error('Принт-хаб /api/crm-state: HTTP 404'); return hub(m, p, b); };
  assert.equal(env.ctx.bot_crmPush_([{ id: '1', state: '' }]), 0);
});

test('PNG від людини в групі виробництва → хаб із позначкою «на Диск»', () => {
  const env = setup();
  const msg = (id, name, extra) => ({ message: Object.assign({ message_id: id, date: 1791363600, chat: { id: GROUP, type: 'supergroup' }, message_thread_id: 5, is_topic_message: true,
    from: { id: 77, first_name: 'Ігнат' }, document: { file_id: 'F' + id, file_unique_id: 'U' + id, file_name: name, mime_type: /png$/.test(name) ? 'image/png' : 'application/pdf', file_size: 5 } }, extra) });
  env.ctx.bot_handleUpdate(msg(1, 'Luhansk-w.png'));
  env.ctx.bot_handleUpdate(msg(2, 'reestr.pdf'));
  env.ctx.bot_handleUpdate(msg(3, 'prepared.png', { forward_from: { id: 9, is_bot: true } }));
  env.ctx.bot_handleUpdate({ edited_message: msg(4, 'edited.png').message });
  env.ctx.bot_handleUpdate(msg(5, 'other.png', { chat: { id: -5, type: 'supergroup' } }));
  // гілка готових дизайнів у тій самій групі: файл лише в пошук, на Диск його кладе людина
  env.ctx.bot_setSetting('DESIGNS_CHAT_ID', GROUP); env.ctx.bot_setSetting('DESIGNS_THREAD_ID', 8);
  env.ctx.bot_handleUpdate(msg(6, 'draft.png', { message_thread_id: 8 }));
  env.ctx.bot_designsFlush_();
  assert.deepEqual(env.sentTo('/api/design-files')[0].files.map((f) => [f.name, !!f.save]), [['Luhansk-w.png', true], ['draft.png', false]]);
});

test('своя ширина входить у ключ кешу файлу; без відповіді хабу кеш не використовується', () => {
  const env = setup();
  env.ctx.DriveApp = { getFileById: () => ({ getLastUpdated: () => new Date(1000) }) };
  assert.equal(env.ctx.bot_dsTgKey_('A'), 'tgf_A_1000');
  assert.equal(env.sentTo('/api/map').length, 1);
  assert.equal(env.ctx.bot_dsTgKey_('B'), 'tgf_B_1000');
  assert.equal(env.sentTo('/api/map').length, 1, 'мапу питаємо раз за запуск');
  env.map = () => ({ ok: true, rows: [{ key: 'k', widths: { A: 20.5 } }] });
  env.ctx.bot_dsReadMapIndex_();
  assert.deepEqual([env.ctx.bot_dsTgKey_('A'), env.ctx.bot_dsTgKey_('B')], ['tgf_A_1000_w20.5', 'tgf_B_1000']);
  const cold = setup();
  cold.map = () => { throw new Error('Address unavailable'); };
  assert.equal(cold.ctx.bot_dsTgKey_('A'), '');
});

test('копія номерів каже хабу, що бот уміє ширину', () => {
  const env = setup();
  env.ctx.bot_hubMirrorTick_(true);
  assert.deepEqual(env.sentTo('/api/mirror')[0].caps, ['width']);
});

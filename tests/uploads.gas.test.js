// Файли з Принт-хабу на Диск, повтор обробки файлу, нічне оновлення лише нових файлів (Юрій, 16.12).
const test = require('node:test');
const assert = require('node:assert/strict');
const { newEnv } = require('./gasmock');

const ROOT = '1TYu6jkW0B1UGZSmZp7wa78KPFI6eV3B2';
function setup() {
  const env = newEnv({ driveNames: { idOld______________1: 'Old - W.png' } });
  env.setup();
  env.props.HUB_URL = 'https://hub.test/'; env.props.HUB_KEY = 'k';
  const folders = { [ROOT]: { title: 'Принти', parent: '' }, f1: { title: 'Formula 1', parent: ROOT }, chat: { title: 'З чату замовлень', parent: ROOT }, other: { title: 'Мій диск', parent: '' } };
  const files = {
    linked1: { id: 'linked1', title: 'Leclerc - B.png', mimeType: 'image/png', fileSize: 2097152, modifiedDate: '2026-12-16T09:00:00Z', parents: [{ id: 'f1' }], imageMediaMetadata: { width: 3425, height: 4000 } },
    jpg1: { id: 'jpg1', title: 'mock.jpg', mimeType: 'image/jpeg', parents: [{ id: 'f1' }] },
    outside: { id: 'outside', title: 'x - W.png', mimeType: 'image/png', parents: [{ id: 'other' }] }
  };
  const created = [];
  env.ctx.Drive = { Files: {
    get: (id) => { if (files[id]) return files[id]; if (folders[id]) return { id, title: folders[id].title, parents: folders[id].parent ? [{ id: folders[id].parent }] : [] }; throw new Error('File not found: ' + id); },
    list: () => ({ items: Object.values(files).filter((f) => f.mimeType === 'image/png') })
  } };
  env.ctx.DriveApp.getFolderById = (id) => ({ createFile: (blob) => { const fid = 'new' + created.length; created.push({ id: fid, folder: id, name: blob.name }); files[fid] = { id: fid, title: blob.name, mimeType: 'image/png', parents: [{ id: 'chat' }] }; return { getId: () => fid }; } });
  Object.assign(env.ctx.Utilities, { newBlob: (bytes, type, name) => ({ bytes, type, name, getName: () => name, getBytes: () => bytes }), base64Decode: (s) => Array.from(Buffer.from(s, 'base64')), base64Encode: (b) => Buffer.from(b).toString('base64'), formatDate: () => '14.12.2026 09:00' });
  return { env, created, files };
}

test('файли з хаба: PNG → папка «З чату замовлень», посилання → наявний файл, помилки → хабу', () => {
  const { env, created } = setup();
  const calls = [];
  env.ctx.bot_hub = (method, path, body) => {
    calls.push({ method, path, body });
    if (path === '/api/uploads') return { ok: true, uploads: [{ id: 1, kind: 'file', name: 'F1 HISTORY - W.png', width: 3425, height: 5065 }, { id: 2, kind: 'link', drive_id: 'linked1', name: 'linked1' }, { id: 3, kind: 'link', drive_id: 'jpg1', name: 'jpg1' }, { id: 4, kind: 'link', drive_id: 'nope', name: 'nope' }] };
    if (path === '/api/uploads/1/file') return { ok: true, data: Buffer.from('png').toString('base64') };
    return { ok: true };
  };
  assert.equal(env.ctx.bot_hubUploadsTick_(), 2);
  assert.deepEqual(created, [{ id: 'new0', folder: '1oPofEu3EM5sGsxsHq0L0SzRbkHSDNMrD', name: 'F1 HISTORY - W.png' }]);
  const done = calls.filter((c) => /\/done$/.test(c.path));
  assert.equal(done.length, 4);
  const d1 = JSON.parse(JSON.stringify(done[0].body.row));
  assert.deepEqual([d1.id, d1.name, d1.folder, d1.width, d1.height], ['new0', 'F1 HISTORY - W.png', 'Принти / З чату замовлень', 3425, 5065], 'розмір з хаба, поки Диск не порахував');
  assert.equal(done[1].body.row.folder, 'Принти / Formula 1');
  assert.equal(done[1].body.row.size_mb, 2);
  assert.match(done[2].body.error, /не PNG/);
  assert.match(done[3].body.error, /not found/);
  const sh = env.ss.getSheetByName('Бібліотека принтів');
  assert.equal(sh.getLastRow(), 3, 'шапка + 2 файли');
  // повторне посилання на той самий файл оновлює рядок, а не дублює
  env.ctx.bot_printsUpsert_([env.ctx.bot_printRow(env.ctx.Drive.Files.get('linked1'), 'Принти / Formula 1')]);
  assert.equal(sh.getLastRow(), 3);
});

test('нові файли: лише з «Принтів», кожні 15 хв, у таблицю і в хаб', () => {
  const { env } = setup();
  const sent = [];
  env.ctx.bot_hub = (method, path, body) => { sent.push({ path, body }); return { ok: true }; };
  env.setNow('2026-12-16T20:30:00Z');                                  // 22:30 Києва — увечері теж
  env.ctx.bot_indexPrintsDeltaTick();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].path, '/api/library-add');
  assert.deepEqual(JSON.parse(JSON.stringify(sent[0].body.rows.map((r) => r.id))), ['linked1'], 'файл поза «Принтами» пропущено');
  assert.ok(env.props.PRINTS_DELTA_SINCE);
  env.setNow('2026-12-16T20:40:00Z');
  env.ctx.bot_indexPrintsDeltaTick();
  assert.equal(sent.length, 1, 'через 10 хв ще не запускаємо');
  env.setNow('2026-12-16T20:46:00Z');
  env.ctx.bot_indexPrintsDeltaTick();
  assert.equal(sent.length, 2, 'через 16 хв — знову');
});

test('обробка файлу перед подачею: повтор після збою хаба, 422 — без повторів', () => {
  const { env } = setup();
  env.ctx.DriveApp.getFileById = () => ({ getBlob: () => ({ getName: () => 'A - W.png', getBytes: () => [1, 2, 3] }) });
  let n = 0;
  env.ctx.bot_hub = () => { n++; if (n < 3) throw new Error('Принт-хаб /api/prepare: HTTP 502'); return { ok: true, png: Buffer.from('ok').toString('base64') }; };
  const b = env.ctx.bot_dsPreparedBlob_('x');
  assert.equal(n, 3);
  assert.equal(b.type, 'image/png');
  n = 0;
  env.ctx.bot_hub = () => { n++; throw new Error('Принт-хаб /api/prepare: HTTP 422 · bad'); };
  assert.equal(env.ctx.bot_dsPreparedBlob_('x').getName(), 'A - W.png', 'оригінал');
  assert.equal(n, 1);
});

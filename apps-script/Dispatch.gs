/**
 * Dispatch.gs — автоподача на друк без менеджера: KeyCRM → група виробництва → аркуш «Замовлення».
 *
 * Режими (налаштування DISPATCH_MODE):
 *   «вимкнено» — нічого не робить;
 *   «тест»     — надсилає підготовлені подачі лише власникам в особисті, нічого не пише в таблицю і KeyCRM;
 *   «робочий»  — публікує в гілку «Замовлення на клієнта», додає рядки в «Замовлення», ставить у KeyCRM «Передано на друк».
 * Ключ KeyCRM зберігається лише в Script Properties (меню 🤖 Бот → Автоподача → Ввести ключ KeyCRM).
 */

var BOT_DS_SHEET = 'Автоподача';
var BOT_DS_MAP_SHEET = 'Мапа принтів';
var BOT_DS_COLS = ['Час', 'Замовлення KeyCRM', 'Режим', 'Результат', '№ у таблиці', 'ТТН', 'Деталі'];
var BOT_DS_PROP_KEY = 'KEYCRM_KEY';
var BOT_DS_PROP_LAST = 'DISPATCH_LAST_TS';
var BOT_DS_PROP_STATUS = 'DISPATCH_READY_STATUS_ID';
var BOT_DS_PROP_CANCEL = 'DISPATCH_CANCEL_STATUS_IDS';
var BOT_DS_PROP_CANCEL_LAST = 'DISPATCH_CANCEL_LAST_TS';
var BOT_DS_PROP_TTN_LAST = 'DISPATCH_TTN_LAST_TS';
var BOT_DS_PROP_OPEN = 'DISPATCH_OPEN_';           // + № замовлення KeyCRM: подача, яку ще не завершено
var BOT_DS_MAX_PER_RUN = 3;
var BOT_DS_RUN_T0_ = 0;                          // початок цього запуску bot_poll (Google обриває запуск на 6-й хвилині)
var BOT_DS_LATE_MS = 200000;                     // пізніше нову подачу не починаємо: можемо не встигнути надіслати файли
var BOT_DS_DEAD_MS = 390000;                     // запуск, що почав подачу, вже точно не працює (6 хв + запас)

// ---------- KeyCRM ----------

function bot_kc(method, path, body) {
  var key = bot_prop(BOT_DS_PROP_KEY);
  if (!key) throw new Error('Не введено ключ KeyCRM (🤖 Бот → Автоподача → Ввести ключ KeyCRM).');
  var opts = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } };
  if (body) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
  var resp = bot_fetch_('https://openapi.keycrm.app/v1' + path, opts);
  var code = resp.getResponseCode(), data = null;
  try { data = JSON.parse(resp.getContentText()); } catch (e) { data = null; }
  if (code >= 300) throw new Error('KeyCRM ' + method.toUpperCase() + ' ' + path.split('?')[0] + ': HTTP ' + code + (data && data.message ? ' · ' + data.message : ''));
  return data;
}

/** ID статусу «Готово до друку» (за назвою з налаштувань; кешується). */
function bot_dsReadyStatusId_() {
  var name = bot_setting('DISPATCH_READY_STATUS', 'Готово до друку');
  var cached = bot_prop(BOT_DS_PROP_STATUS);
  if (cached && cached.split('|')[0] === name) return Number(cached.split('|')[1]) || 0;
  var st = bot_kc('get', '/order/status?limit=50');
  var found = ((st && st.data) || []).filter(function (s) { return bot_dsKey(s.name) === bot_dsKey(name); })[0];
  var id = found ? Number(found.id) : 0;
  bot_setProp(BOT_DS_PROP_STATUS, name + '|' + id);
  return id;
}

function bot_dsFetchOrders_(statusId) {
  var r = bot_kc('get', '/order?limit=50&sort=-id&include=products.offer,tags,shipping&filter[status_id]=' + statusId);
  return (r && r.data) || [];
}

// ---------- аркуші ----------

function bot_dsLogSheet_() {
  var sh = bot_ss().getSheetByName(BOT_DS_SHEET);
  if (!sh) {
    sh = bot_ss().insertSheet(BOT_DS_SHEET);
    sh.getRange(1, 1, 1, BOT_DS_COLS.length).setValues([BOT_DS_COLS]).setFontWeight('bold').setBackground('#fde9d9');
    sh.setFrozenRows(1);
    sh.setColumnWidth(7, 520);
  }
  return sh;
}

/** {«orderId|режим»: результат} — що вже оброблено (повтор не робимо). */
function bot_dsDone_() {
  var sh = bot_dsLogSheet_(), last = sh.getLastRow(), out = {};
  if (last < 2) return out;
  sh.getRange(2, 2, last - 1, 3).getValues().forEach(function (r) { if (r[0]) out[String(r[0]) + '|' + r[1]] = String(r[2]); });
  return out;
}

function bot_dsLog_(orderId, mode, result, no, ttn, details, order, pkg, extra) {
  var sh = bot_dsLogSheet_();
  sh.appendRow([bot_fmtDateTime(new Date()), String(orderId), mode, result, no || '', ttn ? "'" + ttn : '', String(details || '').slice(0, 1500)]);
  if (order && result !== 'пропущено') bot_hubReportDispatch_(order, mode, result, no, ttn, details, pkg, extra);
}

/** Копія запису в Принт-хаб (черга «вручну» й історія подач). Хаб недоступний — подача не зупиняється. */
function bot_hubReportDispatch_(order, mode, result, no, ttn, details, pkg, extra) {
  if (!bot_hubEnabled_()) return;
  try {
    var row = { order_id: String(order.id), mode: mode, result: result, nos: String(no || ''), ttn: ttn || '',
      details: String(details || '').slice(0, 1500), items: bot_hubDispatchItems(order), at: new Date().toISOString() };
    if (bot_dsIsUrgent(order)) row.urgent = true;                 // черга хабу: термінові перші (22.12)
    var crm = bot_crmRow_(order);
    if (crm) row.crm = { state: crm.state };                      // уже передане людьми хаб не подає сам (26.12)
    if (pkg) row.package = pkg;                                   // для швидкої подачі хабом
    if (extra) Object.keys(extra).forEach(function (k) { row[k] = extra[k]; });
    bot_hub('post', '/api/dispatches', { rows: [row] });
  } catch (e) { bot_log('УВАГА', 'Принт-хаб: подачу #' + order.id + ' не записано', e.message); }
}

/** Замовлення, для яких у хабі натиснули «Спробувати ще раз». */
function bot_hubRetryOrders_() {
  if (!bot_hubEnabled_()) return [];
  try { return (bot_hub('get', '/api/retry').orders || []).map(String); }
  catch (e) { bot_log('УВАГА', 'Принт-хаб: список повторів недоступний', e.message); return []; }
}

/** Замовлення, для яких у хабі натиснули «Подати в групу»: {orders:[id], overrides:{id:[{name,color}]}}. */
function bot_hubSubmitOrders_() { return bot_hubOrderList_('/api/submit', 'подач'); }
/** Замовлення, для яких у хабі натиснули «Підготувати» (сторінка «Замовлення»). */
function bot_hubPrepareOrders_() { return bot_hubOrderList_('/api/prepare-orders', 'підготовки'); }
function bot_hubOrderList_(path, what) {
  var empty = { orders: [], overrides: {} };
  if (!bot_hubEnabled_()) return empty;
  try { var r = bot_hub('get', path); return { orders: (r.orders || []).map(String), overrides: r.overrides || {} }; }
  catch (e) { bot_log('УВАГА', 'Принт-хаб: список ' + what + ' недоступний', e.message); return empty; }
}

/** Замовлення з KeyCRM з урахуванням заміни кольору з хабу. */
function bot_dsHubOrder_(id, overrides) {
  var order = bot_kc('get', '/order/' + encodeURIComponent(id) + '?include=products.offer,tags,shipping');
  return bot_dsApplyOverrides(order, overrides && overrides[String(id)]);
}

/**
 * «Підготувати» в хабі: бот бере замовлення з KeyCRM і готує його в тестовому режимі (вам в особисті + «Готові до подачі»).
 * У групу нічого не йде. Будь-який результат повертаємо в хаб (і «пропущено» — щоб на сторінці замовлення було видно позиції).
 */
function bot_dsPrepareFromHub_() {
  if (!bot_prop(BOT_DS_PROP_KEY)) return;
  var req = bot_hubPrepareOrders_();
  if (!req.orders.length) return;
  var mapIdx = bot_dsReadMapIndex_();
  req.orders.slice(0, BOT_DS_MAX_PER_RUN).forEach(function (id) {
    var order = null;
    try {
      order = bot_dsHubOrder_(id, req.overrides);
      var res = bot_dsHandleOrder_(order, mapIdx, 'тест');
      if (res === 'пропущено') bot_hubReportDispatch_(order, 'тест', 'пропущено', '', bot_dsTtn(order), bot_dsPlan(order, mapIdx).reason || 'друкувати нічого');
      bot_log('ІНФО', 'підготовка з Принт-хабу #' + id, res);
    } catch (e) {
      bot_log('ПОМИЛКА', 'підготовка з Принт-хабу #' + id, e.message);
      bot_hubReportDispatch_(order || { id: id, products: [] }, 'тест', 'вручну', '', order ? bot_dsTtn(order) : '', 'не вдалося підготувати: ' + e.message);
    }
  });
}

/**
 * Кнопка «Подати в групу» в хабі = згода людини на це замовлення: подаємо в робочому режимі незалежно від DISPATCH_MODE
 * і годин подачі. Захист від дубля той самий, що в автоподачі: ТТН уже в «Замовленнях» → «вже в таблиці».
 * Будь-який результат повертаємо в хаб (він знімає запит), інакше бот пробував би щохвилини.
 */
function bot_dsSubmitFromHub_() {
  if (!bot_prop(BOT_DS_PROP_KEY)) return;
  var req = bot_hubSubmitOrders_();
  if (!req.orders.length) return;
  var mapIdx = bot_dsReadMapIndex_();
  req.orders.slice(0, BOT_DS_MAX_PER_RUN).forEach(function (id) {
    var order = null;
    try {
      order = bot_dsHubOrder_(id, req.overrides);
      var res = bot_dsHandleOrder_(order, mapIdx, 'робочий');
      if (res === 'пропущено') bot_hubReportDispatch_(order, 'робочий', 'пропущено', '', bot_dsTtn(order), 'друкувати нічого');
      bot_log('ІНФО', 'подача з Принт-хабу #' + id, res);
    } catch (e) {
      bot_log('ПОМИЛКА', 'подача з Принт-хабу #' + id, e.message);
      bot_hubReportDispatch_(order || { id: id, products: [] }, 'робочий', 'вручну', '', order ? bot_dsTtn(order) : '', 'не вдалося подати з хабу: ' + e.message);
      bot_sendToOwners('⚠️ Замовлення <b>#' + bot_esc(id) + '</b> з Принт-хабу не подано: ' + bot_esc(e.message));
    }
  });
}

/** Рядки «Мапи принтів» (колонки — за заголовками). */
function bot_dsReadMap_() {
  var sh = bot_ss().getSheetByName(BOT_DS_MAP_SHEET);
  if (!sh || sh.getLastRow() < 2) throw new Error('Немає аркуша «' + BOT_DS_MAP_SHEET + '»');
  var vals = sh.getDataRange().getValues();
  var h = vals[0].map(function (x) { return bot_trim(x).toLowerCase(); });
  function col(prefix) { for (var i = 0; i < h.length; i++) if (h[i].indexOf(prefix) === 0) return i; return -1; }
  var c = { print: col('принт (як у чаті)'), product: col('товар shopify'), check: col('перевірка'), placement: col('розміщення'),
    notes: col('позначки'), others: col('інші товари'), ids: col('id файлів'), rank: col('№'), subs: col('подач за 3') };
  ['print', 'product', 'check', 'ids'].forEach(function (k) { if (c[k] < 0) throw new Error('У «' + BOT_DS_MAP_SHEET + '» немає колонки для «' + k + '»'); });
  return vals.slice(1).map(function (r) {
    return { print: r[c.print], product: r[c.product], check: r[c.check], placement: c.placement >= 0 ? r[c.placement] : '',
      notes: c.notes >= 0 ? r[c.notes] : '', others: c.others >= 0 ? r[c.others] : '', ids: bot_dsIds(r[c.ids]),
      rank: c.rank >= 0 ? Number(r[c.rank]) || 0 : 0, subs: c.subs >= 0 ? Number(r[c.subs]) || 0 : 0 };
  });
}

/** Назви файлів Диска за ID (кеш на 6 год). */
function bot_dsFiles_(ids) {
  var cache = CacheService.getScriptCache();
  return ids.map(function (id) {
    var name = cache.get('dsf_' + id);
    if (!name) {
      try { name = DriveApp.getFileById(id).getName(); } catch (e) { name = ''; }
      if (name) cache.put('dsf_' + id, name, 21600);
    }
    return { id: id, name: name };
  }).filter(function (f) { return f.name; });
}

// ---------- Telegram ----------

/** Візуал(и) з підписом. Повертає перше надіслане повідомлення (з ним працює запис у таблицю). */
function bot_dsSendVisual_(chatId, thread, pictures, caption) {
  var pics = pictures.filter(Boolean).slice(0, 10);              // фото на кожну річ, навіть однакові (Юрій, 16.12)
  var base = { chat_id: chatId };
  if (thread) base.message_thread_id = Number(thread);
  var html = bot_dsCaptionHtml(caption);
  if (pics.length > 1) {
    var media = pics.map(function (u, i) { var m = { type: 'photo', media: u }; if (i === 0) { m.caption = html; m.parse_mode = 'HTML'; } return m; });
    var r = bot_tgRaw('sendMediaGroup', Object.assign({ media: media }, base));
    if (r.ok) return r.result[0];
    bot_log('УВАГА', 'автоподача: Telegram не взяв фото за посиланням, завантажую сам', r.description);
  } else if (pics.length === 1) {
    var r1 = bot_tgRaw('sendPhoto', Object.assign({ photo: pics[0], caption: html, parse_mode: 'HTML' }, base));
    if (r1.ok) return r1.result;
    bot_log('УВАГА', 'автоподача: Telegram не взяв фото за посиланням, завантажую сам', r1.description);
  }
  // Telegram іноді не може сам скачати фото з CDN («failed to get HTTP URL content», 47513, 17.12) → качаємо ботом і шлемо файлом
  if (pics.length) {
    var up = bot_dsUploadVisual_(base, pics, html);
    if (up) return up;
  }
  // Юрій 19.12 (ідея 4): без візуалу пост у виробництво не йде — замовлення лишається «вручну»
  throw new Error(pics.length ? 'фото товару не надіслалось — без візуалу не подаю' : 'немає фото товару — без візуалу не подаю');
}

/** Звільнити № у хабі, якщо подача зірвалась після займу (нічого не видано після нього). */
function bot_dsReleaseNo_(orderId, first) {
  if (!bot_hubEnabled_()) return;
  try { bot_hub('post', '/api/reserve-no/release', { order_id: String(orderId), first: first }); }
  catch (e) { bot_log('УВАГА', 'Принт-хаб: № ' + first + ' не звільнено', e.message); }
}

/** Фото товарів, завантажені ботом (multipart). Повертає перше повідомлення або null. */
function bot_dsUploadVisual_(base, pics, html) {
  var blobs = [];
  pics.forEach(function (u, i) {
    try {
      var resp = bot_fetch_(u, { muteHttpExceptions: true, followRedirects: true });
      if (resp.getResponseCode() < 300) blobs.push(resp.getBlob().setName('visual' + i + '.jpg'));
    } catch (e) { /* це фото пропускаємо */ }
  });
  if (!blobs.length) { bot_log('УВАГА', 'автоподача: фото не надіслано', 'не вдалося скачати жодного фото'); return null; }
  var payload = { chat_id: String(base.chat_id) };
  if (base.message_thread_id) payload.message_thread_id = String(base.message_thread_id);
  var r;
  if (blobs.length === 1) {
    payload.photo = blobs[0]; payload.caption = html; payload.parse_mode = 'HTML';
    r = bot_dsTgMultipart_('sendPhoto', payload);
    if (r.ok) return r.result;
  } else {
    var media = blobs.map(function (b, i) { payload['p' + i] = b; var m = { type: 'photo', media: 'attach://p' + i }; if (i === 0) { m.caption = html; m.parse_mode = 'HTML'; } return m; });
    payload.media = JSON.stringify(media);
    r = bot_dsTgMultipart_('sendMediaGroup', payload);
    if (r.ok) return r.result[0];
  }
  bot_log('УВАГА', 'автоподача: фото не надіслано', r && r.description);
  return null;
}

/**
 * Файл принта перед подачею: Принт-хаб обрізає прозорі краї і робить ширину 29 см (перед 10 см) при 300 dpi (Юрій, 16.12).
 * Оригінал на Диску не змінюється. Якщо хаб недоступний — надсилаємо оригінал і пишемо в «Лог».
 */
function bot_dsPreparedBlob_(fileId) {
  var blob = DriveApp.getFileById(fileId).getBlob();
  var name = bot_dsSafeFileName(blob.getName());
  if (name !== blob.getName()) blob.setName(name);               // лапки в назві ламають відправку в Telegram (HTTP 400)
  if (!bot_hubEnabled_() || !/\.png$/i.test(name)) return blob;
  var body = null, err = null;
  for (var attempt = 0; attempt < 3; attempt++) {                 // хаб іноді не відповідає з першого разу (Юрій, 16.12: пункт 7)
    if (attempt) Utilities.sleep(1500 * attempt);
    try {
      if (!body) body = { drive_id: fileId, name: name, png: Utilities.base64Encode(blob.getBytes()) };
      var r = bot_hub('post', '/api/prepare', body);
      if (r.unchanged) return blob;
      return Utilities.newBlob(Utilities.base64Decode(r.png), 'image/png', name);
    } catch (e) { err = e; if (/HTTP 422/.test(e.message)) break; }   // 422 = сам файл не обробляється, повтор не допоможе
  }
  bot_log('УВАГА', 'автоподача: файл не оброблено, надіслано оригінал', name + ' · ' + err.message);
  return blob;
}

function bot_dsTgMultipart_(method, payload) {
  var resp = bot_fetch_('https://api.telegram.org/bot' + bot_token() + '/' + method, { method: 'post', payload: payload, muteHttpExceptions: true });
  try { return JSON.parse(resp.getContentText()); } catch (e) { return { ok: false, description: 'HTTP ' + resp.getResponseCode() }; }
}

/**
 * Кеш Telegram file_id оброблених файлів (Юрій, 16.12: пришвидшити подачу). Ключ містить час зміни файлу на Диску,
 * тож файл, замінений «на місці» (той самий ID), обробляється й завантажується заново. Своя ширина принта з хабу теж
 * у ключі (26.12): змінили ширину — старий завантажений файл не годиться. Ширини невідомі — кеш не використовуємо.
 */
function bot_dsTgKey_(fileId) {
  var ts = 0, widths = bot_hubWidths_();
  if (!widths) return '';
  try { ts = DriveApp.getFileById(fileId).getLastUpdated().getTime(); } catch (e) { return ''; }
  return 'tgf_' + fileId + '_' + ts + (widths[fileId] ? '_w' + widths[fileId] : '');
}
function bot_dsTgRemember_(key, msg) {
  var doc = msg && msg.document;
  if (key && doc && doc.file_id) { try { bot_setProp(key, doc.file_id); } catch (e) { bot_log('УВАГА', 'кеш файлів Telegram', e.message); } }
}

function bot_dsSendFile_(chatId, thread, fileId, caption) {
  var payload = { chat_id: String(chatId), caption: bot_dsFileLabelHtml(caption), parse_mode: 'HTML' };
  if (thread) payload.message_thread_id = String(thread);
  var key = bot_dsTgKey_(fileId), cached = key ? bot_prop(key) : '';
  if (cached) {                                                   // уже завантажений раніше — шлемо за file_id, без обробки
    payload.document = cached;
    if (bot_dsTgMultipart_('sendDocument', payload).ok) return;
    bot_delProp(key);
  }
  var blob = bot_dsPreparedBlob_(fileId);
  payload.document = blob;
  var body = bot_dsTgMultipart_('sendDocument', payload);
  if (!body.ok) throw new Error('Файл «' + blob.getName() + '» не надіслано: ' + body.description);
  bot_dsTgRemember_(key, body.result);
}

/**
 * Файли принтів замовлення одним блоком документів (до 10 в альбомі), у кожного свій підпис (Юрій, 16.12).
 * Один файл — звичайним документом. Альбом не пройшов — надсилаємо по одному, щоб виробництво все одно отримало файли.
 * Файли з кешу йдуть за file_id (без обробки й завантаження).
 */
function bot_dsSendFiles_(chatId, thread, sends) {
  for (var i = 0; i < sends.length; i += 10) {
    var chunk = sends.slice(i, i + 10);
    if (chunk.length === 1) { bot_dsSendFile_(chatId, thread, chunk[0].id, chunk[0].label); continue; }
    var payload = { chat_id: String(chatId) }, media = [], keys = [];
    if (thread) payload.message_thread_id = String(thread);
    chunk.forEach(function (f, k) {
      var key = bot_dsTgKey_(f.id), cached = key ? bot_prop(key) : '';
      keys.push(cached ? '' : key);
      if (!cached) payload['f' + k] = bot_dsPreparedBlob_(f.id);
      media.push({ type: 'document', media: cached || 'attach://f' + k, caption: bot_dsFileLabelHtml(f.label), parse_mode: 'HTML' });
    });
    payload.media = JSON.stringify(media);
    var body = bot_dsTgMultipart_('sendMediaGroup', payload);
    if (body.ok) {
      (body.result || []).forEach(function (m, k) { bot_dsTgRemember_(keys[k], m); });
    } else {
      bot_log('УВАГА', 'автоподача: альбом файлів не надіслано, шлю по одному', body.description);
      chunk.forEach(function (f) { bot_dsSendFile_(chatId, thread, f.id, f.label); });
    }
  }
}

/**
 * Швидкий цикл (Юрій, 16.12): поки в хабі є що подати/підготувати або щойно тиснули кнопки, бот до кінця хвилини
 * кожні ~8 с питає хаб і одразу подає. Коли роботи немає — один короткий запит і вихід (ліміт часу тригерів).
 */
function bot_dsFastLoop_(started) {
  if (!bot_hubEnabled_() || !bot_prop(BOT_DS_PROP_KEY)) return;
  if ((BOT_HUB_PENDING_ && !BOT_HUB_PENDING_.hot) || bot_netTotal_() >= BOT_NET_SOFT_MAX) return;   // щойно питали: нічого не чекає
  var p = bot_kyivParts(new Date());
  if (!bot_dsInHours(bot_setting('DISPATCH_FAST_HOURS', '08:00-22:00'), p.h * 60 + p.mi)) return;
  var budget = 47000;
  while (Date.now() - started < budget) {
    var r;
    try { r = bot_hub('get', '/api/pending'); } catch (e) { return; }      // старий хаб без /api/pending — як раніше
    if (!r || !r.hot) return;
    if (r.outbox) bot_dsOutboxTick_();
    if (r.submit) bot_dsSubmitFromHub_();
    if (r.prepare) bot_dsPrepareFromHub_();
    if (r.uploads) bot_hubUploadsTick_();
    if (r.replace) try { bot_dsReplaceTick_(); } catch (e) { /* наступного разу */ }
    if (r.jobs) try { bot_hubFileJobsTick_(10000); } catch (e) { /* наступного разу */ }
    if (Date.now() - started > budget - 8000) return;
    Utilities.sleep(7000);
  }
}

/** Подача таблицею (rich message): налаштування DISPATCH_RICH («так» за замовчуванням, «ні» — звичайний підпис). */
function bot_dsRichOn_() { return !/^(ні|no|0|вимк)/i.test(String(bot_setting('DISPATCH_RICH', 'ні')).trim()); }

/** Колаж фото + таблиця позицій + ТТН + список файлів. Telegram не прийняв — null (тоді йде звичайний підпис з фото). */
function bot_dsSendRich_(chatId, thread, plan, live) {
  var html = bot_dsRichHtml(plan.items, plan.ttn, plan.urgent, live ? '' : '🧪 ТЕСТ (у групу не пішло)');
  var payload = { chat_id: chatId, rich_message: { html: html } };
  if (thread) payload.message_thread_id = Number(thread);
  var r = bot_tgRaw('sendRichMessage', payload);
  if (r.ok && r.result && r.result.message_id) return r.result;
  bot_log('УВАГА', 'автоподача: таблицю не надіслано, йде звичайний підпис', r.description || '');
  return null;
}

/**
 * ТЕСТ подачі таблицею (rich message) — лише власнику в особисті, у групу й таблицю нічого не пише.
 * Номери — «які були б наступні» (не резервуються). Запуск: функція bot_dsRichTest з номером замовлення.
 */
function bot_dsRichTest(orderId) {
  var order = bot_kc('get', '/order/' + encodeURIComponent(orderId) + '?include=products.offer,tags,shipping');
  var plan = bot_dsPlan(order, bot_dsReadMapIndex_());
  if (plan.action !== 'post') return 'не можна показати: ' + (plan.reason || plan.action);
  for (var i = 0; i < plan.items.length; i++) {
    var it = plan.items[i];
    if (it.extra) { it.files = []; continue; }
    var pick = bot_dsPickFiles(bot_dsWithInks(bot_dsFiles_(it.entry.ids), it.entry.inks, it.entry.sides), it.item.color);
    if (pick.error) return 'не можна показати: ' + pick.error;
    it.files = pick.files;
  }
  var no = bot_dsNextNo(bot_readOrders());
  plan.items.forEach(function (x, k) { x.no = no + k; });
  var chatId = bot_ownerIds()[0];
  var html = bot_dsRichHtml(plan.items, plan.ttn, plan.urgent, '🧪 ТЕСТ таблицею · #' + order.id);
  var r = bot_tgRaw('sendRichMessage', { chat_id: chatId, rich_message: { html: html } });
  if (!r.ok) return 'Telegram не прийняв таблицю: ' + r.description;
  bot_dsSendFiles_(chatId, '', bot_dsFileSends(plan.items.filter(function (x) { return !x.extra; }).map(function (x) {
    return { no: x.no, ink: bot_dsWantInk(x.item.color), files: x.files };
  })));
  return 'надіслано тест таблицею';
}

// ---------- головний цикл ----------

function bot_dsMode_() {
  var m = bot_setting('DISPATCH_MODE', 'вимкнено').toLowerCase();
  if (/робоч|live|бой/.test(m)) return 'робочий';
  if (/тест|test/.test(m)) return 'тест';
  return 'вимкнено';
}

/**
 * Що чекає в хабі: {submit, prepare, uploads, outbox, jobs, replace, hot} одним запитом замість шести (ліміт Google, 26.12).
 * null — питати все окремо: хаб старий або минуло 10 хв від повного обходу (хаб повторно віддає завдання, які бот узяв і не доробив,
 * але в лічильниках їх не показує). Хаб не відповів — цієї хвилини не питаємо нічого.
 */
var BOT_HUB_SWEEP_MS = 10 * 60000;
var BOT_HUB_PENDING_ = null;
function bot_hubPending_() {
  var now = Date.now();
  if (!bot_hubEnabled_() || now - Number(bot_prop('HUB_SWEEP_TS') || 0) >= BOT_HUB_SWEEP_MS) { bot_setProp('HUB_SWEEP_TS', now); return null; }
  try {
    var r = bot_hub('get', '/api/pending');
    return r && r.submit !== undefined ? r : null;
  } catch (e) {
    if (/HTTP 404/.test(e.message)) return null;
    bot_log('УВАГА', 'Принт-хаб не відповів, спитаю за хвилину', e.message);
    return {};
  }
}

/** Викликається з тригера щохвилини; сама працює раз на 5 хв. Подачі, замовлені кнопкою в хабі, — щохвилини й у будь-якому режимі. */
function bot_dispatchTick() {
  var p0 = BOT_HUB_PENDING_ = bot_hubPending_();
  var want = function (k) { return !p0 || Number(p0[k]) > 0; };
  try { bot_dsResumeTick_(); } catch (e) { bot_log('ПОМИЛКА', 'обірвані подачі', e.message); }
  if (want('outbox')) try { bot_dsOutboxTick_(); } catch (e) { bot_log('ПОМИЛКА', 'запис подач хабу в таблицю', e.message); }
  try { bot_hubMirrorTick_(false); } catch (e) { if (!/HTTP 404/.test(e.message)) bot_log('УВАГА', 'копія номерів для хабу', e.message); }
  if (want('submit')) try { bot_dsSubmitFromHub_(); } catch (e) { bot_log('ПОМИЛКА', 'подача з Принт-хабу', e.message); }
  if (want('prepare')) try { bot_dsPrepareFromHub_(); } catch (e) { bot_log('ПОМИЛКА', 'підготовка з Принт-хабу', e.message); }
  if (want('uploads')) try { bot_hubUploadsTick_(); } catch (e) { bot_log('ПОМИЛКА', 'файли з Принт-хабу', e.message); }
  if (p0 && p0.crm) try { bot_crmAskTick_(p0.crm); } catch (e) { bot_log('ПОМИЛКА', 'статуси KeyCRM для хабу', e.message); }
  if (want('jobs')) try { bot_hubFileJobsTick_(20000); } catch (e) { bot_log('ПОМИЛКА', 'перевірка файлів для Принт-хабу', e.message); }
  try { bot_dsCancelTick_(); } catch (e) { bot_log('ПОМИЛКА', 'скасовані після подачі', e.message); }
  try { bot_dsTtnTick_(); } catch (e) { bot_log('ПОМИЛКА', 'нова ТТН після подачі', e.message); }
  if (want('replace')) try { bot_dsReplaceTick_(); } catch (e) { if (!/HTTP 404/.test(e.message)) bot_log('ПОМИЛКА', 'заміна в CRM з Принт-хабу', e.message); }
  if (bot_dsMode_() === 'вимкнено' || !bot_prop(BOT_DS_PROP_KEY)) return;
  if (Date.now() - Number(bot_prop(BOT_DS_PROP_LAST) || 0) < 5 * 60000) return;
  bot_setProp(BOT_DS_PROP_LAST, Date.now());
  var p = bot_kyivParts(new Date());
  if (!bot_dsInHours(bot_setting('DISPATCH_HOURS', '08:00-21:00'), p.h * 60 + p.mi)) return;
  bot_dispatchRun();
}

/** Один прохід: знайти замовлення, підготувати, надіслати. Повертає короткий підсумок. */
function bot_dispatchRun() {
  var mode = bot_dsMode_();
  if (mode === 'вимкнено') return 'Автоподача вимкнена (налаштування DISPATCH_MODE).';
  var readyId = bot_dsReadyStatusId_();
  var sinceRaw = bot_setting('DISPATCH_SINCE', '');
  var since = bot_parseDate(sinceRaw);
  var prepaid = bot_parseDate(bot_setting('DISPATCH_PREPAID_SINCE', ''));
  var cfg = {
    readyStatusId: readyId,
    // без чіткої дати запуску оплачені замовлення автоматично не подаємо (щоб не розіслати весь старий хвіст)
    autoSources: since ? String(bot_setting('DISPATCH_AUTO_SOURCES', '212,216')).split(/[,\s;]+/).filter(Boolean).map(Number) : [],
    ind: !/^(ні|no|0|вимк)/i.test(String(bot_setting('DISPATCH_IND', 'так')).trim()) && bot_hubEnabled_(),
    sinceMs: since ? since.getTime() : 0,
    prepaidSources: String(bot_setting('DISPATCH_PREPAID_SOURCES', '212,216,198')).split(/[,\s;]+/).filter(Boolean).map(Number),
    prepaidSinceMs: prepaid ? prepaid.getTime() : 0,
    nowMs: Date.now()
  };
  var orders = bot_dsFetchOrders_(1);
  if (readyId) orders = orders.concat(bot_dsFetchOrders_(readyId));
  var done = bot_dsDone_();
  bot_hubRetryOrders_().forEach(function (id) { delete done[id + '|' + mode]; });
  var cands = orders.filter(function (o) { return bot_dsTrigger(o, cfg) && !done[o.id + '|' + mode]; });
  if (!cands.length) return 'Нових замовлень для подачі немає.';

  var mapIdx = bot_dsReadMapIndex_();
  var summary = [], n = 0;
  cands.sort(function (a, b) { return Number(a.id) - Number(b.id); });
  for (var i = 0; i < cands.length && n < BOT_DS_MAX_PER_RUN; i++) {
    var o = cands[i];
    try {
      var res = bot_dsHandleOrder_(o, mapIdx, mode, true);
      if (res !== 'пропущено') n++;
      summary.push('#' + o.id + ': ' + res);
    } catch (e) {
      bot_log('ПОМИЛКА', 'автоподача #' + o.id, e.message);
      summary.push('#' + o.id + ': помилка · ' + e.message);
    }
  }
  return summary.join('\n');
}

/** auto — бот подає сам (не кнопка в хабі): тоді хаб може відповісти, що вже подав це замовлення. */
function bot_dsHandleOrder_(order, mapIdx, mode, auto) {
  if (mode === 'робочий' && bot_prop(BOT_DS_PROP_OPEN + order.id)) return 'подачу ще завершую';   // пост уже в групі
  var plan = bot_dsPlan(order, mapIdx);
  var ttn = bot_dsTtn(order);
  if (plan.action === 'skip') { bot_dsLog_(order.id, mode, 'пропущено', '', ttn, plan.reason); return 'пропущено'; }
  if (plan.action === 'ind') {
    if (bot_hubEnabled_()) return bot_dsIndToHub_(order, plan, mode);
    plan = { action: 'manual', reason: 'індивідуальний принт (Принт-хаб не підключено)' };
  }
  if (plan.action === 'post') {
    // файли під колір кожної речі
    for (var i = 0; i < plan.items.length; i++) {
      var it = plan.items[i];
      if (it.extra) { it.files = []; continue; }
      var pick = bot_dsPickFiles(bot_dsWithInks(bot_dsFiles_(it.entry.ids), it.entry.inks, it.entry.sides), it.item.color);
      if (pick.error) { plan = { action: 'manual', reason: '«' + it.item.name + '»: ' + pick.error }; break; }
      it.files = pick.files;
    }
  }
  if (plan.action === 'post' && !plan.items.some(function (x) { return x.item.picture; })) {   // без візуалу не подаємо (Юрій 19.12)
    plan = { action: 'manual', reason: 'немає фото товару для візуалу (без нього не подаю)' };
  }
  if (plan.action === 'manual') {
    bot_dsLog_(order.id, mode, 'вручну', '', ttn, plan.reason, order);
    var hubUrl = bot_hubEnabled_() ? bot_prop(BOT_HUB_PROP_URL).replace(/\/+$/, '') + '/queue' : '';
    bot_sendToOwners('✋ Замовлення KeyCRM <b>#' + order.id + '</b> треба подати на друк вручну: ' + bot_esc(plan.reason) + '.' +
      (hubUrl ? '\nЧерга в хабі: ' + hubUrl : ''));
    return 'вручну';
  }

  if (mode === 'робочий') {
    if (bot_dsLate_()) return 'відкладено до наступного запуску';  // 47869, 22.12: обрив між фото й файлом
    var existing = bot_readOrders().filter(function (x) { return x.ttn === plan.ttn; });
    if (existing.length) {                                        // менеджер уже подав цю ТТН
      bot_dsLog_(order.id, mode, 'вже в таблиці', existing[0].no, plan.ttn, 'ТТН уже є в «Замовленнях» (№' + existing[0].no + ')', order);
      return 'вже в таблиці';
    }
  }
  return bot_dsPost_(order, plan, mode, auto);
}

/**
 * № для подачі в групу — у Принт-хабу (17.12: бот і хаб видали №3519–3521 двічі).
 * Хаб бере більший із № за таблицею і своїх виданих. Хаб недоступний → № за таблицею, як раніше.
 * auto: хаб уже подав це замовлення, а рядків у таблиці ще немає → {posted: '4076–4077'}, подавати не можна (48060, 26.12).
 */
function bot_dsReserveNo_(orderId, n, sheetNext, auto) {
  if (!bot_hubEnabled_()) return sheetNext;
  try {
    var r = bot_hub('post', '/api/reserve-no', { order_id: String(orderId), n: n, sheet_next: sheetNext, auto: !!auto });
    if (auto && r && r.posted) return { posted: String(r.posted) };
    var first = Number(r && r.first);
    return first >= sheetNext ? first : sheetNext;
  } catch (e) {
    bot_log('УВАГА', 'Принт-хаб не видав № для #' + orderId + ', беру за таблицею', e.message);
    return sheetNext;
  }
}

function bot_dsPost_(order, plan, mode, auto) {
  var live = mode === 'робочий';
  var chatId, thread;
  if (live) {
    chatId = bot_setting('GROUP_CHAT_ID'); thread = bot_setting('ORDERS_THREAD_ID');
    if (!chatId || !thread) throw new Error('Не прив\'язана гілка «Замовлення на клієнта» (/bind orders)');
  } else {
    chatId = bot_ownerIds()[0]; thread = '';
    if (!chatId) throw new Error('Немає власника (напишіть боту /start)');
  }
  var caption = '', post = null, byHub = '';
  bot_withLock(function () {                                       // № і рядки в таблиці — під блокуванням; файли надсилаємо вже після
    var no = bot_dsNextNo(bot_readOrders());
    if (live) no = bot_dsReserveNo_(order.id, plan.items.length, no, auto);   // один лічильник з хабом (17.12)
    if (no.posted) { byHub = no.posted; return; }                  // рядки й журнал допише bot_dsOutboxTick_
    var blocks = plan.items.map(function (x, k) { x.no = no + k; return x.extra ? bot_dsExtraLines(x.no, x.item) : bot_dsItemLines(x.no, x.entry, x.item); });
    caption = bot_dsCaption(blocks, plan.ttn, plan.urgent);
    var shown = live ? caption : '🧪 ТЕСТ (у групу не пішло)\n\n' + caption;   // розмітку додає bot_dsSendVisual_
    var sent = bot_dsRichOn_() ? bot_dsSendRich_(chatId, thread, plan, live) : null;      // таблицею (Юрій, 16.12)
    if (!sent) {
      try { sent = bot_dsSendVisual_(chatId, thread, plan.items.map(function (x) { return x.item.picture; }), shown); }   // фото й листівок/стікерпаків (Юрій, 16.12)
      catch (e) { if (live) bot_dsReleaseNo_(order.id, no); throw e; }
    }
    if (live) {
      // пост уже в групі: запам'ятовуємо, що лишилось зробити, щоб після обриву доробити, а не подати вдруге
      post = bot_dsPostState_(order, plan, sent, caption);
      bot_dsOpenSet_(order.id, post);
      bot_handleOrderMessage(sent, caption, false);                // той самий розбір, що й для повідомлень менеджера
    }
  }, 60000);
  if (byHub) {
    bot_log('ІНФО', 'автоподача #' + order.id, 'хаб уже подав №' + byHub + ', удруге не подаю');
    return 'вже подав хаб';
  }
  if (live) return bot_dsFinishPost_(post, order);

  var t = bot_dsPostState_(order, plan, null, caption);
  bot_dsSendFiles_(chatId, thread, t.sends);
  if (plan.excluded.length) bot_send(chatId, 'ℹ️ Не подано автоматично: ' + bot_esc(plan.excluded.join(', ')));
  var pkg = null;
  try { pkg = bot_dsFastPackage_(plan); } catch (e) { bot_log('УВАГА', 'пакет швидкої подачі #' + order.id, e.message); }
  bot_dsLog_(order.id, mode, 'тест', '', plan.ttn, t.details, order, pkg);
  bot_log('ІНФО', 'автоподача #' + order.id, mode + ' · №' + t.nos + ' · файлів ' + t.sends.length);
  return 'тест №' + t.nos;
}

// ---------- незавершені подачі (Юрій, 22.12: №3923 пішов у групу без файлу, а потім замовлення подалось удруге) ----------

/** Усе, що треба, щоб завершити подачу в іншому запуску: повідомлення, підпис, файли, деталі. */
function bot_dsPostState_(order, plan, sent, caption) {
  // однаковий файл — один раз, з усіма номерами; усі файли одним блоком документів (Юрій, 16.12)
  var sends = bot_dsFileSends(plan.items.filter(function (x) { return !x.extra; }).map(function (x) {
    return { no: x.no, ink: bot_dsWantInk(x.item.color), files: x.files };
  }));
  return {
    id: String(order.id), at: Date.now(), tries: 0, ttn: plan.ttn, caption: caption,
    nos: plan.items.map(function (x) { return x.no; }).join(', '),
    msg: sent ? { message_id: sent.message_id, date: sent.date, chat: { id: sent.chat.id, type: sent.chat.type, username: sent.chat.username },
      is_topic_message: sent.is_topic_message, message_thread_id: sent.message_thread_id } : null,
    sends: sends.map(function (f) { return { id: f.id, label: f.label }; }),
    details: (plan.items.map(function (x) { return x.no + ': ' + x.item.name + (x.extra ? ' (у посилку)' : ' → ' + x.files.map(function (f) { return f.name; }).join(', ')); }).join('\n') +
      (plan.excluded.length ? '\nНе подано (вручну): ' + plan.excluded.join(', ') : '')).slice(0, 800)
  };
}

/** post = null — подачу завершено. Властивість — до 9 КБ, тому кожна подача окремо; збій запису подачу не зупиняє. */
function bot_dsOpenSet_(orderId, post) {
  try {
    if (post) bot_setProp(BOT_DS_PROP_OPEN + orderId, JSON.stringify(post)); else bot_delProp(BOT_DS_PROP_OPEN + orderId);
  } catch (e) { bot_log('УВАГА', 'автоподача #' + orderId + ': стан подачі не записано', e.message); }
}

function bot_dsLate_() { return !!BOT_DS_RUN_T0_ && Date.now() - BOT_DS_RUN_T0_ > BOT_DS_LATE_MS; }

/** Друга половина подачі: файли → статус KeyCRM → журнал. Збій файлів → доробить bot_dsResumeTick_, нового посту не буде. */
function bot_dsFinishPost_(post, order) {
  if (!post.filesOk) {
    try { bot_dsSendFiles_(post.msg.chat.id, bot_setting('ORDERS_THREAD_ID'), post.sends); }
    catch (e) {
      post.failed = true; post.tries++;
      bot_dsOpenSet_(post.id, post);
      bot_log('ПОМИЛКА', 'автоподача #' + post.id + ': файли до №' + post.nos + ' не надіслано', e.message);
      if (post.tries < 3) return 'файли до №' + post.nos + ' дошлю';
      bot_sendToOwners('⚠️ <b>#' + bot_esc(post.id) + '</b> (№' + bot_esc(post.nos) + ') є в групі, але файли не надсилаються: ' + bot_esc(e.message) + '. Надішліть їх, будь ласка, вручну.');
      post.details += '\nФайли не надіслано: ' + e.message;
    }
    post.filesOk = true;
    bot_dsOpenSet_(post.id, post);
  }
  var done = Number(bot_setting('DISPATCH_DONE_STATUS_ID', '44')) || 44;
  try { bot_kc('put', '/order/' + post.id, { status_id: done }); }
  catch (e) { bot_sendToOwners('⚠️ #' + post.id + ' подано (№' + post.nos + '), але статус у KeyCRM не змінився: ' + bot_esc(e.message)); }
  bot_dsLog_(post.id, 'робочий', 'надіслано', post.nos, post.ttn, post.details, order);
  bot_dsOpenSet_(post.id, null);
  bot_log('ІНФО', 'автоподача #' + post.id, 'робочий · №' + post.nos + ' · файлів ' + post.sends.length);
  return 'надіслано №' + post.nos;
}

/** Щохвилини: подачі, які обірвались після посту в групу, доводимо до кінця (рядки таблиці, файли, статус, журнал). */
function bot_dsResumeTick_() {
  var all = PropertiesService.getScriptProperties().getProperties();
  Object.keys(all).filter(function (k) { return k.indexOf(BOT_DS_PROP_OPEN) === 0; }).forEach(function (k) {
    var post = JSON.parse(all[k]), id = post.id;
    if (!post.failed && Date.now() - post.at < BOT_DS_DEAD_MS) return;                  // той запуск, можливо, ще працює
    if (bot_dsLate_()) return;
    try {
      bot_handleOrderMessage(post.msg, post.caption, false);                             // рядки вже є → нічого не робить
      var order = bot_kc('get', '/order/' + encodeURIComponent(id) + '?include=products.offer,tags,shipping');
      bot_log('УВАГА', 'завершую обірвану подачу #' + id, bot_dsFinishPost_(post, order));
    } catch (e) { bot_log('ПОМИЛКА', 'завершення подачі #' + id, e.message); }
  });
}

// ---------- меню ----------

function bot_menuKeycrmKey() {
  var ui = bot_ui_();
  var r = ui.prompt('Ключ API KeyCRM', 'KeyCRM → Налаштування → Загальні → «Ключ API». Скопіюйте і вставте сюди. Він збережеться приховано, не в таблиці. Порожнє поле — видалити ключ.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var key = r.getResponseText().trim();
  if (!key) { bot_delProp(BOT_DS_PROP_KEY); bot_alert_('Готово', 'Ключ KeyCRM видалено.'); return; }
  bot_setProp(BOT_DS_PROP_KEY, key);
  bot_delProp(BOT_DS_PROP_STATUS);
  try {
    var id = bot_dsReadyStatusId_();
    bot_alert_('Ключ прийнято', 'KeyCRM відповідає. ' + (id ? 'Статус «' + bot_setting('DISPATCH_READY_STATUS', 'Готово до друку') + '» знайдено.' : 'Статусу «' + bot_setting('DISPATCH_READY_STATUS', 'Готово до друку') + '» у KeyCRM ще немає: поки працює лише подача оплачених замовлень із сайту.'));
  } catch (e) { bot_delProp(BOT_DS_PROP_KEY); bot_alert_('KeyCRM не прийняв ключ', e.message); }
}

function bot_dsSetMode_(mode) {
  bot_setSetting('DISPATCH_MODE', mode);
  if (mode !== 'вимкнено' && !bot_parseDate(bot_setting('DISPATCH_SINCE', ''))) {
    var k = bot_kyivParts(new Date());
    bot_setSetting('DISPATCH_SINCE', bot_pad2(k.d) + '.' + bot_pad2(k.m) + '.' + k.y + ' ' + bot_pad2(k.h) + ':' + bot_pad2(k.mi));
  }
  bot_log('ІНФО', 'автоподача', 'режим: ' + mode);
}

function bot_menuDispatchTest() {
  bot_dsSetMode_('тест');
  bot_alert_('Тестовий режим', 'Раз на 5 хвилин бот перевіряє KeyCRM і надсилає підготовлені подачі ВАМ в особисті (у групу нічого не йде, таблиця і KeyCRM не змінюються). Журнал — аркуш «' + BOT_DS_SHEET + '».');
}

function bot_menuDispatchLive() {
  var ui = bot_ui_();
  var ok = ui.alert('Робочий режим', 'Бот сам публікуватиме замовлення в гілку «Замовлення на клієнта», додаватиме рядки в «Замовлення» і ставитиме в KeyCRM «Передано на друк». Менеджеру ці замовлення подавати вже не треба. Увімкнути?', ui.ButtonSet.OK_CANCEL);
  if (ok !== ui.Button.OK) return;
  bot_dsSetMode_('робочий');
  bot_alert_('Увімкнено', 'Автоподача працює. Вимкнути: 🤖 Бот → Автоподача → Вимкнути.');
}

function bot_menuDispatchOff() {
  bot_dsSetMode_('вимкнено');
  bot_alert_('Вимкнено', 'Автоподача вимкнена. Замовлення подає менеджер, як раніше.');
}

function bot_menuDispatchNow() {
  try {
    bot_setProp(BOT_DS_PROP_LAST, Date.now());
    bot_alert_('Автоподача: ' + bot_dsMode_(), bot_dispatchRun());
  } catch (e) { bot_alert_('Не вийшло', e.message); }
}

// ---------- швидка подача хабом (Юрій, 16.12) ----------

var BOT_DS_SENTINEL = 990000;                                       // номери-заглушки в пакеті; хаб ставить справжні

/** Пакет для хабу: те саме, що щойно пішло тестом, але з номерами 990000+k і Telegram file_id файлів. */
function bot_dsFastPackage_(plan) {
  if (bot_dsRichOn_()) return null;
  var S = BOT_DS_SENTINEL;
  var blocks = plan.items.map(function (x, k) { return x.extra ? bot_dsExtraLines(S + k, x.item) : bot_dsItemLines(S + k, x.entry, x.item); });
  var caption = bot_dsCaption(blocks, plan.ttn, plan.urgent);
  var withNo = plan.items.map(function (x, k) { return { x: x, no: S + k }; });
  var sends = bot_dsFileSends(withNo.filter(function (o) { return !o.x.extra; }).map(function (o) {
    return { no: o.no, ink: bot_dsWantInk(o.x.item.color), files: o.x.files };
  }));
  var files = sends.map(function (f) {
    var key = bot_dsTgKey_(f.id);
    return { drive_id: f.id, name: f.name, tg: key ? bot_prop(key) : '', label: f.label, label_html: bot_dsFileLabelHtml(f.label) };
  });
  var details = withNo.map(function (o) { return o.no + ': ' + o.x.item.name + (o.x.extra ? ' (у посилку)' : ' → ' + o.x.files.map(function (f) { return f.name; }).join(', ')); }).join('\n') +
    (plan.excluded.length ? '\nНе подано (вручну): ' + plan.excluded.join(', ') : '');
  return { v: 1, n: plan.items.length, ttn: plan.ttn, urgent: !!plan.urgent, pictures: plan.items.map(function (x) { return x.item.picture; }),
    caption: caption, caption_html: bot_dsCaptionHtml(caption), files: files, details: details };
}

/**
 * Копія номерів для хабу: останній №, ТТН останніх рядків, власник, група й гілка.
 * Шлемо, коли в «Замовленнях» змінилась кількість рядків, або раз на 3 хв (хаб вважає копію свіжою 5 хв).
 */
function bot_hubMirrorTick_(force) {
  if (!bot_hubEnabled_() || !bot_prop(BOT_DS_PROP_KEY)) return;
  var last = bot_ordersSheet().getLastRow();
  var prev = bot_prop('HUB_MIRROR_STATE').split('|');
  if (!force && prev[0] === String(last) && Date.now() - Number(prev[1] || 0) < 3 * 60000) return;
  var orders = bot_readOrders();
  var ttns = orders.slice(-800).map(function (o) { return o.ttn; }).filter(Boolean);
  var r = bot_hub('post', '/api/mirror', { max_no: bot_dsNextNo(orders) - 1, ttns: ttns, owner_chat: String(bot_ownerIds()[0] || ''),
    group_chat: String(bot_setting('GROUP_CHAT_ID') || ''), orders_thread: String(bot_setting('ORDERS_THREAD_ID') || ''), rich: bot_dsRichOn_(),
    caps: ['width'] });                                             // хаб показує поле «Ширина», лише коли бот її враховує
  bot_setProp('HUB_MIRROR_STATE', last + '|' + Date.now());
  return r;
}

/**
 * Черга на запис: хаб уже подав у групу → бот пише рядки в «Замовлення» (той самий розбір, що й для повідомлень
 * у групі, ключ — повідомлення Telegram, тож повтор дубля не дасть), ставить статус у KeyCRM, пише журнал.
 * Якщо хаб не зміг надіслати файли — надсилає їх сам.
 */
function bot_dsOutboxTick_() {
  if (!bot_hubEnabled_() || !bot_prop(BOT_DS_PROP_KEY)) return 0;
  var rows;
  try { rows = bot_hub('get', '/api/outbox').rows || []; } catch (e) { return 0; }   // старий хаб без черги
  var n = 0;
  rows.slice(0, 5).forEach(function (r) {
    try {
      var nos = String(r.nos).split(/,\s*/).map(Number);
      var mid = String(r.msg && r.msg.message_id || '');
      var clash = bot_readOrders().filter(function (o) { return nos.indexOf(Number(o.no)) >= 0 && String(o.msgId || '').split(/[#.]/)[0] !== mid; });
      if (clash.length) bot_sendToOwners('⚠️ Хаб подав #' + bot_esc(r.order_id) + ' з №' + bot_esc(r.nos) + ', але такий № уже є в таблиці (рядок ' + clash[0]._row + '). Перевірте нумерацію в групі.');
      bot_handleOrderMessage(r.msg, r.caption, false);
      if (!r.files_ok && (r.files || []).length) {
        var th = r.msg.message_thread_id || bot_setting('ORDERS_THREAD_ID');
        var drive = r.files.filter(function (f) { return f.drive_id; });
        if (drive.length) bot_dsSendFiles_(r.msg.chat.id, th, drive.map(function (f) { return { id: f.drive_id, label: f.label }; }));
        r.files.filter(function (f) { return !f.drive_id && f.tg; }).forEach(function (f) {   // файли дизайнера — з Telegram
          bot_tg('sendDocument', { chat_id: r.msg.chat.id, message_thread_id: Number(th) || undefined, document: f.tg, caption: f.label || '' });
        });
      }
      var order = bot_kc('get', '/order/' + encodeURIComponent(r.order_id) + '?include=products.offer,tags,shipping');
      var done = Number(bot_setting('DISPATCH_DONE_STATUS_ID', '44')) || 44;
      try { bot_kc('put', '/order/' + r.order_id, { status_id: done }); }
      catch (e) { bot_sendToOwners('⚠️ #' + bot_esc(r.order_id) + ' подано хабом (№' + bot_esc(r.nos) + '), але статус у KeyCRM не змінився: ' + bot_esc(e.message)); }
      bot_dsLog_(r.order_id, 'робочий', 'надіслано', r.nos, r.ttn, String(r.details || '') + '\n(подано хабом)', order);
      bot_hub('post', '/api/outbox/' + r.id + '/done', {});
      n++;
    } catch (e) {
      bot_log('ПОМИЛКА', 'запис подачі хабу #' + r.order_id, e.message);
    }
  });
  if (n) { try { bot_hubMirrorTick_(true); } catch (e) { /* наступного разу */ } }
  return n;
}


// ---------- індивідуальні замовлення (Юрій, 16.12) ----------

/**
 * Індивідуальне замовлення: підпис з номерами-заглушками («Принт нижче») + картинки з KeyCRM → Принт-хаб.
 * Хаб порівнює картинку з макетами дизайнера з гілки «Індивідуалки | Файли» і подає в групу з його файлами.
 */
function bot_dsIndToHub_(order, plan, mode) {
  var S = BOT_DS_SENTINEL;
  var blocks = plan.items.map(function (x, k) { return x.extra ? bot_dsExtraLines(S + k, x.item) : bot_dsIndLines(S + k, x.item); });
  var caption = bot_dsCaption(blocks, plan.ttn, plan.urgent);
  var details = plan.items.map(function (x, k) { return (S + k) + ': ' + x.item.name + (x.extra ? ' (у посилку)' : ' · ' + [x.item.type, x.item.color, x.item.size].join(' / ')); }).join('\n');
  var atts = [];
  try {
    var full = bot_kc('get', '/order/' + order.id + '?include=attachments.file');
    atts = (full.attachments || []).map(function (a) { return a.file || {}; })
      .filter(function (f) { return /^image\//i.test(f.mime_type || '') && /^https:\/\//.test(f.url || ''); })
      .map(function (f) { return f.url; });
  } catch (e) { bot_log('УВАГА', 'файли замовлення #' + order.id, e.message); }
  var ind = { attachments: atts, package: { v: 1, n: plan.items.length, ttn: plan.ttn, urgent: !!plan.urgent, caption: caption,
    caption_html: bot_dsCaptionHtml(caption), details: details } };
  var why = 'індивідуальне замовлення: хаб шукає файли дизайнера за картинкою' + (atts.length ? '' : ' (у KeyCRM немає картинки — оберіть набір у хабі)');
  bot_dsLog_(order.id, mode, 'вручну', '', plan.ttn, why, order, null, { ind: ind });
  return 'індивідуальне → хаб';
}

/** Файл дизайнера з гілки «Індивідуалки | Файли» → у чергу для хабу (надсилаємо пачкою в кінці опитування). */
function bot_indCapture_(msg) {
  var f = bot_indFileInfo(msg);
  if (!f) return;
  var q = [];
  try { q = JSON.parse(bot_prop('IND_QUEUE') || '[]'); } catch (e) { q = []; }
  q.push(f);
  bot_setProp('IND_QUEUE', JSON.stringify(q.slice(-60)));
}

function bot_indFlush_() {
  var raw = bot_prop('IND_QUEUE');
  if (!raw || raw === '[]' || !bot_hubEnabled_()) return 0;
  var q = JSON.parse(raw);
  bot_hub('post', '/api/ind-files', { files: q });
  bot_setProp('IND_QUEUE', '[]');
  return q.length;
}

// ---------- «Готові дизайни | Файли» → хаб (Юрій, 22.12, ідея 3) ----------

/**
 * PNG-документ з гілки готових дизайнів → у чергу для хабу (пачкою в кінці опитування).
 * save — файл із групи виробництва: хаб покладе його на Диск, якщо такого там ще немає (Юрій, 26.12).
 */
function bot_designsCapture_(msg, save) {
  var f = bot_indFileInfo(msg);
  if (!f || f.kind !== 'document' || !(/\.png$/i.test(f.name || '') || /image\/png/i.test(f.mime || ''))) return;
  var q = [];
  try { q = JSON.parse(bot_prop('DESIGNS_QUEUE') || '[]'); } catch (e) { q = []; }
  if (save) f.save = true;
  q.push(f);
  bot_setProp('DESIGNS_QUEUE', JSON.stringify(q.slice(-60)));
}

function bot_designsFlush_() {
  var raw = bot_prop('DESIGNS_QUEUE');
  if (!raw || raw === '[]' || !bot_hubEnabled_()) return 0;
  var q = JSON.parse(raw);
  bot_hub('post', '/api/design-files', { files: q });
  bot_setProp('DESIGNS_QUEUE', '[]');
  return q.length;
}

// ---------- скасовані після подачі (Юрій, 16.12) ----------

/** ID статусів скасування в KeyCRM (раз на добу). */
function bot_dsCancelStatusIds_() {
  var cached = String(bot_prop(BOT_DS_PROP_CANCEL) || '');
  if (cached && Date.now() - Number(cached.split('|')[0]) < 864e5) {
    var c = cached.split('|')[1] || '';
    return c ? c.split(',').map(Number) : [];
  }
  var st = bot_kc('get', '/order/status?limit=50');
  var ids = bot_dsCancelStatuses((st && st.data) || []);
  bot_setProp(BOT_DS_PROP_CANCEL, Date.now() + '|' + ids.join(','));
  return ids;
}

/** Дата рядка «Замовлень» у мс (дата — Date або «дд.мм.рррр»). */
function bot_dsRowMs_(r) {
  if (r.date && typeof r.date.getTime === 'function') return r.date.getTime();
  var d = bot_parseDate(String(r.date || ''));
  return d ? d.getTime() : 0;
}

// ---------- «Заміни в CRM» з Принт-хабу (Юрій 22.12, ідея 2) ----------

/**
 * Кнопка в хабі: додати до замовлення товар з каталогу (артикул) за ціною заглушки. Заглушку видаляє людина.
 * Будь-який режим (це натискання людини). Результат → хаб: {ok, line_price} або {error}.
 */
function bot_dsReplaceTick_() {
  if (!bot_hubEnabled_() || !bot_prop(BOT_DS_PROP_KEY)) return 0;
  var list = (bot_hub('get', '/api/crm-replace').rows) || [];
  list.forEach(function (q) {
    var res;
    try { res = bot_dsReplaceOne_(q); } catch (e) { res = { error: e.message }; }
    try { bot_hub('post', '/api/crm-replace/' + q.id, res); } catch (e) { bot_log('ПОМИЛКА', 'заміна в CRM → хаб', e.message); }
  });
  return list.length;
}

function bot_dsReplaceOne_(q) {
  var path = '/order/' + encodeURIComponent(q.order_id) + '?include=products.offer,tags,shipping';
  var order = bot_kc('get', path);
  var plan = bot_dsReplacePlan(order, q);
  if (plan.already) return { ok: true, already: true };
  if (plan.error) return { error: plan.error };
  var offers = bot_kc('get', '/offers?filter[sku]=' + encodeURIComponent(q.sku));
  if (!offers || !offers.data || !offers.data.length) return { error: 'артикул ' + q.sku + ' не знайдено в каталозі KeyCRM' };
  bot_kc('put', '/order/' + encodeURIComponent(q.order_id), plan.body);
  var after = bot_kc('get', path);
  var added = ((after && after.products) || []).some(function (p) { return bot_trim(p.sku) === q.sku || bot_trim(p.offer && p.offer.sku) === q.sku; });
  if (!added) return { error: 'KeyCRM прийняв запит, але товару ' + q.sku + ' у замовленні не видно' };
  bot_log('ІНФО', 'заміна в CRM #' + q.order_id, q.sku + ' за ' + plan.body.products[0].price + ' ₴ (заглушку видаляє людина)');
  return { ok: true, price: plan.body.products[0].price };
}

// ---------- нова ТТН після подачі (Юрій, 21.12, 47746) ----------

/**
 * Раз на 15 хв (робочий режим): замовлення KeyCRM, змінені нещодавно, у яких ТТН уже не та, з якою їх подали
 * (за останні 3 дні) → у таблиці нова ТТН, підпис посту в групі переписано з новою ТТН (якщо вийшло)
 * + відповідь на пост «НОВА ТТН», повідомлення власникам, запис «ТТН змінено» в «Автоподачі».
 * Вимкнути: «Налаштування» DISPATCH_TTN_WATCH = «ні».
 */
function bot_dsTtnTick_() {
  if (bot_dsMode_() !== 'робочий' || !bot_prop(BOT_DS_PROP_KEY)) return;
  if (String(bot_setting('DISPATCH_TTN_WATCH', 'так')).toLowerCase() === 'ні') return;
  var now = Date.now(), last = Number(bot_prop(BOT_DS_PROP_TTN_LAST) || 0);
  if (now - last < 15 * 60000) return;
  bot_setProp(BOT_DS_PROP_TTN_LAST, now);
  // запас 3 год: KeyCRM може рахувати час фільтра за Києвом, а не UTC
  var since = last ? last - 3 * 3600e3 : now - 3 * 864e5;
  var orders = bot_dsFetchUpdated_(since, now);
  if (!orders.length) return;
  var log = bot_dsReadLog_(now);
  bot_crmPush_(orders.map(bot_crmRow_));
  try { bot_mnTick_(orders, log, now); } catch (e) { bot_log('ПОМИЛКА', 'облік ручної подачі', e.message); }
  bot_dsTtnChanges(log, orders, now, 3).forEach(function (c) {
    try { bot_dsTtnApply_(c); } catch (e) { bot_log('ПОМИЛКА', 'нова ТТН #' + c.orderId, e.message); }
  });
}

function bot_dsKcTime_(ms) { return new Date(ms).toISOString().replace('T', ' ').slice(0, 19); }

/** Замовлення KeyCRM, змінені між fromMs і toMs (до 500). */
function bot_dsFetchUpdated_(fromMs, toMs) {
  var out = [], range = encodeURIComponent(bot_dsKcTime_(fromMs) + ',' + bot_dsKcTime_(toMs));
  for (var page = 1; page <= 10; page++) {
    var r = bot_kc('get', '/order?limit=50&page=' + page + '&include=shipping&filter[updated_between]=' + range);
    var d = (r && r.data) || [];
    out = out.concat(d);
    if (d.length < 50) break;
  }
  return out;
}

/** Записи «Автоподачі»: [{at, orderId, result, nos, ttn}]. */
function bot_dsReadLog_(nowMs) {
  var sh = bot_dsLogSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var col = function (name) { return head.indexOf(name); };
  var iT = col('Час'), iO = col('Замовлення KeyCRM'), iR = col('Результат'), iN = col('№ у таблиці'), iTtn = col('ТТН');
  return sh.getRange(2, 1, last - 1, head.length).getValues().map(function (v) {
    return { at: bot_dsLogMs(v[iT], nowMs), orderId: String(v[iO]), result: String(v[iR]), nos: String(v[iN]), ttn: bot_normTtn(v[iTtn]) };
  });
}

function bot_dsTtnApply_(c) {
  var rows = [];
  bot_withLock(function () {
    var all = bot_readOrders().filter(function (o) { return o.ttn === c.oldTtn; });
    rows = all.filter(function (o) { return c.nos.indexOf(Number(o.no)) >= 0; });
    if (!rows.length) rows = all;
    if (!rows.length) return;
    bot_patchOrders(rows.map(function (o) {
      return { row: o._row, fields: { ttn: c.newTtn, note: (o.note ? o.note + '; ' : '') + 'ТТН змінено з ' + c.oldTtn + ' (KeyCRM #' + c.orderId + ')' } };
    }));
  });
  if (!c.nos.length) c.nos = rows.map(function (o) { return Number(o.no); });
  var msg = rows.map(function (o) { return String(o.msgId || '').split(/[#.]/)[0]; }).filter(function (x) { return /^\d+$/.test(x); })[0] || '';
  var chatId = bot_setting('GROUP_CHAT_ID'), thread = bot_setting('ORDERS_THREAD_ID');
  var edited = chatId && msg ? bot_dsTtnEditCaption_(chatId, msg, c) : false;
  if (chatId && thread) bot_send(chatId, bot_dsTtnChangeText(c), { thread: thread, replyTo: msg });
  bot_sendToOwners('🔁 Замовлення KeyCRM <b>#' + c.orderId + '</b> (№' + c.nos.join(', ') + '): нова ТТН <code>' + c.newTtn + '</code>, була ' + c.oldTtn + '. ' +
    (edited ? 'Підпис посту в групі виправив' : 'Підпис посту виправити не вдалось') + ', відповів у групі «НОВА ТТН», у таблиці ТТН замінив' + (rows.length ? '' : ' (рядків зі старою ТТН не знайшов)') + '.');
  bot_dsLog_(c.orderId, 'робочий', 'ТТН змінено', c.nos.join(', '), c.newTtn, 'було ' + c.oldTtn + (edited ? '; підпис у групі виправлено' : ''));
  bot_log('ІНФО', 'нова ТТН #' + c.orderId, c.oldTtn + ' → ' + c.newTtn);
}

/** Переписати підпис посту з новою ТТН: той самий план, ті самі №. Не вийшло (план інший, не наш пост) → false. */
function bot_dsTtnEditCaption_(chatId, msgId, c) {
  try {
    var order = bot_kc('get', '/order/' + encodeURIComponent(c.orderId) + '?include=products.offer,tags,shipping');
    var plan = bot_dsPlan(order, bot_dsReadMapIndex_());
    if (plan.action !== 'post' || plan.items.length !== c.nos.length) return false;
    var blocks = plan.items.map(function (x, k) { x.no = c.nos[k]; return x.extra ? bot_dsExtraLines(x.no, x.item) : bot_dsItemLines(x.no, x.entry, x.item); });
    var r = bot_tgRaw('editMessageCaption', { chat_id: chatId, message_id: Number(msgId), caption: bot_dsCaptionHtml(bot_dsCaption(blocks, c.newTtn, plan.urgent)), parse_mode: 'HTML' });
    if (!r.ok) bot_log('УВАГА', 'нова ТТН #' + c.orderId + ': підпис не змінено', r.description);
    return !!r.ok;
  } catch (e) {
    bot_log('УВАГА', 'нова ТТН #' + c.orderId + ': підпис не змінено', e.message);
    return false;
  }
}

/**
 * Раз на 15 хв (робочий режим): замовлення, скасовані в KeyCRM після подачі за останні 3 дні →
 * відповідь у групі «не друкувати», рядки в таблиці «Скасовано» з собівартістю 0 (як /cancel), запис у журнал і хаб.
 */
function bot_dsCancelTick_() {
  if (bot_dsMode_() !== 'робочий' || !bot_prop(BOT_DS_PROP_KEY)) return;
  if (String(bot_setting('DISPATCH_CANCEL', 'так')).toLowerCase() === 'ні') return;
  if (Date.now() - Number(bot_prop(BOT_DS_PROP_CANCEL_LAST) || 0) < 15 * 60000) return;
  bot_setProp(BOT_DS_PROP_CANCEL_LAST, Date.now());
  var ids = bot_dsCancelStatusIds_();
  if (!ids.length) return;
  var orders = [];
  ids.forEach(function (id) { orders = orders.concat(bot_dsFetchOrders_(id)); });
  if (!orders.length) return;
  bot_dsCancelPlan(bot_readOrders(), orders, Date.now(), 3, bot_dsRowMs_).forEach(bot_dsCancelGroup_);
}

function bot_dsCancelGroup_(g) {
  var marked = [];
  bot_withLock(function () {
    var keep = {};
    g.rows.forEach(function (r) { keep[r._row] = r.no; });
    var rows = bot_readOrders().filter(function (o) { return keep[o._row] === o.no && o.status === 'В роботі' && o.paid !== 'Оплачено'; });
    if (!rows.length) return;
    bot_patchOrders(rows.map(function (o) {
      return { row: o._row, fields: { status: 'Скасовано', cost: 0, note: (o.note ? o.note + '; ' : '') + 'Скасовано в KeyCRM #' + g.orderId + ' після подачі, було ' + bot_fmtNum(o.cost) + ' грн' } };
    }));
    marked = rows;
  });
  if (!marked.length) return;
  var chatId = bot_setting('GROUP_CHAT_ID'), thread = bot_setting('ORDERS_THREAD_ID');
  if (chatId && thread) bot_send(chatId, bot_dsCancelText(g), { thread: thread, replyTo: /^\d+$/.test(g.msg) ? g.msg : '' });
  var nos = g.nos.join(', ');
  bot_sendToOwners('❌ Замовлення KeyCRM <b>#' + g.orderId + '</b> скасували після подачі (№' + nos + '). Написав у групу «не друкувати»; у таблиці статус «Скасовано», собівартість 0.');
  bot_dsLog_(g.orderId, 'робочий', 'скасовано', nos, g.ttn, 'скасовано в KeyCRM після подачі', g.order);
  bot_log('ІНФО', 'скасовано після подачі #' + g.orderId, '№' + nos);
}

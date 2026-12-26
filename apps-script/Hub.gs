/**
 * Hub.gs — зв'язок з Принт-хабом (окремий сайт, де принти прив'язані до товарів).
 * Хаб головний: якщо товар прив'язаний у хабі, бот бере принт і файли звідти; інакше — з аркуша «Мапа принтів».
 * Адреса і ключ хабу — у Script Properties (вводяться з меню), не в таблиці.
 */

var BOT_HUB_PROP_URL = 'HUB_URL';
var BOT_HUB_PROP_KEY = 'HUB_KEY';
var BOT_HUB_CHUNK = 1000;

function bot_hubEnabled_() { return !!(bot_prop(BOT_HUB_PROP_URL) && bot_prop(BOT_HUB_PROP_KEY)); }

function bot_hub(method, path, body) {
  var url = bot_prop(BOT_HUB_PROP_URL).replace(/\/+$/, '');
  var key = bot_prop(BOT_HUB_PROP_KEY);
  if (!url || !key) throw new Error('Принт-хаб не підключено (🤖 Бот → Автоподача на друк → Підключити Принт-хаб).');
  var opts = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } };
  if (body) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
  var resp = bot_fetch_(url + path, opts);
  var code = resp.getResponseCode(), data = null;
  try { data = JSON.parse(resp.getContentText()); } catch (e) { data = null; }
  if (code >= 300 || !data || !data.ok) throw new Error('Принт-хаб ' + path + ': HTTP ' + code + (data && data.error ? ' · ' + data.error : ''));
  return data;
}

/**
 * Індекс «товар → принт» для автоподачі: спершу хаб, потім «Мапа принтів» для товарів, яких у хабі ще немає.
 * Якщо хаб недоступний — працюємо з «Мапою» і пишемо в «Лог».
 */
function bot_dsReadMapIndex_() {
  var sheetIdx = {};
  try { sheetIdx = bot_dsMapIndex(bot_dsReadMap_()); } catch (e) { if (!bot_hubEnabled_()) throw e; }
  if (!bot_hubEnabled_()) return sheetIdx;
  var hubIdx;
  try { hubIdx = bot_dsMapIndex(bot_hubMapRows_()); } catch (e) {
    bot_log('УВАГА', 'Принт-хаб недоступний', e.message);
    return sheetIdx;
  }
  return bot_hubMergeIndex(hubIdx, sheetIdx);
}

/** Рядки мапи з хабу; дорогою запам'ятовуємо свою ширину файлів. */
var BOT_HUB_WIDTHS_ = null;
function bot_hubMapRows_() {
  var rows = bot_hub('get', '/api/map').rows || [], w = {};
  rows.forEach(function (r) { Object.keys(r.widths || {}).forEach(function (id) { w[id] = r.widths[id]; }); });
  BOT_HUB_WIDTHS_ = w;
  return rows;
}

/** {ID файлу: см} для файлів зі своєю шириною; null — хаб не відповів, ширини невідомі. */
function bot_hubWidths_() {
  if (!bot_hubEnabled_()) return {};
  if (!BOT_HUB_WIDTHS_) try { bot_hubMapRows_(); } catch (e) { return null; }
  return BOT_HUB_WIDTHS_;
}

/** Хаб перемагає; з «Мапи» беремо лише товари, яких у хабі немає. */
function bot_hubMergeIndex(hubIdx, sheetIdx) {
  var out = {};
  Object.keys(sheetIdx || {}).forEach(function (k) { out[k] = sheetIdx[k]; });
  Object.keys(hubIdx || {}).forEach(function (k) { out[k] = hubIdx[k]; });
  return out;
}

/** Рядки «Бібліотеки принтів» → формат хабу. */
function bot_hubLibraryRows(values) {
  if (!values || values.length < 2) return [];
  var h = values[0].map(function (x) { return bot_trim(x); });
  function col(name) { return h.indexOf(name); }
  var c = { id: col('ID файлу'), title: col('Назва файлу'), folder: col('Папка'), w: col('Ширина, px'), hh: col('Висота, px'), mb: col('Розмір, МБ') };
  if (c.id < 0 || c.title < 0) throw new Error('У «' + BOT_PRINTS_SHEET + '» немає колонок «ID файлу» / «Назва файлу»');
  return values.slice(1).filter(function (r) { return bot_trim(r[c.id]); }).map(function (r) {
    return { id: bot_trim(r[c.id]), name: bot_trim(r[c.title]), folder: c.folder >= 0 ? bot_trim(r[c.folder]) : '',
      width: c.w >= 0 ? r[c.w] : '', height: c.hh >= 0 ? r[c.hh] : '', size_mb: c.mb >= 0 ? r[c.mb] : '' };
  });
}

/** Надсилає всю «Бібліотеку принтів» у хаб частинами. Повертає кількість файлів. */
function bot_hubPushLibrary() {
  var sh = bot_sheet(BOT_PRINTS_SHEET);
  if (!sh || sh.getLastRow() < 2) throw new Error('Аркуш «' + BOT_PRINTS_SHEET + '» порожній — спершу «Оновити бібліотеку принтів».');
  var rows = bot_hubLibraryRows(sh.getDataRange().getValues());
  for (var i = 0; i < rows.length; i += BOT_HUB_CHUNK) {
    bot_hub('post', '/api/library', { rows: rows.slice(i, i + BOT_HUB_CHUNK), done: i + BOT_HUB_CHUNK >= rows.length });
  }
  bot_log('ІНФО', 'Принт-хаб: файли надіслано', rows.length + ' файлів');
  return rows.length;
}

/** Запуск з тригера після оновлення бібліотеки. */
function bot_hubPushLibraryTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'bot_hubPushLibraryTrigger') ScriptApp.deleteTrigger(t); });
  try { bot_hubPushLibrary(); } catch (e) { bot_log('ПОМИЛКА', 'Принт-хаб: файли не надіслано', e.message); }
}

// ---------- меню ----------

function bot_menuHubConnect() {
  var ui = bot_ui_();
  var r1 = ui.prompt('Принт-хаб: адреса', 'Адреса сайту хабу (з «Налаштувань» хабу), наприклад https://….up.railway.app. Порожнє поле — відключити хаб.', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var url = r1.getResponseText().trim();
  if (!url) { bot_delProp(BOT_HUB_PROP_URL); bot_delProp(BOT_HUB_PROP_KEY); bot_alert_('Готово', 'Принт-хаб відключено. Бот бере принти лише з «Мапи принтів».'); return; }
  if (!/^https:\/\/[^\s/]+/.test(url)) { bot_alert_('Не вийшло', 'Адреса має починатися з https://'); return; }
  var r2 = ui.prompt('Принт-хаб: ключ', 'Ключ з «Налаштувань» хабу (⚙︎ → «Показати ключ»). Він збережеться приховано, не в таблиці.', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var oldUrl = bot_prop(BOT_HUB_PROP_URL), oldKey = bot_prop(BOT_HUB_PROP_KEY);
  bot_setProp(BOT_HUB_PROP_URL, url.replace(/\/+$/, ''));
  bot_setProp(BOT_HUB_PROP_KEY, r2.getResponseText().trim());
  try {
    var n = (bot_hub('get', '/api/map').rows || []).length;
    bot_alert_('Хаб підключено', 'Хаб відповідає, прив\'язаних товарів: ' + n + '. Далі: «Надіслати файли й Мапу в хаб».');
  } catch (e) {
    if (oldUrl) bot_setProp(BOT_HUB_PROP_URL, oldUrl); else bot_delProp(BOT_HUB_PROP_URL);
    if (oldKey) bot_setProp(BOT_HUB_PROP_KEY, oldKey); else bot_delProp(BOT_HUB_PROP_KEY);
    bot_alert_('Хаб не відповів', e.message);
  }
}

/** Файли з «Бібліотеки принтів» + перевірені рядки «Мапи принтів» → хаб (повторний запуск не дублює). */
function bot_menuHubSync() {
  try {
    var files = bot_hubPushLibrary();
    var map = bot_dsReadMap_().map(function (r) {
      return { print: r.print, product: r.product, check: r.check, placement: r.placement, notes: r.notes, others: r.others, ids: (r.ids || []).join(', '),
        rank: r.rank, subs: r.subs };
    });
    var sales = 0;
    try { sales = bot_hubPushSales(); } catch (e) { bot_log('УВАГА', 'Принт-хаб: продажі не надіслано', e.message); }
    var res = bot_hub('post', '/api/import-map', { rows: map }).result || {};
    bot_alert_('Готово', 'Файлів надіслано: ' + files + '. Товарів з продажами: ' + sales + '.\nЗ «Мапи»: нових принтів ' + (res.prints || 0) + ', прив\'язано товарів ' + (res.products || 0) + '.' +
      ((res.skipped || []).length ? '\nПропущено ' + res.skipped.length + ' (див. «Лог»).' : ''));
    if ((res.skipped || []).length) bot_log('УВАГА', 'Принт-хаб: пропущені рядки «Мапи»', res.skipped.slice(0, 40).join(' · '));
  } catch (e) { bot_alert_('Не вийшло', e.message); }
}

// ---------- продажі для сортування «Без принта» ----------

var BOT_HUB_SALES_DAYS = 30;

/** Замовлення KeyCRM за останні N днів (від новіших, поки не старші за межу) → продажі за назвами → хаб. Повертає кількість товарів. */
function bot_hubPushSales() {
  var since = Date.now() - BOT_HUB_SALES_DAYS * 864e5, orders = [];
  for (var page = 1; page <= 60; page++) {
    var r = bot_kc('get', '/order?limit=50&sort=-id&include=products.offer&page=' + page);
    var data = (r && r.data) || [];
    var stop = !data.length;
    data.forEach(function (o) { if (Date.parse(String(o.created_at).replace(' ', 'T').replace(/\.\d+Z?$/, 'Z')) >= since) orders.push(o); else stop = true; });
    if (stop) break;
  }
  var sources = String(bot_setting('SALES_SOURCES', '212,216,198')).split(/[,\s;]+/).filter(Boolean);
  var rows = bot_hubSalesRows(orders, sources);
  bot_hub('post', '/api/sales', { rows: rows, days: BOT_HUB_SALES_DAYS });
  bot_log('ІНФО', 'Принт-хаб: продажі надіслано', orders.length + ' замовлень, ' + rows.length + ' товарів');
  return rows.length;
}

/** З тригера щохвилини: раз на добу після 04:00 за Києвом. */
function bot_hubSalesTick() {
  if (!bot_hubEnabled_() || !bot_prop(BOT_DS_PROP_KEY)) return;
  var p = bot_kyivParts(new Date());
  var day = p.y + '-' + p.m + '-' + p.d;
  if (p.h < 4 || bot_prop('HUB_SALES_DAY') === day) return;
  bot_setProp('HUB_SALES_DAY', day);
  try { bot_hubPushSales(); } catch (e) { bot_log('УВАГА', 'Принт-хаб: продажі не надіслано', e.message); }
}

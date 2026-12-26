/**
 * Manual.gs — облік замовлень, які люди подали на друк повз бота (Юрій, 26.12).
 * За 20–26.12 таких було 48: у KeyCRM вони «Передано на друк», а в таблиці їх немає, тож не видно, хто друкує і скільки це коштує.
 * Бот питає власника кнопками «Саша / Валера / склад» і пише відповідь в аркуш «Ручна подача».
 * У «Замовлення» нічого не додаємо: там № з групи й борг виробництву, рядок без № зіпсував би звірку.
 */

var BOT_MN_SHEET = 'Ручна подача';
var BOT_MN_COLS = ['Час', 'Замовлення KeyCRM', 'ТТН', 'Хто друкує', 'Речі', 'Типи', 'Собівартість', 'Хто відповів'];
var BOT_MN_WHO = { s: 'Саша', v: 'Валера', z: 'Склад' };
var BOT_MN_PER_TICK = 5;                           // решту спитаємо наступного разу: зміни KeyCRM беремо із запасом у 3 год

// ---------- логіка без Google ----------

/** Замовлення, які бот лишив людині (останній результат «вручну» або «тест») і ТТН яких немає в «Замовленнях». */
function bot_mnCandidates(log, tableTtns, nowMs, days) {
  var last = {};
  log.forEach(function (r) { if (r.orderId) last[r.orderId] = r; });
  return Object.keys(last).map(function (id) { return last[id]; }).filter(function (r) {
    return (r.result === 'вручну' || r.result === 'тест') && r.at >= nowMs - days * 864e5 && !(r.ttn && tableTtns[r.ttn]);
  });
}

/** Чи людина вже передала замовлення далі: «Передано на друк» або група виробництва / доставки / виконано (3, 4, 5). */
function bot_mnHandled(order, doneId, readyId) {
  var st = Number(order && order.status_id);
  if (readyId && st === Number(readyId)) return false;
  return st === Number(doneId) || [3, 4, 5].indexOf(Number(order && order.status_group_id)) >= 0;
}

/**
 * Стан замовлення в KeyCRM для черги Принт-хабу (Юрій, 26.12): 'передано' | 'виробництво' | 'доставка' | 'виконано' | 'скасовано' | ''.
 * Хаб прибирає такі замовлення з черги, щоб їх не надрукували вдруге. Слова — спільний формат з хабом (src/state.js).
 */
function bot_crmState(order, doneId, readyId) {
  if (Number(order && order.status_group_id) === 6) return 'скасовано';
  if (!bot_mnHandled(order, doneId, readyId)) return '';
  return { 3: 'виробництво', 4: 'доставка', 5: 'виконано' }[Number(order.status_id) === Number(doneId) ? 0 : Number(order.status_group_id)] || 'передано';
}

/** {id, state} для хабу; null — у замовленні немає статусу, судити ні з чого. */
function bot_crmRow_(order) {
  if (!order || !order.status_id) return null;
  return { id: String(order.id), state: bot_crmState(order, Number(bot_setting('DISPATCH_DONE_STATUS_ID', '44')) || 44, bot_dsReadyStatusId_()) };
}

/** Стани в хаб одним запитом. Старий хаб (404) просто не знає цього шляху. */
function bot_crmPush_(rows) {
  rows = rows.filter(Boolean);
  if (!rows.length || !bot_hubEnabled_()) return 0;
  try { bot_hub('post', '/api/crm-state', { rows: rows }); return rows.length; }
  catch (e) { if (!/HTTP 404/.test(e.message)) bot_log('УВАГА', 'статуси KeyCRM для хабу', e.message); return 0; }
}

/** Хаб питає про замовлення зі своєї черги (до 8 за хвилину, кожне не частіше ніж раз на 6 год). */
function bot_crmAskTick_(ids) {
  if (!ids || !ids.length || !bot_prop(BOT_DS_PROP_KEY)) return 0;
  var rows = [];
  for (var i = 0; i < ids.length && i < 8; i++) {
    try { rows.push(bot_crmRow_(bot_kc('get', '/order/' + encodeURIComponent(ids[i])))); }
    catch (e) {
      if (!/HTTP 404/.test(e.message)) { bot_log('УВАГА', 'статус #' + ids[i] + ' для хабу', e.message); break; }
      rows.push({ id: String(ids[i]), state: '' });              // видаленого замовлення щохвилини не перепитуємо; хаб лишає його людині
    }
  }
  return bot_crmPush_(rows);
}

/** {text: 'назва ×2\n…', types: 'Футболка×1; Худі фліс×2'} — у типах лише те, що друкують. */
function bot_mnItems(order) {
  var text = [], types = {};
  ((order && order.products) || []).forEach(function (p) {
    var it = bot_dsItemInfo(p);
    text.push(it.name + (it.qty > 1 ? ' ×' + it.qty : ''));
    if (it.kind === 'skip' || (it.kind === 'extra' && !it.blank)) return;
    var t = it.type || (it.reason === 'кепка' ? 'Кепка' : /^футболк/i.test(it.name) ? 'Футболка' : 'Невідомо');
    types[t] = (types[t] || 0) + it.qty;
  });
  return { text: text.join('\n'), types: Object.keys(types).map(function (t) { return t + '×' + types[t]; }).join('; ') };
}

/** «Футболка:380; Худі фліс:800» → {тип: ціна} */
function bot_mnPrices(spec) {
  var out = {};
  String(spec || '').split(';').forEach(function (s) {
    var m = s.match(/^\s*(.+?)\s*:\s*(\d+(?:[.,]\d+)?)\s*$/);
    if (m) out[m[1]] = Number(m[2].replace(',', '.'));
  });
  return out;
}

/** Собівартість за «Типами»; '' — для якоїсь речі ціни немає (краще порожньо, ніж неповна сума). */
function bot_mnCost(types, priceOf) {
  var sum = 0, ok = true;
  String(types || '').split(';').map(bot_trim).filter(Boolean).forEach(function (s) {
    var m = s.match(/^(.*)×(\d+)$/), price = m ? priceOf(m[1]) : null;
    if (price === null || price === undefined || isNaN(price)) { ok = false; return; }
    sum += price * Number(m[2]);
  });
  return ok ? sum : '';
}

// ---------- аркуш ----------

function bot_mnSheet_() {
  var sh = bot_ss().getSheetByName(BOT_MN_SHEET);
  if (!sh) {
    sh = bot_ss().insertSheet(BOT_MN_SHEET);
    sh.getRange(1, 1, 1, BOT_MN_COLS.length).setValues([BOT_MN_COLS]).setFontWeight('bold').setBackground('#fde9d9');
    sh.setFrozenRows(1);
    sh.setColumnWidth(5, 420);
  }
  return sh;
}

/** {№ KeyCRM: {row, ttn, who, text, types}}; колонки — за заголовками. */
function bot_mnRead_() {
  var sh = bot_mnSheet_(), vals = sh.getDataRange().getValues(), out = {};
  var c = {};
  BOT_MN_COLS.forEach(function (n) {
    c[n] = vals[0].map(String).indexOf(n);
    if (c[n] < 0) throw new Error('В аркуші «' + BOT_MN_SHEET + '» немає колонки «' + n + '»');
  });
  vals.slice(1).forEach(function (v, i) {
    var id = bot_trim(v[c['Замовлення KeyCRM']]);
    if (id) out[id] = { row: i + 2, cols: c, id: id, ttn: bot_normTtn(v[c['ТТН']]), who: bot_trim(v[c['Хто друкує']]), text: String(v[c['Речі']]), types: String(v[c['Типи']]) };
  });
  return out;
}

function bot_mnCostFor_(who, types) {
  if (who === 'Склад') return 0;
  if (who === 'Валера') {
    var own = bot_mnPrices(bot_setting('VALERA_PRICES', 'Футболка:380; Худі не утеплене:785; Худі фліс:800'));
    return bot_mnCost(types, function (t) { return own[t]; });
  }
  var rows = bot_readPriceRows(), today = bot_today();
  return bot_mnCost(types, function (t) { return bot_priceFor(rows, t, today, today); });
}

function bot_mnAdd_(order, who, by) {
  var it = bot_mnItems(order), ttn = bot_dsTtn(order);
  bot_withLock(function () {
    if (bot_mnRead_()[String(order.id)]) return;
    bot_mnSheet_().appendRow([bot_fmtDateTime(new Date()), String(order.id), ttn ? "'" + ttn : '', who, it.text, it.types, who ? bot_mnCostFor_(who, it.types) : '', by || '']);
  });
}

// ---------- запитання й відповідь ----------

function bot_mnKeyboard_(id) {
  return { inline_keyboard: [Object.keys(BOT_MN_WHO).map(function (k) { return { text: BOT_MN_WHO[k], callback_data: 'mn|' + id + '|' + k }; })] };
}

function bot_mnText_(r) {
  return 'Замовлення KeyCRM <b>#' + bot_esc(r.id) + '</b>' + (r.ttn ? ' · ' + bot_code(r.ttn) : '') + '\n' + bot_esc(r.text);
}

/** Повне замовлення → запис в аркуш; тег сам каже, хто друкує, — тоді не питаємо. → true, якщо поставили запитання. */
function bot_mnAsk_(order, chatId) {
  var who = bot_dsIsFromStock(order) ? 'Склад' : bot_dsIsOtherProduction(order) ? 'Валера' : '';
  bot_mnAdd_(order, who, who ? 'тег KeyCRM' : '');
  if (who) return false;
  var r = bot_mnRead_()[String(order.id)];
  var text = '✋ Подано вручну. Хто друкує?\n' + bot_mnText_(r), opts = { keyboard: bot_mnKeyboard_(r.id), silent: true };
  if (chatId) bot_send(chatId, text, opts); else bot_sendToOwners(text, opts);
  return true;
}

function bot_mnTableTtns_() {
  var t = {};
  bot_readOrders().forEach(function (o) { if (o.ttn) t[o.ttn] = true; });
  return t;
}

/** З bot_dsTtnTick_ (раз на 15 хв): список нещодавно змінених замовлень уже є, зайвого запиту на нього немає. */
function bot_mnTick_(updated, log, nowMs) {
  if (/^ні$/i.test(bot_trim(bot_setting('MANUAL_ASK', 'так')))) return;
  var done = Number(bot_setting('DISPATCH_DONE_STATUS_ID', '44')) || 44, ready = bot_dsReadyStatusId_();
  var moved = {}, ttns = bot_mnTableTtns_(), known = bot_mnRead_();
  updated.forEach(function (o) { if (bot_mnHandled(o, done, ready) && !ttns[bot_dsTtn(o)]) moved[String(o.id)] = true; });
  bot_mnCandidates(log, ttns, nowMs, 10).filter(function (r) { return moved[r.orderId] && !known[r.orderId]; }).slice(0, BOT_MN_PER_TICK).forEach(function (r) {
    try { bot_mnAsk_(bot_mnOrder_(r.orderId)); } catch (e) { bot_log('ПОМИЛКА', 'ручна подача #' + r.orderId, e.message); }
  });
}

function bot_mnOrder_(id) { return bot_kc('get', '/order/' + encodeURIComponent(id) + '?include=products.offer,tags,shipping'); }

/** /manual — спитати про всі ручні замовлення за 10 днів, про які ще немає відповіді (до 10 за раз). */
function bot_cmdManual(chatId) {
  var done = Number(bot_setting('DISPATCH_DONE_STATUS_ID', '44')) || 44, ready = bot_dsReadyStatusId_();
  var ttns = bot_mnTableTtns_(), known = bot_mnRead_(), now = Date.now();
  var list = bot_mnCandidates(bot_dsReadLog_(now), ttns, now, 10).filter(function (r) { return !(known[r.orderId] && known[r.orderId].who); });
  var asked = 0, auto = 0, wait = [], i = 0;
  for (; i < list.length && asked < 10 && Date.now() - now < 90000; i++) {
    try {
      var o = bot_mnOrder_(list[i].orderId);
      if (ttns[bot_dsTtn(o)]) continue;                            // після ручної подачі ТТН замінили, рядок у «Замовленнях» є
      if (Number(o.status_group_id) === 6) continue;               // скасоване
      if (!bot_mnHandled(o, done, ready)) { wait.push('#' + o.id); continue; }
      if (bot_mnAsk_(o, chatId)) asked++; else auto++;
    } catch (e) { bot_log('ПОМИЛКА', 'ручна подача #' + list[i].orderId, e.message); }
  }
  var out = [];
  if (asked) out.push('Питаю про ' + asked + ' замовлень вище.');
  if (auto) out.push('Записав сам за тегом KeyCRM: ' + auto + '.');
  if (wait.length) out.push('Ще не передані на друк: ' + wait.join(', ') + '.');
  if (i < list.length) out.push('Лишилось перевірити ' + (list.length - i) + '. Після відповідей напишіть /manual ще раз.');
  bot_send(chatId, out.join('\n') || 'Усі ручні замовлення за 10 днів уже записані.');
}

function bot_mnCallback(parts, ctx) {
  var who = BOT_MN_WHO[parts[2]], r = null, cost = '';
  if (who) bot_withLock(function () {
    r = bot_mnRead_()[parts[1]];
    if (!r) return;
    cost = bot_mnCostFor_(who, r.types);
    var sh = bot_mnSheet_();
    sh.getRange(r.row, r.cols['Хто друкує'] + 1).setValue(who);
    sh.getRange(r.row, r.cols['Собівартість'] + 1).setValue(cost);
    sh.getRange(r.row, r.cols['Хто відповів'] + 1).setValue(ctx.userName);
  });
  if (!r) return bot_answerCb(ctx.cb.id, 'Кнопка застаріла');
  bot_answerCb(ctx.cb.id, 'Записано: ' + who);
  // кнопки лишаємо: якщо натиснули не ту, досить натиснути правильну
  bot_edit(ctx.chatId, ctx.msgId, '✅ <b>' + who + '</b>' + (cost === '' ? ' · ціни не знаю, впишіть собівартість в аркуш «' + BOT_MN_SHEET + '»' : ' · ' + bot_fmtMoney(cost)) + '\n' + bot_mnText_(r), bot_mnKeyboard_(r.id));
}

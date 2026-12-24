/**
 * Orders.gs — Модуль 1: замовлення з групи → аркуш «Замовлення» (розділ 4 ТЗ),
 * а також команди /cancel, /find, /borg, /price.
 */

var BOT_NEW_TTN_ROWS_ = [];   // рядки, додані за цей запуск, для яких треба одразу запитати статус НП

/** Посилання на повідомлення в групі (для особистих повідомлень власнику). */
function bot_msgLink(chat, thread, messageId) {
  if (chat.username) return 'https://t.me/' + chat.username + '/' + messageId;
  var id = String(chat.id);
  if (id.indexOf('-100') === 0) {
    var internal = id.slice(4);
    return 'https://t.me/c/' + internal + '/' + (thread && thread !== '0' ? thread + '/' : '') + messageId;
  }
  return '';
}

function bot_orderDateOf_(msg) {
  var p = bot_kyivParts(new Date(msg.date * 1000));
  return bot_makeDate(p.y, p.m, p.d);
}

var BOT_NOTE_PREFIX_ = '⚠ ';

function bot_mergeNote_(oldNote, issues) {
  var keep = String(oldNote || '').split('; ').filter(function (s) { return s && s.indexOf(BOT_NOTE_PREFIX_) !== 0; });
  if (issues.length) keep.push(BOT_NOTE_PREFIX_ + issues.join(', '));
  return keep.join('; ');
}

/** Рядок замовлення з розібраного підпису (без запису). */
function bot_buildOrderFields_(p, orderDate, priceRows, status) {
  var issues = p.issues.map(function (i) { return i.text; });
  var yellow = p.issues.map(function (i) { return i.field; });
  var cost = '';
  if (status !== 'В роботі') cost = 0;
  else if (p.type) {
    var price = bot_priceForOrder(priceRows, p.type, p.placement, orderDate, new Date());
    if (price === null) { issues.push('«' + p.type + '» немає в прайсі'); yellow.push('cost'); }
    else cost = price;
  } else {
    yellow.push('cost');
  }
  return {
    fields: {
      no: p.no, date: orderDate, print: p.print, type: p.type, color: p.color, size: p.size, placement: p.placement,
      prints: p.prints, ttn: p.ttn, cost: cost
    },
    issues: issues, yellow: yellow
  };
}

/**
 * Ключ рядка в колонці msg_id: перше замовлення повідомлення — його message_id, наступні — «id#1», «id#2».
 * (Не «id.1»: Google перетворює такий текст на число, і «id.10» збігалось би з «id.1».)
 */
function bot_msgKey(mid, idx) { return idx === 0 ? String(mid) : mid + '#' + idx; }

/** Рядок за ключем; розуміє і старий формат «id.N» (N < 10), яким користувались до виправлення. */
function bot_findByMsgKey_(orders, mid, idx) {
  var key = bot_msgKey(mid, idx), legacy = (idx > 0 && idx < 10) ? mid + '.' + idx : null, found = null;
  orders.forEach(function (o) { if (o.msgId === key || (legacy && o.msgId === legacy)) found = o; });
  return found;
}

/** Обробка повідомлення з гілки «Замовлення на клієнта» (може містити кілька замовлень). */
function bot_handleOrderMessage(msg, caption, edited) {
  var list = bot_parseOrderMessage(caption);
  if (!list.length) return;                                       // не замовлення — мовчки ігноруємо
  var chat = msg.chat, mid = String(msg.message_id), thread = bot_threadOf(msg);
  var link = bot_msgLink(chat, thread, msg.message_id);
  var linkTxt = link ? '\n<a href="' + link + '">Відкрити повідомлення</a>' : '';

  bot_withLock(function () {
    var orders = bot_readOrders();
    var priceRows = bot_readPriceRows();
    var react = null;                                              // реакція на повідомлення: 👌 або ✍ (одна на все повідомлення)
    var dups = [];                                                 // можливі дублі вже поданих замовлень

    list.forEach(function (p, idx) {
      var key = bot_msgKey(mid, idx);
      var existing = bot_findByMsgKey_(orders, mid, idx);
      var orderDate = existing && existing.date ? existing.date : bot_orderDateOf_(msg);

      // ---- повторна обробка того самого повідомлення ----
      if (existing && !edited) return;

      // ---- редагування ----
      if (existing && edited) {
        if (existing.paid === 'Оплачено') {
          bot_sendToOwners('⚠️ Замовлення №' + existing.no + ' вже оплачено — редагування в групі я не застосовую. Змініть таблицю вручну, якщо треба.' + linkTxt);
          return;
        }
        var clash = orders.filter(function (o) { return o.no === p.no && o._row !== existing._row; });
        if (clash.length) {
          bot_sendToOwners('⚠️ Після редагування номер №' + p.no + ' збігається з іншим рядком таблиці. Не змінюю.' + linkTxt);
          return;
        }
        var built = bot_buildOrderFields_(p, orderDate, priceRows, existing.status);
        var f = built.fields;
        // вручну виправлену чи «за файлом» змінену собівартість не скидаємо: перераховуємо лише коли змінився тип речі
        var bothChanged = (existing.placement === 'Спереду і позаду') !== (p.placement === 'Спереду і позаду');   // ціна залежить від «спереду і позаду»
        if (existing.status !== 'В роботі' || (existing.type === p.type && existing.cost > 0 && !bothChanged)) delete f.cost;
        f.note = bot_mergeNote_(existing.note, built.issues);
        if (existing.ttn !== p.ttn) {                               // ТТН змінилась — старі дані НП недійсні
          f.stage = p.ttn ? '' : 'Немає ТТН'; f.npStatus = ''; f.ttnDate = ''; f.handoff = ''; f.arrived = '';
          if (p.ttn) BOT_NEW_TTN_ROWS_.push(existing._row);
        }
        bot_patchOrders([{ row: existing._row, fields: f }]);
        bot_clearYellow(existing._row, ['type', 'color', 'size', 'ttn', 'cost']);
        var sh = bot_ordersSheet(), map = bot_ordersMap(sh);
        bot_markYellow_(sh, map, existing._row, built.yellow);
        if (react !== '✍') react = built.issues.length ? '✍' : '👌';
        if (built.issues.length) bot_sendToOwners('✍️ №' + p.no + ' оновлено, але ще не вистачає: ' + bot_esc(built.issues.join(', ')) + '.' + linkTxt);
        return;
      }

      // ---- нове замовлення ----
      var dup = orders.filter(function (o) { return o.no === p.no; });
      if (dup.length && p.ttn && dup[0].ttn === p.ttn) {            // точна повторна публікація (напр. «ТЕРМІНОВО») — не турбуємо власника
        bot_log('ІНФО', 'повтор замовлення №' + p.no, 'та сама ТТН — проігноровано');
        return;
      }
      if (dup.length) {
        bot_sendToOwners('⚠️ Дубль: замовлення №' + p.no + ' уже є в таблиці (рядок ' + dup[0]._row + '). Новий рядок не додаю.' + linkTxt);
        return;
      }
      var b = bot_buildOrderFields_(p, orderDate, priceRows, 'В роботі');
      var twin = bot_dsDupTwin(orders, p, mid);                    // та сама ТТН, принт і розмір з іншого повідомлення (Юрій, 16.12)
      if (twin) { b.issues.push('можливий дубль №' + twin.no); b.yellow.push('print'); dups.push({ no: p.no, twin: twin.no }); }
      var row = b.fields;
      row.stage = p.ttn ? '' : 'Немає ТТН';
      row.status = 'В роботі'; row.paid = 'Не оплачено'; row.msgId = key;
      row.note = b.issues.length ? BOT_NOTE_PREFIX_ + b.issues.join(', ') : '';
      var rowNum = bot_appendOrderRow(row, b.yellow);
      orders.push({ _row: rowNum, no: p.no, msgId: key });
      if (p.ttn) BOT_NEW_TTN_ROWS_.push(rowNum);
      bot_log('ІНФО', 'замовлення №' + p.no, 'рядок ' + rowNum + (b.issues.length ? ' · ' + b.issues.join(', ') : ''));
      if (react !== '✍') react = b.issues.length ? '✍' : '👌';
      if (b.issues.length) bot_sendToOwners('✍️ Замовлення №' + p.no + ' додано, але: ' + bot_esc(b.issues.join(', ')) + '. Клітинки в таблиці підсвічені жовтим.' + linkTxt);
    });

    if (react) bot_react(chat.id, msg.message_id, react);
    if (dups.length) {
      var dTxt = dups.map(function (d) { return '№' + d.no + ' = №' + d.twin; }).join(', ');
      bot_send(chat.id, '⚠️ <b>Схоже на дубль:</b> ' + dTxt + ' (та сама ТТН, принт і розмір уже подані). Друкуйте, будь ласка, один раз.',
        { thread: thread !== '0' ? thread : '', replyTo: msg.message_id });   // власнику вже пише «✍️ … можливий дубль» вище
    }
  });
}

// =====================================================================
// Команди
// =====================================================================

function bot_orderBrief_(o) {
  return '№' + o.no + ' · ' + bot_esc(o.print) + '\n   ' + bot_esc(bot_itemLabel(o.type, o.color)) + (o.size ? ' · ' + o.size : '') +
    ' · ' + bot_fmtMoney(o.cost) +
    '\n   ТТН ' + (o.ttn ? bot_code(o.ttn) : '—') + ' · ' + bot_esc(o.stage || '—') +
    '\n   ' + bot_esc(o.status) + ' · ' + (o.paid === 'Оплачено' ? '✅ Оплачено' + (o.paidDate ? ' ' + bot_fmtDate(o.paidDate) : '') + (o.recon ? ' (' + bot_esc(o.recon) + ')' : '') : '⏳ ' + bot_esc(o.paid)) +
    (o.note ? '\n   📝 ' + bot_esc(o.note) : '');
}

function bot_cmdFind(chatId, arg) {
  if (!arg) return bot_send(chatId, 'Напишіть: <code>/find 20451553931463</code> або <code>/find 1538</code>');
  var ttn = bot_normTtn(arg);
  var orders = bot_readOrders();
  var found;
  if (bot_isTtn(ttn)) found = orders.filter(function (o) { return o.ttn === ttn; });
  else found = orders.filter(function (o) { return String(o.no) === String(parseInt(arg, 10)); });
  if (!found.length) return bot_send(chatId, 'Нічого не знайшов за «' + bot_esc(arg) + '».');
  var lines = found.slice(0, 10).map(bot_orderBrief_);
  if (found.length > 10) lines.push('… і ще ' + (found.length - 10));
  var recons = {};
  found.forEach(function (o) { if (o.recon) recons[o.recon] = true; });
  bot_send(chatId, '🔎 <b>Знайдено рядків: ' + found.length + '</b>\n\n' + lines.join('\n\n') +
    (Object.keys(recons).length ? '\n\nЗвірки: ' + Object.keys(recons).map(bot_esc).join(', ') : ''));
}

function bot_cmdCancel(chatId, arg) {
  var no = parseInt(arg, 10);
  if (!no) return bot_send(chatId, 'Напишіть: <code>/cancel 1538</code>');
  bot_withLock(function () {
    var rows = bot_readOrders().filter(function (o) { return o.no === no; });
    if (!rows.length) return bot_send(chatId, 'Замовлення №' + no + ' у таблиці немає.');
    if (rows.some(function (o) { return o.paid === 'Оплачено'; })) {
      return bot_send(chatId, '⚠️ Замовлення №' + no + ' уже оплачено — скасувати командою не можу. Якщо треба, змініть таблицю вручну.');
    }
    var patches = rows.map(function (o) {
      return { row: o._row, fields: { status: 'Скасовано', cost: 0, note: (o.note ? o.note + '; ' : '') + 'Скасовано /cancel, було ' + bot_fmtNum(o.cost) + ' грн' } };
    });
    bot_patchOrders(patches);
    bot_log('ІНФО', 'cancel №' + no, rows.length + ' рядків');
    bot_send(chatId, '✅ Замовлення №' + no + ' скасовано (рядків: ' + rows.length + '), собівартість 0.');
  });
}

function bot_cmdBorg(chatId) {
  var orders = bot_readOrders(), pays = bot_readPayments();
  var d = bot_computeDebt(orders, pays);
  bot_send(chatId, '💰 <b>Борг: ' + bot_fmtMoney(d.debt) + '</b>\n' +
    'Собівартість усього: ' + bot_fmtMoney(d.cost) + '\n' +
    'Оплачено: ' + bot_fmtMoney(d.paid) + ' (оплат: ' + pays.length + ')\n\n' +
    'Отримані/відмовлені, але ще не оплачені ТТН: <b>' + d.unpaidDelivered.count + '</b> — ' + bot_fmtMoney(d.unpaidDelivered.sum));
}

function bot_cmdPrice(chatId, arg) {
  var rows = bot_readPriceRows();
  var today = new Date();
  if (!arg) {
    var cur = bot_currentPrices(rows, today);
    return bot_send(chatId, '💲 <b>Чинні ціни</b>\n' + cur.map(function (c) {
      return '• ' + bot_esc(c.type) + ' — ' + bot_fmtMoney(c.price) + (c.from ? ' (з ' + bot_fmtDate(c.from) + ')' : '');
    }).join('\n') + '\n\nНова ціна: <code>/price Худі фліс 780 15.11.2026</code>');
  }
  var known = bot_currentPrices(rows, today).map(function (c) { return c.type; });
  var cmd = bot_parsePriceCommand(arg, known, today);
  if (cmd.error) return bot_send(chatId, '⚠️ ' + bot_esc(cmd.error));
  var token = bot_pendingPut({ kind: 'price', type: cmd.type, price: cmd.price, from: cmd.from.getTime() });
  bot_send(chatId, 'Додати нову ціну?\n<b>' + bot_esc(cmd.type) + '</b> — ' + bot_fmtMoney(cmd.price) + ' з ' + bot_fmtDate(cmd.from) +
    (cmd.isNew ? '\n🆕 Це новий тип речі — він з\'явиться у списку «Тип речі».' : '') + '\nСтарі рядки таблиці не змінюються.',
    { keyboard: { inline_keyboard: [[{ text: '✅ Так', callback_data: 'prcy|' + token }, { text: 'Ні', callback_data: 'prcn|' + token }]] } });
}

/** /reprice <Тип> — показує, які неоплачені рядки отримають нову ціну, і після «Так» міняє їх. */
function bot_cmdReprice(chatId, arg) {
  var rows = bot_readPriceRows(), today = new Date();
  var known = bot_currentPrices(rows, today).map(function (c) { return c.type; }).filter(function (t) { return !bot_isVariantPriceType_(t); });
  var typeIn = String(arg || '').trim().toLowerCase();
  var type = '';
  known.forEach(function (t) { if (t.toLowerCase() === typeIn) type = t; });
  if (!type) {
    return bot_send(chatId, 'Формат: <code>/reprice Худі фліс</code> — перерахувати за чинним прайсом неоплачені замовлення цього типу (за датою замовлення).\nТипи: ' + bot_esc(known.join(', ')));
  }
  var plan = bot_planReprice(bot_readOrders(), rows, type, today, 300);
  var skip = plan.skipped;
  var skipTxt = (skip.same ? '\nВже за чинною ціною: ' + skip.same : '') + (skip.noDate ? '\nБез дати замовлення (не чіпаю): ' + skip.noDate : '') + (skip.noPrice ? '\nБез ціни в прайсі на дату замовлення: ' + skip.noPrice : '');
  if (!plan.items.length) return bot_send(chatId, '✅ <b>' + bot_esc(type) + '</b>: нічого міняти.' + skipTxt);
  var sample = plan.items.slice(0, 8).map(function (i) { return '№' + i.no + ': ' + bot_fmtNum(i.old) + ' → ' + bot_fmtNum(i.neu); }).join('\n');
  var token = bot_pendingPut({ kind: 'reprice', type: type, items: plan.items.map(function (i) { return [i.row, i.no, i.old, i.neu]; }) });
  bot_send(chatId, '🔄 <b>' + bot_esc(type) + '</b>: змінити собівартість у <b>' + plan.items.length + '</b> неоплачених рядках?\n' +
    bot_fmtMoney(plan.oldSum) + ' → ' + bot_fmtMoney(plan.newSum) + ' (' + (plan.delta >= 0 ? '+' : '') + bot_fmtNum(plan.delta) + ' грн)\n\n' + bot_esc(sample) +
    (plan.items.length > 8 ? '\n… і ще ' + (plan.items.length - 8) : '') + (plan.truncated ? '\n⚠️ Показано перші 300; після цього надішліть команду ще раз.' : '') + skipTxt +
    '\n\nОплачені, спірні й ті, що вже у звірці, не змінюються. Зараз у таблиці вручну виправлені суми також буде замінено.',
    { keyboard: { inline_keyboard: [[{ text: '✅ Так', callback_data: 'rpy|' + token }, { text: 'Ні', callback_data: 'rpn|' + token }]] } });
}

function bot_repriceCallback(parts, ctx) {
  var p = bot_pendingGet(parts[1]);
  if (!p || p.kind !== 'reprice') { bot_answerCb(ctx.cb.id, 'Кнопка застаріла'); return bot_edit(ctx.chatId, ctx.msgId, 'Запит застарів — надішліть /reprice ще раз.'); }
  if (parts[0] === 'rpn') { bot_pendingDrop(parts[1]); bot_answerCb(ctx.cb.id, 'Скасовано'); return bot_edit(ctx.chatId, ctx.msgId, 'Скасовано. Нічого не змінено.'); }
  var applied = 0, skipped = 0, sumOld = 0, sumNew = 0;
  bot_withLock(function () {
    var byRow = {};
    bot_readOrders().forEach(function (o) { byRow[o._row] = o; });
    var stamp = bot_fmtDate(new Date());
    var patches = [];
    p.items.forEach(function (it) {
      var o = byRow[it[0]];
      // рядок міг змінитись після показу: оплата, звірка, інша собівартість, тип — тоді не чіпаємо
      if (!o || o.type !== p.type || o.status !== 'В роботі' || o.paid === 'Оплачено' || o.paid === 'Спірна' || o.recon || Math.abs((Number(o.cost) || 0) - it[2]) > 0.005) { skipped++; return; }
      patches.push({ row: o._row, fields: { cost: it[3], note: (o.note ? o.note + '; ' : '') + 'Ціна змінена /reprice ' + stamp + ': було ' + bot_fmtNum(it[2]) + ' → ' + bot_fmtNum(it[3]) } });
      applied++; sumOld += it[2]; sumNew += it[3];
    });
    if (patches.length) bot_patchOrders(patches);
  });
  bot_pendingDrop(parts[1]);
  bot_answerCb(ctx.cb.id, 'Готово');
  bot_edit(ctx.chatId, ctx.msgId, '✅ <b>' + bot_esc(p.type) + '</b>: змінено рядків — ' + applied + (skipped ? ', пропущено (змінились відтоді) — ' + skipped : '') +
    '\n' + bot_fmtMoney(bot_round2(sumOld)) + ' → ' + bot_fmtMoney(bot_round2(sumNew)) + '. Рядки мають примітку «Ціна змінена /reprice».');
}

function bot_priceCallback(parts, ctx) {
  var p = bot_pendingGet(parts[1]);
  if (!p) { bot_answerCb(ctx.cb.id, 'Кнопка застаріла'); return bot_edit(ctx.chatId, ctx.msgId, 'Запит застарів — надішліть /price ще раз.'); }
  if (parts[0] === 'prcn') {
    bot_pendingDrop(parts[1]); bot_answerCb(ctx.cb.id, 'Скасовано');
    return bot_edit(ctx.chatId, ctx.msgId, 'Скасовано.');
  }
  bot_withLock(function () {
    var sh = bot_sheet(BOT_SHEETS.price);
    var row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, 4).setValues([[p.type, p.price, new Date(p.from), 'додано з Telegram']]);
    sh.getRange(row, 3).setNumberFormat('dd.mm.yyyy');
    bot_syncTypeList();                                   // новий тип одразу з'являється у списку «Тип речі»
  });
  bot_pendingDrop(parts[1]);
  bot_answerCb(ctx.cb.id, 'Додано');
  bot_edit(ctx.chatId, ctx.msgId, '✅ Додано: <b>' + bot_esc(p.type) + '</b> — ' + bot_fmtMoney(p.price) + ' з ' + bot_fmtDate(new Date(p.from)));
}

/**
 * DispatchLogic.gs — автоподача на друк: чиста логіка без викликів Google (перевіряється в Node).
 *
 * Звідки береться замовлення: KeyCRM (статус «Готово до друку» або оплачене замовлення з сайту з ТТН).
 * Що робимо: кожну позицію шукаємо в аркуші «Мапа принтів» (за назвою товару Shopify), підбираємо файл
 * під колір речі (W — для чорної, B — для білої), складаємо підпис у форматі групи виробництва.
 * Замовлення з кепкою цілком вручну на інше виробництво (Юрій, 02.01). Графітові футболки — як сірі, файл B (18.12), графітові худі — вручну (28.12).
 */

// ---------- назва товару KeyCRM → назва товару Shopify + варіант ----------

/** «Футболка Monoclo Anfield - Чорний / XL» → {title:'Футболка Monoclo Anfield', variant:['Чорний','XL']} */
function bot_dsSplitName(name) {
  var s = bot_trim(name);
  var i = s.lastIndexOf(' - ');
  if (i < 0) return { title: s, variant: [] };
  var v = s.slice(i + 3);
  if (v.indexOf('/') < 0 && !bot_normColor(v) && !bot_normSize(v)) return { title: s, variant: [] };   // « - » всередині назви
  return { title: s.slice(0, i).trim(), variant: v.split('/').map(bot_trim).filter(Boolean) };
}

/** Ключ для порівняння назв: нижній регістр, без лапок і зайвих пробілів. */
function bot_dsKey(title) {
  return bot_trim(title).toLowerCase().replace(/[«»"'’ʼ`]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ');
}

var BOT_DS_SKIP_RE_ = /стік[еи]р|листівк|магніт|сертифікат|ялинк|подарунков|пакуванн|коробк|наліпк|брелок|чохол/i;
var BOT_DS_CAP_RE_ = /кепк|бейсболк|панам|шапк|cap\b/i;
/** Текст читає Принт-хаб (src/state.js): слова «є кепка» не змінювати без пари в хабі. */
var BOT_DS_CAP_REASON = 'у замовленні є кепка — подайте вручну все замовлення на інше виробництво (Валера)';
var BOT_DS_CUSTOM_RE_ = /індивідуальн|^IND-|^noflis/i;

/**
 * Позиція замовлення KeyCRM → що це за річ.
 * kind: 'print' (футболка/худі, подаємо), 'skip' (аксесуари, не друк), 'excluded' (кепки — вручну на інше виробництво),
 *       'custom' (індивідуальний принт — лише вручну), 'unknown' (не розпізнано або графітове худі — вручну).
 */
/** Товари без принта: «Худі оверсайз Blank No Logo» (тег sys-no-print). */
var BOT_DS_BLANK_RE_ = /\bblank\b|no\s*logo|без\s+принт/i;

function bot_dsItemInfo(p) {
  var name = bot_trim(p && p.name), sku = bot_trim(p && p.sku);
  var sp = bot_dsSplitName(name);
  var props = {};
  [].concat((p && p.offer && p.offer.properties) || [], (p && p.properties) || []).forEach(function (x) {
    if (x && x.name) props[String(x.name).toLowerCase()] = bot_trim(x.value);
  });
  var variant = sp.variant.slice();
  if (!variant.length && props.variant) variant = props.variant.split('/').map(bot_trim);
  var color = bot_normColor(props.color || props['колір'] || variant[0] || '');
  var size = bot_normSize(props['розмір'] || props.size || '');
  if (!size) variant.forEach(function (v) { if (!size) size = bot_normSize(v); });
  var vtext = variant.join(' / ');

  var res = { name: name, title: sp.title, key: bot_dsKey(sp.title), color: color, size: size, type: '', kind: 'unknown',
    qty: Math.max(1, Number(p && p.quantity) || 1), picture: bot_dsPictureUrl(p && p.picture), comment: bot_trim(p && p.comment) };

  if (BOT_DS_CAP_RE_.test(name)) { res.kind = 'excluded'; res.reason = 'кепка'; return res; }
  var extra = bot_dsExtraLabel(name);
  if (extra) { res.kind = 'extra'; res.label = extra; return res; }   // стікерпак / листівка / шкарпетки їдуть у тій самій посилці
  if (BOT_DS_SKIP_RE_.test(name)) { res.kind = 'skip'; return res; }
  if (BOT_DS_CUSTOM_RE_.test(name) || BOT_DS_CUSTOM_RE_.test(sku)) {
    // тип речі з артикулу (Юрій, 16.12): IND-MC-TS-… — футболка; noflis… — худі без флісу; інші IND-MC-… — худі з флісом
    res.kind = 'custom';
    res.type = /(^|-)TS-/i.test(sku) || /футболк/i.test(name) ? 'Футболка' : /^noflis/i.test(sku) || /без\s+фліс|не\s*утепл/i.test(name) ? 'Худі не утеплене' : 'Худі фліс';
    return bot_dsNotForSasha_(res);
  }
  if (/подарунок\s+барабан/i.test(name)) { res.kind = 'unknown'; res.reason = 'подарунок барабана — принт щоразу інший, подайте вручну'; return res; }

  var t = sp.title.toLowerCase();
  if (/зіп|zip/.test(t)) { res.kind = 'unknown'; res.reason = 'зіп-худі'; return res; }
  if (/^футболк/.test(t)) res.type = 'Футболка';
  else if (/^худі/.test(t)) {
    // «Матеріал» / «Утеплення» буває лише у властивостях позиції KeyCRM, а не в назві (47363, Юрій 16.12)
    var ptext = Object.keys(props).filter(function (k) { return !/^(колір|color|розмір|size)$/.test(k); }).map(function (k) { return k + ' ' + props[k]; }).join(' / ');
    var all = (vtext + ' ' + ptext + ' ' + sp.title).toLowerCase();
    if (/без\s+фліс|не\s*утепл|без\s+утепл/.test(all)) res.type = 'Худі не утеплене';
    else if (/фліс|утепл/.test(all)) res.type = 'Худі фліс';
    else if (variant.length >= 2) res.type = 'Худі фліс';   // у товару немає вибору «Матеріал» → фліс (як і в собівартості, 860 ₴)
    else { res.kind = 'unknown'; res.reason = 'худі: невідомо, з флісом чи без'; return res; }
  } else { res.kind = 'unknown'; res.reason = 'не футболка і не худі'; return res; }

  // графітові футболки подаємо як сірі: файл B, у підписі «графітова» (Юрій, 18.12)
  if (BOT_DS_BLANK_RE_.test(sp.title)) {
    // річ без принта (Юрій, 18.12: «подати як худі без принта») → «N. Принт не потрібен / Худі чорне … / S», без файлу
    if (!res.color) res.color = 'Чорний';   // у Blank No Logo немає вибору кольору — лише чорні
    res.kind = 'extra'; res.blank = true; res.label = 'Принт не потрібен';
    return bot_dsNotForSasha_(res);
  }
  res.kind = 'print';
  return bot_dsNotForSasha_(res);
}

/**
 * Графітові худі Саші не подаються (Юрій, 28.12): уся подача «вручну», бо решта речей їде в тій самій посилці.
 * Якщо людина в хабі обрала для речі інший колір («як сіру»), сюди вже приходить він, і подача йде як звичайно.
 */
function bot_dsNotForSasha_(res) {
  if (res.color === 'Графітовий' && /^Худі/.test(res.type)) { res.kind = 'unknown'; res.reason = 'графітове худі Саші не подаємо, передайте Валері'; }
  return res;
}

/**
 * Супутні речі, які виробництво кладе в ту саму посилку, як їх пише менеджер у чаті:
 * «Стікерпак Monoclo «Для водія» — Подарунок барабана» → «Стікерпак Для водія»,
 * «Листівка Monoclo «З Новим роком» (Ялинка)» → «Листівка Ялинка»,
 * «Шкарпетки Monoclo — Подарунок - Новорічні темно-сині» → «Шкарпетки новорічні темно-сині». Інше → ''.
 */
function bot_dsExtraLabel(name) {
  var parts = String(name || '').split(' - ');
  var base = bot_trim(parts[0]), variant = bot_trim(parts.slice(1).join(' '));
  var type = /^стік[еи]рпак/i.test(base) ? 'Стікерпак' : /^листівк/i.test(base) ? 'Листівка' : /^шкарпетк/i.test(base) ? 'Шкарпетки' : '';
  if (!type) return '';
  var rest = base.replace(/^\S+\s*/, '').replace(/\s*[—–-]\s*подарунок.*$/i, '').replace(/monoclo/ig, '');
  var paren = rest.match(/\(([^)]+)\)/), quote = rest.match(/«([^»]+)»/);
  var label = paren ? paren[1] : quote ? quote[1] : rest.replace(/[«»"]/g, '');
  if (type === 'Шкарпетки') label = (variant || label).replace(/\//g, ' ').toLowerCase();
  return bot_trim((type + ' ' + label).replace(/\s+/g, ' '));
}

/**
 * Продажі за назвами товарів Shopify з замовлень KeyCRM: [{title, n}] (n = штук), лише вказані джерела, без «skip»-позицій.
 */
function bot_hubSalesRows(orders, sources) {
  var acc = {}, src = {};
  (sources || []).forEach(function (s) { src[String(s)] = true; });
  (orders || []).forEach(function (o) {
    if (sources && sources.length && !src[String(o.source_id)]) return;
    ((o && o.products) || []).forEach(function (p) {
      var it = bot_dsItemInfo(p);
      if (it.kind === 'skip' || !it.title) return;
      acc[it.title] = (acc[it.title] || 0) + it.qty;
    });
  });
  return Object.keys(acc).map(function (t) { return { title: t, n: acc[t] }; });
}

/** Позиції замовлення для журналу подач у Принт-хабі: [{title, name, color, size, qty, kind}] без пакування й інших «skip». */
function bot_hubDispatchItems(order) {
  var out = [];
  ((order && order.products) || []).forEach(function (p) {
    var it = bot_dsItemInfo(p);
    if (it.kind === 'skip') return;
    var row = { title: it.title, name: it.name, color: it.color, size: it.size, qty: it.qty, kind: it.kind };
    if (it.picture) row.image = bot_dsImageKey(it.picture);   // хаб розрізняє однакові назви за фото (19.12)
    if (p && p._colorFrom) row.color_from = p._colorFrom;
    if (it.kind === 'custom') row.type = it.type;                     // для «Заміни в CRM» (22.12)
    out.push(row);
  });
  return out;
}

/**
 * Заміна кольору з Принт-хабу («графітову як сіру»): [{name, color}] за повною назвою позиції.
 * Колір записуємо властивістю color (вона важливіша за варіант у назві), старий — у _colorFrom для звіту в хаб.
 * KeyCRM не змінюється: правимо лише копію замовлення в пам'яті.
 */
function bot_dsApplyOverrides(order, overrides) {
  if (!order || !overrides || !overrides.length) return order;
  (order.products || []).forEach(function (p) {
    var name = bot_trim(p && p.name);
    var ov = overrides.filter(function (o) { return o && bot_trim(o.name) === name && o.color; })[0];
    if (!ov) return;
    var before = bot_dsItemInfo(p).color;
    if (before === ov.color) return;
    p.properties = [].concat(p.properties || [], [{ name: 'color', value: ov.color }]);
    p._colorFrom = before || '?';
  });
  return order;
}

/** KeyCRM віддає фото як «…/file-storage/remote?url=<посилання Shopify>» → беремо пряме посилання. */
function bot_dsPictureUrl(pic) {
  var u = pic && typeof pic === 'object' ? (pic.thumbnail || pic.url || '') : String(pic || '');
  var m = String(u).match(/[?&]url=([^&]+)/);
  if (m) { try { u = decodeURIComponent(m[1]); } catch (e) { /* лишаємо як є */ } }
  return u;
}

/**
 * Ключ картинки товару: ім'я файлу з Shopify CDN без розширення й параметрів, нижній регістр.
 * KeyCRM бере фото позиції з того самого CDN, тож так розрізняємо товари з однаковою назвою (два «Футболка Monoclo Dentist», 19.12).
 */
function bot_dsImageKey(url) {
  var u = bot_dsPictureUrl(url);
  if (!u) return '';
  var f = String(u).split('?')[0].split('#')[0].split('/').pop() || '';
  try { f = decodeURIComponent(f); } catch (e) { /* лишаємо як є */ }
  return f.replace(/\.[a-z0-9]{2,5}$/i, '').toLowerCase();
}

/** Запис «Мапи» для позиції: спершу за фото товару, потім за назвою. */
function bot_dsMapEntry(mapIdx, it) {
  var ik = it && it.picture ? bot_dsImageKey(it.picture) : '';
  if (ik && mapIdx['img:' + ik]) return mapIdx['img:' + ik];
  return mapIdx[it.key];
}

// ---------- «Мапа принтів» ----------

/**
 * rows: [{print, product, check, placement, notes, others, ids:[...]}] з аркуша «Мапа принтів».
 * Беремо лише рядки з «Перевірка» = «ок». Кілька рядків одного товару (напр. W- і B-файли окремо) зливаються.
 * → {key: {print, placement, notes, ids:[...]}}
 */
function bot_dsMapIndex(rows) {
  var idx = {};
  (rows || []).forEach(function (r) {
    if (bot_trim(r.check).toLowerCase() !== 'ок') return;
    var titles = [r.product].concat(String(r.others || '').split(/[;\n]/));
    var ik = r.image ? bot_dsImageKey(r.image) : '';
    titles.map(bot_trim).filter(Boolean).forEach(function (title) {
      var k = bot_dsKey(title);
      var e = idx[k];
      if (!e) e = idx[k] = { print: bot_trim(r.print), placement: bot_trim(r.placement), notes: bot_trim(r.notes), ids: [], inks: {}, sides: {}, img: ik };
      else if (!e.notes && r.notes) e.notes = bot_trim(r.notes);
      // хаб: різні товари (різні фото) з однаковою назвою мають різні принти — за назвою не вгадуємо (Dentist, 19.12)
      if (ik && e.img && ik !== e.img && bot_trim(r.print) !== e.print) e.conflict = true;
      bot_dsMapAdd_(e, r);
    });
    if (ik) {
      var ie = idx['img:' + ik];
      if (!ie) ie = idx['img:' + ik] = { print: bot_trim(r.print), placement: bot_trim(r.placement), notes: bot_trim(r.notes), ids: [], inks: {}, sides: {} };
      bot_dsMapAdd_(ie, r);
    }
  });
  return idx;
}

function bot_dsMapAdd_(e, r) {
  if (r.blocked) e.blocked = bot_trim(r.blocked);                       // хаб: файл не пройшов перевірку, людина не підтвердила
  (r.ids || []).forEach(function (id) { if (id && e.ids.indexOf(id) < 0) e.ids.push(id); });
  Object.keys(r.inks || {}).forEach(function (id) { if (/^[WB]$/.test(r.inks[id])) e.inks[id] = r.inks[id]; });   // фарба з хаба важливіша за назву
  Object.keys(r.sides || {}).forEach(function (id) { if (r.sides[id] === 'front') e.sides[id] = 'front'; });      // сторона з хаба
}

/** «abc, def» → ['abc','def'] (ID файлів у клітинці). */
function bot_dsIds(cell) {
  return String(cell || '').split(/[,;\s]+/).map(bot_trim).filter(function (s) { return /^[\w-]{20,}$/.test(s); });
}

// ---------- вибір файлів під колір речі ----------

/** Фарба файлу за назвою: 'W' (біла фарба — для чорної речі), 'B' (для білої), '' (не вказано). */
function bot_dsInk(fileName) {
  var p = bot_parsePrintFileName(fileName);
  if (p.ink) return { ink: p.ink, base: bot_dsKey(p.name) };
  var n = p.name;
  if (/(^|[\s_\-(])(black|чорн\w*)([\s_\-)]|$)/i.test(n)) return { ink: 'B', base: bot_dsKey(n.replace(/(black|чорн\w*).*$/i, '')) };
  if (/(^|[\s_\-(])(white|біл\w*)([\s_\-)]|$)/i.test(n)) return { ink: 'W', base: bot_dsKey(n.replace(/(white|біл\w*).*$/i, '')) };
  return { ink: '', base: bot_dsKey(n) };
}

/** Колір речі → потрібна фарба файлу. '' — колір, для якого правила немає (подаємо вручну). */
function bot_dsWantInk(color) {
  if (color === 'Чорний') return 'W';
  if (color === 'Білий' || color === 'Сірий' || color === 'Графітовий') return 'B';   // сіре — файл B (15.12), графіт — як сіре (18.12)
  return '';
}

/**
 * files: [{id, name}] → {files:[...]} або {error}. Правило:
 *  - файли з потрібною фарбою + файли без позначки (перед, лого, кольорові);
 *  - файл без позначки, у якого є «двійник» з позначкою B (та сама назва), вважається W-версією, і навпаки.
 */
function bot_dsPickFiles(files, color) {
  var want = bot_dsWantInk(color);
  if (!want) return { error: 'для кольору «' + (color || '?') + '» немає правила вибору файлу' };
  var info = (files || []).map(function (f) { var i = bot_dsInk(f.name); return { id: f.id, name: f.name, ink: f.ink || i.ink, base: i.base, side: f.side || '' }; });
  var marked = {};
  info.forEach(function (f) { if (f.ink) marked[f.base + '|' + f.ink] = true; });
  info.forEach(function (f) {
    if (f.ink) return;
    if (marked[f.base + '|B'] && !marked[f.base + '|W']) f.ink = 'W';
    else if (marked[f.base + '|W'] && !marked[f.base + '|B']) f.ink = 'B';
  });
  var hasMarked = info.some(function (f) { return f.ink; });
  var out = info.filter(function (f) { return f.ink === want || !f.ink; });
  if (hasMarked && !out.some(function (f) { return f.ink === want; })) {
    return { error: 'немає файлу для ' + (want === 'W' ? 'чорної' : 'білої/сірої') + ' речі' };
  }
  if (!out.length) return { error: 'немає файлів принта' };
  var seen = {};
  out = out.filter(function (f) { if (seen[f.id]) return false; seen[f.id] = true; return true; });
  // перевірка фарби (Юрій, 16.12): на спину йде рівно один файл; два й більше (напр. W і B без позначки) — не вгадуємо
  var back = out.filter(function (f) { return !bot_dsIsFront(f); });
  if (back.length > 1) {
    return { error: 'для ' + (want === 'W' ? 'чорної' : 'білої/сірої') + ' речі підходить кілька файлів на спину (' +
      back.map(function (f) { return f.name; }).join(', ') + '): позначте фарбу W/B у хабі' };
  }
  return { files: out.map(function (f) { return { id: f.id, name: f.name }; }) };
}

// ---------- підпис для групи ----------

/** «позаду» / «як на візуалі (перед+зад)» / «спереду» → рядок підпису. */
function bot_dsPlacementLine(placement) {
  var pl = bot_normPlacement(placement);
  if (pl === 'Як на візуалі') return 'Принт як на візуалі';
  if (pl === 'Спереду і позаду') return 'Принт спереду і позаду';
  if (pl === 'Спереду') return 'Принт спереду';
  return 'Принт позаду';
}

/** Рядки однієї позиції: «3386. Принт X ‼️ДВА / Футболка чорна / M / Принт позаду / ‼️ПОЛУТОН». */
function bot_dsItemLines(no, entry, item) {
  var notes = String(entry.notes || '').toUpperCase();
  var first = no + '. Принт ' + entry.print + (/ДВА/.test(notes) && !/(^|[^А-ЯІЇЄҐ])ДВА([^А-ЯІЇЄҐ]|$)/i.test(entry.print) ? ' ‼️ДВА' : '');
  var lines = [first, bot_itemLabel(item.type, item.color), item.size, bot_dsPlacementLine(entry.placement)];
  if (/ПОЛУТОН/.test(notes)) lines.push('‼️ПОЛУТОН');
  if (item.comment) lines.push('Коментар: ' + item.comment);
  return lines.filter(Boolean);
}

/** Блок супутньої речі: «3426. Стікерпак Для водія» (+ коментар). */
/**
 * Які файли надсилати і з яким підписом (Юрій, 16.12): однаковий файл для кількох речей одного замовлення
 * надсилається один раз — «3432, 3433 · на чорну річ». items: [{ no, ink: 'W'|'B'|'', files: [{id, name}] }].
 */
function bot_dsFileSends(items) {
  var order = [], byId = {};
  (items || []).forEach(function (x) {
    var inkText = x.ink === 'W' ? 'на чорну річ' : 'на білу річ';
    (x.files || []).forEach(function (f) {
      var s = byId[f.id];
      if (!s) { s = byId[f.id] = { id: f.id, name: f.name, groups: [] }; order.push(s); }
      var g = s.groups.filter(function (gg) { return gg.ink === inkText; })[0];
      if (!g) { g = { ink: inkText, nos: [] }; s.groups.push(g); }
      if (g.nos.indexOf(x.no) < 0) g.nos.push(x.no);
    });
  });
  return order.map(function (s) {
    return { id: s.id, name: s.name, label: s.groups.map(function (g) { return g.nos.join(', ') + ' · ' + g.ink; }).join('; ') };
  });
}

function bot_dsExtraLines(no, item) {
  if (item.blank) return [no + '. Принт не потрібен', bot_itemLabel(item.type, item.color), item.size, item.comment ? 'Коментар: ' + item.comment : ''].filter(Boolean);
  return [no + '. ' + item.label, item.comment ? 'Коментар: ' + item.comment : ''].filter(Boolean);
}

/** Повний підпис: позиції підряд, спільна ТТН унизу, «❗️ТЕРМІНОВО» для пріоритетних. */
/**
 * Той самий підпис з розміткою Telegram (HTML), текст не змінюється (Юрій, 16.12):
 * «N. Принт …» — жирним; ТТН — моноширинним (копіюється дотиком); ‼️ДВА / ‼️ПОЛУТОН / ❗️ТЕРМІНОВО — жирним;
 * «Коментар: …» — цитатою. Таблиця «Замовлення» читає звичайний текст, тож для неї нічого не змінюється.
 */
function bot_dsCaptionHtml(plain) {
  var lines = String(plain || '').split('\n');
  var out = [], quote = [];
  var flush = function () { if (quote.length) { out.push('<blockquote>' + quote.join('\n') + '</blockquote>'); quote = []; } };
  lines.forEach(function (line) {
    var e = bot_esc(line);
    if (/^Коментар: /.test(line)) { quote.push(e); return; }
    flush();
    if (/^\d+\. /.test(line)) out.push('<b>' + e + '</b>');
    else if (bot_isTtn(line.trim())) out.push('<code>' + e + '</code>');
    else out.push(e.replace(/(‼️(?:ДВА|ПОЛУТОН)|❗️ТЕРМІНОВО)/g, '<b>$1</b>'));
  });
  flush();
  // після цитати Telegram сам ставить відступ: зайвий порожній рядок прибираємо
  return out.join('\n').replace(/<\/blockquote>\n/g, '</blockquote>');
}

/**
 * Тест «таблиця замість тексту» (rich message, Bot API 10.1+): фото речей колажем, таблиця позицій, ТТН, файли під спойлером.
 * items: [{no, item, entry?, extra?, files?}] як у плані подачі (з номерами).
 */
function bot_dsRichHtml(items, ttn, urgent, title) {
  var e = bot_esc;
  var pics = items.map(function (x) { return x.item.picture; }).filter(Boolean).slice(0, 10);
  var out = [];
  if (title) out.push('<p><b>' + e(title) + '</b></p>');
  if (pics.length > 1) out.push('<tg-collage>' + pics.map(function (u) { return '<img src="' + e(u) + '">'; }).join('') + '</tg-collage>');
  else if (pics.length === 1) out.push('<figure><img src="' + e(pics[0]) + '"></figure>');
  var rows = items.map(function (x) {
    if (x.extra) return '<tr><td><b>' + x.no + '</b></td><td colspan="3">' + e(x.item.label) + '</td><td>у посилку</td></tr>';
    var notes = String(x.entry.notes || '').toUpperCase();
    var flags = (/ДВА/.test(notes) ? ' ‼️ДВА' : '') + (/ПОЛУТОН/.test(notes) ? ' ‼️ПОЛУТОН' : '');
    return '<tr><td><b>' + x.no + '</b></td><td>' + e(x.entry.print) + (flags ? '<b>' + e(flags) + '</b>' : '') + '</td><td>' + e(bot_itemLabel(x.item.type, x.item.color)) +
      '</td><td><b>' + e(x.item.size) + '</b></td><td>' + e(bot_dsPlacementLine(x.entry.placement).replace(/^Принт /, '')) + '</td></tr>';
  });
  out.push('<table bordered striped compact><tr><th>№</th><th>Принт</th><th>Річ</th><th>Розмір</th><th>Де</th></tr>' + rows.join('') + '</table>');
  // колонки «Коментар» немає (Юрій 16.12): якщо коментар є, він іде рядком під таблицею
  var notes = items.filter(function (x) { return x.item.comment; }).map(function (x) { return '<b>' + x.no + '</b>: ' + e(x.item.comment); });
  if (notes.length) out.push('<blockquote>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</blockquote>');
  out.push('<p>ТТН <code>' + e(ttn) + '</code>' + (urgent ? ' · <b>❗️ТЕРМІНОВО</b>' : '') + '</p>');
  var files = bot_dsFileSends(items.filter(function (x) { return !x.extra; }).map(function (x) { return { no: x.no, ink: bot_dsWantInk(x.item.color), files: x.files || [] }; }));
  if (files.length) out.push('<details><summary>Файли (' + files.length + ')</summary>' + files.map(function (f) { return '<p>' + bot_dsFileLabelHtml(f.label) + ' · ' + e(f.name || '') + '</p>'; }).join('') + '</details>');
  return out.join('\n');
}

/** Підпис файлу: «3436, 3437 · на чорну річ» → номери жирним. */
function bot_dsFileLabelHtml(label) {
  return String(label || '').split('; ').map(function (g) {
    var i = g.indexOf(' · ');
    return i < 0 ? bot_esc(g) : '<b>' + bot_esc(g.slice(0, i)) + '</b>' + bot_esc(g.slice(i));
  }).join('; ');
}

function bot_dsCaption(blocks, ttn, urgent) {
  var parts = blocks.map(function (b) { return b.join('\n'); });
  var text = parts.join('\n\n') + '\n\n' + ttn;
  if (urgent) text += '\n❗️ТЕРМІНОВО';
  return text;
}

// ---------- рішення по замовленню ----------

/** Чи «пріоритетне» замовлення (тег «😈 ПРІОРІТЕТ 😈» тощо). */
function bot_dsIsUrgent(order) {
  return ((order && order.tags) || []).some(function (t) { return /пр[іи]ор[іи]тет|термінов/i.test(String(t && t.name || t)); });
}

/** Тег «З ЗАЛИШКІВ»: відправляють зі складу, на друк не подаємо (Юрій, 17.12). */
function bot_dsIsFromStock(order) {
  return ((order && order.tags) || []).some(function (t) { return /з\s*залишк/i.test(String(t && t.name || t)); });
}

var BOT_DS_PREPAID_WAIT_MS = 10 * 60000;

/** Тег «Друк: На Валерія» — друкує інше виробництво, у групу KUZNECOFF сам бот не подає (22.12, 47881). */
function bot_dsIsOtherProduction(order) {
  return ((order && order.tags) || []).some(function (t) { return /друк\s*:?\s*на\s+валер/i.test(String(t && t.name || t)); });
}

/**
 * Передоплату отримано (Юрій, 22.12): KeyCRM показує часткову оплату або сайт записав у коментар «Prepayment status: prepayment_paid»
 * (сама оплата 300 грн із сайту в KeyCRM не потрапляє, замовлення лишається «Не сплачено», 47877). Повна оплата теж підходить.
 */
function bot_dsHasPrepaid(order) {
  if (/^(part_paid|paid|overpaid)$/.test(String(order && order.payment_status || ''))) return true;
  return /prepayment\s+status:\s*prepayment_paid\b/i.test(String(order && order.manager_comment || ''));
}

/** Подарункова карта в замовленні: усе замовлення лишаємо на ручну подачу (Юрій, 21.12, 47761). */
function bot_dsHasGiftCard(order) {
  return ((order && order.products) || []).some(function (p) { return /подарунков\S*\s+карт|gift\s*card/i.test(String(p && p.name || '')); });
}

function bot_dsTtn(order) { return bot_normTtn(order && order.shipping && order.shipping.tracking_code || ''); }

/**
 * Чи підходить замовлення для автоподачі. cfg: {readyStatusId, autoSources:[ids], sinceMs, prepaidSources:[ids], prepaidSinceMs, nowMs}
 * → 'ready' (менеджер поставив «Готово до друку»), 'paid' (оплачено на сайті, є ТТН), 'prepaid' (передоплата, є ТТН), '' (ні).
 */
function bot_dsTrigger(order, cfg) {
  if (!order || bot_dsIsOtherProduction(order)) return '';
  if (cfg.readyStatusId && Number(order.status_id) === Number(cfg.readyStatusId)) return 'ready';
  var created = Date.parse(String(order.created_at || '').replace(' ', 'T'));
  if (Number(order.status_id) === 1 && order.payment_status === 'paid' && bot_isTtn(bot_dsTtn(order)) &&
      (cfg.autoSources || []).indexOf(Number(order.source_id)) >= 0 && (!cfg.sinceMs || (created && created >= cfg.sinceMs))) return 'paid';
  // індивідуальні (Instagram): оплачено й є ТТН → у хаб, який шукає файли дизайнера (Юрій, 16.12)
  if (cfg.ind && cfg.sinceMs && Number(order.status_id) === 1 && order.payment_status === 'paid' && bot_isTtn(bot_dsTtn(order)) &&
      bot_dsIsInd(order) && created && created >= cfg.sinceMs) return 'paid';
  // передоплата й ТТН (Юрій, 22.12); 10 хв після останньої зміни чекаємо, щоб менеджер устиг поставити теги чи виправити товар
  if (cfg.prepaidSinceMs && Number(order.status_id) === 1 && bot_isTtn(bot_dsTtn(order)) && bot_dsHasPrepaid(order) &&
      (cfg.prepaidSources || []).indexOf(Number(order.source_id)) >= 0 && created && created >= cfg.prepaidSinceMs) {
    var changed = Date.parse(String(order.updated_at || '').replace(' ', 'T'));
    if (!changed || !cfg.nowMs || cfg.nowMs - changed >= BOT_DS_PREPAID_WAIT_MS) return 'prepaid';
  }
  return '';
}

/**
 * План подачі одного замовлення (без файлів: їх підбирає Dispatch.gs, бо потрібні назви з Диска).
 * → {action:'post', items:[{item, entry}], excluded:[...], urgent, ttn}
 *   {action:'skip', reason}     — друкувати нічого (лише аксесуари / кепки / графіт)
 *   {action:'manual', reason}   — треба людина (кепка разом з іншими речами, немає в «Мапі», індивідуальний принт, немає ТТН…)
 */
/** Чи є в замовленні індивідуальна позиція («Індивідуальний Принт Monoclo», IND-MC-…). */
function bot_dsIsInd(order) {
  return ((order && order.products) || []).some(function (p) { return bot_dsItemInfo(p).kind === 'custom'; });
}

/** Рядки індивідуальної позиції: «3501. Принт нижче / Футболка біла / XS / Принт як на візуалі». */
function bot_dsIndLines(no, item) {
  return [no + '. Принт нижче', bot_itemLabel(item.type, item.color), item.size, 'Принт як на візуалі', item.comment ? 'Коментар: ' + item.comment : ''].filter(Boolean);
}

function bot_dsPlan(order, mapIdx) {
  var ttn = bot_dsTtn(order);
  if (bot_dsIsFromStock(order)) return { action: 'skip', reason: 'тег «З ЗАЛИШКІВ» — відправка зі складу, не друкуємо', excluded: [] };
  if (bot_dsHasGiftCard(order)) return { action: 'manual', reason: 'у замовленні подарункова карта — подайте вручну', excluded: [] };
  var items = [], excluded = [], problems = [], extras = [], customs = [];
  ((order && order.products) || []).forEach(function (p) {
    var it = bot_dsItemInfo(p);
    if (it.kind === 'skip') return;
    if (it.kind === 'extra') {
      if (it.blank && !it.size) { problems.push('«' + it.name + '»: невідомий розмір'); return; }
      for (var e = 0; e < it.qty; e++) extras.push({ item: it, extra: true });
      return;
    }
    if (it.kind === 'excluded') { excluded.push(it.name + ' (' + it.reason + ')'); return; }
    if (it.kind === 'custom') {
      if (!it.size || !it.color) { problems.push('індивідуальний принт «' + it.name + '»: невідомий ' + (it.size ? 'колір' : 'розмір')); return; }
      for (var c = 0; c < it.qty; c++) customs.push({ item: it, custom: true });
      return;
    }
    if (it.kind === 'unknown') { problems.push('«' + it.name + '»: ' + (it.reason || 'не розпізнано')); return; }
    var entry = bot_dsMapEntry(mapIdx, it);
    if (!entry) { problems.push('«' + it.title + '» немає в «Мапі принтів» (або рядок не перевірено)'); return; }
    if (!it.size) { problems.push('«' + it.name + '»: невідомий розмір'); return; }
    if (!bot_dsWantInk(it.color)) { problems.push('«' + it.name + '»: колір «' + (it.color || '?') + '» — оберіть файл вручну'); return; }
    if (entry.conflict) { problems.push('«' + it.title + '»: кілька товарів з такою назвою мають різні принти, а фото позиції не збіглося — оберіть вручну'); return; }
    if (!entry.ids.length) { problems.push('«' + it.title + '»: у «Мапі» немає файлів'); return; }
    if (entry.blocked) { problems.push('«' + it.title + '»: ' + entry.blocked); return; }   // поганий файл, Принт-хаб, 16.12
    for (var q = 0; q < it.qty; q++) items.push({ item: it, entry: entry });
  });
  // кепку робить інше виробництво, а посилка одна: замовлення «кепка + щось до друку» цілком подає людина
  // (Юрій, 02.01: 47986 поїхало з самим худі). Лише кепка або кепка зі стікерпаком, як і раніше, «пропущено».
  if (excluded.length && (items.length || customs.length || problems.length || extras.some(function (x) { return x.item.blank; }))) {
    return { action: 'manual', reason: BOT_DS_CAP_REASON, excluded: excluded };
  }
  if (customs.length && !problems.length && !items.length) {
    // лише індивідуальні (+ супутні речі): файли дає дизайнер, шукає їх Принт-хаб за картинкою
    if (!bot_isTtn(ttn)) return { action: 'manual', reason: 'немає ТТН', excluded: excluded };
    return { action: 'ind', items: customs.concat(extras), excluded: excluded, urgent: bot_dsIsUrgent(order), ttn: ttn };
  }
  if (customs.length) problems.push('індивідуальний принт разом з іншими речами — подайте вручну');
  if (problems.length) return { action: 'manual', reason: problems.join('; '), excluded: excluded };
  // супутні речі йдуть після принтів; самі по собі (без кепки) — теж подаємо
  if (items.length || !excluded.length) items = items.concat(extras);
  if (!items.length) return { action: 'skip', reason: excluded.length ? 'лише ' + excluded.join(', ') : 'немає речей для друку', excluded: excluded };
  if (!bot_isTtn(ttn)) return { action: 'manual', reason: 'немає ТТН', excluded: excluded };
  return { action: 'post', items: items, excluded: excluded, urgent: bot_dsIsUrgent(order), ttn: ttn };
}

/** Наступний вільний № замовлення в таблиці. */
function bot_dsNextNo(orders) {
  var max = 0;
  (orders || []).forEach(function (o) { var n = Number(o.no); if (n > max && n < 1e6) max = n; });
  return max + 1;
}

/** «12:30-20:00» → чи зараз (хвилини доби) у вікні. Порожньо — завжди. */
function bot_dsInHours(spec, minutes) {
  var m = String(spec || '').match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return true;
  var a = Number(m[1]) * 60 + Number(m[2]), b = Number(m[3]) * 60 + Number(m[4]);
  return a <= b ? (minutes >= a && minutes < b) : (minutes >= a || minutes < b);
}

/**
 * Назва файлу для Telegram: без лапок і «Копія», бо назва з лапками ламає multipart (HTTP 400, 47463, 16.12).
 * «Копія "MONOCLO-3148 - Life for Tuning - 39-2.png"» → «MONOCLO-3148 - Life for Tuning - 39-2.png».
 */
function bot_dsSafeFileName(name) {
  var n = String(name || '').replace(/^\s*(Копія|Copy of)\s+/i, '').replace(/["«»“”„\\\/:*?<>|\r\n]+/g, '').replace(/\s+/g, ' ').trim();
  if (!n || n === '.png') n = 'print.png';
  if (!/\.[a-z0-9]{2,4}$/i.test(n)) n += '.png';
  return n;
}

/** Файли з Диска + фарба, яку Юрій поставив у хабі (назва файлу може її не мати, 47463, 16.12). */
function bot_dsWithInks(files, inks, sides) {
  inks = inks || {}; sides = sides || {};
  return (files || []).map(function (f) {
    if (!inks[f.id] && !sides[f.id]) return f;
    var o = { id: f.id, name: f.name };
    if (f.ink || inks[f.id]) o.ink = inks[f.id] || f.ink;
    if (sides[f.id]) o.side = sides[f.id];
    return o;
  });
}

/** Файл для переду? Сторона з хаба, інакше за назвою (pered / front / перед…), як у хабі (L.fileSide). */
function bot_dsIsFront(f) {
  if (f && f.side) return f.side === 'front';
  return /(^|[\s_\-(])(pered|front|перед|спереду|попереду|chest|груд)/i.test(String((f && f.name) || ''));
}


// ---------- скасовані після подачі (Юрій, 16.12) ----------

/** Статуси KeyCRM, що означають скасування: [{id, name, alias}] → [id]. */
function bot_dsCancelStatuses(list) {
  return (list || []).filter(function (s) { return /скасов|відмін|cancel/i.test(String(s.name || '') + ' ' + String(s.alias || '')); })
    .map(function (s) { return Number(s.id); }).filter(Boolean);
}

/**
 * Які рядки «Замовлень» скасовано в KeyCRM уже після подачі. rows — bot_readOrders(), cancelled — замовлення KeyCRM у статусах скасування.
 * Беремо лише «В роботі», не оплачені, ще не передані в НП і подані не раніше days днів тому (старіші вже надруковані).
 * → [{msg, orderId, ttn, nos:[...], rows:[...], order}] — по одному на повідомлення в групі.
 */
function bot_dsCancelPlan(rows, cancelled, nowMs, days, rowMs) {
  var byTtn = {};
  (cancelled || []).forEach(function (o) { var t = bot_dsTtn(o); if (bot_isTtn(t)) byTtn[t] = o; });
  var from = nowMs - days * 864e5, groups = {}, order = [];
  (rows || []).forEach(function (r) {
    var o = byTtn[r.ttn];
    if (!o || r.status !== 'В роботі' || r.paid === 'Оплачено' || r.handoff) return;
    if ((rowMs ? rowMs(r) : 0) < from) return;
    var msg = String(r.msgId || '').split(/[#.]/)[0] || ('ttn' + r.ttn);
    if (!groups[msg]) { groups[msg] = { msg: msg, orderId: String(o.id), ttn: r.ttn, nos: [], rows: [], order: o }; order.push(msg); }
    groups[msg].rows.push(r);
    if (groups[msg].nos.indexOf(r.no) < 0) groups[msg].nos.push(r.no);
  });
  return order.map(function (k) { return groups[k]; });
}

/** Повідомлення у гілку «Замовлення на клієнта» (відповіддю на подачу). */
function bot_dsCancelText(g) {
  var lines = g.rows.map(function (r) { return '№' + r.no + ' · ' + bot_esc(r.print || '') + (r.size ? ' · ' + bot_esc(r.size) : ''); });
  return '❌ <b>СКАСОВАНО — не друкувати</b>\n' + lines.join('\n') + '\nТТН <code>' + bot_esc(g.ttn) + '</code>\n' +
    'Якщо вже надруковано — напишіть, будь ласка, у відповідь.';
}

// ---------- «Заміни в CRM» (Юрій 22.12, ідея 2) ----------

/**
 * Заглушку «Індивідуальний Принт Monoclo» міняємо на товар з каталогу: додаємо варіант req.sku за ціною заглушки.
 * Заглушку видаляє людина в KeyCRM (API не вміє видаляти позиції; Юрій обрав «Видаляю сам»).
 * req: {sku, color, size, type} → {line, body} | {already:true} | {error}.
 */
function bot_dsReplacePlan(order, req) {
  var prods = (order && order.products) || [];
  var sku = bot_trim(req && req.sku);
  if (!sku) return { error: 'немає артикулу товару' };
  if (prods.some(function (p) { return bot_trim(p.sku) === sku || bot_trim(p.offer && p.offer.sku) === sku; })) return { already: true };
  var want = function (it) {
    return it.kind === 'custom' && (!req.color || it.color === bot_normColor(req.color)) && (!req.size || it.size === bot_normSize(req.size)) && (!req.type || it.type === req.type);
  };
  var lines = prods.filter(function (p) { return want(bot_dsItemInfo(p)); });
  if (!lines.length) return { error: 'у замовленні немає заглушки «Індивідуальний Принт» з таким кольором і розміром' };
  var line = lines[0];
  var add = { sku: sku, quantity: 1, price: Number(line.price) || 0 };
  if (Number(line.discount_amount)) add.discount_amount = Number(line.discount_amount);
  if (Number(line.discount_percent)) add.discount_percent = Number(line.discount_percent);
  return { line: line, body: { products: [add] } };
}

// ---------- нова ТТН після подачі (Юрій, 21.12, 47746) ----------

/**
 * Подані замовлення, у яких ТТН у KeyCRM змінилась після подачі.
 * logRows: записи «Автоподачі» [{at: мс, orderId, result, nos, ttn}]; orders: замовлення KeyCRM (з shipping).
 * Беремо останній запис «надіслано» / «ТТН змінено» за days днів → [{orderId, oldTtn, newTtn, nos:[№], order}].
 */
function bot_dsTtnChanges(logRows, orders, nowMs, days) {
  var from = nowMs - days * 864e5, last = {};
  (logRows || []).forEach(function (r) {
    if (!/^(надіслано|ТТН змінено)$/.test(String(r.result || ''))) return;
    if (!r.at || r.at < from || !bot_isTtn(bot_normTtn(r.ttn))) return;
    var k = String(r.orderId);
    if (!last[k] || r.at >= last[k].at) last[k] = r;
  });
  var out = [], seen = {};
  (orders || []).forEach(function (o) {
    var r = o && last[String(o.id)];
    if (!r || seen[o.id]) return;
    var t = bot_dsTtn(o), old = bot_normTtn(r.ttn);
    if (!bot_isTtn(t) || t === old) return;
    seen[o.id] = true;
    out.push({ orderId: String(o.id), oldTtn: old, newTtn: t, order: o,
      nos: String(r.nos || '').split(/[,;\s]+/).filter(function (x) { return /^\d+$/.test(x); }).map(Number) });
  });
  return out;
}

/** Відповідь у гілку «Замовлення на клієнта» про нову ТТН. */
function bot_dsTtnChangeText(c) {
  return '🔁 <b>НОВА ТТН</b> для №' + c.nos.join(', ') + ': <code>' + bot_esc(c.newTtn) + '</code>\n' +
    'Стара ' + bot_esc(c.oldTtn) + ' — більше не використовувати.';
}

/** Час з «Автоподачі»: Date або «дд.мм гг:хх» (рік — поточний; якщо вийшло в майбутньому — минулий). */
function bot_dsLogMs(v, nowMs) {
  if (bot_isDate(v)) return v.getTime();
  var m = String(v || '').match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?\s+(\d{1,2}):(\d{2})/);
  if (!m) return 0;
  var y = m[3] ? +m[3] : bot_kyivParts(new Date(nowMs)).y;
  var d = bot_parseDate(m[1] + '.' + m[2] + '.' + y + ' ' + m[4] + ':' + m[5]);
  if (!d) return 0;
  if (!m[3] && d.getTime() > nowMs + 864e5) d = bot_parseDate(m[1] + '.' + m[2] + '.' + (y - 1) + ' ' + m[4] + ':' + m[5]);
  return d ? d.getTime() : 0;
}

// ---------- дублі ручних подач (Юрій, 16.12) ----------

/**
 * Нове замовлення з групи збігається з уже поданим з ІНШОГО повідомлення: та сама ТТН, принт, тип і розмір → рядок-«двійник» або null.
 * (Повтор того ж № з тією ж ТТН — пересилання-нагадування — відсіюється раніше.)
 */
function bot_dsDupTwin(orders, p, mid) {
  if (!p || !bot_isTtn(p.ttn)) return null;
  var k = function (x) { return bot_dsKey(String(x || '').replace(/^принт(и)?[:\s]+/i, '')); };
  var found = null;
  (orders || []).forEach(function (o) {
    if (found || o.ttn !== p.ttn || o.status === 'Скасовано') return;
    if (String(o.msgId || '').split(/[#.]/)[0] === String(mid)) return;
    if (k(o.print) !== k(p.print) || String(o.type || '') !== String(p.type || '') || String(o.size || '') !== String(p.size || '')) return;
    if (o.color && p.color && String(o.color) !== String(p.color)) return;   // чорна і графітова однакового розміру — не дубль (47611)
    found = o;
  });
  return found;
}


// ---------- файли дизайнера з гілки «Індивідуалки | Файли» (Юрій, 16.12) ----------

/** Повідомлення з фото/файлом → опис для хабу (без самого файлу: хаб бере його з Telegram за file_id). Інше → null. */
function bot_indFileInfo(msg) {
  if (!msg) return null;
  var from = msg.from || {};
  var base = { chat: String(msg.chat && msg.chat.id || ''), thread: String(msg.message_thread_id || ''), msg_id: msg.message_id, date: msg.date,
    from_id: String(from.id || ''), from_name: [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || '',
    media_group_id: String(msg.media_group_id || ''), caption: String(msg.caption || '').slice(0, 300) };
  if (msg.photo && msg.photo.length) {
    var big = msg.photo.slice().sort(function (a, b) { return (b.width * b.height) - (a.width * a.height); })[0];
    return Object.assign(base, { kind: 'photo', file_id: big.file_id, file_unique_id: big.file_unique_id, name: '', mime: 'image/jpeg', size: big.file_size || 0 });
  }
  var d = msg.document;
  if (d && (/^image\//i.test(d.mime_type || '') || /\.(png|jpe?g|webp|tiff?|psd|pdf)$/i.test(d.file_name || ''))) {
    return Object.assign(base, { kind: 'document', file_id: d.file_id, file_unique_id: d.file_unique_id, name: d.file_name || '', mime: d.mime_type || '', size: d.file_size || 0 });
  }
  return null;
}

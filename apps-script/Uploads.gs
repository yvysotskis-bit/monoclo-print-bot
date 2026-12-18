/**
 * Файли з Принт-хабу і нічне оновлення бібліотеки (Юрій, 16.12, пункти 1, 2, 8).
 *
 * 1) Хаб приймає PNG з браузера або посилання на файл Диска і ставить їх у чергу.
 *    Бот щохвилини забирає чергу: PNG кладе в папку «З чату замовлень» (HUB_UPLOAD_FOLDER_ID),
 *    для посилання бере наявний файл; дописує рядок у «Бібліотеку принтів» і повідомляє хаб.
 * 2) Раз на добу (після 03:00 Києва) бот шукає на Диску лише файли, змінені з минулого разу,
 *    і додає/оновлює їх у «Бібліотеці принтів» і в хабі. Повне оновлення (~20 хв) — лише вручну, з підтвердженням.
 */

var BOT_UPL_DEFAULT_FOLDER = '1oPofEu3EM5sGsxsHq0L0SzRbkHSDNMrD';   // «Принти / З чату замовлень (догружено 15.12)»
var BOT_DELTA_PROP_SINCE = 'PRINTS_DELTA_SINCE';
var BOT_DELTA_PROP_DAY = 'PRINTS_DELTA_LAST_MS';   // час останнього проходу (мс)
var BOT_DRIVE_FIELDS = 'id,title,mimeType,fileSize,modifiedDate,alternateLink,parents(id),imageMediaMetadata(width,height)';

/** Шлях папки від «Принти» (як у бібліотеці): «Принти / Formula 1 / …». Порожньо — файл не в «Принтах». */
function bot_printPath_(parentId, cache) {
  var root = bot_printsFolderId_();
  var names = [], id = parentId, guard = 0;
  while (id && guard++ < 12) {
    if (id === root) { names.unshift('Принти'); return names.join(' / '); }
    if (cache[id] === undefined) {
      try { var f = Drive.Files.get(id, { fields: 'id,title,parents(id)', supportsAllDrives: true }); cache[id] = { title: f.title, parent: (f.parents && f.parents[0] && f.parents[0].id) || '' }; }
      catch (e) { cache[id] = null; }
    }
    if (!cache[id]) return '';
    names.unshift(cache[id].title);
    id = cache[id].parent;
  }
  return '';
}

/** Рядки «Бібліотеки принтів»: оновити за «ID файлу» або дописати в кінець (одним setValues на кожен блок). */
function bot_printsUpsert_(rows) {
  if (!rows.length) return 0;
  var sh = bot_printsSheet_();
  var idCol = BOT_PRINTS_COLS.indexOf('ID файлу');
  var last = sh.getLastRow();
  var ids = last > 1 ? sh.getRange(2, idCol + 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  var add = [];
  rows.forEach(function (row) {
    var at = ids.indexOf(String(row[idCol]));
    if (at >= 0) sh.getRange(at + 2, 1, 1, BOT_PRINTS_COLS.length).setValues([row]);
    else add.push(row);
  });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, BOT_PRINTS_COLS.length).setValues(add);
  return rows.length;
}

/** Рядок бібліотеки → формат хаба. */
function bot_hubRowFrom_(row) {
  var c = function (n) { return row[BOT_PRINTS_COLS.indexOf(n)]; };
  return { id: c('ID файлу'), name: c('Назва файлу'), folder: c('Папка'), width: c('Ширина, px'), height: c('Висота, px'), size_mb: c('Розмір, МБ') };
}

/** Щохвилини з bot_dispatchTick: файли, які люди додали в хабі. */
function bot_hubUploadsTick_() {
  if (!bot_hubEnabled_()) return 0;
  var list = bot_hub('get', '/api/uploads').uploads || [];
  if (!list.length) return 0;
  var cache = {}, n = 0, started = Date.now();
  list.forEach(function (u) {
    if (Date.now() - started > 120000) return;                                   // решту — наступної хвилини
    try {
      var file;
      if (u.kind === 'file') {
        var data = bot_hub('get', '/api/uploads/' + u.id + '/file').data;
        var folder = DriveApp.getFolderById(bot_setting('HUB_UPLOAD_FOLDER_ID', BOT_UPL_DEFAULT_FOLDER));
        var created = folder.createFile(Utilities.newBlob(Utilities.base64Decode(data), 'image/png', u.name));
        file = Drive.Files.get(created.getId(), { fields: BOT_DRIVE_FIELDS, supportsAllDrives: true });
      } else {
        file = Drive.Files.get(u.drive_id, { fields: BOT_DRIVE_FIELDS, supportsAllDrives: true });
        if (!bot_isPrintFile(file)) throw new Error('це не PNG/TIF: ' + file.title);
      }
      if (!file.imageMediaMetadata && u.width) file.imageMediaMetadata = { width: u.width, height: u.height };   // Диск рахує розмір не одразу
      var parent = file.parents && file.parents[0] && file.parents[0].id;
      var row = bot_printRow(file, (parent && bot_printPath_(parent, cache)) || 'Поза «Принтами»');
      bot_printsUpsert_([row]);
      bot_hub('post', '/api/uploads/' + u.id + '/done', { row: bot_hubRowFrom_(row) });
      bot_log('ІНФО', 'Принт-хаб: файл додано', file.title + ' · ' + file.id);
      n++;
    } catch (e) {
      bot_log('УВАГА', 'Принт-хаб: файл не додано', (u.name || u.drive_id) + ' · ' + e.message);
      try { bot_hub('post', '/api/uploads/' + u.id + '/done', { error: e.message }); } catch (e2) { /* хаб недоступний — спробуємо наступної хвилини */ }
    }
  });
  return n;
}

/**
 * Лише нові/змінені файли в «Принтах» з минулого разу. Повертає кількість файлів.
 * Без повного обходу: Drive шукає за датою зміни по всьому Диску, ми лишаємо файли з папки «Принти».
 */
function bot_indexPrintsDelta() {
  var sinceRaw = bot_prop(BOT_DELTA_PROP_SINCE);
  var since = sinceRaw ? new Date(sinceRaw) : new Date(Date.now() - 2 * 864e5);
  var startedAt = new Date();
  var q = "modifiedDate > '" + since.toISOString() + "' and trashed = false and (mimeType = 'image/png' or mimeType = 'image/tiff')";
  var token = '', rows = [], cache = {}, guard = 0;
  do {
    var resp = Drive.Files.list({ q: q, maxResults: 500, pageToken: token || undefined, supportsAllDrives: true, includeItemsFromAllDrives: true,
      fields: 'nextPageToken,items(' + BOT_DRIVE_FIELDS + ')' });
    (resp.items || []).forEach(function (f) {
      var parent = f.parents && f.parents[0] && f.parents[0].id;
      var path = parent ? bot_printPath_(parent, cache) : '';
      if (path) rows.push(bot_printRow(f, path));
    });
    token = resp.nextPageToken || '';
  } while (token && ++guard < 20);
  bot_printsUpsert_(rows);
  if (rows.length && bot_hubEnabled_()) {
    var hubRows = rows.map(bot_hubRowFrom_);
    for (var i = 0; i < hubRows.length; i += BOT_HUB_CHUNK) bot_hub('post', '/api/library-add', { rows: hubRows.slice(i, i + BOT_HUB_CHUNK) });
  }
  bot_setProp(BOT_DELTA_PROP_SINCE, new Date(startedAt.getTime() - 5 * 60000).toISOString());   // 5 хв запасу: Диск індексує не миттєво
  if (rows.length) bot_log('ІНФО', 'бібліотека принтів: нові файли', rows.length + ' файлів з ' + Utilities.formatDate(since, 'Europe/Kyiv', 'dd.MM.yyyy HH:mm'));
  return rows.length;
}

/**
 * Кожні 15 хвилин (з bot_poll). Раніше — раз на добу о 03:00, і файли, які Юрій кидав на Диск увечері,
 * доходили в хаб лише наступного ранку (NY-LEC16, H-44, 18.12). Пошук за датою зміни — один швидкий запит.
 */
var BOT_DELTA_EVERY_MS = 15 * 60000;
function bot_indexPrintsDeltaTick() {
  var now = Date.now();
  var last = Number(bot_prop(BOT_DELTA_PROP_DAY)) || 0;
  if (now - last < BOT_DELTA_EVERY_MS || bot_prop(BOT_PRINTS_PROP_STATE)) return;   // не під час повного оновлення
  bot_setProp(BOT_DELTA_PROP_DAY, String(now));
  try { bot_indexPrintsDelta(); } catch (e) { bot_log('УВАГА', 'бібліотека принтів: нові файли не оновлено', e.message); }
}

function bot_menuIndexPrintsDelta() {
  try { bot_alert_('Готово', 'Нових або змінених файлів: ' + bot_indexPrintsDelta() + '. Вони вже в «' + BOT_PRINTS_SHEET + '»' + (bot_hubEnabled_() ? ' і в Принт-хабі.' : '.')); }
  catch (e) { bot_alert_('Не вийшло', e.message); }
}

/**
 * PrintLibrary.gs — індекс друкових файлів з папки Google Диска «Принти».
 *
 * Меню «🤖 Бот» → «Оновити бібліотеку принтів» обходить папку (з підпапками) і пише аркуш
 * «Бібліотека принтів»: один рядок = один PNG/TIF з кодом MONOCLO-####, кольором фарби W/B,
 * розміром у пікселях і тим, на яку ширину друку його вистачає. Це перший крок автоподачі:
 * далі товари Shopify прив'язуються до кодів з цього аркуша.
 *
 * Тільки читає Диск, нічого не перейменовує і не переносить.
 * Великі папки обходяться частинами: якщо 5 хвилин мало, бот продовжить сам через хвилину.
 */

var BOT_PRINTS_SHEET = 'Бібліотека принтів';
var BOT_PRINTS_COLS = ['Код', 'Назва принта', 'Фарба', 'Тип файлу', 'Ширина, px', 'Висота, px',
  'DPI на 29 см', 'DPI на 11 см', 'Розмір, МБ', 'Папка', 'Змінено', 'ID файлу', 'Посилання', 'Назва файлу'];
var BOT_PRINTS_PROP_STATE = 'PRINTS_INDEX_STATE';
var BOT_PRINTS_DEFAULT_FOLDER = '1TYu6jkW0B1UGZSmZp7wa78KPFI6eV3B2';
var BOT_PRINTS_MIN_DPI = 300;                                      // стандарт друку (Юрій, 15.12); можна змінити в «Налаштуваннях»: PRINT_MIN_DPI
var BOT_PRINTS_BUDGET_MS = 5 * 60 * 1000;

// ---------- чисті функції (перевіряються тестами в Node) ----------

/**
 * Розбирає назву файлу з папки «Принти».
 * «MONOCLO-2962 - Max Lovelovich - W.png» → {code:'MONOCLO-2962', name:'Max Lovelovich', ink:'W', ext:'png'}
 * Фарба: W = біла (для чорних / темних речей), B = чорна (для білих / світлих), '' = не вказано.
 */
function bot_parsePrintFileName(fileName) {
  var s = bot_trim(fileName);
  var ext = '';
  var m = s.match(/\.([a-z0-9]{2,4})$/i);
  if (m) { ext = m[1].toLowerCase(); s = s.slice(0, -m[0].length); }
  if (/\.png$/i.test(s)) s = s.slice(0, -4);                     // «… .png.png»
  var code = '';
  var cm = s.match(/MONOCLO-(\d{1,6})/i);
  if (cm) { code = 'MONOCLO-' + cm[1]; s = s.replace(cm[0], ' '); }
  s = s.replace(/^\s*Копія\s*/i, ' ');
  s = s.replace(/Копія\s*["«]([^"»]*)["»]/i, '$1').replace(/\.png$/i, '');
  s = s.replace(/\s*\(\d+\)\s*$/, '');                             // «(1)» від повторного завантаження
  var ink = '';
  var patterns = [
    [/[\s_\-]*\((w|white)\)\s*$/i, 'W'], [/[\s_\-]*\((b|black)\)\s*$/i, 'B'],
    [/[\s_\-]+(w|white)\s*$/i, 'W'], [/[\s_\-]+(b|black|bl)\s*$/i, 'B'],
    [/\(w\)/i, 'W'], [/\(b\)/i, 'B']
  ];
  for (var i = 0; i < patterns.length; i++) {
    if (patterns[i][0].test(s)) { ink = patterns[i][1]; s = s.replace(patterns[i][0], ' '); break; }
  }
  s = s.replace(/^[\s\-–_]+|[\s\-–_]+$/g, '').replace(/\s{2,}/g, ' ');
  return { code: code, name: s, ink: ink, ext: ext };
}

/** Скільки точок на дюйм вийде, якщо файл шириною widthPx надрукувати на widthCm сантиметрів. */
function bot_printDpi(widthPx, widthCm) {
  var w = Number(widthPx), cm = Number(widthCm);
  if (!(w > 0) || !(cm > 0)) return '';
  return Math.round(w / (cm / 2.54));
}

/** Чи підходить файл для друку на widthCm: не менше minDpi (за замовчуванням 300). */
function bot_printFits(widthPx, widthCm, minDpi) {
  var d = bot_printDpi(widthPx, widthCm);
  return d !== '' && d >= (Number(minDpi) > 0 ? Number(minDpi) : BOT_PRINTS_MIN_DPI);
}

/** Рядок аркуша з даних файлу Диска (поля Drive API v2). */
function bot_printRow(file, folderPath) {
  var p = bot_parsePrintFileName(file.title);
  var meta = file.imageMediaMetadata || {};
  var w = meta.width || '', h = meta.height || '';
  var mb = file.fileSize ? Math.round(Number(file.fileSize) / 1048576 * 10) / 10 : '';
  return [p.code, p.name, p.ink, p.ext, w, h, bot_printDpi(w, 29), bot_printDpi(w, 11), mb,
    folderPath, file.modifiedDate ? String(file.modifiedDate).slice(0, 10) : '', file.id,
    file.alternateLink || ('https://drive.google.com/file/d/' + file.id + '/view'), file.title];
}

/** Друкові файли: PNG і TIF. PSD, JPG-візуали та інше пропускаємо. */
function bot_isPrintFile(file) {
  var mt = String(file.mimeType || '');
  return mt === 'image/png' || mt === 'image/tiff';
}

// ---------- обхід Диска ----------

function bot_printsFolderId_() { return bot_setting('PRINTS_FOLDER_ID', BOT_PRINTS_DEFAULT_FOLDER); }

function bot_printsSheet_() {
  var sh = bot_sheet(BOT_PRINTS_SHEET, true);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, BOT_PRINTS_COLS.length).setValues([BOT_PRINTS_COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Один крок обходу. Стан (черга папок, поточна сторінка) — у Script Properties. Повертає true, коли все пройдено. */
function bot_indexPrintsStep() {
  var started = Date.now();
  var raw = bot_prop(BOT_PRINTS_PROP_STATE);
  var st = raw ? JSON.parse(raw) : null;
  var sh = bot_printsSheet_();
  if (!st) {
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, BOT_PRINTS_COLS.length).clearContent();
    st = { queue: [{ id: bot_printsFolderId_(), path: 'Принти' }], token: '', rows: 0, folders: 0, startedAt: new Date().toISOString() };
  }
  while (st.queue.length) {
    if (Date.now() - started > BOT_PRINTS_BUDGET_MS) { bot_setProp(BOT_PRINTS_PROP_STATE, JSON.stringify(st)); return false; }
    var cur = st.queue[0];
    var resp = Drive.Files.list({
      q: "'" + cur.id + "' in parents and trashed = false",
      maxResults: 500,
      pageToken: st.token || undefined,
      supportsAllDrives: true, includeItemsFromAllDrives: true,
      fields: 'nextPageToken,items(id,title,mimeType,fileSize,modifiedDate,alternateLink,imageMediaMetadata(width,height))'
    });
    var out = [];
    (resp.items || []).forEach(function (f) {
      if (f.mimeType === 'application/vnd.google-apps.folder') st.queue.push({ id: f.id, path: cur.path + ' / ' + f.title });
      else if (bot_isPrintFile(f)) out.push(bot_printRow(f, cur.path));
    });
    if (out.length) {
      sh.getRange(sh.getLastRow() + 1, 1, out.length, BOT_PRINTS_COLS.length).setValues(out);
      st.rows += out.length;
    }
    if (resp.nextPageToken) { st.token = resp.nextPageToken; } else { st.queue.shift(); st.token = ''; st.folders++; }
  }
  bot_delProp(BOT_PRINTS_PROP_STATE);
  bot_log('ІНФО', 'бібліотека принтів оновлена', st.rows + ' файлів у ' + st.folders + ' папках');
  if (bot_hubEnabled_()) ScriptApp.newTrigger('bot_hubPushLibraryTrigger').timeBased().after(60 * 1000).create();   // свіжий індекс → у Принт-хаб
  return true;
}

/** Запуск з тригера-продовження. */
function bot_indexPrintsContinue() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'bot_indexPrintsContinue') ScriptApp.deleteTrigger(t); });
  var done = bot_indexPrintsStep();
  if (!done) ScriptApp.newTrigger('bot_indexPrintsContinue').timeBased().after(60 * 1000).create();
}

function bot_menuIndexPrints() {
  // повне оновлення лише після підтвердження (Юрій, 16.12): зазвичай досить «лише нові файли»
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Повне оновлення бібліотеки', 'Бот пройде всю папку «Принти» заново (~8 000 файлів, близько 20 хвилин). Зазвичай досить «Оновити бібліотеку: лише нові файли». Продовжити повне оновлення?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  try {
    if (bot_prop(BOT_PRINTS_PROP_STATE)) bot_delProp(BOT_PRINTS_PROP_STATE);       // ручний запуск = з нуля
    var done = bot_indexPrintsStep();
    if (!done) {
      ScriptApp.newTrigger('bot_indexPrintsContinue').timeBased().after(60 * 1000).create();
      bot_alert_('Працюю', 'Файлів багато, бот продовжить сам у фоні. Результат з\'являтиметься в аркуші «' + BOT_PRINTS_SHEET + '», підсумок буде в «Лозі».');
    } else {
      bot_alert_('Готово', 'Аркуш «' + BOT_PRINTS_SHEET + '» оновлено: ' + (bot_sheet(BOT_PRINTS_SHEET).getLastRow() - 1) + ' файлів.');
    }
  } catch (e) { bot_alert_('Не вийшло', e.message); }
}

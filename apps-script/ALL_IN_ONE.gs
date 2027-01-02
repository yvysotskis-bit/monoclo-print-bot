/* ALL_IN_ONE.gs — згенеровано командою `node build.js` з окремих файлів. Не редагуйте вручну. */

// ======================= Config.gs =======================
/**
 * Config.gs — константи, назви аркушів і колонок, налаштування за замовчуванням.
 * Тут НЕМАЄ викликів Google (щоб файл можна було перевірити в Node).
 * Токени (Telegram, Нова пошта) тут і в таблиці НЕ зберігаються — лише в Script Properties.
 */

var BOT_TZ = 'Europe/Kyiv';

// ---- Назви аркушів ----
var BOT_SHEETS = {
  summary: 'Підсумки',
  orders: 'Замовлення',
  payments: 'Оплати',
  price: 'Прайс',
  lists: 'Довідники',
  recon: 'Звірки',
  reconDetails: 'Звірки_деталі',
  monthly: 'Місячні звіти',
  settings: 'Налаштування',
  log: 'Лог'
};

// ---- Аркуш «Замовлення»: внутрішній ключ → заголовок (колонки шукаємо за заголовком) ----
var BOT_ORDER_COLS = [
  ['no', '№ замовлення'],
  ['date', 'Дата замовлення'],
  ['print', 'Принт'],
  ['type', 'Тип речі'],
  ['color', 'Колір'],
  ['size', 'Розмір'],
  ['placement', 'Розміщення принту'],
  ['prints', 'Принтів'],
  ['ttn', 'ТТН'],
  ['ttnDate', 'Дата створення ТТН'],
  ['stage', 'Етап доставки'],
  ['npStatus', 'Статус НП'],
  ['cost', 'Собівартість, грн'],
  ['status', 'Статус замовлення'],
  ['paid', 'Оплата'],
  ['paidDate', 'Дата оплати'],
  ['recon', 'Звірка'],
  ['note', 'Примітка'],
  ['msgId', 'msg_id'],
  ['handoff', 'Дата передачі НП'],
  ['arrived', 'Прибуло у відділення']   // службова (прихована): коли посилка вперше з'явилась «На відділенні»
];

var BOT_PAY_COLS = [
  ['no', '№ оплати'],
  ['date', 'Дата оплати'],
  ['sum', 'Сума оплати'],
  ['bank', 'Спосіб / банк'],
  ['receipt', '№ квитанції'],
  ['accum', 'Накопичено оплат'],
  ['cost', 'Собівартість'],
  ['balance', 'Залишок боргу'],
  ['recon', 'Звірка']
];

var BOT_RECON_COLS = [
  ['id', 'ID'],
  ['date', 'Дата'],
  ['fileLink', 'Файл'],
  ['hash', 'Хеш'],
  ['ttnCount', 'ТТН у файлі'],
  ['fileSum', 'Сума файлу'],
  ['toPay', 'До оплати'],
  ['diff', 'Різниця, грн'],
  ['confirmedSum', 'Підтверджена сума'],
  ['status', 'Статус'],
  ['confirmedAt', 'Час підтвердження'],
  ['rowsCount', 'Рядків'],
  ['confirmedBy', 'Хто підтвердив'],
  ['fileName', 'Назва файлу'],
  ['summaryMsg', 'Повідомлення зведення'],
  ['fileData', 'Дані файлу']
];

var BOT_DETAIL_COLS = [
  ['recon', 'ID звірки'],
  ['ttn', 'ТТН'],
  ['orders', '№ замовлень'],
  ['items', 'Речі'],
  ['fileSum', 'Сума файлу'],
  ['tableSum', 'Сума таблиці'],
  ['diff', 'Різниця'],
  ['fileStatus', 'Статус з файлу'],
  ['category', 'Категорія'],
  ['decision', 'Рішення']
];

var BOT_MONTHLY_COLS = [
  'Місяць', 'Речей', 'Футболок', 'Худі фліс', 'Худі не утеплене', 'Собівартість', 'Оплачено',
  'Борг на кінець', 'Відмов', 'Відмов, грн', '% відмов', 'Середній термін, дн', '% за ≤1 день'
];

var BOT_PRICE_COLS = ['Тип речі', 'Собівартість, грн', 'Діє з', 'Примітка'];

// ---- Довідники (значення списків) ----
var BOT_TYPES = ['Футболка', 'Худі фліс', 'Худі не утеплене'];
var BOT_COLORS = ['Чорний', 'Білий', 'Сірий', 'Графітовий', 'Хакі', 'Помаранчевий', 'М\'ятний', 'Мультиколір'];
var BOT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
var BOT_PLACEMENTS = ['Позаду', 'Спереду', 'Спереду і позаду', 'Як на візуалі'];
var BOT_STAGES = ['Немає ТТН', 'Не передана', 'В дорозі', 'На відділенні', 'Отримано', 'Відмова', 'Повернення'];
var BOT_ORDER_STATUSES = ['В роботі', 'Скасовано', 'Переробка', 'Брак'];
var BOT_PAID_VALUES = ['Не оплачено', 'Оплачено', 'Спірна'];

// Кінцеві етапи: такі рядки НП більше не оновлює
var BOT_FINAL_STAGES = ['Отримано', 'Повернення'];

// ---- Початковий прайс ----
var BOT_DEFAULT_PRICES = [
  ['Футболка', 420, '01.01.2026', ''],
  ['Худі фліс', 740, '01.01.2026', ''],
  ['Худі не утеплене', 740, '01.01.2026', ''],
  ['Стікерпак', 0, '01.01.2026', 'свій товар: постачаємо виробництву самі']
];

// Типи без розміру й кольору (їх відсутність не вважається проблемою замовлення)
var BOT_NO_SIZE_COLOR_TYPES = ['Стікерпак', 'Бананка', 'Сумка-месенджер', 'Шкарпетки новорічні'];
// Типи без розміру, але з кольором
var BOT_NO_SIZE_TYPES = ['Шкарпетки короткі', 'Шкарпетки високі', 'Листівка'];

// ---- Налаштування (аркуш «Налаштування»): [параметр, значення за замовчуванням, пояснення] ----
var BOT_DEFAULT_SETTINGS = [
  ['OWNER_IDS', '', 'ID власників у Telegram (через кому). Заповнюється, коли власник напише боту /start'],
  ['VIEWER_IDS', '', 'ID Telegram тих, хто лише отримує технічні повідомлення й звіти (через кому); команд і кнопок вони не мають'],
  ['GROUP_CHAT_ID', '', 'ID групи з виробництвом (ставиться командою /bind)'],
  ['ORDERS_THREAD_ID', '', 'ID гілки «Замовлення на клієнта» (/bind orders)'],
  ['REPORT_THREAD_ID', '', 'ID гілки «Реєстри» (/bind report)'],
  ['REPORT_TIME', '09:00', 'Час ранкового звіту (за Києвом)'],
  ['REPORT_DAYS', 'Пн,Вт,Ср,Чт,Пт,Сб', 'Дні тижня ранкового звіту'],
  ['REPORT_WARN_DAYS', '4', 'У ранковий звіт потрапляють лише ТТН, не передані ця кількість днів і більше'],
  ['STORAGE_WARN_DAYS', '4', 'Скільки днів посилка чекає на відділенні, щоб потрапити у звіт власнику'],
  ['NP_SENDER_PHONE', '', 'Телефон відправника (необов\'язково): тоді НП повертає ім\'я і телефон отримувача'],
  ['BACKUP', 'так', 'Щотижнева резервна копія таблиці на Диск (папка «Монокло — бекапи», зберігається 8 останніх): так / ні'],
  ['BACKUP_FOLDER_ID', '', 'ID папки з резервними копіями (створюється автоматично)'],
  ['WATCHDOG_MINUTES', '15', 'Через скільки хвилин мовчання бота (не опитує Telegram) надіслати попередження власнику; 0 — вимкнути'],
  ['NET_WARN', '16000', 'Після скількох запитів в інтернет за добу попередити власника (Google дозволяє 20 000); 0 — не попереджати'],
  ['MANUAL_ASK', 'так', 'Питати, хто друкує замовлення, подані вручну (Саша / Валера / склад); «ні» — не питати'],
  ['VALERA_PRICES', 'Футболка:380; Худі не утеплене:785; Худі фліс:800', 'Ціни Валери для аркуша «Ручна подача»'],
  ['MONTHLY_REPORT', 'так', 'Місячний звіт 1-го числа: так / ні'],
  ['REACTIONS', 'так', 'Ставити реакцію 👌 на прийняте замовлення: так / ні'],
  ['ARCHIVE_FOLDER_ID', '', 'ID папки Google Диска з файлами виробництва (створюється автоматично)'],
  ['PRINTS_FOLDER_ID', '1TYu6jkW0B1UGZSmZp7wa78KPFI6eV3B2', 'ID папки Google Диска «Принти» з друковими файлами (для аркуша «Бібліотека принтів»)'],
  ['HUB_UPLOAD_FOLDER_ID', '1oPofEu3EM5sGsxsHq0L0SzRbkHSDNMrD', 'ID папки Диска, куди бот кладе PNG, завантажені через Принт-хаб'],
  ['PRINT_MIN_DPI', '300', 'Стандарт якості друкового файлу, dpi (для аркуша «Бібліотека принтів»; автоподачу не зупиняє)'],
  ['DISPATCH_MODE', 'вимкнено', 'Автоподача на друк: вимкнено / тест (лише власнику в особисті) / робочий (у групу виробництва)'],
  ['DISPATCH_READY_STATUS', 'Готово до друку', 'Статус KeyCRM, який ставить менеджер, щоб бот подав замовлення на друк'],
  ['DISPATCH_DONE_STATUS_ID', '44', 'ID статусу KeyCRM «Передано на друк», який бот ставить після подачі'],
  ['DISPATCH_AUTO_SOURCES', '212,216', 'Джерела KeyCRM, оплачені замовлення з яких (з ТТН) подаються без менеджера: 212 сайт, 216 швидке замовлення'],
  ['DISPATCH_SINCE', '', 'Оплачені замовлення, створені раніше цього часу, автоматично не подаються (ставиться при першому вмиканні)'],
  ['DISPATCH_PREPAID_SINCE', '', 'Замовлення з передоплатою і ТТН, створені після цього часу, бот подає сам (порожньо — вимкнено)'],
  ['DISPATCH_PREPAID_SOURCES', '212,216,198', 'Джерела KeyCRM для подачі з передоплатою: 212 сайт, 216 швидке замовлення, 198 Instagram Monoclo'],
  ['DISPATCH_HOURS', '08:00-21:00', 'Години, коли бот подає замовлення (за Києвом)'],
  ['DISPATCH_IND', 'так', 'Індивідуальні замовлення (оплачені, з ТТН): бот передає їх у Принт-хаб, той шукає файли дизайнера за картинкою: так / ні'],
  ['IND_CHAT_ID', '', 'ID групи з гілкою «Індивідуалки | Файли» (/bind ind)'],
  ['IND_THREAD_ID', '', 'ID гілки «Індивідуалки | Файли» (/bind ind)']
];

// ---- Ключі Script Properties ----
var BOT_PROP = {
  TG_TOKEN: 'TG_TOKEN',
  NP_KEY: 'NP_API_KEY',
  OFFSET: 'UPDATE_OFFSET',
  LAST_REPORT_DATE: 'LAST_REPORT_DATE',
  LAST_PRE_REFRESH: 'LAST_PRE_REFRESH_DATE',
  LAST_MONTH_REPORT: 'LAST_MONTH_REPORT',
  LAST_POLL_TS: 'LAST_POLL_TS',
  POLL_LOCK_TS: 'POLL_LOCK_TS',
  LAST_NP_TS: 'LAST_NP_UPDATE_TS',
  LAST_NP_FULL: 'LAST_NP_FULL_TS',
  PENDING_DELETE: 'PENDING_DELETE',
  PENDING_INPUT: 'PENDING_INPUT',
  ENABLED: 'BOT_ENABLED',
  BOT_USERNAME: 'BOT_USERNAME',
  IMPORT_NP_QUEUE: 'IMPORT_NP_QUEUE',
  LAST_BACKUP_TS: 'LAST_BACKUP_TS',
  WATCHDOG_ALERT: 'WATCHDOG_ALERT'
};

var BOT_ALLOWED_UPDATES = ['message', 'edited_message', 'callback_query', 'my_chat_member'];

var BOT_COLOR_YELLOW = '#fff2cc';

var BOT_DAYS_UA = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
var BOT_WEEKDAYS_UA_FULL = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', "п'ятниця", 'субота'];
var BOT_MONTHS_UA = ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];


// ======================= Core.gs =======================
/**
 * Core.gs — чиста логіка БЕЗ викликів Google API (її перевіряють тести в Node, див. tests/).
 * Дати, форматування, нормалізація ТТН / розмірів / типу / кольору, розбір підпису замовлення,
 * прайс, розбір файлу виробництва, правила імпорту.
 */

// =====================================================================
// Дати (Київ). Рахуємо вручну, без Intl і без залежності від поясу сервера.
// =====================================================================

function bot_lastSundayUtcMs_(year, month0) {
  var last = new Date(Date.UTC(year, month0 + 1, 0, 1, 0, 0));
  return last.getTime() - last.getUTCDay() * 86400000;
}

/** Зсув Києва відносно UTC, хвилини: 180 влітку (EEST), 120 взимку (EET). */
function bot_kyivOffsetMin(date) {
  var t = date.getTime();
  var y = new Date(t).getUTCFullYear();
  return (t >= bot_lastSundayUtcMs_(y, 2) && t < bot_lastSundayUtcMs_(y, 9)) ? 180 : 120;
}

function bot_kyivParts(date) {
  var d = new Date(date.getTime() + bot_kyivOffsetMin(date) * 60000);
  return {
    y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
    h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(), dow: d.getUTCDay()
  };
}

function bot_pad2(n) { return (n < 10 ? '0' : '') + n; }

function bot_dayKey(date) {
  var p = bot_kyivParts(date);
  return p.y + '-' + bot_pad2(p.m) + '-' + bot_pad2(p.d);
}

function bot_monthKey(date) {
  var p = bot_kyivParts(date);
  return p.y + '-' + bot_pad2(p.m);
}

/** Номер дня (Київ) — для різниці в календарних днях. */
function bot_dayNum(date) {
  var p = bot_kyivParts(date);
  return Math.round(Date.UTC(p.y, p.m - 1, p.d) / 86400000);
}

function bot_daysBetween(from, to) { return bot_dayNum(to) - bot_dayNum(from); }

/** Дата «північ за Києвом» незалежно від поясу сервера. */
function bot_makeDate(y, m, d) {
  var t0 = Date.UTC(y, m - 1, d);
  var off = bot_kyivOffsetMin(new Date(t0 - 3 * 3600000));
  return new Date(t0 - off * 60000);
}

function bot_fmtDate(date) {
  if (!bot_isDate(date)) return '';
  var p = bot_kyivParts(date);
  return bot_pad2(p.d) + '.' + bot_pad2(p.m) + '.' + p.y;
}

function bot_fmtDM(date) {
  if (!bot_isDate(date)) return '';
  var p = bot_kyivParts(date);
  return bot_pad2(p.d) + '.' + bot_pad2(p.m);
}

function bot_fmtTime(date) {
  var p = bot_kyivParts(date);
  return bot_pad2(p.h) + ':' + bot_pad2(p.mi);
}

function bot_fmtDateTime(date) {
  if (!bot_isDate(date)) return '';
  return bot_fmtDM(date) + ' ' + bot_fmtTime(date);
}

function bot_isDate(v) {
  return Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime());
}

/** Приймає Date, «ДД.ММ.РРРР», «РРРР-ММ-ДД», «ДД-ММ-РРРР [гг:хх:сс]». Повертає Date або null. */
function bot_parseDate(v) {
  if (bot_isDate(v)) return v;
  if (v === null || v === undefined || v === '') return null;
  var s = String(v).trim();
  var m = s.match(/^(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  var y, mo, d, h = 0, mi = 0, sec = 0;
  if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; h = +(m[4] || 0); mi = +(m[5] || 0); sec = +(m[6] || 0); }
  else {
    m = s.match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (!m) return null;
    y = +m[1]; mo = +m[2]; d = +m[3]; h = +(m[4] || 0); mi = +(m[5] || 0); sec = +(m[6] || 0);
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  var base = bot_makeDate(y, mo, d);
  return new Date(base.getTime() + ((h * 60 + mi) * 60 + sec) * 1000);
}

// =====================================================================
// Числа, гроші, текст
// =====================================================================

function bot_toNumber(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (v === null || v === undefined) return null;
  var s = String(v).replace(/[\s ]/g, '').replace(/грн\.?/i, '').replace(',', '.');
  if (s === '' || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  return parseFloat(s);
}

function bot_round2(n) { return Math.round(n * 100) / 100; }

/** 43240 → «43 240»; 1160.5 → «1 160,50». */
function bot_fmtNum(n) {
  n = bot_round2(n);
  var neg = n < 0;
  var s = Math.abs(n).toFixed(Number.isInteger(n) ? 0 : 2).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + s.join(',');
}

function bot_fmtMoney(n) { return bot_fmtNum(n) + ' грн'; }

/** +320 грн / −420 грн / 0 грн */
function bot_fmtSigned(n) {
  n = bot_round2(n);
  if (n === 0) return '0 грн';
  return (n > 0 ? '+' : '−') + bot_fmtNum(Math.abs(n)) + ' грн';
}

function bot_esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function bot_code(s) { return '<code>' + bot_esc(s) + '</code>'; }

function bot_trim(s) { return String(s === null || s === undefined ? '' : s).replace(/[ ​]/g, ' ').trim(); }

// =====================================================================
// Нормалізація
// =====================================================================

/** ТТН у рядок цифр: число, текст, «2045 1482 …», «20451482476846.0», «2.0451482476846e13», апостроф. */
function bot_normTtn(v) {
  if (v === null || v === undefined || v === '') return '';
  if (typeof v === 'number') {
    if (!isFinite(v)) return '';
    var r = Math.round(v);
    return (r >= 0 && r < 1e21) ? String(r) : '';                  // звичайне перетворення числа: не залежимо від локалізованого форматування в Apps Script
  }
  var s = String(v).replace(/[\s '’`]/g, '');
  if (/^\d+\.0+$/.test(s)) s = s.replace(/\.0+$/, '');
  else if (/^\d+(\.\d+)?e\+?\d+$/i.test(s)) {
    return bot_normTtn(Number(s));
  }
  return s.replace(/\D/g, '');
}

function bot_isTtn(s) { return /^\d{14}$/.test(s); }

var BOT_CYR_TO_LAT_SIZE_ = { 'М': 'M', 'м': 'M', 'С': 'S', 'с': 'S', 'Х': 'X', 'х': 'X', 'Л': 'L', 'л': 'L' };

/** Розмір → XS S M L XL XXL XXXL. Порожній рядок, якщо не розпізнано. */
function bot_normSize(v) {
  var s = bot_trim(v).replace(/^розмір\s*[:\-]?\s*/i, '').replace(/\s+/g, '');
  if (!s) return '';
  s = s.replace(/[МмСсХхЛл]/g, function (c) { return BOT_CYR_TO_LAT_SIZE_[c]; }).toUpperCase();
  if (s === '2XL') s = 'XXL';
  if (s === '3XL') s = 'XXXL';
  return BOT_SIZES.indexOf(s) >= 0 ? s : '';
}

/** Латинські літери-двійники → кириличні (менеджери іноді пишуть «cіра» з латинською c). */
function bot_deLatin_(s) {
  var map = { a: 'а', c: 'с', e: 'е', i: 'і', k: 'к', m: 'м', o: 'о', p: 'р', x: 'х', y: 'у', h: 'н', t: 'т', b: 'в' };
  return String(s).replace(/[acekimopxyhtb]/g, function (ch) { return map[ch]; });
}

function bot_normColor(text) {
  var raw = bot_trim(text).toLowerCase();
  var t = bot_deLatin_(raw);
  if (/чорн/.test(t)) return 'Чорний';
  if (/біл/.test(t)) return 'Білий';
  if (/хак[іиi]|khaki/.test(raw)) return 'Хакі';
  if (/помаранч|оранж/.test(t)) return 'Помаранчевий';
  if (/м['’ʼ`]?ят/.test(t)) return 'М\'ятний';
  if (/мульти|різнокольор/.test(t)) return 'Мультиколір';
  if (/графіт/.test(t)) return 'Графітовий';
  if (/сір/.test(t)) return 'Сірий';
  return '';
}

/**
 * Тип і колір з рядка на кшталт «Худі чорне без флісу» / «Футболка біла».
 * Повертає {type, color, ambiguous}. ambiguous=true — це худі без уточнення (є/нема фліс).
 */
function bot_parseTypeColor(text) {
  var t = bot_trim(text).toLowerCase();
  if (/[а-яіїєґ]/.test(t)) t = bot_deLatin_(t);            // змішані латиниця + кирилиця → кирилиця
  var raw = bot_trim(text).toLowerCase();
  var res = { type: '', color: bot_normColor(t), ambiguous: false, found: false, hint: '' };
  if (/стік[еи]р\s*-?\s*пак/.test(t)) { res.type = 'Стікерпак'; res.found = true; res.color = ''; return res; }
  if (/листівк|открытк|листівок/.test(t)) { res.type = 'Листівка'; res.found = true; res.color = 'Мультиколір'; return res; }
  if (/бананк/.test(t)) { res.type = 'Бананка'; res.found = true; res.color = ''; return res; }
  if (/сумк|месенджер|мессенджер/.test(t)) { res.type = 'Сумка-месенджер'; res.found = true; res.color = ''; return res; }
  if (/шкарпет/.test(t)) {
    res.found = true;
    if (/новорічн|новорічні/.test(t)) { res.type = 'Шкарпетки новорічні'; res.color = ''; }
    else if (/коротк/.test(t)) res.type = 'Шкарпетки короткі';
    else if (/високі|високи/.test(t)) res.type = 'Шкарпетки високі';
    else if (/син[іїя]|синій|синьо|бордов/.test(t)) { res.type = 'Шкарпетки новорічні'; res.color = ''; }   // базові бувають лише чорні, білі, сірі; сині й бордові — новорічні
    else { res.ambiguous = true; res.hint = 'Шкарпетки: не вказано «короткі», «високі» чи «новорічні»'; }
    return res;
  }
  if (/(зіп|zip)[\s\-]*(худ|hood)/.test(t) || /(зіп|zip)[\s\-]*(худ|hood)/.test(raw)) { res.type = 'Зіп-худі'; res.found = true; return res; }
  if (/футболк/.test(t)) { res.type = /blank|бланк/.test(raw) ? 'Футболка Blank' : 'Футболка'; res.found = true; return res; }
  if (/худі|худи/.test(t)) {
    res.found = true;
    if (/без\s+фліс|не\s*утепл|без\s+утепл/.test(t)) res.type = 'Худі не утеплене';
    else if (/фліс|утепл/.test(t)) res.type = 'Худі фліс';
    else { res.ambiguous = true; res.hint = 'Худі: не вказано «з флісом» чи «без флісу»'; }
  }
  return res;
}

/** Розміщення принту → одне з 4 значень або ''. */
function bot_normPlacement(v) {
  var t = bot_trim(v).toLowerCase();
  if (!t) return '';
  if (/візуал/.test(t)) return 'Як на візуалі';
  var front = /спереду|попереду|перед/.test(t);
  var back = /позаду|ззаду|зад|спин/.test(t);
  if (front && back) return 'Спереду і позаду';
  if (back) return 'Позаду';
  if (front) return 'Спереду';
  return '';
}

/** «ДВА» в назві принта → 2 принти. */
function bot_countPrints(printText) {
  return /(^|[^а-яіїєґ])два(?![а-яіїєґ])/i.test(String(printText || '')) ? 2 : 1;
}

// =====================================================================
// Розбір підпису замовлення з групи (розділ 4.2)
// =====================================================================

var BOT_PREFIX_RE_ = /^[\s❗‼⚠️!]*(терміново[\s:!—\-]*)?/i;

/** Рядок початку замовлення: «1538. Принт …», «1542 Принт …», «❗️ТЕРМІНОВО 1520. Принт …». → {no, rest} | null */
function bot_orderStart_(line) {
  var s = bot_trim(line).replace(BOT_PREFIX_RE_, '');
  // «1538. Принт …» / «1538) …» — будь-який номер; без крапки — лише 3+ цифри і слово «Принт» далі
  // (щоб «2 принти на завтра» з розмови не вважалось замовленням №2)
  var m = s.match(/^(?:(\d{1,6})[.)]\s*|(\d{3,6})\s+(?=принт))(.+)$/i);
  return m ? { no: parseInt(m[1] || m[2], 10), rest: m[3].trim() } : null;
}

/** Непорожні рядки; рядки-«префікси» на кшталт «❗️ТЕРМІНОВО» прибираємо. */
function bot_cleanLines_(text) {
  return String(text || '').split(/\r?\n/).map(bot_trim).filter(function (l) {
    return l !== '' && l.replace(BOT_PREFIX_RE_, '') !== '';
  });
}

function bot_parseOrderSegment_(lines) {
  var st = bot_orderStart_(lines[0]);
  var res = {
    ok: true, no: st.no, print: st.rest, prints: bot_countPrints(st.rest), type: '', typeAmbiguous: false, color: '',
    size: '', placement: '', ttn: '', issues: [], ttnShared: false
  };
  var badTtn = '', extras = [];
  for (var i = 1; i < lines.length; i++) {
    var line = lines[i];
    var digits = line.replace(/[\s ]/g, '').replace(/^(ттн|тт|№)[:\-]?/i, '');

    if (/^\d{8,}$/.test(digits)) {                      // рядок із самих цифр — це ТТН
      if (bot_isTtn(digits)) { if (!res.ttn) res.ttn = digits; } else { badTtn = digits; }
      continue;
    }
    var sz = bot_normSize(line);
    if (sz && !res.size && line.length <= 14) { res.size = sz; continue; }

    var tc = bot_parseTypeColor(line);
    if (tc.found && !res.type && !res.typeAmbiguous) {
      if (tc.ambiguous) { res.typeAmbiguous = true; res.typeHint = tc.hint; } else res.type = tc.type;
      if (tc.color) res.color = tc.color;
      continue;
    }
    var pl = bot_normPlacement(line);
    var strong = /принт|візуал/i.test(line) || /^\s*(спереду|позаду|попереду|ззаду)\s*$/i.test(line);
    if (pl && strong) { if (!res.placement) res.placement = pl; continue; }
    if (!res.color) { var c = bot_normColor(line); if (c && line.length <= 20) { res.color = c; continue; } }
    extras.push(line);                                  // напр. «FC BARCA (PERED) W - ПЕРЕД» — опис принта
  }
  if (!res.type && !res.typeAmbiguous) {                    // «1500. Стікерпак Ландо Норріс», «1707. Бананка базова»: вид речі в назві позиції
    var inName = bot_parseTypeColor(res.print);
    if (inName.found && !inName.ambiguous && (BOT_NO_SIZE_COLOR_TYPES.indexOf(inName.type) >= 0 || BOT_NO_SIZE_TYPES.indexOf(inName.type) >= 0 || inName.type === 'Зіп-худі')) {
      res.type = inName.type; if (!res.color && inName.color) res.color = inName.color;
    }
    else if (inName.found && inName.ambiguous && /Шкарпетки/.test(inName.hint)) { res.typeAmbiguous = true; res.typeHint = inName.hint; }
  }
  if (/^принти?\s*$/i.test(res.print) && extras.length) res.print = res.print + ' ' + extras.join(' / ');

  if (!res.type) {
    res.issues.push({ field: 'type', text: res.typeAmbiguous ? (res.typeHint || 'Худі: не вказано «з флісом» чи «без флісу»') : 'не вказано вид речі (футболка / худі)' });
  }
  var noSz = BOT_NO_SIZE_COLOR_TYPES.indexOf(res.type) >= 0;
  var noSize = noSz || BOT_NO_SIZE_TYPES.indexOf(res.type) >= 0;
  if (!res.color && !noSz) res.issues.push({ field: 'color', text: 'не вказано колір' });
  if (!res.size && !noSize) res.issues.push({ field: 'size', text: 'не вказано розмір' });
  if (!res.ttn) {
    res.issues.push({ field: 'ttn', text: badTtn ? 'ТТН «' + badTtn + '» — не 14 цифр' : 'немає ТТН' });
  }
  return res;
}

/**
 * Розбір повідомлення з групи → МАСИВ замовлень (одне повідомлення може містити кілька замовлень
 * з однією спільною ТТН внизу). Порожній масив — це не замовлення (мовчки ігноруємо).
 */
function bot_parseOrderMessage(text) {
  var lines = bot_cleanLines_(text);
  if (!lines.length || !bot_orderStart_(lines[0])) return [];
  var segs = [], cur = null;
  lines.forEach(function (l) {
    if (bot_orderStart_(l)) { cur = [l]; segs.push(cur); } else if (cur) cur.push(l);
  });
  var out = segs.map(bot_parseOrderSegment_);
  for (var i = out.length - 2; i >= 0; i--) {           // спільна ТТН внизу діє на всі замовлення вище
    if (!out[i].ttn && out[i + 1].ttn) {
      out[i].ttn = out[i + 1].ttn; out[i].ttnShared = true;
      out[i].issues = out[i].issues.filter(function (x) { return x.field !== 'ttn'; });
    }
  }
  return out;
}

/** Перше замовлення з повідомлення (сумісність). */
function bot_parseOrderCaption(text) {
  var list = bot_parseOrderMessage(text);
  if (list.length) return list[0];
  return { ok: false, no: null, print: '', prints: 1, type: '', typeAmbiguous: false, color: '', size: '', placement: '', ttn: '', issues: [] };
}

// =====================================================================
// Прайс (історія цін)
// =====================================================================

/**
 * priceRows: [{type, price, from:Date|null}] ; повертає ціну, що діяла на дату date (або null).
 * Якщо date нема — остання чинна на сьогодні (today).
 */
function bot_priceFor(priceRows, type, date, today) {
  var ref = bot_isDate(date) ? date : (today || new Date());
  var best = null;
  priceRows.forEach(function (r) {
    if (r.type !== type) return;
    var from = r.from;
    if (from && from.getTime() > ref.getTime() + 86399999) return;
    if (!best || ((from ? from.getTime() : 0) >= (best.from ? best.from.getTime() : 0))) best = r;
  });
  return best ? Number(best.price) : null;
}

// Окремий рядок прайсу «Тип (спереду і позаду)» діє для замовлень із принтом і спереду, і позаду
var BOT_PLACEMENT_BOTH_SUFFIX_ = ' (спереду і позаду)';

function bot_isVariantPriceType_(t) {
  var s = String(t || '');
  return s.length > BOT_PLACEMENT_BOTH_SUFFIX_.length && s.slice(-BOT_PLACEMENT_BOTH_SUFFIX_.length) === BOT_PLACEMENT_BOTH_SUFFIX_;
}

/** Ціна для замовлення з урахуванням розміщення принта (за відсутності варіанта — звичайна ціна типу). */
function bot_priceForOrder(priceRows, type, placement, date, today) {
  if (placement === 'Спереду і позаду') {
    var v = bot_priceFor(priceRows, type + BOT_PLACEMENT_BOTH_SUFFIX_, date, today);
    if (v !== null) return v;
  }
  return bot_priceFor(priceRows, type, date, today);
}

/**
 * Що змінить «/reprice Тип»: лише неоплачені рядки «В роботі» цього типу з датою замовлення, без звірки.
 * @return {items:[{row,no,old,neu}], oldSum, newSum, delta, skipped:{noPrice,same,noDate}, truncated}
 */
function bot_planReprice(orders, priceRows, type, today, limit) {
  var items = [], skipped = { noPrice: 0, same: 0, noDate: 0 };
  orders.forEach(function (o) {
    if (o.type !== type || o.status !== 'В роботі' || o.paid === 'Оплачено' || o.paid === 'Спірна' || o.recon) return;
    if (!bot_isDate(o.date)) { skipped.noDate++; return; }
    var np = bot_priceForOrder(priceRows, o.type, o.placement, o.date, today);
    if (np === null) { skipped.noPrice++; return; }
    var old = Number(o.cost) || 0;
    if (Math.abs(np - old) < 0.005) { skipped.same++; return; }
    items.push({ row: o._row, no: o.no, old: old, neu: np });
  });
  var cap = limit || 300, truncated = items.length > cap;
  if (truncated) items = items.slice(0, cap);
  var oldSum = 0, newSum = 0;
  items.forEach(function (i) { oldSum += i.old; newSum += i.neu; });
  return { items: items, oldSum: bot_round2(oldSum), newSum: bot_round2(newSum), delta: bot_round2(newSum - oldSum), skipped: skipped, truncated: truncated };
}

/** Чинні ціни на сьогодні: [{type, price, from}] */
function bot_currentPrices(priceRows, today) {
  var types = [];
  priceRows.forEach(function (r) { if (types.indexOf(r.type) < 0) types.push(r.type); });
  return types.map(function (t) {
    var best = null;
    priceRows.forEach(function (r) {
      if (r.type !== t) return;
      if (r.from && r.from.getTime() > (today || new Date()).getTime() + 86399999) return;
      if (!best || ((r.from ? r.from.getTime() : 0) >= (best.from ? best.from.getTime() : 0))) best = r;
    });
    return best ? { type: t, price: Number(best.price), from: best.from } : null;
  }).filter(Boolean);
}

/** «/price Худі фліс 780 15.11.2026» → {type, price, from} або {error}. */
function bot_parsePriceCommand(arg, knownTypes, today) {
  var m = String(arg || '').trim().match(/^(.+?)\s+(\d+(?:[.,]\d+)?)(?:\s+(\d{1,2}[.\-\/]\d{1,2}[.\-\/]\d{4}))?$/);
  if (!m) return { error: 'Формат: /price Худі фліс 780 15.11.2026 (дата — необов\'язково)' };
  var typeIn = m[1].trim().toLowerCase();
  var type = '';
  var all = knownTypes.slice();
  all.forEach(function (t) { if (t.toLowerCase() === typeIn) type = t; });
  if (!type) type = m[1].trim().replace(/^./, function (c) { return c.toUpperCase(); });
  var from = m[3] ? bot_parseDate(m[3]) : bot_makeDate(bot_kyivParts(today).y, bot_kyivParts(today).m, bot_kyivParts(today).d);
  if (!from) return { error: 'Не розумію дату «' + m[3] + '». Формат: ДД.ММ.РРРР' };
  return { type: type, price: parseFloat(m[2].replace(',', '.')), from: from, isNew: knownTypes.indexOf(type) < 0 };
}

// =====================================================================
// Файл виробництва (розділ 5.1)
// =====================================================================

var BOT_FILE_ALIASES_ = {
  ttn: ['ттн', 'накладна', 'штрих'],
  sum: ['дроп', 'ціна', 'цена', 'сума', 'сумма'],
  status: ['статус'],
  note: ['примітка', 'примечан', 'коментар'],
  chatNo: ['№ з чату', '№ чату', 'номер замовлення']
};

/** Заголовок підходить, якщо містить псевдонім (і в «як є», і з латинськими двійниками, напр. «TTH» → «ттн»). */
function bot_headerHas_(h, alias) {
  return h.indexOf(alias) >= 0 || bot_deLatin_(h).indexOf(alias) >= 0;
}

function bot_findHeader_(headers, aliases) {
  for (var a = 0; a < aliases.length; a++) {
    for (var i = 0; i < headers.length; i++) {
      if (bot_headerHas_(headers[i], aliases[a])) return i;
    }
  }
  return -1;
}

/**
 * values — двовимірний масив з аркуша файлу.
 * @return {error} або {rows:[{ttn, price, status, note, refusal, chatNo, line}], skipped:[...]}
 */
function bot_parseProductionFile(values) {
  var headerIdx = -1, cols = null, headersRaw = [];
  for (var r = 0; r < Math.min(values.length, 15); r++) {
    var hdr = (values[r] || []).map(function (c) { return bot_trim(c).toLowerCase(); });
    if (bot_findHeader_(hdr, BOT_FILE_ALIASES_.ttn) >= 0 && bot_findHeader_(hdr, BOT_FILE_ALIASES_.sum) >= 0) {
      headerIdx = r; headersRaw = (values[r] || []).map(bot_trim);
      cols = {};
      Object.keys(BOT_FILE_ALIASES_).forEach(function (k) { cols[k] = bot_findHeader_(hdr, BOT_FILE_ALIASES_[k]); });
      break;
    }
  }
  if (headerIdx < 0) {
    var first = (values[0] || []).map(bot_trim).filter(Boolean).join(' | ');
    var h0 = (values[0] || []).map(function (c) { return bot_trim(c).toLowerCase(); });
    var what = bot_findHeader_(h0, BOT_FILE_ALIASES_.ttn) < 0 ? 'ТТН' : 'суму (ціну)';
    return { error: 'Не знайшов колонку ' + what + '. Заголовки файлу: ' + (first || '(порожньо)') };
  }
  var warnings = [];
  var sumCandidates = [];
  headersRaw.forEach(function (h, idx) {
    var low = bot_trim(h).toLowerCase();
    if (BOT_FILE_ALIASES_.sum.some(function (al) { return bot_headerHas_(low, al); })) sumCandidates.push(idx);
  });
  if (sumCandidates.length > 1) {
    warnings.push('У файлі кілька колонок із сумою/ціною (' + sumCandidates.map(function (i) { return '«' + headersRaw[i] + '»'; }).join(', ') +
      '). Використано «' + headersRaw[cols.sum] + '» — перевірте, що це ціна виробництва.');
  }
  var rows = [], skipped = [];
  for (var i = headerIdx + 1; i < values.length; i++) {
    var row = values[i] || [];
    var rawT = row[cols.ttn];
    var ttn = bot_normTtn(rawT);
    var price = bot_toNumber(row[cols.sum]);
    if (!ttn && price === null) continue;                 // порожній рядок або рядок підсумку без ТТН
    if (!ttn) { if (bot_trim(rawT)) skipped.push({ line: i + 1, reason: 'ТТН «' + bot_trim(rawT) + '» не схожа на номер' }); continue; }
    if (price === null) { skipped.push({ line: i + 1, ttn: ttn, reason: 'немає суми' }); continue; }
    var status = cols.status >= 0 ? bot_trim(row[cols.status]) : '';
    rows.push({
      ttn: ttn, price: price, status: status,
      note: cols.note >= 0 ? bot_trim(row[cols.note]) : '',
      refusal: /отказ|відмов/i.test(status),
      chatNo: cols.chatNo >= 0 ? (bot_toNumber(row[cols.chatNo]) || null) : null,
      line: i + 1
    });
  }
  return { rows: rows, skipped: skipped, headers: headersRaw, warnings: warnings };
}

// =====================================================================
// Статуси НП: текст → етап (використовується при імпорті, поки API не оновив)
// =====================================================================

function bot_stageFromText(text) {
  var s = bot_trim(text).toLowerCase();
  if (!s || /^немає\s+ттн/.test(s)) return 'Немає ТТН';
  if (/самостійно створив/.test(s)) return 'Не передана';
  if (/зворотн|повернен|одержано і створено/.test(s)) return 'Повернення';
  if (/відмов/.test(s)) return 'Відмова';
  if (/відправлення отримано|^отримано/.test(s)) return 'Отримано';
  if (/прибув/.test(s)) return 'На відділенні';
  if (/припинено зберігання/.test(s)) return 'Повернення';
  if (/прямує|в місті|у місті|змінено адресу|на шляху|комплектує|невдала|перенесено|передано/.test(s)) return 'В дорозі';
  return '';
}

// =====================================================================
// Правила імпорту зі старої таблиці (розділ 7.5)
// =====================================================================

/**
 * Один рядок старого аркуша «Замовлення» → рядок нової моделі.
 * old: {no, print, color, size, placement, ttn, cost, npStatus, paid}
 * @return {row, notes:[], unrecognized:[]}
 */
function bot_mapOldOrderRow(old) {
  var notes = [], unrec = [];
  var colorText = bot_trim(old.color);
  var tc = bot_parseTypeColor(colorText);
  var type = '', color = tc.color;
  if (tc.found) {
    type = tc.type;
    if (tc.ambiguous) { unrec.push('худі без уточнення «' + colorText + '»'); }
  } else if (color) {
    type = 'Футболка';                       // «Чорна» / «Біла» / «Сіра» → Футболка
  } else if (colorText) {
    unrec.push('колір «' + colorText + '»');
  }

  var sizeRaw = bot_trim(old.size);
  var size = bot_normSize(sizeRaw);
  if (sizeRaw && !size) unrec.push('розмір «' + sizeRaw + '»');

  var plRaw = bot_trim(old.placement);
  var placement = bot_normPlacement(plRaw);
  if (!placement && plRaw) notes.push('Розміщення було: ' + plRaw);

  var printText = bot_trim(old.print);
  var cost = bot_toNumber(old.cost);
  if (cost === null) cost = 0;

  var status = 'В роботі';
  if (cost === 0) {
    var lower = printText.toLowerCase();
    if (/переробк/.test(lower)) status = 'Переробка';
    else if (/брак/.test(lower)) status = 'Брак';
    else if (/скасов|відмін/.test(lower)) status = 'Скасовано';
  }

  var ttn = bot_normTtn(old.ttn);
  var npStatus = bot_trim(old.npStatus);
  var stage = bot_stageFromText(npStatus);
  if (!ttn && !stage) stage = 'Немає ТТН';
  if (npStatus && !stage) unrec.push('статус доставки «' + npStatus + '»');

  var paidRaw = bot_trim(old.paid).toLowerCase();
  return {
    row: {
      no: old.no === null || old.no === undefined || old.no === '' ? '' : old.no,
      date: null,
      print: printText,
      type: type, color: color, size: size, placement: placement,
      prints: bot_countPrints(printText),
      ttn: ttn, ttnDate: null,
      stage: stage, npStatus: npStatus,
      cost: cost, status: status,
      paid: paidRaw === 'оплачено' ? 'Оплачено' : 'Не оплачено',
      paidDate: null, recon: '',
      note: notes.join('; '), msgId: '', handoff: null, arrived: null
    },
    notes: notes, unrecognized: unrec
  };
}

/**
 * Рішення 07.10: якщо хоч один рядок ТТН «Оплачено» — усі рядки цієї ТТН «Оплачено», Звірка = «Імпорт».
 * Змінює rows на місці, повертає {propagated} — скільки рядків «дооплачено».
 */
function bot_importPropagatePaid(rows) {
  var paidTtn = {};
  rows.forEach(function (r) { if (r.ttn && r.paid === 'Оплачено') paidTtn[r.ttn] = true; });
  var propagated = 0;
  rows.forEach(function (r) {
    if (r.paid === 'Оплачено') { r.recon = 'Імпорт'; return; }
    if (r.ttn && paidTtn[r.ttn]) { r.paid = 'Оплачено'; r.recon = 'Імпорт'; propagated++; }
  });
  return { propagated: propagated };
}


// ======================= Sheets.gs =======================
/**
 * Sheets.gs — робота з таблицею: налаштування, лог, читання/запис таблиць за назвами заголовків,
 * блокування. Усі записи в таблицю — під LockService, пакетні setValues.
 */

var BOT_CACHE_ = {};   // кеш в межах одного запуску

function bot_ss() { return SpreadsheetApp.getActiveSpreadsheet(); }

function bot_sheet(name, create) {
  var ss = bot_ss();
  var sh = ss.getSheetByName(name);
  if (!sh && create) sh = ss.insertSheet(name);
  if (!sh) throw new Error('Немає аркуша «' + name + '». Запустіть меню 🤖 Бот → Перше налаштування.');
  return sh;
}

// ---------- Script Properties (токени, службовий стан) ----------

function bot_prop(key) { return PropertiesService.getScriptProperties().getProperty(key) || ''; }
function bot_setProp(key, val) { PropertiesService.getScriptProperties().setProperty(key, String(val)); }
function bot_delProp(key) { PropertiesService.getScriptProperties().deleteProperty(key); }

// ---------- блокування (повторне входження дозволене) ----------

var BOT_LOCK_DEPTH_ = 0;

function bot_withLock(fn, waitMs) {
  if (BOT_LOCK_DEPTH_ > 0) return fn();
  var lock = LockService.getScriptLock();
  lock.waitLock(waitMs || 30000);
  BOT_LOCK_DEPTH_++;
  try { return fn(); } finally { BOT_LOCK_DEPTH_--; SpreadsheetApp.flush(); lock.releaseLock(); }
}

// ---------- налаштування (аркуш «Налаштування») ----------

function bot_settingsMap() {
  if (BOT_CACHE_.settings) return BOT_CACHE_.settings;
  var map = {};
  var sh = bot_ss().getSheetByName(BOT_SHEETS.settings);
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { if (r[0]) map[String(r[0]).trim()] = r[1]; });
  }
  BOT_CACHE_.settings = map;
  return map;
}

function bot_setting(key, def) {
  var v = bot_settingsMap()[key];
  if (v === undefined || v === null || v === '') return def === undefined ? '' : def;
  if (bot_isDate(v) && /TIME/.test(key)) {                 // власник міг ввести час як «час», а не текст
    try { return Utilities.formatDate(v, BOT_TZ, 'HH:mm'); } catch (e) { return bot_pad2(bot_kyivParts(v).h) + ':' + bot_pad2(bot_kyivParts(v).mi); }
  }
  return String(v).trim();
}

function bot_setSetting(key, value) {
  var sh = bot_sheet(BOT_SHEETS.settings);
  var last = sh.getLastRow();
  var keys = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues() : [];
  var row = -1;
  for (var i = 0; i < keys.length; i++) if (String(keys[i][0]).trim() === key) { row = i + 2; break; }
  if (row < 0) { row = last + 1; sh.getRange(row, 1).setValue(key); }
  sh.getRange(row, 2).setNumberFormat('@').setValue(String(value));
  delete BOT_CACHE_.settings;
}

function bot_ownerIds() {
  return String(bot_setting('OWNER_IDS')).split(/[,\s;]+/).filter(Boolean);
}

function bot_isOwner(userId) { return bot_ownerIds().indexOf(String(userId)) >= 0; }

/** «Лише читання»: отримують технічні повідомлення й звіти, але не можуть керувати ботом. */
function bot_viewerIds() {
  var owners = bot_ownerIds();
  return String(bot_setting('VIEWER_IDS')).split(/[,\s;]+/).filter(function (id) { return id && owners.indexOf(id) < 0; });
}

function bot_isViewer(userId) { return bot_viewerIds().indexOf(String(userId)) >= 0; }

/** Кому йдуть технічні повідомлення: власники, потім глядачі. */
function bot_notifyIds() { return bot_ownerIds().concat(bot_viewerIds()); }

// ---------- лог ----------

/** Прибирає з тексту токен Telegram і ключ НП (помилки UrlFetch містять URL із токеном). */
function bot_scrub(s) {
  var t = String(s === undefined || s === null ? '' : s);
  [BOT_PROP.TG_TOKEN, BOT_PROP.NP_KEY].forEach(function (k) {
    var secret = '';
    try { secret = bot_prop(k); } catch (e) { secret = ''; }
    if (secret && secret.length >= 8) t = t.split(secret).join('***');
  });
  return t.replace(/bot\d{5,}:[A-Za-z0-9_-]{20,}/g, 'bot***').replace(/\d{8,}:[A-Za-z0-9_-]{30,}/g, '***');
}

function bot_log(level, event, details) {
  try {
    var sh = bot_ss().getSheetByName(BOT_SHEETS.log);
    if (!sh) return;
    sh.appendRow([new Date(), level, bot_scrub(event), bot_scrub(details === undefined ? '' : details).slice(0, 2000)]);
    if (sh.getLastRow() > 2200) sh.deleteRows(2, 200);
  } catch (e) { /* лог не повинен ламати роботу */ }
}

// ---------- таблиці за заголовками ----------

/** cols: [[key, header, ...aliases]] → {key: індекс колонки (1-based)} */
function bot_headerMap(sheet, cols, optional) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); });
  var map = {};
  cols.forEach(function (c) {
    var names = [c[1]].concat(c.slice(2));
    var idx = -1;
    for (var n = 0; n < names.length && idx < 0; n++) idx = headers.indexOf(names[n]);
    if (idx < 0) {
      if (optional && optional.indexOf(c[0]) >= 0) return;
      throw new Error('В аркуші «' + sheet.getName() + '» немає колонки «' + c[1] + '».');
    }
    map[c[0]] = idx + 1;
  });
  return map;
}

function bot_colLetter(n) {
  var s = '';
  while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/** Колонки «Оплат» (стара назва «С-вартість» теж підходить). Функція, а не змінна — щоб не залежати від порядку файлів. */
function bot_payColsAlias_() { return BOT_PAY_COLS.map(function (c) { return c[0] === 'cost' ? [c[0], c[1], 'С-вартість'] : c; }); }

function bot_cellStr_(v) { return v === null || v === undefined ? '' : String(v).trim(); }
function bot_cellDate_(v) { return bot_isDate(v) ? v : null; }

// ---------- «Замовлення» ----------

function bot_ordersSheet() { return bot_sheet(BOT_SHEETS.orders); }

function bot_ordersMap(sheet) {
  return bot_headerMap(sheet || bot_ordersSheet(), BOT_ORDER_COLS, ['arrived']);
}

function bot_orderFromRow_(r, map, rowNum) {
  function g(k) { return map[k] ? r[map[k] - 1] : ''; }
  var no = g('no');
  return {
    _row: rowNum,
    no: (no === '' || no === null) ? '' : (isNaN(Number(no)) ? bot_cellStr_(no) : Number(no)),
    date: bot_cellDate_(g('date')), print: bot_cellStr_(g('print')), type: bot_cellStr_(g('type')),
    color: bot_cellStr_(g('color')), size: bot_cellStr_(g('size')), placement: bot_cellStr_(g('placement')),
    prints: Number(g('prints')) || 1, ttn: bot_normTtn(g('ttn')), ttnDate: bot_cellDate_(g('ttnDate')),
    stage: bot_cellStr_(g('stage')), npStatus: bot_cellStr_(g('npStatus')),
    cost: Number(g('cost')) || 0, status: bot_cellStr_(g('status')) || 'В роботі',
    paid: bot_cellStr_(g('paid')) || 'Не оплачено', paidDate: bot_cellDate_(g('paidDate')) || '',
    recon: bot_cellStr_(g('recon')), note: bot_cellStr_(g('note')), msgId: bot_cellStr_(g('msgId')),
    handoff: bot_cellDate_(g('handoff')), arrived: bot_cellDate_(g('arrived'))
  };
}

/** Усі непорожні рядки «Замовлення» як об'єкти. */
function bot_readOrders() {
  var sh = bot_ordersSheet();
  var map = bot_ordersMap(sh);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var o = bot_orderFromRow_(vals[i], map, i + 2);
    if (o.no === '' && !o.ttn && !o.print) continue;
    out.push(o);
  }
  return out;
}

/** Перший вільний рядок: після останнього, де заповнено «№», «Принт» або «ТТН» (рядок без № не затирається). */
function bot_nextOrderRow_(sh, map) {
  var maxRows = sh.getMaxRows();
  if (maxRows < 2) return 2;
  var last = 1;
  [map.no, map.print, map.ttn].forEach(function (c) {
    if (!c) return;
    var col = sh.getRange(1, c, maxRows, 1).getValues();
    for (var i = col.length - 1; i >= last; i--) {
      if (col[i][0] !== '' && col[i][0] !== null) { last = Math.max(last, i + 1); break; }
    }
  });
  return last + 1;
}

/** Забезпечити, що рядок rowNum існує і має форматування попереднього. */
function bot_ensureRow_(sh, rowNum) {
  if (rowNum > sh.getMaxRows()) {
    var from = sh.getMaxRows();
    sh.insertRowsAfter(from, Math.max(200, rowNum - from));
    var width = sh.getLastColumn();
    sh.getRange(from, 1, 1, width).copyTo(sh.getRange(from + 1, 1, sh.getMaxRows() - from, width), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
    sh.getRange(from, 1, 1, width).copyTo(sh.getRange(from + 1, 1, sh.getMaxRows() - from, width), SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
  }
}

/** Додає рядок (під блокуванням). obj — поля за внутрішніми ключами. Повертає номер рядка. */
function bot_appendOrderRow(obj, yellowKeys) {
  return bot_withLock(function () {
    var sh = bot_ordersSheet();
    var map = bot_ordersMap(sh);
    var rowNum = bot_nextOrderRow_(sh, map);
    bot_ensureRow_(sh, rowNum);
    var width = sh.getLastColumn();
    var arr = [];
    for (var i = 0; i < width; i++) arr.push('');
    BOT_ORDER_COLS.forEach(function (c) {
      if (map[c[0]] && obj[c[0]] !== undefined && obj[c[0]] !== null) arr[map[c[0]] - 1] = obj[c[0]];
    });
    if (map.ttn) sh.getRange(rowNum, map.ttn).setNumberFormat('@');
    sh.getRange(rowNum, 1, 1, width).setBackground(null).setValues([arr]);
    bot_markYellow_(sh, map, rowNum, yellowKeys || []);
    return rowNum;
  });
}

/** Пакетне додавання рядків (імпорт): items = [{obj, yellow:[ключі]}]. Повертає номери рядків. */
function bot_appendOrderRows(items) {
  if (!items.length) return [];
  return bot_withLock(function () {
    var sh = bot_ordersSheet();
    var map = bot_ordersMap(sh);
    var start = bot_nextOrderRow_(sh, map);
    var width = sh.getLastColumn();
    bot_ensureRow_(sh, start + items.length);
    var arr = items.map(function (it) {
      var line = []; for (var i = 0; i < width; i++) line.push('');
      BOT_ORDER_COLS.forEach(function (c) {
        if (map[c[0]] && it.obj[c[0]] !== undefined && it.obj[c[0]] !== null) line[map[c[0]] - 1] = it.obj[c[0]];
      });
      return line;
    });
    if (map.ttn) sh.getRange(start, map.ttn, items.length, 1).setNumberFormat('@');
    sh.getRange(start, 1, items.length, width).setBackground(null).setValues(arr);
    items.forEach(function (it, i) { if (it.yellow && it.yellow.length) bot_markYellow_(sh, map, start + i, it.yellow); });
    return items.map(function (it, i) { return start + i; });
  });
}

function bot_markYellow_(sh, map, rowNum, keys) {
  keys.forEach(function (k) { if (map[k]) sh.getRange(rowNum, map[k]).setBackground(BOT_COLOR_YELLOW); });
}

/**
 * Пакетна зміна полів: patches = [{row, fields:{key:value}}].
 * Пишемо ЛИШЕ змінені клітинки (ніколи не перезаписуємо цілу колонку — Google заново «розпізнав» би текст
 * інших клітинок: «10.10» → дата, «=…» → формула — і затер би ручні правки):
 *  • однакові значення (напр. «Оплачено» для 92 рядків) — одним викликом через RangeList;
 *  • різні — суцільними відрізками рядків.
 */
function bot_patchOrders(patches) {
  if (!patches.length) return;
  bot_withLock(function () {
    var sh = bot_ordersSheet();
    var map = bot_ordersMap(sh);
    var last = sh.getLastRow();
    var byKey = {};
    patches.forEach(function (p) {
      if (p.row < 2 || p.row > last) return;
      Object.keys(p.fields).forEach(function (k) {
        if (!map[k]) return;
        var v = p.fields[k];
        (byKey[k] = byKey[k] || {})[p.row] = (v === null || v === undefined) ? '' : v;      // для одного рядка перемагає останнє значення
      });
    });
    Object.keys(byKey).forEach(function (k) {
      var letter = bot_colLetter(map[k]);
      var rows = Object.keys(byKey[k]).map(Number).sort(function (a, b) { return a - b; });
      var groups = {};
      rows.forEach(function (r) {
        var v = byKey[k][r];
        var gk = bot_isDate(v) ? 'd' + v.getTime() : typeof v + ':' + v;
        (groups[gk] = groups[gk] || { value: v, rows: [] }).rows.push(r);
      });
      var distinct = Object.keys(groups);
      if (distinct.length <= 4 && distinct.length < rows.length) {                        // кілька різних значень на багато рядків
        distinct.forEach(function (gk) {
          var g = groups[gk];
          var list = sh.getRangeList(g.rows.map(function (r) { return letter + r; }));
          if (k === 'ttn') list.setNumberFormat('@');
          list.setValue(g.value);
        });
        return;
      }
      var i = 0;                                                                         // різні значення — суцільні відрізки
      while (i < rows.length) {
        var j = i;
        while (j + 1 < rows.length && rows[j + 1] === rows[j] + 1) j++;
        var vals = [];
        for (var t = i; t <= j; t++) vals.push([byKey[k][rows[t]]]);
        var range = sh.getRange(rows[i], map[k], vals.length, 1);
        if (k === 'ttn') range.setNumberFormat('@');
        range.setValues(vals);
        i = j + 1;
      }
    });
  });
}

function bot_clearYellow(rowNum, keys) {
  var sh = bot_ordersSheet(); var map = bot_ordersMap(sh);
  keys.forEach(function (k) { if (map[k]) sh.getRange(rowNum, map[k]).setBackground(null); });
}

// ---------- «Оплати» ----------

function bot_readPayments() {
  var sh = bot_sheet(BOT_SHEETS.payments);
  var map = bot_headerMap(sh, bot_payColsAlias_(), ['recon', 'accum', 'cost', 'balance']);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var out = [];
  vals.forEach(function (r, i) {
    var sum = bot_toNumber(r[map.sum - 1]);
    if (sum === null) return;
    out.push({
      _row: i + 2, no: r[map.no - 1], date: bot_cellDate_(r[map.date - 1]), sum: sum,
      recon: map.recon ? bot_cellStr_(r[map.recon - 1]) : '', balance: map.balance ? r[map.balance - 1] : ''
    });
  });
  return out;
}

// ---------- «Прайс» ----------

function bot_readPriceRows() {
  var sh = bot_sheet(BOT_SHEETS.price);
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 4).getValues().filter(function (r) { return r[0] !== '' && r[1] !== ''; }).map(function (r) {
    return { type: bot_cellStr_(r[0]), price: Number(r[1]), from: bot_parseDate(r[2]), note: bot_cellStr_(r[3]) };
  });
}

// ---------- час ----------

function bot_now() { return new Date(); }

/** Сьогоднішня дата (північ за Києвом) як Date — для запису в клітинки «дата». */
function bot_today() {
  var p = bot_kyivParts(new Date());
  return bot_makeDate(p.y, p.m, p.d);
}

// ---------- формули: роздільник аргументів залежить від мови таблиці ----------

/**
 * У таблицях з українською (та іншими «комовими») мовами Google читає формулу з «;» між аргументами,
 * в англомовних — з «,». Визначаємо пробною формулою один раз за запуск; якщо визначити не вдалось — «,».
 */
function bot_formulaSep_(sheet) {
  if (BOT_CACHE_.sep) return BOT_CACHE_.sep;
  var sep = ',';
  try {
    var cell = sheet.getRange('Z1');
    cell.setFormula('=MAX(1,2)'); SpreadsheetApp.flush();
    if (cell.getValue() === 2) sep = ',';
    else {
      cell.setFormula('=MAX(1;2)'); SpreadsheetApp.flush();
      if (cell.getValue() === 2) sep = ';';
    }
    cell.clear();
  } catch (e) { bot_log('УВАГА', 'роздільник формул', e.message); }
  BOT_CACHE_.sep = sep;
  return sep;
}

/** Перетворює «англійську» формулу (з комами) під мову таблиці. Коми всередині "рядків" не чіпає. */
function bot_fx(formula) {
  if ((BOT_CACHE_.sep || ',') === ',') return formula;
  var out = '', inStr = false;
  for (var i = 0; i < formula.length; i++) {
    var ch = formula.charAt(i);
    if (ch === '"') inStr = !inStr;
    out += (!inStr && ch === ',') ? ';' : ch;
  }
  return out;
}


// ======================= Net.gs =======================
/**
 * Net.gs — усі звернення бота в інтернет ідуть через bot_fetch_, який їх рахує.
 * Навіщо: Google дозволяє скрипту 20 000 звернень на добу. 23–26.12 бот щодня впирався в цей ліміт
 * між 15:30 і 16:57 за Києвом і в цей час не бачив ні Telegram, ні KeyCRM, ні Принт-хабу (Юрій, 26.12).
 */

var BOT_NET_PROP_HOURS = 'NET_HOURS';              // {година: {hub, tg, kc, np, other}} за останні 24 год
var BOT_NET_PROP_WARN = 'NET_WARN_TS';
var BOT_NET_PROP_DAY = 'NET_LOG_DAY';
var BOT_NET_SOFT_MAX = 18000;                      // далі вимикаємо швидкий цикл хабу: 2 000 лишаємо на самі подачі
var BOT_NET_RUN_ = {};                             // лічильник цього запуску; у властивість — раз за запуск, а не на кожен запит

function bot_fetch_(url, opts) {
  var k = bot_netKind(url);
  BOT_NET_RUN_[k] = (BOT_NET_RUN_[k] || 0) + 1;
  return UrlFetchApp.fetch(url, opts || {});
}

function bot_netKind(url) {
  var u = String(url);
  if (/^https:\/\/api\.telegram\.org\//.test(u)) return 'tg';
  if (/^https:\/\/openapi\.keycrm\.app\//.test(u)) return 'kc';
  if (/^https:\/\/api\.novaposhta\.ua\//.test(u)) return 'np';
  if (/\/api\//.test(u)) return 'hub';
  return 'other';
}

/** Додає лічильник запуску до погодинних і прибирає години, старші за добу. */
function bot_netAdd(hours, run, nowMs) {
  var h = Math.floor(nowMs / 3600e3), out = {};
  Object.keys(hours || {}).forEach(function (k) { if (Number(k) > h - 24 && Number(k) <= h) out[k] = hours[k]; });
  Object.keys(run || {}).forEach(function (k) {
    out[h] = out[h] || {};
    out[h][k] = (out[h][k] || 0) + run[k];
  });
  return out;
}

/** {total, hub, tg, …} за останні 24 год. Це не менше, ніж рахує Google від свого скидання, тож попередимо не запізно. */
function bot_netSum(hours) {
  var s = { total: 0 };
  Object.keys(hours || {}).forEach(function (h) {
    Object.keys(hours[h]).forEach(function (k) { s[k] = (s[k] || 0) + hours[h][k]; s.total += hours[h][k]; });
  });
  return s;
}

function bot_netText(s) {
  return s.total + ' (хаб ' + (s.hub || 0) + ', Telegram ' + (s.tg || 0) + ', KeyCRM ' + (s.kc || 0) + ', НП ' + (s.np || 0) + ', інше ' + (s.other || 0) + ')';
}

function bot_netHours_() { try { return JSON.parse(bot_prop(BOT_NET_PROP_HOURS) || '{}'); } catch (e) { return {}; } }
function bot_netTotal_() { return bot_netSum(bot_netHours_()).total; }

/** Кінець bot_poll: зберегти лічильник, раз на добу записати підсумок у «Лог», попередити раз на добу біля ліміту. */
function bot_netFlush_() {
  var run = BOT_NET_RUN_, now = Date.now();
  BOT_NET_RUN_ = {};
  var hours = bot_netAdd(bot_netHours_(), run, now);
  bot_setProp(BOT_NET_PROP_HOURS, JSON.stringify(hours));
  var sum = bot_netSum(hours), day = bot_dayKey(new Date());
  if (bot_prop(BOT_NET_PROP_DAY) !== day) {
    bot_setProp(BOT_NET_PROP_DAY, day);
    bot_log('ІНФО', 'запити в інтернет за 24 год', bot_netText(sum));
  }
  var warn = Number(bot_setting('NET_WARN', '16000')) || 0;
  if (!warn || sum.total < warn || now - Number(bot_prop(BOT_NET_PROP_WARN) || 0) < 20 * 3600e3) return;
  bot_setProp(BOT_NET_PROP_WARN, now);
  bot_log('УВАГА', 'ліміт запитів Google близько', bot_netText(sum));
  bot_sendToOwners('⚠️ Бот за добу зробив ' + sum.total + ' запитів в інтернет, а Google дозволяє 20 000. Після цього він може зупинитися на кілька годин. Напишіть про це Claude.');
}


// ======================= Telegram.gs =======================
/**
 * Telegram.gs — Telegram Bot API через UrlFetchApp, опитування getUpdates з тригера щохвилини,
 * маршрутизація оновлень і команд. Вебхук (doPost) НЕ використовується (302-редирект → дублі).
 */

// =====================================================================
// API
// =====================================================================

function bot_token() {
  var t = bot_prop(BOT_PROP.TG_TOKEN);
  if (!t) throw new Error('Не введено токен Telegram. Меню 🤖 Бот → Ввести токен Telegram.');
  return t;
}

/** Сирий виклик: повертає розібрану відповідь Telegram ({ok, result, description, ...}). */
function bot_tgRaw(method, payload) {
  var url = 'https://api.telegram.org/bot' + bot_token() + '/' + method;
  var opts = { method: 'post', contentType: 'application/json', payload: JSON.stringify(payload || {}), muteHttpExceptions: true };
  for (var attempt = 0; attempt < 3; attempt++) {
    var resp = bot_fetch_(url, opts);
    var body;
    try { body = JSON.parse(resp.getContentText()); } catch (e) { body = { ok: false, description: 'HTTP ' + resp.getResponseCode() }; }
    if (!body.ok && body.error_code === 429 && body.parameters && body.parameters.retry_after && body.parameters.retry_after <= 10) {
      Utilities.sleep((body.parameters.retry_after + 1) * 1000);
      continue;
    }
    return body;
  }
  return { ok: false, description: 'Забагато запитів до Telegram' };
}

function bot_tg(method, payload) {
  var r = bot_tgRaw(method, payload);
  if (!r.ok) throw new Error('Telegram ' + method + ': ' + r.description);
  return r.result;
}

/** Довжина тексту так, як її рахує Telegram: без HTML-тегів, сутності — по 1 символу (ліміт 4096). */
function bot_visibleLen_(t) {
  return String(t).replace(/<[^>]+>/g, '').replace(/&(lt|gt|amp|quot);/g, 'x').length;
}

var BOT_TG_LIMIT_ = 3900;

/** Ділить довгий текст по рядках на частини, що вміщаються в повідомлення. */
function bot_chunkText_(text, limit) {
  limit = limit || BOT_TG_LIMIT_;
  var out = [], cur = '';
  String(text).split('\n').forEach(function (line) {
    while (bot_visibleLen_(line) > limit) {                 // один надто довгий рядок — ріжемо жорстко
      if (cur) { out.push(cur); cur = ''; }
      out.push(line.slice(0, limit)); line = line.slice(limit);
    }
    if (cur && bot_visibleLen_(cur) + 1 + bot_visibleLen_(line) > limit) { out.push(cur); cur = line; }
    else cur = cur ? cur + '\n' + line : line;
  });
  if (cur) out.push(cur);
  return out.length ? out : [''];
}

/** Надіслати повідомлення (довгі діляться на кілька). opts: {thread, keyboard, silent} */
function bot_send(chatId, text, opts) {
  opts = opts || {};
  var chunks = bot_visibleLen_(text) > BOT_TG_LIMIT_ ? bot_chunkText_(text) : [String(text)];
  var r = null;
  for (var i = 0; i < chunks.length; i++) {
    var p = { chat_id: chatId, text: chunks[i], parse_mode: 'HTML', disable_web_page_preview: true };
    if (opts.thread) p.message_thread_id = Number(opts.thread);
    if (opts.replyTo && i === 0) p.reply_parameters = { message_id: Number(opts.replyTo), allow_sending_without_reply: true };
    if (opts.keyboard && i === chunks.length - 1) p.reply_markup = opts.keyboard;
    if (opts.silent) p.disable_notification = true;
    r = bot_tgRaw('sendMessage', p);
    if (!r.ok) { bot_log('ПОМИЛКА', 'sendMessage', r.description + ' · chat ' + chatId); return r; }
  }
  return r;
}

function bot_edit(chatId, messageId, text, keyboard) {
  if (bot_visibleLen_(text) > BOT_TG_LIMIT_) text = bot_chunkText_(text)[0] + '\n…';
  var p = { chat_id: chatId, message_id: messageId, text: text, parse_mode: 'HTML', disable_web_page_preview: true };
  p.reply_markup = keyboard || { inline_keyboard: [] };
  var r = bot_tgRaw('editMessageText', p);
  if (!r.ok && !/not modified/i.test(r.description || '')) bot_log('ПОМИЛКА', 'editMessageText', r.description);
  return r;
}

function bot_answerCb(id, text, alert) {
  bot_tgRaw('answerCallbackQuery', { callback_query_id: id, text: String(text || '').slice(0, 190), show_alert: !!alert });
}

function bot_react(chatId, messageId, emoji) {
  if (String(bot_setting('REACTIONS', 'так')).toLowerCase() === 'ні') return;
  var r = bot_tgRaw('setMessageReaction', { chat_id: chatId, message_id: messageId, reaction: [{ type: 'emoji', emoji: emoji }] });
  if (!r.ok) bot_log('УВАГА', 'setMessageReaction', r.description);
}

function bot_sendToOwners(text, opts) {
  bot_ownerIds().forEach(function (id) { bot_send(id, text, opts); });
  // «глядачі» (VIEWER_IDS) отримують ті самі технічні повідомлення, але без кнопок-дій
  var plain = {};
  Object.keys(opts || {}).forEach(function (k) { if (k !== 'keyboard') plain[k] = opts[k]; });
  bot_viewerIds().forEach(function (id) { bot_send(id, text, plain); });
}

/** Звичайні повідомлення, довші за ліміт, надсилаємо кількома. */
function bot_sendMany(chatId, parts, opts) {
  var ok = true;
  parts.forEach(function (p) { var r = bot_send(chatId, p, opts); if (r && !r.ok) ok = false; });
  return ok;
}

/** Скачати файл з Telegram як Blob. */
function bot_downloadFile(fileId, name) {
  var info = bot_tg('getFile', { file_id: fileId });
  var url = 'https://api.telegram.org/file/bot' + bot_token() + '/' + info.file_path;
  var resp = bot_fetch_(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) throw new Error('Не вдалося завантажити файл (' + resp.getResponseCode() + ')');
  return resp.getBlob().setName(name || 'file');
}

// ---------- відкладене видалення службових відповідей ----------

function bot_scheduleDelete(chatId, messageId, afterSec) {
  var list = [];
  try { list = JSON.parse(bot_prop(BOT_PROP.PENDING_DELETE) || '[]'); } catch (e) { list = []; }
  list.push({ c: chatId, m: messageId, t: Date.now() + afterSec * 1000 });
  bot_setProp(BOT_PROP.PENDING_DELETE, JSON.stringify(list.slice(-50)));
}

function bot_flushDeletes() {
  var list = [];
  try { list = JSON.parse(bot_prop(BOT_PROP.PENDING_DELETE) || '[]'); } catch (e) { list = []; }
  if (!list.length) return;
  var now = Date.now(), rest = [];
  list.forEach(function (x) {
    if (x.t <= now) bot_tgRaw('deleteMessage', { chat_id: x.c, message_id: x.m });
    else rest.push(x);
  });
  bot_setProp(BOT_PROP.PENDING_DELETE, JSON.stringify(rest));
}

// ---------- тимчасові дані для кнопок (callback_data ≤ 64 байти) ----------

function bot_pendingPut(payload) {
  var map = {};
  try { map = JSON.parse(bot_prop(BOT_PROP.PENDING_INPUT) || '{}'); } catch (e) { map = {}; }
  var now = Date.now();
  Object.keys(map).forEach(function (k) { if (now - map[k].t > 3 * 86400000) delete map[k]; });
  var token = Utilities.getUuid().slice(0, 8);
  map[token] = { t: now, p: payload };
  bot_setProp(BOT_PROP.PENDING_INPUT, JSON.stringify(map));
  return token;
}

function bot_pendingGet(token) {
  try { var m = JSON.parse(bot_prop(BOT_PROP.PENDING_INPUT) || '{}'); return m[token] ? m[token].p : null; } catch (e) { return null; }
}

function bot_pendingDrop(token) {
  try {
    var m = JSON.parse(bot_prop(BOT_PROP.PENDING_INPUT) || '{}'); delete m[token];
    bot_setProp(BOT_PROP.PENDING_INPUT, JSON.stringify(m));
  } catch (e) { /* ігноруємо */ }
}

/** Користувач, від якого чекаємо число (інша сума оплати). */
function bot_awaitPut(userId, payload) {
  var m = {};
  try { m = JSON.parse(bot_prop('AWAIT_INPUT') || '{}'); } catch (e) { m = {}; }
  m[String(userId)] = { t: Date.now(), p: payload };
  bot_setProp('AWAIT_INPUT', JSON.stringify(m));
}

function bot_awaitTake(userId) {
  try {
    var m = JSON.parse(bot_prop('AWAIT_INPUT') || '{}');
    var x = m[String(userId)];
    if (!x) return null;
    delete m[String(userId)];
    bot_setProp('AWAIT_INPUT', JSON.stringify(m));
    return (Date.now() - x.t < 900000) ? x.p : null;      // очікуємо число не довше 15 хв
  } catch (e) { return null; }
}

// =====================================================================
// Опитування
// =====================================================================

function bot_threadOf(msg) {
  return (msg.is_topic_message && msg.message_thread_id) ? String(msg.message_thread_id) : '0';
}

var BOT_MAX_ATTEMPTS_ = 3;

/** Атомарно «займає» опитування (два запуски тригера одночасно не можуть обробляти ті самі оновлення). */
function bot_pollEnter_(now) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return false;
  try {
    var ts = Number(bot_prop(BOT_PROP.POLL_LOCK_TS) || 0);
    if (ts && now - ts < 290000) return false;               // попередній запуск ще працює
    bot_setProp(BOT_PROP.POLL_LOCK_TS, now);
    return true;
  } finally { lock.releaseLock(); }
}

function bot_retryState_() {
  try { return JSON.parse(bot_prop('UPDATE_RETRY') || '{}'); } catch (e) { return {}; }
}

/** Забирає оновлення з Telegram. Оновлення «підтверджується» (offset) лише після успішної обробки
 *  або після 3 невдалих спроб — тимчасовий збій не губить замовлення. */
function bot_pollUpdates_(started) {
  var offset = Number(bot_prop(BOT_PROP.OFFSET) || 0);
  var payload = { timeout: 0, limit: 100, allowed_updates: BOT_ALLOWED_UPDATES };
  if (offset) payload.offset = offset;
  var res = bot_tgRaw('getUpdates', payload);
  if (!res.ok) { bot_log('ПОМИЛКА', 'getUpdates', res.description); return; }
  bot_setProp(BOT_PROP.LAST_POLL_TS, Date.now());
  var list = res.result.slice().sort(function (a, b) { return a.update_id - b.update_id; });
  for (var i = 0; i < list.length; i++) {
    var u = list[i];
    if (Date.now() - started > 200000) return;                // решта — у наступному запуску
    try {
      bot_handleUpdate(u);
    } catch (e) {
      var st = bot_retryState_();
      var n = (st.id === u.update_id ? st.n : 0) + 1;
      bot_log('ПОМИЛКА', 'update ' + u.update_id + ' (спроба ' + n + ')', e.message + ' | ' + (e.stack || '').split('\n')[1]);
      if (n < BOT_MAX_ATTEMPTS_) {
        bot_setProp('UPDATE_RETRY', JSON.stringify({ id: u.update_id, n: n }));
        return;                                               // оновлення лишається в черзі Telegram, порядок зберігається
      }
      try { bot_sendToOwners('⚠️ Не вдалося обробити оновлення Telegram після ' + n + ' спроб (пропущено): ' + bot_esc(bot_scrub(e.message))); } catch (e2) { /* ігноруємо */ }
    }
    bot_delProp('UPDATE_RETRY');
    bot_setProp(BOT_PROP.OFFSET, u.update_id + 1);
  }
}

/** Тригер «щохвилини». */
function bot_poll() {
  if (bot_prop(BOT_PROP.ENABLED) === '0') return;
  var started = Date.now();
  if (!bot_pollEnter_(started)) return;
  BOT_DS_RUN_T0_ = started;
  try {
    try { bot_pollUpdates_(started); } catch (e) { bot_log('ПОМИЛКА', 'опитування Telegram', e.message); }
    try { bot_flushDeletes(); } catch (e) { bot_log('ПОМИЛКА', 'flushDeletes', e.message); }
    try { bot_indFlush_(); } catch (e) { bot_log('ПОМИЛКА', 'файли індивідуалок → хаб', e.message); }
    try { bot_designsFlush_(); } catch (e) { bot_log('ПОМИЛКА', 'готові дизайни → хаб', e.message); }
    if (Date.now() - started < 150000) {
      try { bot_tickScheduled(started); } catch (e) { bot_log('ПОМИЛКА', 'tickScheduled', e.message); }
    }
    if (Date.now() - started < 120000) {
      try { bot_dispatchTick(); } catch (e) { bot_log('ПОМИЛКА', 'автоподача', e.message); }
      try { bot_hubSalesTick(); } catch (e) { bot_log('ПОМИЛКА', 'продажі для хабу', e.message); }
      try { bot_indexPrintsDeltaTick(); } catch (e) { bot_log('ПОМИЛКА', 'нові файли бібліотеки', e.message); }
      try { bot_dsFastLoop_(started); } catch (e) { bot_log('ПОМИЛКА', 'швидкий цикл подачі', e.message); }
    }
  } finally {
    try { bot_netFlush_(); } catch (e) { bot_log('ПОМИЛКА', 'лічильник запитів', e.message); }
    bot_delProp(BOT_PROP.POLL_LOCK_TS);
  }
}

function bot_handleUpdate(u) {
  if (u.message) return bot_onMessage(u.message, false);
  if (u.edited_message) return bot_onMessage(u.edited_message, true);
  if (u.callback_query) return bot_onCallback(u.callback_query);
  if (u.my_chat_member) {
    var m = u.my_chat_member;
    bot_log('ІНФО', 'my_chat_member', (m.chat && m.chat.title ? m.chat.title : m.chat.id) + ' → ' + (m.new_chat_member && m.new_chat_member.status));
  }
}

// =====================================================================
// Повідомлення
// =====================================================================

function bot_onMessage(msg, edited) {
  var chat = msg.chat || {};
  var from = msg.from || {};
  var text = msg.text || '';

  // ----- особисті повідомлення -----
  if (chat.type === 'private') {
    var cmd0 = bot_parseCommand(text);
    if (cmd0 && cmd0.cmd === 'start' && !bot_ownerIds().length) {
      bot_setSetting('OWNER_IDS', String(from.id));
      bot_log('ІНФО', 'owner', 'Власник: ' + from.id + ' ' + (from.username || ''));
      bot_send(chat.id, '👋 Вітаю! Ви — власник бота. Далі:\n1) додайте бота в групу виробництва;\n2) у гілці «Замовлення на клієнта» напишіть <code>/bind orders</code>;\n3) у гілці «Реєстри» — <code>/bind report</code>.\n\n' + bot_helpText());
      return;
    }
    if (bot_isViewer(from.id)) {
      if (!edited) bot_send(chat.id, 'ℹ️ У вас доступ до технічних повідомлень і звітів. Команди й кнопки доступні лише власнику.');
      return;
    }
    if (!bot_isOwner(from.id)) { bot_log('УВАГА', 'чужий користувач', 'private ' + from.id + ' ' + (from.username || '')); return; }
    if (edited) return;
    if (msg.document) return bot_onDocument(msg);
    if (cmd0) return bot_onCommand(msg, cmd0);
    var awaiting = bot_awaitTake(from.id);
    if (awaiting) return bot_onAwaitedInput(msg, awaiting);
    return;
  }

  // ----- група -----
  if (chat.type === 'group' || chat.type === 'supergroup') {
    var cmd = bot_parseCommand(text);
    if (cmd && cmd.cmd === 'bind') {
      if (!bot_isOwner(from.id)) return;
      return bot_cmdBind(msg, cmd.arg);
    }
    var taken = false;                                                                // файл уже пішов у хаб з гілки дизайнера
    // гілка «Готові дизайни | Файли»: PNG → Принт-хаб, щоб шукати файли, яких немає на Диску (Юрій, 22.12)
    var dsChat = bot_setting('DESIGNS_CHAT_ID');
    if (dsChat && String(chat.id) === String(dsChat) && !edited) {
      var dsThread = String(bot_setting('DESIGNS_THREAD_ID') || '0');
      if (dsThread === '0' || bot_threadOf(msg) === dsThread) { bot_designsCapture_(msg); taken = true; }
    }
    // гілка дизайнера «Індивідуалки | Файли»: файли → Принт-хаб (Юрій, 16.12)
    var indChat = bot_setting('IND_CHAT_ID');
    if (indChat && String(chat.id) === String(indChat)) {
      var indThread = String(bot_setting('IND_THREAD_ID') || '0');
      if (!edited && (indThread === '0' || bot_threadOf(msg) === indThread)) { bot_indCapture_(msg); taken = true; }
      if (String(indChat) !== String(bot_setting('GROUP_CHAT_ID'))) return;
    }
    var groupId = bot_setting('GROUP_CHAT_ID');
    if (!groupId || String(chat.id) !== String(groupId)) return;                       // чужа група
    // файл друку, який людина виклала в групу виробництва → на Диск (Юрій, 26.12). Переслане від бота вже обрізане: оригінал на Диску є
    var fwd = msg.forward_from || (msg.forward_origin && msg.forward_origin.sender_user) || {};
    if (!edited && !from.is_bot && !fwd.is_bot && !taken) bot_designsCapture_(msg, true);
    var ordersThread = bot_setting('ORDERS_THREAD_ID');
    if (ordersThread === '' ) return;
    if (bot_threadOf(msg) !== String(ordersThread)) return;                            // інша гілка
    var caption = msg.caption || msg.text || '';
    if (!caption) return;
    return bot_handleOrderMessage(msg, caption, edited);
  }
}

function bot_botUsername() {
  var u = bot_prop(BOT_PROP.BOT_USERNAME);
  if (!u) {
    try { u = bot_tg('getMe', {}).username || ''; bot_setProp(BOT_PROP.BOT_USERNAME, u); } catch (e) { u = ''; }
  }
  return u;
}

/** «/bind@my_bot orders» → {cmd:'bind', arg:'orders'}; команда для іншого бота → null. */
function bot_parseCommand(text) {
  var m = String(text || '').match(/^\/([A-Za-z_]+)(?:@(\w+))?(?:\s+([\s\S]*))?$/);
  if (!m) return null;
  if (m[2]) {
    var me = bot_botUsername();
    if (me && m[2].toLowerCase() !== me.toLowerCase()) return null;
  }
  return { cmd: m[1].toLowerCase(), arg: (m[3] || '').trim() };
}

function bot_helpText() {
  return '<b>Що вмію</b>\n' +
    '• Надішліть файл виробництва <b>.xlsx</b> — зроблю звірку і покажу, що можна оплатити.\n' +
    '• /borg — борг і неоплачені доставлені ТТН\n' +
    '• /find &lt;ТТН або №&gt; — знайти замовлення\n' +
    '• /cancel &lt;№&gt; — скасувати замовлення\n' +
    '• /history — останні 10 звірок\n' +
    '• /undo &lt;ID&gt; — відкликати звірку\n' +
    '• /disputes — відкладені спірні ТТН\n' +
    '• /files — папка з файлами виробництва\n' +
    '• /price — чинні ціни; /price Худі фліс 780 15.11.2026 — нова ціна\n' +
    '• /reprice &lt;тип&gt; — перерахувати неоплачені замовлення за новою ціною\n' +
    '• /manual — ручні замовлення: хто друкує (Саша / Валера / склад)\n' +
    '• /report — ранковий звіт зараз (тільки вам)\n' +
    '• /month — місячний звіт (/month 2026-08 — за вказаний місяць)\n' +
    '• /help — ця довідка';
}

function bot_onCommand(msg, c) {
  var chatId = msg.chat.id;
  switch (c.cmd) {
    case 'start': case 'help': return bot_send(chatId, bot_helpText());
    case 'borg': return bot_cmdBorg(chatId);
    case 'find': return bot_cmdFind(chatId, c.arg);
    case 'cancel': return bot_cmdCancel(chatId, c.arg);
    case 'history': return bot_cmdHistory(chatId);
    case 'undo': return bot_cmdUndo(chatId, c.arg);
    case 'disputes': return bot_cmdDisputes(chatId);
    case 'files': return bot_cmdFiles(chatId);
    case 'price': return bot_cmdPrice(chatId, c.arg);
    case 'reprice': return bot_cmdReprice(chatId, c.arg);
    case 'manual': return bot_cmdManual(chatId);
    case 'report': return bot_cmdReport(chatId);
    case 'month': return bot_cmdMonth(chatId, c.arg);
    default: return bot_send(chatId, 'Не знаю такої команди. /help — що я вмію.');
  }
}

/** /bind orders | /bind report — запам'ятати цю гілку. */
function bot_cmdBind(msg, arg) {
  var what = String(arg || '').trim().toLowerCase();
  var chatId = msg.chat.id, thread = bot_threadOf(msg);
  var opts = thread !== '0' ? { thread: thread } : {};
  if (what === 'ind') {                                              // гілка «Індивідуалки | Файли» (може бути в іншій групі)
    bot_withLock(function () { bot_setSetting('IND_CHAT_ID', chatId); bot_setSetting('IND_THREAD_ID', thread); });
    bot_log('ІНФО', 'bind ind', 'chat ' + chatId + ' thread ' + thread);
    var ri = bot_send(chatId, '✅ Готово: файли з цієї гілки передаю в Принт-хаб для індивідуальних замовлень.', opts);
    if (ri.ok) bot_scheduleDelete(chatId, ri.result.message_id, 10);
    return;
  }
  if (what === 'designs') {                                          // гілка «Готові дизайни | Файли» (Юрій, 22.12)
    bot_withLock(function () { bot_setSetting('DESIGNS_CHAT_ID', chatId); bot_setSetting('DESIGNS_THREAD_ID', thread); });
    bot_log('ІНФО', 'bind designs', 'chat ' + chatId + ' thread ' + thread);
    var rd = bot_send(chatId, '✅ Готово: нові PNG з цієї гілки передаю в Принт-хаб (розділ «З Telegram»).', opts);
    if (rd.ok) bot_scheduleDelete(chatId, rd.result.message_id, 10);
    return;
  }
  if (what !== 'orders' && what !== 'report') {
    var r0 = bot_send(chatId, 'Напишіть <code>/bind orders</code> (гілка замовлень), <code>/bind report</code> (гілка звіту), <code>/bind ind</code> (файли індивідуалок) або <code>/bind designs</code> (готові дизайни).', opts);
    if (r0.ok) bot_scheduleDelete(chatId, r0.result.message_id, 15);
    return;
  }
  bot_withLock(function () {
    bot_setSetting('GROUP_CHAT_ID', chatId);
    bot_setSetting(what === 'orders' ? 'ORDERS_THREAD_ID' : 'REPORT_THREAD_ID', thread);
  });
  bot_log('ІНФО', 'bind ' + what, 'chat ' + chatId + ' thread ' + thread);
  var r = bot_send(chatId, '✅ Готово: ' + (what === 'orders' ? 'тут беру замовлення' : 'сюди надсилатиму ранковий звіт') + '.', opts);
  if (r.ok) bot_scheduleDelete(chatId, r.result.message_id, 10);
}

/** Власник надіслав число після «✏️ Інша сума». */
function bot_onAwaitedInput(msg, awaiting) {
  if (awaiting.kind === 'paySum') return bot_paymentCustomSum(msg, awaiting);
  if (awaiting.kind === 'cancel') return;
}

// =====================================================================
// Кнопки
// =====================================================================

function bot_onCallback(cb) {
  var from = cb.from || {};
  if (!bot_isOwner(from.id)) {
    bot_answerCb(cb.id, 'Немає доступу', true);
    bot_log('УВАГА', 'чужий callback', from.id + ' ' + cb.data);
    return;
  }
  var data = String(cb.data || '');
  var parts = data.split('|');
  var ctx = { cb: cb, chatId: cb.message && cb.message.chat.id, msgId: cb.message && cb.message.message_id, userId: from.id,
    userName: [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || String(from.id) };
  try {
    switch (parts[0]) {
      case 'pay': case 'payy': case 'payn': case 'det': case 'cnc': case 'dsp': case 'rs': case 'rsy': case 'rsn':
      case 'sup': case 'opy': case 'opc': case 'opn': case 'undy': case 'undn':
        return bot_reconCallback(parts, ctx);
      case 'prcy': case 'prcn':
        return bot_priceCallback(parts, ctx);
      case 'rpy': case 'rpn':
        return bot_repriceCallback(parts, ctx);
      case 'mn':
        return bot_mnCallback(parts, ctx);
      default:
        bot_answerCb(cb.id, 'Кнопка застаріла');
    }
  } catch (e) {
    bot_log('ПОМИЛКА', 'callback ' + data, e.message);
    bot_answerCb(cb.id, 'Помилка: ' + bot_scrub(e.message), true);
  }
}


// ======================= Orders.gs =======================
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


// ======================= ReconcileLogic.gs =======================
/**
 * ReconcileLogic.gs — чиста логіка звірки (розділи 5 і 6 ТЗ): категорії ТТН, різниці, підказки,
 * тексти повідомлень, розрахунок «До оплати». Жодних викликів Google — перевіряється в Node.
 *
 * Категорії (details[i].category):
 *   OK       ✅ збігається      PAID     🔁 вже оплачено     PARTIAL  ⚠️ частково оплачено
 *   MISMATCH ⚠️ сума різна      MISSING  ❌ немає в таблиці   DUP      ❌ дубль у файлі
 */

var BOT_CAT_LABEL = {
  OK: '✅ Збігається', PAID: '🔁 Вже оплачено', PARTIAL: '⚠️ Частково оплачено',
  MISMATCH: '⚠️ Сума не збігається', MISSING: '❌ Немає в таблиці', DUP: '❌ Дубль у файлі'
};

function bot_sumBy_(arr, fn) { var s = 0; arr.forEach(function (x) { s += fn(x); }); return bot_round2(s); }

/**
 * @param fileRows [{ttn, price, status, note, refusal, chatNo}]  (ТТН вже нормалізовані)
 * @param orders   рядки «Замовлення»: {_row, no, print, type, ttn, cost, status, paid, paidDate, recon, note}
 * @param opts     {priceRows, today}
 */
function bot_reconcileCompute(fileRows, orders, opts) {
  opts = opts || {};
  var byTtn = {}, byNo = {};
  orders.forEach(function (o) {
    if (o.ttn) (byTtn[o.ttn] = byTtn[o.ttn] || []).push(o);
    if (o.no !== '' && o.no !== null && o.no !== undefined) (byNo[o.no] = byNo[o.no] || []).push(o);
  });
  var seen = {};
  return fileRows.map(function (fr) {
    var d = {
      ttn: fr.ttn, fileSum: bot_round2(fr.price), fileStatus: fr.status || '', fileNote: fr.note || '',
      refusal: !!fr.refusal, chatNo: fr.chatNo || null, category: '', tableSum: 0, diff: 0,
      orders: [], rowsCount: 0, paidRecon: '', paidDate: '', hint: '', deferred: '', decision: ''
    };
    if (seen[fr.ttn]) {
      d.category = 'DUP'; d.diff = d.fileSum;
      return d;
    }
    seen[fr.ttn] = true;
    var rows = byTtn[fr.ttn];
    if (!rows || !rows.length) {
      d.category = 'MISSING'; d.diff = d.fileSum;
      if (fr.chatNo && byNo[fr.chatNo]) {
        var o = byNo[fr.chatNo][0];
        d.hint = 'ймовірно: у таблиці №' + o.no + ' має іншу ТТН ' + (o.ttn || '(порожньо)');
      }
      return d;
    }
    d.rowsCount = rows.length;
    d.tableSum = bot_sumBy_(rows, function (r) { return Number(r.cost) || 0; });
    d.orders = rows.map(function (r) { return { no: r.no, print: r.print, type: r.type, cost: Number(r.cost) || 0, row: r._row }; });
    // «значущі» рядки: рядок із нульовою собівартістю (скасований, стікерпак 0 грн) нічого не винен
    // і не робить ТТН «частково оплаченою»
    var relevant = rows.filter(function (r) { return (Number(r.cost) || 0) > 0; });
    if (!relevant.length) relevant = rows;
    var paid = relevant.filter(function (r) { return r.paid === 'Оплачено'; });
    var firstPaid = paid[0];
    var spornaRows = rows.filter(function (r) { return r.paid === 'Спірна'; });
    if (spornaRows.length) {
      var m = String(spornaRows[0].note || '').match(/Спірна,\s*(З-[\d-]+)/);
      d.deferred = m ? m[1] : 'раніше';
    }
    if (paid.length === relevant.length) {
      d.category = 'PAID'; d.diff = d.fileSum;
      d.paidRecon = firstPaid.recon || ''; d.paidDate = firstPaid.paidDate || '';
    } else if (paid.length > 0) {
      d.category = 'PARTIAL'; d.diff = bot_round2(d.fileSum - d.tableSum);
      d.paidRecon = firstPaid.recon || ''; d.paidDate = firstPaid.paidDate || '';
    } else if (Math.abs(d.fileSum - d.tableSum) > 0.005) {
      d.category = 'MISMATCH'; d.diff = bot_round2(d.fileSum - d.tableSum);
      d.hint = bot_diffHint(d.diff, d.orders, opts.priceRows || [], opts.today || new Date());
    } else {
      d.category = 'OK';
    }
    return d;
  });
}

// ---------- підказки «ймовірно: …» ----------

function bot_typeLabel_(type) { return String(type || '').split(' ')[0].toLowerCase(); }
function bot_typeGen_(type) { var l = bot_typeLabel_(type); return l === 'футболка' ? 'футболки' : l; }

/** diff = файл − таблиця; items [{type, cost}] — рядки таблиці. */
function bot_diffHint(diff, items, priceRows, today) {
  if (!diff) return '';
  var abs = Math.abs(diff);
  var current = bot_currentPrices(priceRows, today);
  var typesInItems = {};
  items.forEach(function (i) { typesInItems[i.type] = (typesInItems[i.type] || 0) + 1; });

  // 1) нова ціна з певної дати
  var types = Object.keys(typesInItems);
  for (var t = 0; t < types.length; t++) {
    var type = types[t];
    var cur = bot_priceFor(priceRows, type, today, today);
    var hist = priceRows.filter(function (r) { return r.type === type && r.from; });
    for (var h = 0; h < hist.length; h++) {
      var old = Number(hist[h].price);
      if (old === cur) continue;
      for (var k = 1; k <= typesInItems[type]; k++) {
        if (Math.abs((cur - old) * k - diff) < 0.005 && items.some(function (i) { return i.type === type && i.cost === old; })) {
          var newer = priceRows.filter(function (r) { return r.type === type && Number(r.price) === cur && r.from; })[0];
          return 'ймовірно: нова ціна' + (newer ? ' з ' + bot_fmtDate(newer.from) : '') + ' (' + type + ' ' + bot_fmtNum(old) + ' → ' + bot_fmtNum(cur) + ')';
        }
      }
    }
  }
  // 2) один тип замість іншого
  for (var a = 0; a < current.length; a++) {
    for (var b = 0; b < current.length; b++) {
      var lo = current[a], hi = current[b];
      if (hi.price - lo.price !== abs || bot_typeLabel_(lo.type) === bot_typeLabel_(hi.type)) continue;
      if (diff > 0 && items.some(function (i) { return i.type === lo.type; })) {
        return 'ймовірно: в файлі ' + bot_typeLabel_(hi.type) + ' замість ' + bot_typeGen_(lo.type) + ' (' + bot_fmtNum(hi.price) + ' − ' + bot_fmtNum(lo.price) + ')';
      }
      if (diff < 0 && items.some(function (i) { return i.type === hi.type; })) {
        return 'ймовірно: в файлі ' + bot_typeLabel_(lo.type) + ' замість ' + bot_typeGen_(hi.type) + ' (' + bot_fmtNum(hi.price) + ' − ' + bot_fmtNum(lo.price) + ')';
      }
    }
  }
  // 3) зайвий / відсутній виріб
  for (var c = 0; c < current.length; c++) {
    if (current[c].price === abs) {
      return diff > 0 ? 'ймовірно: у файлі зайвий виріб (' + bot_typeLabel_(current[c].type) + ' ' + bot_fmtNum(abs) + ')'
                      : 'ймовірно: у файлі не вистачає виробу (' + bot_typeLabel_(current[c].type) + ' ' + bot_fmtNum(abs) + ')';
    }
  }
  return '';
}

// ---------- підсумки ----------

/** Чи ТТН входить у «До оплати» з урахуванням рішень по спірних. */
function bot_payAmount(d) {
  if (d.category === 'OK') return d.tableSum;
  if (d.category === 'MISMATCH' && d.decision === 'table') return d.tableSum;
  if (d.category === 'MISMATCH' && d.decision === 'file') return d.fileSum;
  return null;
}

function bot_reconSummary(details) {
  var S = {
    ttnCount: details.length, fileTotal: bot_sumBy_(details, function (d) { return d.fileSum; }),
    pay: { count: 0, sum: 0, rows: 0 }, refusals: { count: 0, sum: 0 },
    cats: { OK: [], PAID: [], PARTIAL: [], MISMATCH: [], MISSING: [], DUP: [] },
    diffTotal: 0, problemCount: 0, deferredReminders: []
  };
  details.forEach(function (d) {
    S.cats[d.category].push(d);
    var amount = bot_payAmount(d);
    if (amount !== null) {
      S.pay.count++; S.pay.sum = bot_round2(S.pay.sum + amount); S.pay.rows += d.rowsCount;
      if (d.refusal) { S.refusals.count++; S.refusals.sum = bot_round2(S.refusals.sum + amount); }
    }
    if (d.category !== 'OK') { S.problemCount++; S.diffTotal = bot_round2(S.diffTotal + d.diff); }
    if (d.deferred) S.deferredReminders.push(d);
  });
  return S;
}

/** Попередня підтверджена звірка з тим самим хешем або тим самим набором ТТН. */
function bot_findPreviousRecon(history, hash, ttns) {
  var key = ttns.slice().sort().join(',');
  for (var i = 0; i < history.length; i++) {
    var h = history[i];
    if (h.status !== 'Підтверджено') continue;
    if ((hash && h.hash === hash) || (h.ttns && h.ttns.slice().sort().join(',') === key)) return h;
  }
  return null;
}

function bot_nextReconId(existingIds, date) {
  var prefix = 'З-' + bot_dayKey(date) + '-';
  var max = 0;
  existingIds.forEach(function (id) {
    if (String(id).indexOf(prefix) === 0) max = Math.max(max, parseInt(String(id).slice(prefix.length), 10) || 0);
  });
  return prefix + (max + 1);
}

// ---------- тексти ----------

function bot_orderLine_(o) { return '№' + o.no + ' ' + (o.type || 'виріб') + ' ' + bot_fmtNum(o.cost); }

/** Розбиває довгий текст по рядках на частини ≤ limit. */
function bot_splitText(text, limit) {
  limit = limit || 4000;
  var out = [], cur = '';
  String(text).split('\n').forEach(function (line) {
    if (cur && cur.length + 1 + line.length > limit) { out.push(cur); cur = line; }
    else cur = cur ? cur + '\n' + line : line;
  });
  if (cur) out.push(cur);
  return out;
}

function bot_splitMessages(parts, limit) {
  limit = limit || 4000;
  var out = [], cur = '';
  parts.forEach(function (p) {
    if (cur && (cur.length + 2 + p.length) > limit) { out.push(cur); cur = p; }
    else cur = cur ? cur + '\n\n' + p : p;
  });
  if (cur) out.push(cur);
  return out;
}

/** Зведення (5.3). meta: {id, fileName, warning}. */
function bot_buildReconSummary(meta, details) {
  var S = bot_reconSummary(details);
  var L = [];
  if (meta.warning) L.push('🔴 <b>' + bot_esc(meta.warning) + '</b>\n');
  L.push('📄 <b>Звірка ' + bot_esc(meta.id) + '</b> · ' + bot_esc(meta.fileName));
  L.push('ТТН у файлі: ' + S.ttnCount + ' · сума файлу: ' + bot_fmtMoney(S.fileTotal));
  L.push('');
  L.push('✅ До оплати: ' + S.pay.count + ' ТТН — ' + bot_fmtMoney(S.pay.sum));
  if (S.refusals.count) L.push('   з них відмов: ' + S.refusals.count + ' — ' + bot_fmtMoney(S.refusals.sum));
  var c = S.cats;
  if (c.PAID.length) L.push('🔁 Вже оплачено: ' + c.PAID.length + ' ТТН — ' + bot_fmtMoney(bot_sumBy_(c.PAID, function (d) { return d.fileSum; })));
  if (c.PARTIAL.length) L.push('⚠️ Частково оплачено: ' + c.PARTIAL.length + ' ТТН — ' + bot_fmtMoney(bot_sumBy_(c.PARTIAL, function (d) { return d.fileSum; })));
  if (c.MISMATCH.length) {
    var undecided = c.MISMATCH.filter(function (d) { return !d.decision; }).length;
    L.push('⚠️ Сума не збігається: ' + c.MISMATCH.length + ' ТТН — файл ' + bot_fmtNum(bot_sumBy_(c.MISMATCH, function (d) { return d.fileSum; })) +
      ' / таблиця ' + bot_fmtNum(bot_sumBy_(c.MISMATCH, function (d) { return d.tableSum; })) +
      (undecided < c.MISMATCH.length ? ' (вирішено: ' + (c.MISMATCH.length - undecided) + ')' : ''));
  }
  if (c.MISSING.length) L.push('❌ Немає в таблиці: ' + c.MISSING.length + ' ТТН — ' + bot_fmtMoney(bot_sumBy_(c.MISSING, function (d) { return d.fileSum; })));
  if (c.DUP.length) L.push('❌ Дубль у файлі: ' + c.DUP.length + ' ТТН — ' + bot_fmtMoney(bot_sumBy_(c.DUP, function (d) { return d.fileSum; })));

  if (!S.problemCount) {
    L.push('\n✅ Розбіжностей немає');
  } else {
    L.push('\n<b>Проблемні ТТН</b> (' + S.problemCount + '):');
    var probs = details.filter(function (d) { return d.category !== 'OK'; });
    probs.slice(0, 30).forEach(function (d) {
      var nos = d.orders.length ? d.orders.map(function (o) { return '№' + o.no; }).join(', ') + ' · ' + bot_esc(d.orders[0].print || '') : 'немає в таблиці';
      var sums = d.category === 'MISMATCH' || d.category === 'PARTIAL'
        ? 'файл ' + bot_fmtNum(d.fileSum) + ' / таблиця ' + bot_fmtNum(d.tableSum) : bot_fmtMoney(d.fileSum);
      L.push(bot_catIcon_(d.category) + ' ' + bot_code(d.ttn) + ' · ' + nos + ' · ' + sums + (d.decision ? ' · рішення: ' + bot_decisionLabel_(d.decision) : ''));
    });
    if (probs.length > 30) L.push('… ще ' + (probs.length - 30) + '. Повний список — аркуш «Звірки_деталі», фільтр за ID ' + bot_esc(meta.id));
  }
  S.deferredReminders.filter(function (d) { return d.deferred !== meta.id; }).forEach(function (d) {
    L.push('🔔 ' + bot_code(d.ttn) + ' — раніше відкладено у ' + bot_esc(d.deferred));
  });
  return L.join('\n');
}

function bot_catIcon_(cat) {
  return { OK: '✅', PAID: '🔁', PARTIAL: '⚠️', MISMATCH: '⚠️', MISSING: '❌', DUP: '❌' }[cat];
}

function bot_decisionLabel_(dec) {
  return { table: 'за таблицею', file: 'за файлом', defer: 'відкладено' }[dec] || '';
}

function bot_reconKeyboard(meta, details) {
  var S = bot_reconSummary(details);
  var rows = [];
  var first = [];
  if (S.pay.sum > 0) first.push({ text: '✅ Оплатити ' + bot_fmtMoney(S.pay.sum), callback_data: 'pay|' + meta.id });
  rows.push(first.length ? first : []);
  var second = [{ text: '📋 Деталі', callback_data: 'det|' + meta.id }, { text: '✖️ Скасувати', callback_data: 'cnc|' + meta.id }];
  rows.push(second);
  if (S.cats.MISMATCH.length) rows.push([{ text: '➕ Врахувати спірні', callback_data: 'dsp|' + meta.id }]);
  return { inline_keyboard: rows.filter(function (r) { return r.length; }) };
}

/** Друге повідомлення — лише розбіжності (5.4). null, якщо розбіжностей немає. */
function bot_buildDiffMessage(meta, details) {
  var S = bot_reconSummary(details);
  var c = S.cats;
  if (!(c.MISMATCH.length || c.PARTIAL.length || c.MISSING.length || c.PAID.length || c.DUP.length)) return null;
  var L = ['⚠️ <b>Розбіжності · ' + bot_esc(meta.id) + ' · ' + bot_esc(meta.fileName) + '</b>'];
  var total = S.diffTotal;
  L.push(total >= 0 ? 'Виробництво виставило на ' + bot_fmtMoney(total) + ' більше, ніж по таблиці'
                    : 'Виробництво виставило на ' + bot_fmtMoney(-total) + ' менше, ніж по таблиці');
  if (c.MISMATCH.length) {
    L.push('\n<b>Сума не збігається (' + c.MISMATCH.length + '):</b>');
    c.MISMATCH.forEach(function (d) {
      L.push('• ' + bot_code(d.ttn) + ' — файл ' + bot_fmtNum(d.fileSum) + ' / таблиця ' + bot_fmtNum(d.tableSum) + ' → ' + bot_fmtSigned(d.diff));
      L.push('  ' + d.orders.map(bot_orderLine_).map(bot_esc).join(' · '));
      if (d.hint) L.push('  ' + bot_esc(d.hint));
    });
  }
  if (c.PARTIAL.length) {
    L.push('\n<b>Частково оплачено (' + c.PARTIAL.length + '):</b>');
    c.PARTIAL.forEach(function (d) {
      L.push('• ' + bot_code(d.ttn) + ' — файл ' + bot_fmtNum(d.fileSum) + ' / таблиця ' + bot_fmtNum(d.tableSum) + ' → ' + bot_fmtSigned(d.diff));
      L.push('  ' + d.orders.map(bot_orderLine_).map(bot_esc).join(' · '));
      L.push('  частину рядків уже оплачено' + (d.paidRecon ? ' (' + bot_esc(d.paidRecon) + ')' : '') + ' — виправте в таблиці вручну і надішліть файл знову');
    });
  }
  if (c.PAID.length) {
    L.push('\n<b>Вже оплачено раніше (' + c.PAID.length + '):</b>');
    c.PAID.forEach(function (d) {
      L.push('• ' + bot_code(d.ttn) + ' — ' + bot_fmtMoney(d.fileSum) + ' · оплачено ' + bot_esc(d.paidRecon || 'раніше') + ' → ' + bot_fmtSigned(d.diff));
    });
  }
  if (c.MISSING.length) {
    L.push('\n<b>Немає в таблиці (' + c.MISSING.length + '):</b>');
    c.MISSING.forEach(function (d) {
      L.push('• ' + bot_code(d.ttn) + ' — ' + bot_fmtMoney(d.fileSum) + ' → ' + bot_fmtSigned(d.diff) + (d.hint ? '\n  ' + bot_esc(d.hint) : ''));
    });
  }
  if (c.DUP.length) {
    L.push('\n<b>Дубль у файлі (' + c.DUP.length + '):</b>');
    c.DUP.forEach(function (d) { L.push('• ' + bot_code(d.ttn) + ' — ' + bot_fmtMoney(d.fileSum) + ' → ' + bot_fmtSigned(d.diff)); });
  }
  L.push('\n<b>Разом різниця: ' + bot_fmtSigned(total) + '</b>');
  return L.join('\n');
}

function bot_diffKeyboard(meta, details, fileUrl) {
  var S = bot_reconSummary(details);
  var rows = [[{ text: '📤 Текст для виробництва', callback_data: 'sup|' + meta.id }]];
  if (S.cats.MISMATCH.length) rows[0].push({ text: '⚖️ Вирішити по кожній ТТН', callback_data: 'dsp|' + meta.id });
  if (fileUrl) rows.push([{ text: '📁 Файл', url: fileUrl }]);
  return { inline_keyboard: rows };
}

/** Нейтральний текст для пересилання виробництву (без ID звірок і підказок). */
function bot_buildSupplierText(meta, details) {
  var S = bot_reconSummary(details);
  var c = S.cats;
  var L = ['У файлі ' + bot_esc(meta.fileName) + ' не сходяться:'];
  c.MISMATCH.forEach(function (d) {
    L.push('• ' + bot_code(d.ttn) + ' — у вас ' + bot_fmtNum(d.fileSum) + ', у нас ' + bot_fmtNum(d.tableSum) +
      ' (' + d.orders.map(function (o) { return '№' + o.no; }).join(', ') + ')');
  });
  c.PARTIAL.forEach(function (d) {
    L.push('• ' + bot_code(d.ttn) + ' — у вас ' + bot_fmtNum(d.fileSum) + ', у нас ' + bot_fmtNum(d.tableSum) + ', частину вже оплачено');
  });
  c.PAID.forEach(function (d) { L.push('• ' + bot_code(d.ttn) + ' — ' + bot_fmtNum(d.fileSum) + ', вже оплачено раніше'); });
  c.MISSING.forEach(function (d) { L.push('• ' + bot_code(d.ttn) + ' — ' + bot_fmtNum(d.fileSum) + ', у нас такої ТТН немає'); });
  c.DUP.forEach(function (d) { L.push('• ' + bot_code(d.ttn) + ' — вказана у файлі двічі'); });
  L.push('Перевірте, будь ласка.');
  return L.join('\n');
}

/** «Деталі»: список проблемних ТТН (без обмеження 30), розбитий на повідомлення. */
function bot_buildDetailsMessages(meta, details) {
  var probs = details.filter(function (d) { return d.category !== 'OK'; });
  if (!probs.length) return ['✅ Усі ТТН збігаються, розбіжностей немає.'];
  var parts = ['📋 <b>Деталі · ' + bot_esc(meta.id) + '</b> · проблемних ТТН: ' + probs.length];
  probs.forEach(function (d) {
    var s = bot_catIcon_(d.category) + ' ' + bot_code(d.ttn) + ' — ' + BOT_CAT_LABEL[d.category].replace(/^\S+\s/, '') + '\n   файл ' + bot_fmtNum(d.fileSum) + ' / таблиця ' + bot_fmtNum(d.tableSum) + ' → ' + bot_fmtSigned(d.diff);
    if (d.orders.length) s += '\n   ' + d.orders.map(bot_orderLine_).map(bot_esc).join(' · ');
    if (d.hint) s += '\n   ' + bot_esc(d.hint);
    parts.push(s);
  });
  return bot_splitMessages(parts, 3900);
}

// ---------- оплата ----------

/** Що саме буде позначено «Оплачено». */
function bot_planPayment(details) {
  var ttns = [], rows = [], sum = 0;
  details.forEach(function (d) {
    var amount = bot_payAmount(d);
    if (amount === null) return;
    ttns.push(d.ttn); sum = bot_round2(sum + amount);
    d.orders.forEach(function (o) { rows.push(o.row); });
  });
  return { ttns: ttns, rows: rows, sum: sum };
}

/**
 * Перевірка перед підтвердженням (6.2.3): жодна з ТТН не стала «Оплачено» і сума не змінилась.
 * @return список ТТН, що змінилися (порожній — усе гаразд)
 */
function bot_recheckPayable(details, freshOrders) {
  var byTtn = {};
  freshOrders.forEach(function (o) { if (o.ttn) (byTtn[o.ttn] = byTtn[o.ttn] || []).push(o); });
  var changed = [];
  details.forEach(function (d) {
    if (bot_payAmount(d) === null) return;
    var rows = byTtn[d.ttn] || [];
    var sum = bot_sumBy_(rows, function (r) { return Number(r.cost) || 0; });
    var anyPaid = rows.some(function (r) { return r.paid === 'Оплачено'; });
    var expected = d.decision === 'file' ? d.fileSum : d.tableSum;
    if (anyPaid || rows.length !== d.rowsCount || Math.abs(sum - expected) > 0.005) changed.push(d.ttn);
  });
  return changed;
}

/** Зміна собівартості «за файлом»: різницю кладемо на перший рядок з ціною, стару суму — у примітку. */
function bot_planCostUpdate(orders, fileSum, reconId) {
  var tableSum = bot_sumBy_(orders, function (o) { return Number(o.cost) || 0; });
  var diff = bot_round2(fileSum - tableSum);
  var target = null;
  orders.forEach(function (o) { if (!target && (Number(o.cost) || 0) > 0) target = o; });
  if (!target) target = orders[0];
  var newCost = bot_round2((Number(target.cost) || 0) + diff);
  if (newCost < 0) newCost = 0;
  var tag = 'Собівартість ТТН змінено за файлом ' + reconId + ': було ' + bot_fmtNum(tableSum) + ' → стало ' + bot_fmtNum(fileSum);
  return { row: target._row, cost: newCost, note: (target.note ? target.note + '; ' : '') + tag, oldSum: tableSum, newSum: fileSum };
}

/** Підсумок боргу: собівартість усього − оплати; неоплачені, але вже доставлені ТТН. */
function bot_computeDebt(orders, payments) {
  var cost = bot_sumBy_(orders, function (o) { return Number(o.cost) || 0; });
  var paid = bot_sumBy_(payments, function (p) { return Number(p.sum) || 0; });
  var groups = {};
  orders.forEach(function (o) {
    if (!o.ttn || o.paid === 'Оплачено' || o.status !== 'В роботі') return;
    if (o.stage !== 'Отримано' && o.stage !== 'Відмова') return;
    (groups[o.ttn] = groups[o.ttn] || []).push(o);
  });
  var keys = Object.keys(groups).filter(function (k) { return bot_sumBy_(groups[k], function (o) { return Number(o.cost) || 0; }) > 0; });   // ТТН лише з нульових рядків боргу не має
  return {
    cost: cost, paid: paid, debt: bot_round2(cost - paid),
    unpaidDelivered: { count: keys.length, sum: bot_sumBy_(keys, function (k) { return bot_sumBy_(groups[k], function (o) { return Number(o.cost) || 0; }); }) }
  };
}


// ======================= Reconcile.gs =======================
/**
 * Reconcile.gs — Модулі 2–3: звірка файлу виробництва, підтвердження оплати, відкат, запис в «Оплати»,
 * архів файлів. Чиста логіка — в ReconcileLogic.gs; тут усе, що торкається Telegram / Google.
 */

var BOT_DECISION_TEXT_ = { table: 'за таблицею', file: 'за файлом', defer: 'відкладено' };
var BOT_DECISION_CODE_ = { 'за таблицею': 'table', 'за файлом': 'file', 'відкладено': 'defer' };
var BOT_ARCHIVE_FOLDER_NAME = 'Монокло — файли виробництва';

// =====================================================================
// Читання файлу
// =====================================================================

function bot_hex_(bytes) {
  return bytes.map(function (b) { return ((b < 0 ? b + 256 : b).toString(16)).replace(/^(.)$/, '0$1'); }).join('');
}

function bot_blobToValues_(blob, name) {
  if (/\.csv$/i.test(name)) {
    // Excel в Україні зберігає CSV у windows-1251: якщо як UTF-8 заголовки не впізнано — пробуємо 1251
    var decode = function (charset) {
      var text = blob.getDataAsString(charset).replace(/^\uFEFF/, '');
      var first = text.split('\n')[0];
      var delim = (first.indexOf(';') >= 0 && first.indexOf(',') < 0) ? ';' : (first.indexOf('\t') >= 0 && first.indexOf(',') < 0 ? '\t' : ',');
      return Utilities.parseCsv(text, delim);
    };
    var utf = decode('UTF-8');
    if (bot_parseProductionFile(utf).error) {
      try { var cp = decode('windows-1251'); if (!bot_parseProductionFile(cp).error) return cp; } catch (e) { /* лишаємо UTF-8 */ }
    }
    return utf;
  }
  var mime = /\.xls$/i.test(name) ? 'application/vnd.ms-excel' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  var src = blob.copyBlob().setContentType(mime);
  var tmp = Drive.Files.insert({ title: 'tmp-reconcile-' + Date.now(), mimeType: MimeType.GOOGLE_SHEETS }, src, { convert: true });
  try {
    var sheets = SpreadsheetApp.openById(tmp.id).getSheets();
    for (var i = 0; i < sheets.length; i++) {
      if (sheets[i].getLastRow() > 0) return sheets[i].getDataRange().getValues();
    }
    return [];
  } finally {
    try { Drive.Files.remove(tmp.id); } catch (e) { bot_log('УВАГА', 'не видалився тимчасовий файл', e.message); }
  }
}

// =====================================================================
// Архів файлів (5.5)
// =====================================================================

function bot_archiveFolder_() {
  var id = bot_setting('ARCHIVE_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* створимо нову */ } }
  var parents = DriveApp.getFileById(bot_ss().getId()).getParents();
  var parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  var existing = parent.getFoldersByName(BOT_ARCHIVE_FOLDER_NAME);
  var folder = existing.hasNext() ? existing.next() : parent.createFolder(BOT_ARCHIVE_FOLDER_NAME);
  bot_setSetting('ARCHIVE_FOLDER_ID', folder.getId());
  return folder;
}

function bot_archiveFile(blob, reconId, name) {
  var folder = bot_archiveFolder_();
  var safe = String(name).replace(/[\\\/:*?"<>|]/g, '_');
  var file = folder.createFile(blob.copyBlob().setName(bot_dayKey(new Date()) + '_' + reconId + '_' + safe));
  return file.getUrl();
}

// =====================================================================
// Аркуші «Звірки» і «Звірки_деталі»
// =====================================================================

function bot_reconSheet_() { return bot_sheet(BOT_SHEETS.recon); }

function bot_reconList() {
  var sh = bot_reconSheet_();
  var map = bot_headerMap(sh, BOT_RECON_COLS);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  return vals.map(function (r, i) {
    var o = { _row: i + 2 };
    BOT_RECON_COLS.forEach(function (c) { o[c[0]] = r[map[c[0]] - 1]; });
    o.id = String(o.id);
    return o;
  }).filter(function (o) { return o.id; });
}

function bot_reconGet(id) {
  var list = bot_reconList();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function bot_reconPatch(id, fields) {
  var sh = bot_reconSheet_();
  var map = bot_headerMap(sh, BOT_RECON_COLS);
  var rec = bot_reconGet(id);
  if (!rec) throw new Error('Звірку ' + id + ' не знайдено');
  Object.keys(fields).forEach(function (k) { if (map[k]) sh.getRange(rec._row, map[k]).setValue(fields[k]); });
}

function bot_detailRows_(id) {
  var sh = bot_sheet(BOT_SHEETS.reconDetails);
  var map = bot_headerMap(sh, BOT_DETAIL_COLS);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var out = [];
  vals.forEach(function (r, i) {
    if (String(r[map.recon - 1]) !== id) return;
    out.push({ _row: i + 2, ttn: bot_normTtn(r[map.ttn - 1]), decision: BOT_DECISION_CODE_[r[map.decision - 1]] || '', category: r[map.category - 1] });
  });
  return out;
}

function bot_writeDetails_(id, details) {
  var sh = bot_sheet(BOT_SHEETS.reconDetails);
  var map = bot_headerMap(sh, BOT_DETAIL_COLS);
  var width = sh.getLastColumn();
  var start = sh.getLastRow() + 1;
  var rows = details.map(function (d) {
    var arr = []; for (var i = 0; i < width; i++) arr.push('');
    var set = function (k, v) { arr[map[k] - 1] = v; };
    set('recon', id); set('ttn', d.ttn);
    set('orders', d.orders.map(function (o) { return o.no; }).join(', '));
    set('items', d.orders.map(function (o) { return (o.type || 'виріб') + ' ' + o.cost; }).join('; '));
    set('fileSum', d.fileSum); set('tableSum', d.tableSum); set('diff', d.diff); set('fileStatus', d.fileStatus);
    set('category', BOT_CAT_LABEL[d.category]); set('decision', BOT_DECISION_TEXT_[d.decision] || '');
    return arr;
  });
  if (!rows.length) return;
  if (start + rows.length - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), start + rows.length - sh.getMaxRows() + 100);
  sh.getRange(start, map.ttn, rows.length, 1).setNumberFormat('@');
  sh.getRange(start, 1, rows.length, width).setValues(rows);
}

function bot_setDetailDecision_(id, ttn, decision) {
  var sh = bot_sheet(BOT_SHEETS.reconDetails);
  var map = bot_headerMap(sh, BOT_DETAIL_COLS);
  bot_detailRows_(id).forEach(function (r) {
    if (r.ttn === ttn) sh.getRange(r._row, map.decision).setValue(BOT_DECISION_TEXT_[decision] || '');
  });
}

/** Оновити категорії/суми в «Звірки_деталі» для звірки id (після підтвердження). */
function bot_refreshDetails_(id, details) {
  var sh = bot_sheet(BOT_SHEETS.reconDetails);
  var map = bot_headerMap(sh, BOT_DETAIL_COLS);
  var byTtn = {}; details.forEach(function (d) { byTtn[d.ttn] = d; });
  var rows = bot_detailRows_(id).filter(function (r) { return byTtn[r.ttn]; });
  // рядки однієї звірки записані підряд; якщо їх порядок змінили сортуванням — пишемо відрізками
  var i = 0;
  while (i < rows.length) {
    var j = i;
    while (j + 1 < rows.length && rows[j + 1]._row === rows[j]._row + 1) j++;
    var vals = [];
    for (var t = i; t <= j; t++) { var d = byTtn[rows[t].ttn]; vals.push([d.tableSum, d.diff, BOT_CAT_LABEL[d.category]]); }
    var cols = [map.tableSum, map.diff, map.category];
    if (cols[1] === cols[0] + 1 && cols[2] === cols[1] + 1) sh.getRange(rows[i]._row, cols[0], vals.length, 3).setValues(vals);
    else for (var c = 0; c < 3; c++) sh.getRange(rows[i]._row, cols[c], vals.length, 1).setValues(vals.map(function (v) { return [v[c]]; }));
    i = j + 1;
  }
}

// =====================================================================
// Побудова / оновлення зведення з поточного стану таблиці
// =====================================================================

function bot_fileRowsFromJson_(json) {
  return JSON.parse(json).map(function (a) {
    return { ttn: a[0], price: a[1], refusal: !!a[2], chatNo: a[3] || null, status: a[4] || '', note: '' };
  });
}

var BOT_CELL_LIMIT_ = 48000;      // у клітинку Google Таблиць влазить до 50 000 символів

/** Дані файлу для «Звірок». Якщо не вміщаються — стискаємо (без статусів); null — файл завеликий. */
function bot_fileRowsToJson_(rows) {
  var full = JSON.stringify(rows.map(function (r) { return [r.ttn, r.price, r.refusal ? 1 : 0, r.chatNo || 0, String(r.status || '').slice(0, 24)]; }));
  if (full.length <= BOT_CELL_LIMIT_) return full;
  var compact = JSON.stringify(rows.map(function (r) { return [r.ttn, r.price, r.refusal ? 1 : 0]; }));
  return compact.length <= BOT_CELL_LIMIT_ ? compact : null;
}

/** Перерахувати details для звірки з поточним станом таблиці + збережені рішення. */
function bot_reconDetailsNow_(rec) {
  var fileRows = bot_fileRowsFromJson_(rec.fileData);
  var details = bot_reconcileCompute(fileRows, bot_readOrders(), { priceRows: bot_readPriceRows(), today: new Date() });
  var decisions = {};
  bot_detailRows_(rec.id).forEach(function (r) { if (r.decision) decisions[r.ttn] = r.decision; });
  details.forEach(function (d) { if (decisions[d.ttn] && d.category !== 'DUP' && d.category !== 'MISSING' && d.category !== 'PAID') d.decision = decisions[d.ttn]; });
  return details;
}

function bot_reconMeta_(rec, warning) { return { id: rec.id, fileName: rec.fileName, warning: warning || '' }; }

function bot_refMsg_(rec) {
  var m = String(rec.summaryMsg || '').split(':');
  return m.length === 2 ? { chatId: m[0], msgId: Number(m[1]) } : null;
}

/** Оновити текст і кнопки зведення в Telegram і суму «До оплати» в «Звірках». */
function bot_reconRerender_(rec, details) {
  var S = bot_reconSummary(details);
  bot_reconPatch(rec.id, { toPay: S.pay.sum, diff: S.diffTotal });
  var ref = bot_refMsg_(rec);
  if (ref) bot_edit(ref.chatId, ref.msgId, bot_buildReconSummary(bot_reconMeta_(rec), details), bot_reconKeyboard(bot_reconMeta_(rec), details));
}

// =====================================================================
// Звірка: прийом файлу
// =====================================================================

function bot_onDocument(msg) {
  var chatId = msg.chat.id, doc = msg.document;
  var name = doc.file_name || 'file.xlsx';
  if (!/\.(xlsx|xls|csv)$/i.test(name)) {
    return bot_send(chatId, 'Для звірки надішліть файл Excel (.xlsx, .xls) або .csv. Файл «' + bot_esc(name) + '» не підходить.');
  }
  if (doc.file_size && doc.file_size > 19 * 1024 * 1024) return bot_send(chatId, 'Файл завеликий (понад 20 МБ).');
  bot_send(chatId, '⏳ Отримав «' + bot_esc(name) + '», рахую звірку…');
  var blob = bot_downloadFile(doc.file_id, name);
  bot_reconcileFile(chatId, blob, name);
}

function bot_reconcileFile(chatId, blob, name) {
  var values = bot_blobToValues_(blob, name);
  var parsed = bot_parseProductionFile(values);
  if (parsed.error) return bot_send(chatId, '⚠️ ' + bot_esc(parsed.error));
  if (!parsed.rows.length) return bot_send(chatId, '⚠️ У файлі «' + bot_esc(name) + '» немає жодної ТТН із сумою.');
  var fileJson = bot_fileRowsToJson_(parsed.rows);
  if (fileJson === null) {
    return bot_send(chatId, '⚠️ Файл завеликий: ' + parsed.rows.length + ' ТТН. За раз бот обробляє до ≈1 500 ТТН — розділіть файл на кілька частин і надішліть окремо. Нічого не змінено.');
  }
  var hash = bot_hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, blob.getBytes()));

  var created = bot_withLock(function () {
    var now = new Date();
    var recons = bot_reconList();
    var id = bot_nextReconId(recons.map(function (r) { return r.id; }), now);
    var orders = bot_readOrders();
    var details = bot_reconcileCompute(parsed.rows, orders, { priceRows: bot_readPriceRows(), today: now });
    var S = bot_reconSummary(details);

    // Повторна обробка того самого файлу після збою (зведення не дійшло) — не створюємо другу чернетку й архів
    var orphan = null;
    recons.forEach(function (r) {
      if (!orphan && r.status === 'Чернетка' && String(r.hash) === hash && !r.summaryMsg && r.date && now.getTime() - new Date(r.date).getTime() < 1800000) orphan = r;
    });
    if (orphan) return { id: orphan.id, details: details, warning: '', fileUrl: String(orphan.fileLink || '') };

    // чи не оплачували цей файл / цей набір ТТН раніше
    var confirmed = recons.filter(function (r) { return r.status === 'Підтверджено'; });
    var history = confirmed.map(function (r) { return { id: r.id, date: r.date, hash: String(r.hash), status: r.status, ttns: [] }; });
    if (history.length) {
      var wanted = {}; confirmed.forEach(function (r) { wanted[r.id] = []; });
      var dsh = bot_sheet(BOT_SHEETS.reconDetails); var dmap = bot_headerMap(dsh, BOT_DETAIL_COLS);
      if (dsh.getLastRow() >= 2) {
        dsh.getRange(2, 1, dsh.getLastRow() - 1, dsh.getLastColumn()).getValues().forEach(function (r) {
          var rid = String(r[dmap.recon - 1]); if (wanted[rid]) wanted[rid].push(bot_normTtn(r[dmap.ttn - 1]));
        });
      }
      history.forEach(function (h) { h.ttns = wanted[h.id]; });
    }
    var prev = bot_findPreviousRecon(history, hash, parsed.rows.map(function (r) { return r.ttn; }));
    var warning = prev ? 'Цей файл уже оплачено звіркою ' + prev.id + (prev.date ? ' від ' + bot_fmtDate(new Date(prev.date)) : '') : '';

    var fileUrl = '';
    try { fileUrl = bot_archiveFile(blob, id, name); } catch (e) { bot_log('ПОМИЛКА', 'архів файлу', e.message); }

    var sh = bot_reconSheet_(); var map = bot_headerMap(sh, BOT_RECON_COLS);
    var arr = []; for (var i = 0; i < sh.getLastColumn(); i++) arr.push('');
    var set = function (k, v) { arr[map[k] - 1] = v; };
    set('id', id); set('date', now); set('fileLink', fileUrl); set('hash', hash); set('ttnCount', S.ttnCount);
    set('fileSum', S.fileTotal); set('toPay', S.pay.sum); set('diff', S.diffTotal); set('status', 'Чернетка');
    set('fileName', name); set('fileData', fileJson);
    var row = sh.getLastRow() + 1;
    sh.getRange(row, map.date).setNumberFormat('dd.mm.yyyy hh:mm');
    sh.getRange(row, map.hash).setNumberFormat('@');
    sh.getRange(row, map.summaryMsg).setNumberFormat('@');            // «чат:повідомлення» — інакше Google може прочитати як час
    sh.getRange(row, map.fileName).setNumberFormat('@');
    sh.getRange(row, 1, 1, arr.length).setValues([arr]);
    bot_writeDetails_(id, details);
    bot_log('ІНФО', 'звірка ' + id, name + ' · ТТН ' + S.ttnCount + ' · до оплати ' + S.pay.sum);
    return { id: id, details: details, warning: warning, fileUrl: fileUrl };
  });

  var meta = { id: created.id, fileName: name, warning: created.warning };
  var res = bot_send(chatId, bot_buildReconSummary(meta, created.details), { keyboard: bot_reconKeyboard(meta, created.details) });
  if (!res.ok) {                                                // без зведення й кнопок чернетка марна — не лишаємо «висіти»
    bot_withLock(function () { bot_reconPatch(created.id, { status: 'Скасовано' }); });
    bot_send(chatId, '⚠️ Не вдалося надіслати зведення звірки ' + bot_esc(created.id) + ' (' + bot_esc(bot_scrub(res.description)) +
      '). Чернетку скасовано, таблиця не змінювалась, файл збережено в архіві. Надішліть файл ще раз.');
    return;
  }
  bot_reconPatch(created.id, { summaryMsg: chatId + ':' + res.result.message_id });
  if (parsed.warnings && parsed.warnings.length) bot_send(chatId, '⚠️ ' + parsed.warnings.map(bot_esc).join('\n⚠️ '));
  if (parsed.skipped.length) {
    bot_send(chatId, '⚠️ Пропущено рядків файлу: ' + parsed.skipped.length + '\n' + parsed.skipped.slice(0, 10).map(function (s) { return 'рядок ' + s.line + ': ' + bot_esc(s.reason); }).join('\n'));
  }
  var diffText = bot_buildDiffMessage(meta, created.details);
  if (diffText) {
    var diffParts = bot_splitText(diffText, 3900);
    diffParts.forEach(function (part, i) {
      bot_send(chatId, part, i === diffParts.length - 1 ? { keyboard: bot_diffKeyboard(meta, created.details, created.fileUrl) } : {});
    });
  }
}

// =====================================================================
// Кнопки звірки
// =====================================================================

function bot_reconCallback(parts, ctx) {
  var act = parts[0], id = parts[1];
  var cbId = ctx.cb.id;
  var rec = bot_reconGet(id);
  if (!rec) return bot_answerCb(cbId, 'Звірку ' + id + ' не знайдено', true);
  var isDraft = rec.status === 'Чернетка';

  switch (act) {
    case 'det': {
      bot_answerCb(cbId);
      var d = bot_reconDetailsNow_(rec);
      return bot_sendMany(ctx.chatId, bot_buildDetailsMessages(bot_reconMeta_(rec), d).concat(rec.fileLink ? ['📁 <a href="' + rec.fileLink + '">Файл у архіві</a> · аркуш «Звірки_деталі», фільтр за ID ' + bot_esc(id)] : []));
    }
    case 'sup': {
      bot_answerCb(cbId);
      return bot_send(ctx.chatId, bot_buildSupplierText(bot_reconMeta_(rec), bot_reconDetailsNow_(rec)));
    }
    case 'cnc': {
      if (!isDraft) return bot_answerCb(cbId, 'Вже ' + String(rec.status).toLowerCase() + ' — скасувати не можна', true);
      bot_withLock(function () { bot_reconPatch(id, { status: 'Скасовано' }); });
      bot_answerCb(cbId, 'Скасовано');
      return bot_edit(ctx.chatId, ctx.msgId, bot_buildReconSummary(bot_reconMeta_(rec), bot_reconDetailsNow_(rec)) + '\n\n✖️ <b>Скасовано</b> — таблиця не змінювалась.');
    }
    case 'dsp': return bot_decisionList_(rec, ctx);
    case 'rs': return bot_decisionTap_(rec, parts, ctx);
    case 'rsy': return bot_decisionApplyFile_(rec, Number(parts[2]), ctx);
    case 'rsn': return bot_decisionShowButtons_(rec, Number(parts[2]), ctx, bot_reconDetailsNow_(rec));
    case 'pay': return bot_payAsk_(rec, ctx);
    case 'payn': bot_answerCb(cbId, 'Ок'); return bot_tgRaw('deleteMessage', { chat_id: ctx.chatId, message_id: ctx.msgId });
    case 'payy': return bot_payConfirm_(rec, ctx);
    case 'opy': return bot_paymentRecord_(rec, Number(parts[2]), ctx);
    case 'opc':
      bot_answerCb(cbId);
      bot_awaitPut(ctx.userId, { kind: 'paySum', id: id });
      return bot_send(ctx.chatId, '✏️ Напишіть суму оплати числом (наприклад, <code>25000</code>).');
    case 'opn': bot_answerCb(cbId, 'Ок'); return bot_edit(ctx.chatId, ctx.msgId, 'Добре, оплату в аркуші «Оплати» внесіть самі.');
    case 'undy': return bot_undoDo_(rec, ctx);
    case 'undn': bot_answerCb(cbId, 'Ок'); return bot_edit(ctx.chatId, ctx.msgId, 'Відкат не виконано.');
  }
}

// ---------- спірні ТТН ----------

function bot_decisionKeyboard_(id, idx, d) {
  return { inline_keyboard: [[
    { text: 'За таблицею ' + bot_fmtNum(d.tableSum), callback_data: 'rs|' + id + '|' + idx + '|t' },
    { text: 'За файлом ' + bot_fmtNum(d.fileSum), callback_data: 'rs|' + id + '|' + idx + '|f' },
    { text: 'Відкласти', callback_data: 'rs|' + id + '|' + idx + '|d' }]] };
}

function bot_decisionText_(d) {
  return '⚖️ ' + bot_code(d.ttn) + '\nфайл ' + bot_fmtNum(d.fileSum) + ' / таблиця ' + bot_fmtNum(d.tableSum) + ' → ' + bot_fmtSigned(d.diff) + '\n' +
    d.orders.map(bot_orderLine_).map(bot_esc).join(' · ') + (d.hint ? '\n' + bot_esc(d.hint) : '') +
    (d.decision ? '\n<b>Рішення: ' + bot_decisionLabel_(d.decision) + '</b>' : '');
}

function bot_decisionList_(rec, ctx) {
  if (rec.status !== 'Чернетка') return bot_answerCb(ctx.cb.id, 'Звірка вже ' + String(rec.status).toLowerCase(), true);
  var details = bot_reconDetailsNow_(rec);
  var list = [];
  details.forEach(function (d, i) { if (d.category === 'MISMATCH' || (d.decision && d.category === 'OK')) list.push({ d: d, i: i }); });
  var mism = list.filter(function (x) { return x.d.category === 'MISMATCH'; });
  if (!mism.length) return bot_answerCb(ctx.cb.id, 'Спірних ТТН немає', true);
  bot_answerCb(ctx.cb.id);
  mism.slice(0, 20).forEach(function (x) {
    bot_send(ctx.chatId, bot_decisionText_(x.d), { keyboard: bot_decisionKeyboard_(rec.id, x.i, x.d) });
  });
  if (mism.length > 20) bot_send(ctx.chatId, 'Показано перші 20 із ' + mism.length + ' спірних ТТН.');
}

function bot_decisionShowButtons_(rec, idx, ctx, details) {
  var d = details[idx];
  bot_answerCb(ctx.cb.id);
  bot_edit(ctx.chatId, ctx.msgId, bot_decisionText_(d), bot_decisionKeyboard_(rec.id, idx, d));
}

function bot_decisionTap_(rec, parts, ctx) {
  var idx = Number(parts[2]), code = parts[3];
  if (rec.status !== 'Чернетка') return bot_answerCb(ctx.cb.id, 'Звірка вже ' + String(rec.status).toLowerCase(), true);
  var details = bot_reconDetailsNow_(rec);
  var d = details[idx];
  if (!d) return bot_answerCb(ctx.cb.id, 'ТТН не знайдено', true);
  if (code === 'f') {
    bot_answerCb(ctx.cb.id);
    return bot_edit(ctx.chatId, ctx.msgId, bot_decisionText_(d) + '\n\nОновити собівартість ТТН з <b>' + bot_fmtNum(d.tableSum) + '</b> на <b>' + bot_fmtNum(d.fileSum) +
      '</b> грн? Стару суму запишу в «Примітку».', { inline_keyboard: [[{ text: '✅ Так, за файлом', callback_data: 'rsy|' + rec.id + '|' + idx }, { text: 'Ні', callback_data: 'rsn|' + rec.id + '|' + idx }]] });
  }
  var dec = code === 't' ? 'table' : 'defer';
  bot_withLock(function () {
    bot_applyDecisionMarks_(rec.id, d, dec);
    bot_setDetailDecision_(rec.id, d.ttn, dec);
  });
  d.decision = dec;
  bot_answerCb(ctx.cb.id, bot_decisionLabel_(dec));
  bot_edit(ctx.chatId, ctx.msgId, bot_decisionText_(d), bot_decisionKeyboard_(rec.id, idx, d));
  bot_reconRerender_(rec, bot_reconDetailsNow_(rec));
}

/** «Відкласти» ставить «Спірна» + примітку; інший вибір знімає цю позначку. */
function bot_applyDecisionMarks_(reconId, d, decision) {
  var tag = 'Спірна, ' + reconId;
  var patches = [];
  var current = bot_readOrders().filter(function (o) { return o.ttn === d.ttn; });
  current.forEach(function (o) {
    var notes = o.note.split('; ').filter(function (s) { return s && s.indexOf('Спірна, ') !== 0; });
    var fields;
    if (decision === 'defer') { notes.push(tag); fields = { paid: 'Спірна', note: notes.join('; ') }; }
    else if (o.paid === 'Спірна') { fields = { paid: 'Не оплачено', note: notes.join('; ') }; }
    if (fields) patches.push({ row: o._row, fields: fields });
  });
  bot_patchOrders(patches);
}

function bot_decisionApplyFile_(rec, idx, ctx) {
  if (rec.status !== 'Чернетка') return bot_answerCb(ctx.cb.id, 'Звірка вже ' + String(rec.status).toLowerCase(), true);
  var details = bot_reconDetailsNow_(rec);
  var d = details[idx];
  bot_withLock(function () {
    var orders = bot_readOrders().filter(function (o) { return o.ttn === d.ttn; });
    if (orders.some(function (o) { return o.paid === 'Оплачено'; })) throw new Error('ТТН уже оплачена — змінювати не можна');
    var plan = bot_planCostUpdate(orders, d.fileSum, rec.id);
    if (Math.abs(plan.oldSum - plan.newSum) > 0.005) {
      bot_patchOrders([{ row: plan.row, fields: { cost: plan.cost, note: plan.note } }].concat(
        orders.filter(function (o) { return o.paid === 'Спірна'; }).map(function (o) { return { row: o._row, fields: { paid: 'Не оплачено' } }; })));
    }
    bot_setDetailDecision_(rec.id, d.ttn, 'file');
  });
  bot_answerCb(ctx.cb.id, 'Собівартість оновлено');
  var fresh = bot_reconDetailsNow_(rec);
  var nd = fresh[idx]; nd.decision = 'file';
  bot_edit(ctx.chatId, ctx.msgId, '⚖️ ' + bot_code(d.ttn) + '\n✅ Рішення: за файлом — собівартість ТТН тепер ' + bot_fmtNum(d.fileSum) + ' грн.');
  bot_reconRerender_(rec, fresh);
}

// ---------- підтвердження оплати ----------

function bot_payAsk_(rec, ctx) {
  if (rec.status !== 'Чернетка') return bot_answerCb(ctx.cb.id, 'Вже ' + String(rec.status).toLowerCase() + (rec.confirmedAt ? ' ' + bot_fmtDateTime(new Date(rec.confirmedAt)) : ''), true);
  var d = bot_reconDetailsNow_(rec);
  var plan = bot_planPayment(d);
  if (!plan.rows.length) return bot_answerCb(ctx.cb.id, 'Нічого оплачувати', true);
  bot_answerCb(ctx.cb.id);
  bot_send(ctx.chatId, '❓ <b>Точно?</b> Буде позначено <b>' + plan.rows.length + '</b> ' + bot_plural(plan.rows.length, 'рядок', 'рядки', 'рядків') + ' на <b>' + bot_fmtMoney(plan.sum) + '</b> (ТТН: ' + plan.ttns.length + ').',
    { keyboard: { inline_keyboard: [[{ text: 'Так, оплатити', callback_data: 'payy|' + rec.id }, { text: 'Ні', callback_data: 'payn|' + rec.id }]] } });
}

function bot_payConfirm_(rec0, ctx) {
  var out = bot_withLock(function () {
    var rec = bot_reconGet(rec0.id);                                  // свіжий стан під блокуванням
    if (rec.status !== 'Чернетка') return { error: 'Вже ' + String(rec.status).toLowerCase() + (rec.confirmedAt ? ' ' + bot_fmtDateTime(new Date(rec.confirmedAt)) : '') };
    if (rec.date && Date.now() - new Date(rec.date).getTime() > 48 * 3600000) return { error: 'Чернетка старша за 48 годин — надішліть файл знову.' };

    // Попередня спроба встигла позначити рядки «Оплачено», але впала до оновлення звірки → лише завершуємо
    // (повторно рядки не чіпаємо, гроші двічі не рахуємо).
    var already = bot_readOrders().filter(function (o) { return o.recon === rec.id && o.paid === 'Оплачено'; });
    if (already.length) {
      var doneSum = bot_sumBy_(already, function (o) { return Number(o.cost) || 0; });
      var when = new Date();
      bot_reconPatch(rec.id, { status: 'Підтверджено', confirmedSum: doneSum, rowsCount: already.length, confirmedAt: when, confirmedBy: ctx.userName });
      bot_log('УВАГА', 'оплата ' + rec.id + ' завершена після збою', already.length + ' рядків · ' + doneSum);
      return { ok: true, recovered: true, rec: rec, plan: { rows: already, sum: doneSum }, now: when };
    }

    var details = bot_reconDetailsNow_(rec);
    var changed = bot_recheckPayable(details, bot_readOrders());
    var plan = bot_planPayment(details);
    if (changed.length || Math.abs(plan.sum - Number(rec.toPay)) > 0.005) {
      return { stale: true, rec: rec, details: details };
    }
    if (!plan.rows.length) return { error: 'Нічого оплачувати' };
    var today = bot_today();
    // «Оплачено» пишемо ОСТАННІМ: якщо запуск перервуть посередині, рядки лишаться «Не оплачено» з ID звірки, і повтор безпечно допише решту
    var patches = plan.rows.map(function (r) { return { row: r, fields: { recon: rec.id, paidDate: today, paid: 'Оплачено' } }; });
    bot_patchOrders(patches);
    var now = new Date();
    bot_reconPatch(rec.id, { status: 'Підтверджено', confirmedSum: plan.sum, rowsCount: plan.rows.length, confirmedAt: now, confirmedBy: ctx.userName });
    bot_refreshDetails_(rec.id, details);
    bot_log('ІНФО', 'оплата ' + rec.id, plan.rows.length + ' рядків · ' + plan.sum);
    return { ok: true, rec: rec, plan: plan, now: now, details: details };
  });

  if (out.error) { bot_answerCb(ctx.cb.id, out.error, true); return bot_edit(ctx.chatId, ctx.msgId, '⚠️ ' + bot_esc(out.error)); }
  if (out.stale) {
    bot_answerCb(ctx.cb.id, 'Таблиця змінилась з моменту звірки', true);
    bot_edit(ctx.chatId, ctx.msgId, '⚠️ Таблиця змінилась з моменту звірки — нічого не оплачено. Нижче нове зведення.');
    bot_reconRerender_(out.rec, out.details);
    return;
  }
  bot_answerCb(ctx.cb.id, 'Підтверджено');
  var stamp = '✅ <b>Підтверджено ' + bot_fmtDateTime(out.now) + ' · ' + out.plan.rows.length + ' ' + bot_plural(out.plan.rows.length, 'рядок', 'рядки', 'рядків') + ' · ' + bot_fmtMoney(out.plan.sum) + '</b>' +
    (out.recovered ? '\n(операцію завершено після короткого збою — рядки повторно не змінювались)' : '');
  var ref = bot_refMsg_(out.rec);
  if (ref) {
    if (out.recovered) bot_tgRaw('editMessageReplyMarkup', { chat_id: ref.chatId, message_id: ref.msgId, reply_markup: { inline_keyboard: [] } });
    else bot_edit(ref.chatId, ref.msgId, bot_buildReconSummary(bot_reconMeta_(out.rec), out.details) + '\n\n' + stamp);
  }
  bot_edit(ctx.chatId, ctx.msgId, stamp);
  bot_send(ctx.chatId, 'Додати оплату <b>' + bot_fmtMoney(out.plan.sum) + '</b> у аркуш «Оплати»?',
    { keyboard: { inline_keyboard: [[
      { text: '✅ Так, ' + bot_fmtMoney(out.plan.sum), callback_data: 'opy|' + out.rec.id + '|' + out.plan.sum },
      { text: '✏️ Інша сума', callback_data: 'opc|' + out.rec.id },
      { text: 'Ні, внесу сам', callback_data: 'opn|' + out.rec.id }]] } });
}

// ---------- запис в «Оплати» (6.4) ----------

function bot_addPaymentRow_(reconId, sum) {
  return bot_withLock(function () {
    var sh = bot_sheet(BOT_SHEETS.payments);
    var map = bot_headerMap(sh, bot_payColsAlias_(), ['recon', 'accum', 'cost', 'balance']);
    if (!map.recon) {                                              // стара структура без колонки «Звірка»
      var c = sh.getLastColumn() + 1;
      sh.getRange(1, c).setValue('Звірка'); map.recon = c;
    }
    var last = sh.getLastRow();
    var existing = last >= 2 ? sh.getRange(2, map.recon, last - 1, 1).getValues() : [];
    for (var i = 0; i < existing.length; i++) if (String(existing[i][0]) === reconId) return { duplicate: true, row: i + 2 };
    var nos = last >= 2 ? sh.getRange(2, map.no, last - 1, 1).getValues() : [];
    var lastNo = 0, lastRow = 1;
    nos.forEach(function (r, i) { var n = Number(r[0]); if (r[0] !== '' && !isNaN(n)) { lastNo = Math.max(lastNo, n); lastRow = i + 2; } });
    var row = lastRow + 1;
    var width = sh.getLastColumn();
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
    var arr = []; for (var k = 0; k < width; k++) arr.push('');
    arr[map.no - 1] = lastNo + 1; arr[map.date - 1] = bot_today(); arr[map.sum - 1] = sum; arr[map.recon - 1] = reconId;
    sh.getRange(row, 1, 1, width).setValues([arr]);
    sh.getRange(row, map.date).setNumberFormat('dd.mm.yyyy');
    if (map.accum) sh.getRange(row, map.accum).setFormula('=SUM($' + bot_colLetter(map.sum) + '$2:' + bot_colLetter(map.sum) + row + ')');
    if (map.cost) sh.getRange(row, map.cost).setFormula("='" + BOT_SHEETS.summary + "'!$A$5");
    if (map.balance && map.cost && map.accum) sh.getRange(row, map.balance).setFormula('=' + bot_colLetter(map.cost) + row + '-' + bot_colLetter(map.accum) + row);
    SpreadsheetApp.flush();
    var balance = map.balance ? sh.getRange(row, map.balance).getValue() : null;
    return { row: row, no: lastNo + 1, balance: balance };
  });
}

function bot_paymentRecord_(rec, sum, ctx) {
  var res = bot_addPaymentRow_(rec.id, sum);
  if (res.duplicate) {
    bot_answerCb(ctx.cb.id, 'Оплату для цієї звірки вже додано', true);
    return bot_edit(ctx.chatId, ctx.msgId, 'ℹ️ Оплату для звірки ' + bot_esc(rec.id) + ' уже додано (рядок ' + res.row + ').');
  }
  bot_answerCb(ctx.cb.id, 'Додано');
  bot_edit(ctx.chatId, ctx.msgId, '✅ Оплату <b>' + bot_fmtMoney(sum) + '</b> додано в «Оплати» (№' + res.no + '). Банк і квитанцію допишіть самі.' +
    (typeof res.balance === 'number' ? '\n💰 Новий борг: <b>' + bot_fmtMoney(res.balance) + '</b>' : ''));
}

/** Власник написав суму після «✏️ Інша сума». Нічого не записуємо, доки він не натисне «Так». */
function bot_paymentCustomSum(msg, awaiting) {
  var sum = bot_toNumber(msg.text);
  if (sum === null || sum <= 0 || sum > 10000000) {
    bot_awaitPut(msg.from.id, awaiting);
    return bot_send(msg.chat.id, 'Не зрозумів суму. Напишіть число, наприклад <code>25000</code>.');
  }
  sum = bot_round2(sum);
  var rec = bot_reconGet(awaiting.id);
  if (!rec) return bot_send(msg.chat.id, 'Звірку не знайдено.');
  bot_send(msg.chat.id, 'Додати оплату <b>' + bot_fmtMoney(sum) + '</b> у аркуш «Оплати» (звірка ' + bot_esc(rec.id) + ')?',
    { keyboard: { inline_keyboard: [[
      { text: '✅ Так, ' + bot_fmtMoney(sum), callback_data: 'opy|' + rec.id + '|' + sum },
      { text: 'Скасувати', callback_data: 'opn|' + rec.id }]] } });
}

// =====================================================================
// Команди: /history /undo /disputes /files
// =====================================================================

function bot_cmdHistory(chatId) {
  var list = bot_reconList().slice(-10).reverse();
  if (!list.length) return bot_send(chatId, 'Звірок ще не було.');
  bot_send(chatId, '🗂 <b>Останні звірки</b>\n' + list.map(function (r) {
    return '• <code>' + bot_esc(r.id) + '</code> · ' + bot_esc(r.fileName) + ' · ' + bot_esc(r.status) + ' · ' +
      bot_fmtMoney(r.status === 'Підтверджено' ? Number(r.confirmedSum) : Number(r.toPay));
  }).join('\n'));
}

/** «Z-2026-10-07-1» (латинська Z), ««З-…»» → «З-2026-10-07-1». */
function bot_normReconId_(s) {
  return String(s || '').replace(/[«»"'`]/g, '').trim().replace(/^[ZzЗз3]\s*-/, 'З-');
}

function bot_cmdUndo(chatId, arg) {
  var id = bot_normReconId_(arg);
  if (!id) return bot_send(chatId, 'Напишіть: <code>/undo З-2026-10-07-1</code> (ID дивіться в /history).');
  var rec = bot_reconGet(id);
  if (!rec) return bot_send(chatId, 'Звірки «' + bot_esc(id) + '» немає. Перевірте /history.');
  if (rec.status !== 'Підтверджено') return bot_send(chatId, 'Відкликати можна лише підтверджену звірку (ця: ' + bot_esc(rec.status).toLowerCase() + ').');
  var n = bot_readOrders().filter(function (o) { return o.recon === id; }).length;
  bot_send(chatId, '↩️ Відкликати звірку <b>' + bot_esc(id) + '</b>? З ' + n + ' рядків буде прибрано «Оплачено», дату і ID.',
    { keyboard: { inline_keyboard: [[{ text: 'Так, відкликати', callback_data: 'undy|' + id }, { text: 'Ні', callback_data: 'undn|' + id }]] } });
}

function bot_undoDo_(rec, ctx) {
  var res = bot_withLock(function () {
    var fresh = bot_reconGet(rec.id);
    if (fresh.status !== 'Підтверджено') return { error: 'Звірка вже ' + String(fresh.status).toLowerCase() };
    var rows = bot_readOrders().filter(function (o) { return o.recon === rec.id; });
    bot_patchOrders(rows.map(function (o) { return { row: o._row, fields: { paid: 'Не оплачено', paidDate: '', recon: '' } }; }));
    bot_reconPatch(rec.id, { status: 'Відкликано' });
    var pay = bot_readPayments().filter(function (p) { return p.recon === rec.id; })[0];
    bot_log('ІНФО', 'undo ' + rec.id, rows.length + ' рядків');
    return { n: rows.length, pay: pay };
  });
  if (res.error) { bot_answerCb(ctx.cb.id, res.error, true); return bot_edit(ctx.chatId, ctx.msgId, '⚠️ ' + bot_esc(res.error)); }
  bot_answerCb(ctx.cb.id, 'Відкликано');
  bot_edit(ctx.chatId, ctx.msgId, '↩️ Звірку <b>' + bot_esc(rec.id) + '</b> відкликано: знято «Оплачено» з ' + res.n + ' рядків.' +
    (res.pay ? '\n⚠️ Рядок оплати №' + res.pay.no + ' (' + bot_fmtMoney(res.pay.sum) + ') в аркуші «Оплати» я не видаляю — гроші вже переказані. Перевірте його.' : ''));
}

function bot_cmdDisputes(chatId) {
  var rows = bot_readOrders().filter(function (o) { return o.paid === 'Спірна'; });
  if (!rows.length) return bot_send(chatId, '✅ Відкладених спірних ТТН немає.');
  var groups = bot_groupByTtn_(rows);
  var total = 0;
  var lines = groups.map(function (g) {
    var sum = bot_sumBy_(g.rows, function (o) { return o.cost; }); total += sum;
    var tag = (g.rows[0].note.match(/Спірна,\s*(З-[\d-]+)/) || [])[1] || '';
    return '• ' + bot_code(g.ttn) + ' · ' + g.rows.map(function (o) { return '№' + o.no; }).join(', ') + ' · ' + bot_fmtMoney(sum) + (tag ? ' · ' + bot_esc(tag) : '');
  });
  bot_sendMany(chatId, bot_splitMessages(['⏸ <b>Відкладені ТТН: ' + groups.length + ' на ' + bot_fmtMoney(total) + '</b>'].concat(lines), 4000));
}

function bot_cmdFiles(chatId) {
  var id = bot_setting('ARCHIVE_FOLDER_ID');
  if (!id) return bot_send(chatId, 'Папка з\'явиться після першої звірки.');
  bot_send(chatId, '📁 <a href="https://drive.google.com/drive/folders/' + id + '">Папка «' + BOT_ARCHIVE_FOLDER_NAME + '»</a> (доступ — лише власнику таблиці).');
}


// ======================= NovaPoshta.gs =======================
/**
 * NovaPoshta.gs — статуси Нової пошти (розділ 7.6 ТЗ): оновлення кожні 30 хв пакетами до 100 ТТН,
 * етап доставки за StatusCode, «Дата створення ТТН», «Дата передачі НП» (7.7), «Прибуло у відділення».
 *
 * УВАГА: цей файл написано за документацією API НП, бо старий скрипт NovaPoshtaStatus.gs не було передано.
 * Таблиця відповідності кодів (BOT_NP_STAGE_BY_CODE) — в одному місці, її легко звірити зі старим скриптом.
 */

// StatusCode → «Етап доставки». Невідомий код → етап НЕ змінюємо, пишемо в «Лог».
// Код 124 («Знищено внаслідок ворожої атаки») навмисно без етапу: потрапить у «Лог» для ручного розгляду.
var BOT_NP_STAGE_BY_CODE = {
  '1': 'Не передана',      // Відправник самостійно створив цю накладну, але ще не надав до відправки
  '2': 'Немає ТТН',        // Видалено
  '3': 'Немає ТТН',        // Номер не знайдено
  '4': 'В дорозі',         // Відправлення у місті відправлення
  '41': 'В дорозі',
  '5': 'В дорозі',         // Відправлення прямує до міста одержувача
  '6': 'В дорозі',         // Відправлення у місті одержувача
  '12': 'В дорозі',        // Нова Пошта комплектує відправлення
  '15': 'В дорозі',        // Вже в дорозі до України
  '101': 'В дорозі',       // На шляху до одержувача
  '104': 'В дорозі',       // Змінено адресу
  '111': 'В дорозі',       // Невдала спроба доставки
  '112': 'В дорозі',       // Дату доставки перенесено
  '7': 'На відділенні',    // Прибув на відділення
  '8': 'На відділенні',    // Прибув на відділення (завантажено в поштомат)
  '107': 'На відділенні',  // Переміщено з PUDO до основного відділення
  '9': 'Отримано',         // Відправлення отримано
  '10': 'Отримано',
  '11': 'Отримано',
  '102': 'Відмова',        // Відмова від отримання (відправником)
  '103': 'Відмова',        // Відмова одержувача (створюється заявка на повернення)
  '105': 'Повернення',     // Припинено зберігання
  '106': 'Повернення'      // Одержано і створено ЄН зворотної доставки
};

function bot_npStageByCode(code) {
  var c = String(code === null || code === undefined ? '' : code).trim();
  return Object.prototype.hasOwnProperty.call(BOT_NP_STAGE_BY_CODE, c) ? BOT_NP_STAGE_BY_CODE[c] : '';
}

function bot_isFinalStage(stage) { return BOT_FINAL_STAGES.indexOf(stage) >= 0; }

/** «dd-mm-yyyy hh:mm:ss» (як у старій таблиці). */
function bot_fmtNpDate(date) {
  var p = bot_kyivParts(date);
  return bot_pad2(p.d) + '-' + bot_pad2(p.m) + '-' + p.y + ' ' + bot_pad2(p.h) + ':' + bot_pad2(p.mi) + ':' + bot_pad2(p.s);
}

/** Відповідь getStatusDocuments для однієї ТТН → зручна структура. */
function bot_npParseItem(raw) {
  var scheduled = bot_parseDate(raw.ScheduledDeliveryDate);
  var status = bot_trim(raw.Status);
  var item = {
    ttn: bot_normTtn(raw.Number),
    code: String(raw.StatusCode === undefined || raw.StatusCode === null ? '' : raw.StatusCode).trim(),
    status: status,
    created: bot_parseDate(raw.DateCreated),
    scheduled: scheduled,
    actualDelivery: bot_parseDate(raw.ActualDeliveryDate),
    firstStorageDay: bot_parseDate(raw.DateFirstDayStorage),
    payedKeepingFrom: bot_parseDate(raw.DatePayedKeeping),
    name: bot_trim(raw.RecipientFullName),
    phone: bot_trim(raw.PhoneRecipient || raw.RecipientPhone)
  };
  item.stage = bot_npStageByCode(item.code);
  // як у старому скрипті: дата «очік. доставка» — рівно в такому вигляді, як її віддає НП (напр. 12-07-2026 12:00:00)
  var scheduledRaw = bot_trim(raw.ScheduledDeliveryDate);
  item.statusText = status + (scheduledRaw ? ' (очік. доставка: ' + scheduledRaw + ')' : '');
  item.notFound = item.code === '3' || /не знайдено/i.test(status);
  return item;
}

/**
 * Що записати в рядок «Замовлення» за відповіддю НП (чиста функція).
 * order — поточний рядок; item — bot_npParseItem; now — Date.
 * @return {fields, unknownCode}
 */
function bot_npPlanPatch(order, item, now) {
  var f = {};
  var unknown = false;
  if (item.statusText && item.statusText !== order.npStatus) f.npStatus = item.statusText;
  if (item.created && (!order.ttnDate || order.ttnDate.getTime() !== item.created.getTime())) f.ttnDate = item.created;
  if (item.notFound && (order.stage === 'В дорозі' || order.stage === 'На відділенні')) {
    // «не знайдено» для посилки, яка вже їхала, — збій/обмеження API НП, а не реальність: етап не чіпаємо
    unknown = false;
  } else if (!item.stage) {
    unknown = true;                                           // етап не змінюємо
  } else {
    if (item.stage !== order.stage) f.stage = item.stage;
    // перша передача НП: етап вперше змінився з «Не передана» на будь-який інший (7.7)
    if (order.stage === 'Не передана' && item.stage !== 'Не передана' && item.stage !== 'Немає ТТН' && !order.handoff) f.handoff = now;
    if (item.stage === 'На відділенні' && !order.arrived) f.arrived = item.actualDelivery || item.firstStorageDay || now;
    // посилка пішла з відділення (переадресація / повернення) — наступне прибуття рахуємо заново
    if (order.stage === 'На відділенні' && item.stage !== 'На відділенні' && order.arrived) f.arrived = '';
  }
  return { fields: f, unknownCode: unknown };
}

// ---------- API ----------

function bot_npCall_(modelName, calledMethod, props) {
  var key = bot_prop(BOT_PROP.NP_KEY);
  if (!key) throw new Error('Не введено ключ API Нової пошти. Меню 🤖 Бот → Ввести ключ Нової пошти.');
  var resp = bot_fetch_('https://api.novaposhta.ua/v2.0/json/', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ apiKey: key, modelName: modelName, calledMethod: calledMethod, methodProperties: props })
  });
  var body;
  try { body = JSON.parse(resp.getContentText()); } catch (e) { throw new Error('НП відповіла не JSON (HTTP ' + resp.getResponseCode() + ')'); }
  if (!body.success) throw new Error('НП: ' + ((body.errors || []).join('; ') || 'невідома помилка'));
  return body.data || [];
}

/** ТТН → розібрані дані НП. Пакети по 100. */
function bot_npFetch(ttns, phone) {
  var out = {};
  for (var i = 0; i < ttns.length; i += 100) {
    if (i > 0 && typeof Utilities !== 'undefined' && Utilities.sleep) Utilities.sleep(300);   // не частити до API НП
    var docs = ttns.slice(i, i + 100).map(function (t) {
      var d = { DocumentNumber: t };
      if (phone) d.Phone = phone;
      return d;
    });
    bot_npCall_('TrackingDocument', 'getStatusDocuments', { Documents: docs }).forEach(function (raw) {
      var it = bot_npParseItem(raw);
      if (it.ttn) out[it.ttn] = it;
    });
  }
  return out;
}

/** Перевірка ключа (для «Перевірити, що все працює»). */
function bot_npPing() {
  bot_npCall_('TrackingDocument', 'getStatusDocuments', { Documents: [{ DocumentNumber: '20400048799000' }] });
  return true;
}

// ---------- оновлення таблиці ----------

/**
 * @param opts {rows:[номери рядків]|null — лише ці рядки, onlyUnsent:true — лише «Не передана»,
 *              maxTtn: ліміт ТТН за запуск}
 * @return {updated, checked, unknown:[...], error}
 */
function bot_npUpdate(opts) {
  opts = opts || {};
  if (!bot_prop(BOT_PROP.NP_KEY)) return { skipped: 'немає ключа НП' };
  var orders = bot_readOrders().filter(function (o) { return bot_isTtn(o.ttn) && o.status !== 'Скасовано'; });
  var rowSet = null;
  if (opts.rows) { rowSet = {}; opts.rows.forEach(function (r) { rowSet[r] = true; }); }
  var want = {};
  orders.forEach(function (o) {
    if (rowSet && !rowSet[o._row]) return;
    if (opts.onlyUnsent) { if (o.stage !== 'Не передана') return; }
    else if (!rowSet && bot_isFinalStage(o.stage) && o.ttnDate) return;
    want[o.ttn] = true;
  });
  var ttns = Object.keys(want).slice(0, opts.maxTtn || 600);
  if (!ttns.length) return { checked: 0, updated: 0, unknown: [] };

  var items;
  try { items = bot_npFetch(ttns, bot_setting('NP_SENDER_PHONE')); }
  catch (e) { bot_log('ПОМИЛКА', 'НП', e.message); return { error: e.message }; }

  var now = new Date(), updated = 0, unknown = [];
  bot_withLock(function () {
    var patches = [];
    bot_readOrders().forEach(function (o) {
      var it = items[o.ttn];
      if (!it) return;
      var plan = bot_npPlanPatch(o, it, now);
      if (plan.unknownCode && unknown.indexOf(it.code) < 0) { unknown.push(it.code); bot_log('УВАГА', 'невідомий код НП', 'код ' + it.code + ' · «' + it.status + '» · ТТН ' + it.ttn); }
      if (Object.keys(plan.fields).length) { patches.push({ row: o._row, fields: plan.fields }); updated++; }
    });
    bot_patchOrders(patches);
  });
  bot_setProp(BOT_PROP.LAST_NP_TS, Date.now());
  return { checked: ttns.length, updated: updated, unknown: unknown, items: items };
}


// ======================= ReportsLogic.gs =======================
/**
 * ReportsLogic.gs — чиста логіка звітів (розділи 6а, 6б, 7.7): ранковий звіт про невідправлені ТТН,
 * посилки на відділенні, місячний звіт, швидкість виробництва, топ принтів.
 * Без викликів Google — перевіряється в Node.
 */

// ---------- підписи речей ----------

var BOT_COLOR_ADJ_ = { 'Чорний': ['чорна', 'чорне'], 'Білий': ['біла', 'біле'], 'Сірий': ['сіра', 'сіре'], 'Графітовий': ['графітова', 'графітове'],
  'Хакі': ['хакі', 'хакі'], 'Помаранчевий': ['помаранчева', 'помаранчеве'], 'М\'ятний': ['м\'ятна', 'м\'ятне'], 'Мультиколір': ['мультиколір', 'мультиколір'] };

/** «Футболка чорна», «Худі чорне з флісом». */
function bot_itemLabel(type, color) {
  var adj = BOT_COLOR_ADJ_[color];
  if (type === 'Футболка') return 'Футболка' + (adj ? ' ' + adj[0] : '');
  if (type === 'Худі фліс') return 'Худі' + (adj ? ' ' + adj[1] : '') + ' з флісом';
  if (type === 'Зіп-худі') return 'Зіп-худі' + (adj ? ' ' + adj[1] : '');
  if (type === 'Футболка Blank') return 'Футболка Blank' + (adj ? ' ' + adj[0] : '');
  if (type === 'Худі не утеплене') return 'Худі' + (adj ? ' ' + adj[1] : '') + ' без флісу';
  return [type, color].filter(Boolean).join(' ');
}

function bot_plural(n, one, few, many) {
  var m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

function bot_orderItemLine_(o) {
  return '№' + o.no + ' — ' + bot_esc(o.print) + ' · ' + bot_esc(bot_itemLabel(o.type, o.color)) + (o.size ? ' · ' + bot_esc(o.size) : '');
}

function bot_groupByTtn_(rows) {
  var map = {}, order = [];
  rows.forEach(function (o) {
    if (!map[o.ttn]) { map[o.ttn] = []; order.push(o.ttn); }
    map[o.ttn].push(o);
  });
  return order.map(function (t) { return { ttn: t, rows: map[t] }; });
}

// ---------- 6а. Ранковий звіт ----------

/** Ключ сортування: від старих до нових (дата створення ТТН → дата замовлення → № з чату). */
function bot_unsentSortKey_(g) {
  var created = null, ordered = null, no = Infinity;
  g.rows.forEach(function (r) {
    if (bot_isDate(r.ttnDate) && (!created || r.ttnDate < created)) created = r.ttnDate;
    if (bot_isDate(r.date) && (!ordered || r.date < ordered)) ordered = r.date;
    var n = Number(r.no); if (!isNaN(n) && n < no) no = n;
  });
  return { created: created, key: created ? created.getTime() : (ordered ? ordered.getTime() : Infinity), no: no };
}

/** @return масив повідомлень (кожне ≤ 4000 символів). */
function bot_buildMorningReport(orders, now, opts) {
  opts = opts || {};
  var warn = opts.warnDays === undefined ? 4 : opts.warnDays;
  var groups = bot_groupByTtn_(orders.filter(function (o) {
    return o.ttn && o.stage === 'Не передана' && o.status === 'В роботі';
  }));
  groups.forEach(function (g) { g.sort = bot_unsentSortKey_(g); });
  // у звіт — лише ТТН, не передані вже `warn` днів і більше (вік — від створення ТТН, інакше від дати замовлення;
  // якщо дат немає зовсім — показуємо, бо перевірити неможливо)
  var dayWord = warn + '+ ' + bot_plural(warn, 'день', 'дні', 'днів');
  groups = groups.filter(function (g) {
    var d = g.sort.created || (isFinite(g.sort.key) ? new Date(g.sort.key) : null);
    return !d || bot_daysBetween(d, now) >= warn;
  });
  if (!groups.length) return ['✅ Немає ТТН, не переданих ' + dayWord];
  groups.sort(function (a, b) { return (a.sort.key - b.sort.key) || (a.sort.no - b.sort.no); });

  var p = bot_kyivParts(now);
  var head = '📦 <b>Не передані до відправки ' + dayWord + ' — ' + groups.length + ' ТТН</b> · ' + BOT_WEEKDAYS_UA_FULL[p.dow] + ', ' + bot_pad2(p.d) + '.' + bot_pad2(p.m);
  var parts = [head];
  groups.forEach(function (g, i) {
    var line = (i + 1) + '. ' + bot_code(g.ttn);
    if (g.sort.created) {
      var days = bot_daysBetween(g.sort.created, now);
      line += ' · створена ' + bot_fmtDM(g.sort.created) + ' · ' + (days >= warn ? '❗️' : '') + (days <= 0 ? 'сьогодні' : days + ' дн.');
    }
    var items = g.rows.slice().sort(function (a, b) { return Number(a.no) - Number(b.no); }).map(bot_orderItemLine_);
    parts.push(line + '\n   ' + items.join('\n   '));
  });
  return bot_splitMessages(parts, 3800);
}

// ---------- 6а.5. Посилки, що застрягли на відділенні ----------

/**
 * @param infoMap {ttn: {arrived:Date|null, payedKeepingFrom:Date|null, name, phone}} — з відповіді API НП
 * @return масив повідомлень або [] якщо нічого показувати
 */
function bot_buildStorageReport(orders, infoMap, now, opts) {
  opts = opts || {};
  var warn = opts.warnDays === undefined ? 4 : opts.warnDays;
  infoMap = infoMap || {};
  var list = [];
  bot_groupByTtn_(orders.filter(function (o) { return o.ttn && o.stage === 'На відділенні' && o.status === 'В роботі'; })).forEach(function (g) {
    var info = infoMap[g.ttn] || {};
    var arrived = info.arrived || g.rows[0].arrived;
    if (!bot_isDate(arrived)) return;
    var days = bot_daysBetween(arrived, now);
    if (days < warn) return;
    list.push({ g: g, info: info, days: days });
  });
  if (!list.length) return [];
  list.sort(function (a, b) { return b.days - a.days; });        // довше чекає — раніше
  var parts = ['🏤 <b>Чекають на відділенні ' + warn + '+ ' + bot_plural(warn, 'день', 'дні', 'днів') + ' — ' + list.length + ' ' +
    bot_plural(list.length, 'посилка', 'посилки', 'посилок') + '</b>'];
  list.forEach(function (x, i) {
    var line = (i + 1) + '. ' + bot_code(x.g.ttn) + ' · на відділенні ' + x.days + ' дн.';
    if (bot_isDate(x.info.payedKeepingFrom)) line += ' · платне зберігання з ' + bot_fmtDM(x.info.payedKeepingFrom);
    var items = x.g.rows.slice().sort(function (a, b) { return Number(a.no) - Number(b.no); }).map(bot_orderItemLine_);
    var txt = line + '\n   ' + items.join('\n   ');
    if (x.info.name || x.info.phone) txt += '\n   ' + bot_esc([x.info.name, x.info.phone].filter(Boolean).join(' · '));
    parts.push(txt);
  });
  return bot_splitMessages(parts, 3800);
}

// ---------- 7.7. Швидкість виробництва ----------

/**
 * Термін по ТТН = день передачі НП − найстаріша дата замовлення в ТТН (календарні дні).
 * Враховуємо лише «В роботі», де є обидві дати. Період — за днем передачі: from ≤ день < to.
 */
function bot_computeSpeed(orders, from, to) {
  var res = { count: 0, avg: null, median: null, pct1: 0, pct2: 0, pct3: 0, longest: null, terms: [] };
  var fromN = from ? bot_dayNum(from) : -Infinity, toN = to ? bot_dayNum(to) : Infinity;
  bot_groupByTtn_(orders.filter(function (o) { return o.ttn && o.status === 'В роботі'; })).forEach(function (g) {
    var handoff = null, ordered = null, firstNo = null;
    g.rows.forEach(function (r) {
      if (bot_isDate(r.handoff) && !handoff) handoff = r.handoff;
      if (bot_isDate(r.date) && (!ordered || r.date < ordered)) { ordered = r.date; firstNo = r.no; }
    });
    if (!handoff || !ordered) return;
    var hn = bot_dayNum(handoff);
    if (hn < fromN || hn >= toN) return;
    var days = Math.max(0, bot_daysBetween(ordered, handoff));
    res.terms.push(days);
    if (!res.longest || days > res.longest.days) res.longest = { no: firstNo, days: days, ttn: g.ttn };
  });
  var n = res.terms.length;
  res.count = n;
  if (!n) return res;
  var sorted = res.terms.slice().sort(function (a, b) { return a - b; });
  var sum = 0; sorted.forEach(function (x) { sum += x; });
  res.avg = Math.round(sum / n * 10) / 10;
  res.median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  res.pct1 = Math.round(sorted.filter(function (d) { return d <= 1; }).length / n * 100);
  res.pct2 = Math.round(sorted.filter(function (d) { return d === 2; }).length / n * 100);
  res.pct3 = Math.round(sorted.filter(function (d) { return d >= 3; }).length / n * 100);
  return res;
}

function bot_fmtDec(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }

// ---------- 6б. Місячний звіт ----------

function bot_parseYm(ym) {
  var m = String(ym || '').match(/^(\d{4})-(\d{1,2})$/);
  if (!m || +m[2] < 1 || +m[2] > 12) return null;
  return { y: +m[1], m: +m[2] };
}

function bot_prevYm(y, m) { return m === 1 ? { y: y - 1, m: 12 } : { y: y, m: m - 1 }; }

function bot_rowMonthDate_(o) { return bot_isDate(o.ttnDate) ? o.ttnDate : (bot_isDate(o.date) ? o.date : null); }

function bot_inMonth_(date, y, m) {
  if (!date) return false;
  var p = bot_kyivParts(date);
  return p.y === y && p.m === m;
}

/** «Принт нижче ДВА» → '' (загальна назва); «Принт Ferar1» → 'ferar1'. */
function bot_printDesign(name) {
  var s = bot_trim(name).toLowerCase().replace(/^принти?\s*[-—:]?\s*/, '');
  var paren = s.match(/\(([^)]+)\)/);
  var core = s.replace(/\(.*?\)/g, '').replace(/два\s+принта|два|принта|принти|принт/g, '').replace(/[^\wа-яіїєґ]+/g, ' ').trim();
  if (/^нижче$/.test(core) || core === '' || /^(як на візуалі|на візуалі|візуал)$/.test(core)) {
    return paren ? paren[1].trim() : '';
  }
  return s.replace(/\s+/g, ' ').trim();
}

function bot_topPrints(rows, n) {
  var cnt = {};
  rows.forEach(function (o) {
    var d = bot_printDesign(o.print);
    if (d) cnt[d] = (cnt[d] || 0) + 1;
  });
  return Object.keys(cnt).map(function (k) { return { name: k, count: cnt[k] }; })
    .sort(function (a, b) { return b.count - a.count || (a.name < b.name ? -1 : 1); }).slice(0, n || 10);
}

/** Цифри за календарний місяць (y, m). payments: [{date, sum}] */
function bot_monthMetrics(orders, payments, y, m) {
  var monthStartN = Math.round(Date.UTC(y, m - 1, 1) / 86400000);
  var nextStartN = Math.round(Date.UTC(m === 12 ? y + 1 : y, m === 12 ? 0 : m, 1) / 86400000);
  var rows = orders.filter(function (o) { return o.status === 'В роботі' && bot_inMonth_(bot_rowMonthDate_(o), y, m); });
  var byType = { 'Футболка': 0, 'Худі фліс': 0, 'Худі не утеплене': 0 };
  var stickers = 0;
  rows.forEach(function (o) { if (byType[o.type] !== undefined) byType[o.type]++; else if (o.type === 'Стікерпак') stickers++; });
  var cost = bot_sumBy_(rows, function (o) { return Number(o.cost) || 0; });
  var paid = bot_sumBy_(payments.filter(function (p) { return bot_inMonth_(p.date, y, m); }), function (p) { return Number(p.sum) || 0; });
  var costToEnd = bot_sumBy_(orders, function (o) {
    var d = bot_rowMonthDate_(o);
    return (!d || bot_dayNum(d) < nextStartN) ? (Number(o.cost) || 0) : 0;
  });
  var paidToEnd = bot_sumBy_(payments, function (p) { return (bot_isDate(p.date) && bot_dayNum(p.date) >= nextStartN) ? 0 : (Number(p.sum) || 0); });
  var refusals = rows.filter(function (o) { return o.stage === 'Відмова'; });
  var finals = rows.filter(function (o) { return o.stage === 'Відмова' || o.stage === 'Отримано'; });
  var speed = bot_computeSpeed(orders, new Date(monthStartN * 86400000 + 12 * 3600000), new Date(nextStartN * 86400000 + 12 * 3600000));
  return {
    y: y, m: m, items: rows.length, byType: byType, stickers: stickers, cost: cost, paid: paid,
    debtEnd: bot_round2(costToEnd - paidToEnd),
    refusals: refusals.length, refusalsSum: bot_sumBy_(refusals, function (o) { return Number(o.cost) || 0; }),
    refusalPct: finals.length ? Math.round(refusals.length / finals.length * 1000) / 10 : 0,
    top: bot_topPrints(rows, 10), speed: speed
  };
}

function bot_fmtDelta(cur, prev) {
  if (prev === null || prev === undefined) return '';
  if (!prev) return cur ? ' ▲ нове' : '';
  var pct = Math.round((cur - prev) / Math.abs(prev) * 100);
  if (pct === 0) return ' ▬ 0%';
  return ' ' + (pct > 0 ? '▲ +' : '▼ −') + Math.abs(pct) + '%';
}

function bot_buildMonthReport(cur, prev) {
  var L = ['📊 <b>Місячний звіт · ' + BOT_MONTHS_UA[cur.m - 1] + ' ' + cur.y + '</b>', ''];
  L.push('Замовлено виробів: <b>' + cur.items + '</b>' + bot_fmtDelta(cur.items, prev && prev.items));
  L.push('   футболок ' + cur.byType['Футболка'] + ' · худі фліс ' + cur.byType['Худі фліс'] + ' · худі не утеплене ' + cur.byType['Худі не утеплене'] + (cur.stickers ? ' · стікерпаків ' + cur.stickers : ''));
  L.push('Собівартість: <b>' + bot_fmtMoney(cur.cost) + '</b>' + bot_fmtDelta(cur.cost, prev && prev.cost));
  L.push('Оплачено: <b>' + bot_fmtMoney(cur.paid) + '</b>' + bot_fmtDelta(cur.paid, prev && prev.paid));
  L.push('Борг на кінець місяця: <b>' + bot_fmtMoney(cur.debtEnd) + '</b>' + bot_fmtDelta(cur.debtEnd, prev && prev.debtEnd));
  L.push('Відмови: ' + cur.refusals + ' шт · ' + bot_fmtMoney(cur.refusalsSum) + ' · ' + bot_fmtDec(cur.refusalPct) + '% від посилок з кінцевим статусом' + bot_fmtDelta(cur.refusalPct, prev && prev.refusalPct));
  var s = cur.speed;
  if (s.count) {
    var ps = prev && prev.speed && prev.speed.count ? prev.speed : null;
    var d = ps ? ' (' + (s.avg > ps.avg ? '▲ +' : s.avg < ps.avg ? '▼ −' : '▬ ') + bot_fmtDec(Math.abs(s.avg - ps.avg)) + ')' : '';
    L.push('⚡ Швидкість виробництва: середній термін ' + bot_fmtDec(s.avg) + ' дн' + d + ', медіана ' + bot_fmtDec(s.median) + ' дн');
    L.push('   ≤1 дн: ' + s.pct1 + '% · 2 дні: ' + s.pct2 + '% · 3+ дні: ' + s.pct3 + '% · найдовша: №' + s.longest.no + ' — ' + s.longest.days + ' дн.');
  } else {
    L.push('⚡ Швидкість виробництва: ще немає даних (рахується від замовлень, прийнятих ботом)');
  }
  if (cur.top.length) {
    L.push('\n🏆 <b>Топ-10 принтів</b>');
    cur.top.forEach(function (t, i) { L.push((i + 1) + '. ' + bot_esc(t.name) + ' — ' + t.count); });
  }
  return L.join('\n');
}

// ---------- резервні копії й «сторож» (чисті рішення) ----------

/** Пора робити тижневу копію: ввімкнено, пройшло ≥ 6,8 доби від попередньої, нічне вікно 03:00–06:00 за Києвом. */
function bot_backupDue(nowMs, lastTs, kyivHour, enabled) {
  if (!enabled) return false;
  if (kyivHour < 3 || kyivHour >= 6) return false;
  return !lastTs || nowMs - lastTs >= 6.8 * 86400000;
}

/** Які копії відправити в смітник: усі, крім `keep` найновіших (і крім щойно створеної). files: [{id, created}] */
function bot_backupsToTrash(files, keep, justCreatedId) {
  var sorted = files.filter(function (f) { return f.id !== justCreatedId; }).sort(function (a, b) { return b.created - a.created; });
  var room = Math.max(keep - 1, 0);                         // одне місце займає нова копія
  return sorted.slice(room).map(function (f) { return f.id; });
}

/** Рішення «сторожа»: 'alert' (мовчить ≥ limit хв, ще не попереджали), 'recovered' (знову живий) або ''. */
function bot_watchdogDecide(ageMin, limitMin, alerted) {
  if (!limitMin) return '';
  if (ageMin >= limitMin && !alerted) return 'alert';
  if (ageMin < 5 && alerted) return 'recovered';
  return '';
}

/** Рядок для аркуша «Місячні звіти» (порядок = BOT_MONTHLY_COLS). */
function bot_monthlyRow(cur) {
  var s = cur.speed;
  return [cur.y + '-' + bot_pad2(cur.m), cur.items, cur.byType['Футболка'], cur.byType['Худі фліс'], cur.byType['Худі не утеплене'],
    cur.cost, cur.paid, cur.debtEnd, cur.refusals, cur.refusalsSum, cur.refusalPct, s.count ? s.avg : '', s.count ? s.pct1 : ''];
}

/** Блок «Швидкість» для «Підсумків»: поточний місяць і останні 7 днів. */
function bot_speedSummaryBlock(orders, now) {
  var p = bot_kyivParts(now);
  var monthStart = bot_makeDate(p.y, p.m, 1);
  var tomorrow = new Date(bot_makeDate(p.y, p.m, p.d).getTime() + 36 * 3600000);
  var weekStart = new Date(now.getTime() - 6 * 86400000);
  return { month: bot_computeSpeed(orders, monthStart, tomorrow), week: bot_computeSpeed(orders, weekStart, tomorrow) };
}


// ======================= Reports.gs =======================
/**
 * Reports.gs — планувальник (викликається з щохвилинного bot_poll) і звіти:
 * ранковий про невідправлені ТТН (6а), посилки на відділенні (6а.5), місячний (6б), команди /report і /month.
 */

function bot_parseTimeSetting_(s, defMin) {
  var m = String(s || '').match(/^(\d{1,2})[:.](\d{2})/);
  return m ? (+m[1]) * 60 + (+m[2]) : defMin;
}

/** Дні тижня звіту: «Пн,Вт,Ср», діапазон «Пн-Сб», у будь-якому регістрі. Нерозпізнане → Пн–Сб. */
function bot_reportDays_() {
  var order = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  var dowOf = { 'Пн': 1, 'Вт': 2, 'Ср': 3, 'Чт': 4, 'Пт': 5, 'Сб': 6, 'Нд': 0 };
  var norm = function (t) { t = String(t).replace(/\./g, ''); return t.charAt(0).toUpperCase() + t.slice(1, 2).toLowerCase(); };
  var days = {};
  String(bot_setting('REPORT_DAYS', 'Пн,Вт,Ср,Чт,Пт,Сб')).split(/[,\s;]+/).filter(Boolean).forEach(function (tok) {
    var parts = tok.split(/[-–—]/);
    if (parts.length === 2) {
      var a = order.indexOf(norm(parts[0])), b = order.indexOf(norm(parts[1]));
      if (a >= 0 && b >= 0) { for (var k = a; ; k = (k + 1) % 7) { days[dowOf[order[k]]] = true; if (k === b) break; } return; }
    }
    var i = order.indexOf(norm(tok));
    if (i >= 0) days[dowOf[order[i]]] = true;
  });
  var list = Object.keys(days).map(Number);
  return list.length ? list : [1, 2, 3, 4, 5, 6];
}

/** Викликається щохвилини з bot_poll. */
function bot_tickScheduled(startedMs) {
  var now = new Date();
  var p = bot_kyivParts(now);
  var today = bot_dayKey(now);
  var minutes = p.h * 60 + p.mi;
  var hasNp = !!bot_prop(BOT_PROP.NP_KEY);
  var reportMin = bot_parseTimeSetting_(bot_setting('REPORT_TIME', '09:00'), 540);
  var dayOk = bot_reportDays_().indexOf(p.dow) >= 0;

  // 1) нові замовлення з ТТН — одразу запитати статус
  if (hasNp && BOT_NEW_TTN_ROWS_.length) {
    var rows = BOT_NEW_TTN_ROWS_.slice(); BOT_NEW_TTN_ROWS_.length = 0;
    try { bot_npUpdate({ rows: rows }); } catch (e) { bot_log('ПОМИЛКА', 'НП (нові ТТН)', e.message); }
  }

  // 2) регулярне оновлення статусів НП — кожні 30 хв (час спроби фіксуємо ДО запиту: помилка НП не повторюється щохвилини)
  if (hasNp && Date.now() - Number(bot_prop(BOT_PROP.LAST_NP_TS) || 0) >= 29 * 60000) {
    bot_setProp(BOT_PROP.LAST_NP_TS, Date.now());
    var r = bot_npUpdate({});
    if (r.error) bot_log('ПОМИЛКА', 'оновлення НП', r.error);
    else bot_log('ІНФО', 'оновлення НП', 'перевірено ' + r.checked + ', змінено ' + r.updated);
    try { bot_refreshSpeedSummary(); } catch (e) { bot_log('ПОМИЛКА', 'підсумки: швидкість', e.message); }
  }

  // 3) о 08:50 — свіжі статуси для «Не передана»
  if (hasNp && dayOk && minutes >= reportMin - 10 && bot_prop(BOT_PROP.LAST_PRE_REFRESH) !== today) {
    bot_setProp(BOT_PROP.LAST_PRE_REFRESH, today);
    var r2 = bot_npUpdate({ onlyUnsent: true });
    bot_log('ІНФО', 'ранкове оновлення НП', r2.error ? r2.error : 'перевірено ' + r2.checked);
  }

  // 4) ранковий звіт
  if (dayOk && minutes >= reportMin && bot_prop(BOT_PROP.LAST_REPORT_DATE) !== today) {
    var done = bot_sendMorningReport();
    if (done) bot_setProp(BOT_PROP.LAST_REPORT_DATE, today);
    if (done) {
      try { bot_sendStorageReportToOwners_(); } catch (e) { bot_log('ПОМИЛКА', 'звіт про відділення', e.message); }
    }
  }

  // 5а) тижнева резервна копія таблиці (нічне вікно)
  bot_backupTick_(startedMs);

  // 5) місячний звіт 1-го числа (мітку «надіслано» ставимо лише після успіху — інакше збій = звіт втрачено)
  if (p.d === 1 && minutes >= 540 && String(bot_setting('MONTHLY_REPORT', 'так')).toLowerCase() !== 'ні' &&
      bot_prop(BOT_PROP.LAST_MONTH_REPORT) !== bot_monthKey(now)) {
    var prev = bot_prevYm(p.y, p.m);
    var allOk = true;
    bot_notifyIds().forEach(function (id) {
      try { bot_sendMonthly_(id, prev.y, prev.m, true); } catch (e) { allOk = false; bot_log('ПОМИЛКА', 'місячний звіт', e.message); }
    });
    if (allOk) bot_setProp(BOT_PROP.LAST_MONTH_REPORT, bot_monthKey(now));
  }
}

// ---------- резервна копія таблиці (щотижня, вночі) ----------

var BOT_BACKUP_KEEP_ = 8;
var BOT_BACKUP_PREFIX_ = 'Бекап Монокло ';

function bot_backupFolder_() {
  var id = bot_setting('BACKUP_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* створимо нову */ } }
  var parents = DriveApp.getFileById(bot_ss().getId()).getParents();
  var parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  var folder = parent.createFolder('Монокло — бекапи');
  bot_setSetting('BACKUP_FOLDER_ID', folder.getId());
  return folder;
}

/** Копія всієї таблиці в папку бекапів; старіші за 8 останніх — у смітник Диска. */
function bot_runBackup_() {
  var folder = bot_backupFolder_();
  var name = BOT_BACKUP_PREFIX_ + bot_dayKey(new Date());
  var copy = bot_withLock(function () { return DriveApp.getFileById(bot_ss().getId()).makeCopy(name, folder); });
  var list = [], it = folder.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    if (String(f.getName()).indexOf(BOT_BACKUP_PREFIX_) === 0) list.push({ id: f.getId(), created: f.getDateCreated().getTime() });
  }
  var old = bot_backupsToTrash(list, BOT_BACKUP_KEEP_, copy.getId());
  old.forEach(function (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { bot_log('УВАГА', 'бекап: стара копія', e.message); } });
  return { name: name, id: copy.getId(), trashed: old.length };
}

function bot_backupTick_(startedMs) {
  if (startedMs && Date.now() - startedMs > 100000) return;
  var enabled = String(bot_setting('BACKUP', 'так')).toLowerCase() !== 'ні';
  var last = Number(bot_prop(BOT_PROP.LAST_BACKUP_TS) || 0);
  if (!bot_backupDue(Date.now(), last, bot_kyivParts(new Date()).h, enabled)) return;
  bot_setProp(BOT_PROP.LAST_BACKUP_TS, Date.now());          // час спроби — до виконання: збій не повторюється щохвилини
  try {
    var r = bot_runBackup_();
    bot_log('ІНФО', 'резервна копія', r.name + (r.trashed ? ' · прибрано старих: ' + r.trashed : ''));
  } catch (e) {
    bot_setProp(BOT_PROP.LAST_BACKUP_TS, Date.now() - 5.8 * 86400000);   // наступна спроба — приблизно за добу
    bot_log('ПОМИЛКА', 'резервна копія', e.message);
    try { bot_sendToOwners('⚠️ Не вдалося зробити щотижневу резервну копію таблиці: ' + bot_esc(bot_scrub(e.message)) + '. Спробую ще раз завтра вночі.'); } catch (e2) { /* ігноруємо */ }
  }
}

// ---------- «сторож»: окремий тригер, що попереджає, коли бот мовчить ----------

function bot_watchdog() {
  try {
    if (bot_prop(BOT_PROP.ENABLED) !== '1') return;
    var limit = Number(bot_setting('WATCHDOG_MINUTES', '15'));
    var last = Number(bot_prop(BOT_PROP.LAST_POLL_TS) || 0);
    if (!last || isNaN(limit)) return;
    var ageMin = Math.round((Date.now() - last) / 60000);
    var alerted = bot_prop(BOT_PROP.WATCHDOG_ALERT);
    var d = bot_watchdogDecide(ageMin, limit, alerted);
    if (d === 'alert') {
      bot_setProp(BOT_PROP.WATCHDOG_ALERT, String(Date.now()));
      bot_log('ПОМИЛКА', 'сторож', 'бот мовчить ' + ageMin + ' хв');
      bot_sendToOwners('🚨 Бот не опитував Telegram уже ' + ageMin + ' хв: нові замовлення не обробляються. Перевірте «🤖 Бот → Перевірити, що все працює» і лист про помилки від Google. Після відновлення напишу ще раз.');
    } else if (d === 'recovered') {
      var since = Number(alerted) || Date.now();
      bot_delProp(BOT_PROP.WATCHDOG_ALERT);
      bot_log('ІНФО', 'сторож', 'бот знову працює');
      bot_sendToOwners('✅ Бот знову працює. Перерва була близько ' + Math.max(Math.round((Date.now() - since) / 60000) + limit, limit) + ' хв; повідомлення, надіслані в групу за цей час, будуть оброблені.');
    }
  } catch (e) { bot_log('ПОМИЛКА', 'сторож', e.message); }
}

// ---------- ранковий звіт ----------

function bot_morningParts_() {
  var warn = Number(bot_setting('REPORT_WARN_DAYS', '4'));
  return bot_buildMorningReport(bot_readOrders(), new Date(), { warnDays: isNaN(warn) ? 4 : warn });
}

/**
 * @return true — звіт доставлено повністю (або не може бути доставлений і власника попереджено);
 *         false — спробуємо ще раз за хвилину, продовживши з тієї частини, на якій зупинились (без дублів).
 */
function bot_sendMorningReport() {
  var today = bot_dayKey(new Date());
  var chat = bot_setting('GROUP_CHAT_ID'), thread = bot_setting('REPORT_THREAD_ID');
  if (!chat || thread === '') {
    bot_sendToOwners('⚠️ Ранковий звіт не надіслано: не задано гілку «Реєстри». Напишіть <code>/bind report</code> у цій гілці групи.');
    return true;
  }
  var parts = bot_morningParts_();
  var opts = thread !== '0' ? { thread: thread } : {};
  var prog = {};
  try { prog = JSON.parse(bot_prop('REPORT_PROGRESS') || '{}'); } catch (e) { prog = {}; }
  if (prog.day !== today) prog = { day: today, sent: 0, fails: 0 };
  for (var i = prog.sent; i < parts.length; i++) {
    var r;
    try { r = bot_send(chat, parts[i], opts); } catch (e) { r = { ok: false, description: bot_scrub(e.message) }; }
    if (r.ok) { prog.sent = i + 1; bot_setProp('REPORT_PROGRESS', JSON.stringify(prog)); continue; }
    if (/thread not found/i.test(r.description || '')) {
      bot_sendToOwners('⚠️ Ранковий звіт не надіслано: гілку «Реєстри» не знайдено (message thread not found). Перенастройте: у гілці групи напишіть <code>/bind report</code>. Звіт нижче.');
      bot_sendMany(bot_ownerIds()[0], parts.slice(prog.sent));
      return true;
    }
    prog.fails = (prog.fails || 0) + 1;
    bot_setProp('REPORT_PROGRESS', JSON.stringify(prog));
    bot_log('ПОМИЛКА', 'ранковий звіт', 'спроба ' + prog.fails + ': ' + r.description);
    if (prog.fails >= 3) {
      bot_sendToOwners('⚠️ Ранковий звіт не надіслано: ' + bot_esc(bot_scrub(r.description)) + '. Перевірте, що бот ще в групі й може писати в гілку «Реєстри» (за потреби — <code>/bind report</code>). Звіт нижче.');
      bot_sendMany(bot_ownerIds()[0], parts.slice(prog.sent));
      return true;                                           // сьогодні більше не повторюємо
    }
    return false;
  }
  bot_log('ІНФО', 'ранковий звіт', 'частин: ' + parts.length);
  return true;
}

function bot_cmdReport(chatId) {
  if (bot_prop(BOT_PROP.NP_KEY)) { try { bot_npUpdate({ onlyUnsent: true }); } catch (e) { bot_log('ПОМИЛКА', '/report НП', e.message); } }
  bot_sendMany(chatId, bot_morningParts_());
}

// ---------- посилки на відділенні (лише власнику) ----------

function bot_sendStorageReportToOwners_() {
  if (!bot_prop(BOT_PROP.NP_KEY)) return;
  var warn = Number(bot_setting('STORAGE_WARN_DAYS', '4'));
  var orders = bot_readOrders().filter(function (o) { return o.stage === 'На відділенні' && o.ttn && o.status === 'В роботі'; });
  if (!orders.length) return;
  var ttns = [];
  orders.forEach(function (o) { if (ttns.indexOf(o.ttn) < 0) ttns.push(o.ttn); });
  var items = bot_npFetch(ttns, bot_setting('NP_SENDER_PHONE'));
  var info = {};
  Object.keys(items).forEach(function (t) {
    var it = items[t];
    info[t] = { arrived: it.actualDelivery || it.firstStorageDay || null, payedKeepingFrom: it.payedKeepingFrom, name: it.name, phone: it.phone };
  });
  var parts = bot_buildStorageReport(orders, info, new Date(), { warnDays: isNaN(warn) ? 4 : warn });
  if (!parts.length) return;
  bot_notifyIds().forEach(function (id) { bot_sendMany(id, parts); });
}

// ---------- місячний звіт ----------

function bot_sendMonthly_(chatId, y, m, silentOnEmpty) {
  var orders = bot_readOrders(), pays = bot_readPayments();
  var cur = bot_monthMetrics(orders, pays, y, m);
  var pv = bot_prevYm(y, m);
  var prev = bot_monthMetrics(orders, pays, pv.y, pv.m);
  bot_sendMany(chatId, bot_splitText(bot_buildMonthReport(cur, prev), 3900));
  bot_withLock(function () {
    var sh = bot_sheet(BOT_SHEETS.monthly);
    var row = bot_monthlyRow(cur);
    var last = sh.getLastRow();
    var keys = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues() : [];
    var target = last + 1;
    for (var i = 0; i < keys.length; i++) if (String(keys[i][0]) === row[0]) { target = i + 2; break; }
    sh.getRange(target, 1).setNumberFormat('@');
    sh.getRange(target, 1, 1, row.length).setValues([row]);
  });
}

function bot_cmdMonth(chatId, arg) {
  var y, m;
  if (arg) {
    var ym = bot_parseYm(arg);
    if (!ym) return bot_send(chatId, 'Формат: <code>/month 2026-08</code> (або просто /month — за минулий місяць).');
    y = ym.y; m = ym.m;
  } else {
    var p = bot_kyivParts(new Date());
    var pv = bot_prevYm(p.y, p.m); y = pv.y; m = pv.m;
  }
  bot_sendMonthly_(chatId, y, m, false);
}


// ======================= Summary.gs =======================
/**
 * Summary.gs — аркуш «Підсумки» (розділ 7.2): усі числа — формули від «Замовлення» і «Оплати»
 * (окрім блоку «Швидкість виробництва» — його рахує скрипт кожні 30 хв, див. bot_refreshSpeedSummary).
 * Колонки в формулах підставляються за назвами заголовків.
 */

var BOT_SUM_SPEED_ROW = 28;     // перший рядок блоку «Швидкість» (заголовок таблиці)

function bot_buildSummary() {
  var ss = bot_ss();
  var sh = ss.getSheetByName(BOT_SHEETS.summary);
  var om = bot_headerMap(bot_sheet(BOT_SHEETS.orders), BOT_ORDER_COLS, ['arrived']);
  var pm = bot_headerMap(bot_sheet(BOT_SHEETS.payments), bot_payColsAlias_(), ['recon', 'accum', 'cost', 'balance']);

  function R(k) { var c = bot_colLetter(om[k]); return "'" + BOT_SHEETS.orders + "'!$" + c + '$2:$' + c; }
  function P(k) { var c = bot_colLetter(pm[k]); return "'" + BOT_SHEETS.payments + "'!$" + c + '$2:$' + c; }
  var W = '"В роботі"';

  /** Кількість / сума за період [s, e) — за «Датою створення ТТН», а якщо її нема — за «Датою замовлення». */
  function monthCount(extra, s, e) {
    return 'COUNTIFS(' + extra + R('status') + ',' + W + ',' + R('ttnDate') + ',">="&' + s + ',' + R('ttnDate') + ',"<"&' + e + ')+' +
           'COUNTIFS(' + extra + R('status') + ',' + W + ',' + R('ttnDate') + ',"",' + R('date') + ',">="&' + s + ',' + R('date') + ',"<"&' + e + ')';
  }
  function monthSum(extra, s, e) {
    return 'SUMIFS(' + R('cost') + ',' + extra + R('status') + ',' + W + ',' + R('ttnDate') + ',">="&' + s + ',' + R('ttnDate') + ',"<"&' + e + ')+' +
           'SUMIFS(' + R('cost') + ',' + extra + R('status') + ',' + W + ',' + R('ttnDate') + ',"",' + R('date') + ',">="&' + s + ',' + R('date') + ',"<"&' + e + ')';
  }
  function crit(key, val) { return R(key) + ',"' + val + '",'; }

  sh.clear();
  sh.clearConditionalFormatRules();
  bot_formulaSep_(sh);                                   // «,» чи «;» — залежить від мови таблиці
  sh.setHiddenGridlines(true);
  var money = '#,##0" грн"';
  var f = {};                                       // комірка → формула / значення

  // ---- заголовок і картки ----
  sh.getRange('A1').setValue('Монокло — Виробництво 2026 · Підсумки').setFontSize(16).setFontWeight('bold');
  sh.getRange('A2').setValue('Усе рахується автоматично з аркушів «Замовлення» і «Оплати». Цей аркуш не редагуйте.').setFontColor('#666666');
  sh.getRange('A4:E4').setValues([['Собівартість усього', 'Оплачено усього', 'БОРГ', 'Остання оплата — дата', 'Остання оплата — сума']]);
  sh.getRange('A5').setFormula(bot_fx('=SUM(' + R('cost') + ')'));
  sh.getRange('B5').setFormula(bot_fx('=SUM(' + P('sum') + ')'));
  sh.getRange('C5').setFormula(bot_fx('=A5-B5'));
  // остання заповнена оплата в стовпці «Сума оплати»
  sh.getRange('D5').setFormula(bot_fx('=IFERROR(INDEX(' + P('date') + ',COUNT(' + P('sum') + ')),"")'));
  sh.getRange('E5').setFormula(bot_fx('=IFERROR(INDEX(' + P('sum') + ',COUNT(' + P('sum') + ')),"")'));
  sh.getRange('A4:E4').setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff').setHorizontalAlignment('center');
  sh.getRange('A5:E5').setFontSize(18).setFontWeight('bold').setHorizontalAlignment('center').setBackground('#eef3fb');
  sh.getRange('A5:C5').setNumberFormat(money);
  sh.getRange('E5').setNumberFormat(money);
  sh.getRange('D5').setNumberFormat('dd.mm.yyyy');
  sh.getRange('C4:C5').setBackground('#c00000').setFontColor('#ffffff');

  // службові клітинки місяця
  sh.getRange('G1').setValue('Початок місяця').setFontColor('#999999');
  sh.getRange('G2').setValue('Початок наступного').setFontColor('#999999');
  sh.getRange('H1').setFormula(bot_fx('=DATE(YEAR(TODAY()),MONTH(TODAY()),1)')).setNumberFormat('dd.mm.yyyy').setFontColor('#999999');
  sh.getRange('H2').setFormula(bot_fx('=EDATE(H1,1)')).setNumberFormat('dd.mm.yyyy').setFontColor('#999999');

  // ---- Сьогодні ----
  bot_sumHeader_(sh, 7, 'Сьогодні');
  sh.getRange('A8').setValue('Додано речей · собівартість');
  sh.getRange('B8').setFormula(bot_fx('=COUNTIFS(' + R('date') + ',TODAY(),' + R('status') + ',' + W + ')'));
  sh.getRange('C8').setFormula(bot_fx('=SUMIFS(' + R('cost') + ',' + R('date') + ',TODAY(),' + R('status') + ',' + W + ')')).setNumberFormat(money);
  sh.getRange('A9').setValue('ТТН «Не передана»');
  sh.getRange('B9').setFormula(bot_fx('=IFERROR(ROWS(UNIQUE(FILTER(' + R('ttn') + ',' + R('stage') + '="Не передана",' + R('status') + '=' + W + ',' + R('ttn') + '<>""))),0)'));
  sh.getRange('A10').setValue('Посилок «На відділенні» 4+ дні');
  if (om.arrived) {
    sh.getRange('B10').setFormula(bot_fx('=IFERROR(ROWS(UNIQUE(FILTER(' + R('ttn') + ',' + R('stage') + '="На відділенні",' + R('status') + '=' + W + ',' + R('arrived') + '<>"",' + R('arrived') + '<=TODAY()-4))),0)'));
  }

  // ---- Поточний місяць ----
  bot_sumHeader_(sh, 12, 'Поточний місяць');
  sh.getRange('A13:C13').setValues([['Тип речі', 'Речей', 'Собівартість']]).setFontWeight('bold');
  BOT_TYPES.forEach(function (t, i) {
    var r = 14 + i;
    sh.getRange('A' + r).setValue(t);
    sh.getRange('B' + r).setFormula(bot_fx('=' + monthCount(crit('type', t), '$H$1', '$H$2')));
    sh.getRange('C' + r).setFormula(bot_fx('=' + monthSum(crit('type', t), '$H$1', '$H$2'))).setNumberFormat(money);
  });
  sh.getRange('A17').setValue('Разом').setFontWeight('bold');
  sh.getRange('B17').setFormula(bot_fx('=' + monthCount('', '$H$1', '$H$2'))).setFontWeight('bold');
  sh.getRange('C17').setFormula(bot_fx('=' + monthSum('', '$H$1', '$H$2'))).setNumberFormat(money).setFontWeight('bold');
  sh.getRange('A18').setValue('Оплачено за місяць');
  sh.getRange('B18').setFormula(bot_fx('=SUMIFS(' + P('sum') + ',' + P('date') + ',">="&$H$1,' + P('date') + ',"<"&$H$2)')).setNumberFormat(money);
  sh.getRange('A19').setValue('Відмови: шт. · грн · % від отриманих+відмов');
  sh.getRange('B19').setFormula(bot_fx('=' + monthCount(crit('stage', 'Відмова'), '$H$1', '$H$2')));
  sh.getRange('C19').setFormula(bot_fx('=' + monthSum(crit('stage', 'Відмова'), '$H$1', '$H$2'))).setNumberFormat(money);
  sh.getRange('D19').setFormula(bot_fx('=IFERROR(B19/(B19+' + monthCount(crit('stage', 'Отримано'), '$H$1', '$H$2') + '),0)')).setNumberFormat('0.0%');

  sh.getRange('A20').setValue('У «Разом» входять також стікерпаки (0 грн), шт.');
  sh.getRange('B20').setFormula(bot_fx('=' + monthCount(crit('type', 'Стікерпак'), '$H$1', '$H$2')));

  // ---- До оплати наступної звірки ----
  bot_sumHeader_(sh, 21, 'До оплати наступної звірки');
  sh.getRange('A22').setValue('Сума «Не оплачено» для етапів «Отримано» + «Відмова» (орієнтир, скільки має виставити виробництво)');
  sh.getRange('A22').setWrap(true);
  sh.getRange('B22').setFormula(bot_fx('=SUMIFS(' + R('cost') + ',' + R('paid') + ',"Не оплачено",' + R('stage') + ',"Отримано",' + R('status') + ',' + W + ')+' +
    'SUMIFS(' + R('cost') + ',' + R('paid') + ',"Не оплачено",' + R('stage') + ',"Відмова",' + R('status') + ',' + W + ')')).setNumberFormat(money).setFontWeight('bold');

  // ---- Спірні ----
  bot_sumHeader_(sh, 24, 'Спірні');
  sh.getRange('A25').setValue('Рядків «Спірна» · сума');
  sh.getRange('B25').setFormula(bot_fx('=COUNTIFS(' + R('paid') + ',"Спірна")'));
  sh.getRange('C25').setFormula(bot_fx('=SUMIFS(' + R('cost') + ',' + R('paid') + ',"Спірна")')).setNumberFormat(money);

  // ---- Швидкість виробництва (значення пише скрипт) ----
  bot_sumHeader_(sh, BOT_SUM_SPEED_ROW - 1, 'Швидкість виробництва (замовлення → передача Новій пошті)');
  sh.getRange(BOT_SUM_SPEED_ROW, 1, 1, 3).setValues([['Показник', 'Поточний місяць', 'Останні 7 днів']]).setFontWeight('bold');
  ['ТТН у вибірці', 'Середній термін, дн', 'Медіана, дн', 'Передано за ≤1 день', 'Передано за 2 дні', 'Передано за 3+ дні', 'Найдовша ТТН (№ · днів)']
    .forEach(function (label, i) { sh.getRange(BOT_SUM_SPEED_ROW + 1 + i, 1).setValue(label); });
  sh.getRange(BOT_SUM_SPEED_ROW + 9, 1).setValue('Рахується від замовлень, прийнятих ботом; імпортовані рядки без дати замовлення не враховуються.').setFontColor('#888888');

  // ---- По місяцях (12 останніх) ----
  var mr = 39;
  bot_sumHeader_(sh, mr - 2, 'По місяцях (речей і собівартість)');
  sh.getRange(mr - 1, 1, 1, 6).setValues([['Місяць'].concat(BOT_TYPES).concat(['Усього речей', 'Собівартість'])]).setFontWeight('bold');
  for (var k = 0; k < 12; k++) {
    var r = mr + k;
    sh.getRange(r, 1).setFormula(bot_fx('=EDATE($H$1,' + (k - 11) + ')')).setNumberFormat('mmmm yyyy');
    BOT_TYPES.forEach(function (t, i) {
      sh.getRange(r, 2 + i).setFormula(bot_fx('=' + monthCount(crit('type', t), '$A' + r, 'EDATE($A' + r + ',1)')));
    });
    sh.getRange(r, 5).setFormula(bot_fx('=' + monthCount('', '$A' + r, 'EDATE($A' + r + ',1)')));
    sh.getRange(r, 6).setFormula(bot_fx('=' + monthSum('', '$A' + r, 'EDATE($A' + r + ',1)'))).setNumberFormat(money);
  }

  sh.setColumnWidth(1, 330);
  [2, 3, 4, 5, 6].forEach(function (c) { sh.setColumnWidth(c, 150); });
  sh.setFrozenRows(0);
  try {
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function (p) { p.remove(); });
    var prot = sh.protect().setDescription('Підсумки: лише перегляд');
    prot.setWarningOnly(false);
    var me = Session.getEffectiveUser();
    prot.addEditor(me);
    prot.removeEditors(prot.getEditors().filter(function (u) { return u.getEmail() !== me.getEmail(); }));
    if (prot.canDomainEdit()) prot.setDomainEdit(false);
  } catch (e) { bot_log('УВАГА', 'захист «Підсумків»', e.message); }
}

function bot_sumHeader_(sh, row, title) {
  sh.getRange(row, 1, 1, 6).setBackground('#d9e2f3').setFontWeight('bold');
  sh.getRange(row, 1).setValue(title);
}

/** Блок «Швидкість виробництва» — значення з bot_speedSummaryBlock. */
function bot_refreshSpeedSummary() {
  var sh = bot_ss().getSheetByName(BOT_SHEETS.summary);
  if (!sh) return;
  var b = bot_speedSummaryBlock(bot_readOrders(), new Date());
  function col(s) {
    return [s.count, s.count ? s.avg : '', s.count ? s.median : '', s.count ? s.pct1 + '%' : '', s.count ? s.pct2 + '%' : '',
      s.count ? s.pct3 + '%' : '', s.longest ? '№' + s.longest.no + ' · ' + s.longest.days : ''];
  }
  var m = col(b.month), w = col(b.week);
  var vals = m.map(function (v, i) { return [v, w[i]]; });
  sh.getRange(BOT_SUM_SPEED_ROW + 1, 2, vals.length, 2).setValues(vals).setHorizontalAlignment('right');
}


// ======================= Setup.gs =======================
/**
 * Setup.gs — «Перше налаштування»: створює всі аркуші, заголовки, списки, формати, умовне форматування.
 * Можна запускати повторно: наявні дані не чіпає, лише дописує відсутнє.
 */

var BOT_ORDERS_ROWS = 10000;     // запас на рік роботи: формати, списки й кольори діють на всі ці рядки

function bot_setupAll() {
  var ss = bot_ss();
  try { ss.setSpreadsheetTimeZone(BOT_TZ); } catch (e) { bot_log('УВАГА', 'часовий пояс', e.message); }
  try { ss.setSpreadsheetLocale('uk_UA'); } catch (e) { bot_log('УВАГА', 'мова таблиці', e.message); }

  var order = [BOT_SHEETS.summary, BOT_SHEETS.orders, BOT_SHEETS.payments, BOT_SHEETS.price, BOT_SHEETS.lists,
    BOT_SHEETS.recon, BOT_SHEETS.reconDetails, BOT_SHEETS.monthly, BOT_SHEETS.settings, BOT_SHEETS.log];
  var firstRun = !ss.getSheetByName(BOT_SHEETS.orders);
  order.forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name, i);
  });
  // прибрати порожній стандартний аркуш
  ss.getSheets().forEach(function (sh) {
    if (/^(Лист|Аркуш|Sheet)\s?\d+$/i.test(sh.getName()) && sh.getLastRow() <= 1 && sh.getLastColumn() <= 1 && ss.getSheets().length > order.length) {
      try { ss.deleteSheet(sh); } catch (e) { /* ігноруємо */ }
    }
  });

  bot_setupLists_();
  bot_setupSettings_();
  bot_setupPrice_();
  bot_setupOrders_();
  bot_setupPayments_();
  bot_setupTable_(BOT_SHEETS.recon, BOT_RECON_COLS.map(function (c) { return c[1]; }), 16);
  bot_setupTable_(BOT_SHEETS.reconDetails, BOT_DETAIL_COLS.map(function (c) { return c[1]; }), 10);
  bot_setupTable_(BOT_SHEETS.monthly, BOT_MONTHLY_COLS, 13);
  bot_setupTable_(BOT_SHEETS.log, ['Час', 'Рівень', 'Подія', 'Деталі'], 4);
  var recon = bot_sheet(BOT_SHEETS.recon), rmap = bot_headerMap(recon, BOT_RECON_COLS);
  recon.getRange(2, rmap.date, recon.getMaxRows() - 1, 1).setNumberFormat('dd.mm.yyyy hh:mm');
  recon.getRange(2, rmap.confirmedAt, recon.getMaxRows() - 1, 1).setNumberFormat('dd.mm.yyyy hh:mm');
  recon.getRange(2, rmap.hash, recon.getMaxRows() - 1, 1).setNumberFormat('@');
  recon.hideColumns(rmap.fileData);
  ['id', 'fileName', 'summaryMsg', 'fileData'].forEach(function (k) { recon.getRange(2, rmap[k], recon.getMaxRows() - 1, 1).setNumberFormat('@'); });
  var det = bot_sheet(BOT_SHEETS.reconDetails), dmap = bot_headerMap(det, BOT_DETAIL_COLS);
  det.getRange(2, dmap.ttn, det.getMaxRows() - 1, 1).setNumberFormat('@');
  bot_sheet(BOT_SHEETS.monthly).getRange(2, 1, 500, 1).setNumberFormat('@');
  bot_sheet(BOT_SHEETS.log).getRange(2, 1, 2200, 1).setNumberFormat('dd.mm.yyyy hh:mm:ss');

  bot_buildSummary();
  bot_ss().setActiveSheet(bot_sheet(BOT_SHEETS.orders));
  bot_log('ІНФО', 'Перше налаштування', firstRun ? 'таблицю створено' : 'оновлено');
}

// ---------- загальне оформлення ----------

function bot_styleHeader_(sh, width) {
  sh.getRange(1, 1, 1, width).setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff')
    .setVerticalAlignment('middle').setWrap(true).setHorizontalAlignment('center');
  sh.setRowHeight(1, 42);
  sh.setFrozenRows(1);
}

/** Заголовки: порожній аркуш — пише всі, інакше дописує відсутні в кінець. */
function bot_ensureHeaders_(sh, headers) {
  var existing = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).trim(); }) : [];
  var empty = existing.every(function (h) { return !h; });
  if (empty) { sh.getRange(1, 1, 1, headers.length).setValues([headers]); return; }
  headers.forEach(function (h) {
    if (existing.indexOf(h) < 0) { sh.getRange(1, sh.getLastColumn() + 1).setValue(h); existing.push(h); }
  });
}

function bot_setupTable_(name, headers, width) {
  var sh = bot_sheet(name);
  bot_ensureHeaders_(sh, headers);
  bot_styleHeader_(sh, sh.getLastColumn());
  if (!sh.getFilter() && sh.getMaxRows() > 1) {
    try { sh.getRange(1, 1, sh.getMaxRows(), sh.getLastColumn()).createFilter(); } catch (e) { /* фільтр не критичний */ }
  }
}

// ---------- довідники ----------

function bot_setupLists_() {
  var sh = bot_sheet(BOT_SHEETS.lists);
  var headers = ['Тип речі', 'Колір', 'Розмір', 'Розміщення', 'Етап', 'Статус замовлення', 'Оплата'];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  bot_styleHeader_(sh, headers.length);
  var lists = [null, BOT_COLORS, BOT_SIZES, BOT_PLACEMENTS, BOT_STAGES, BOT_ORDER_STATUSES, BOT_PAID_VALUES];
  lists.forEach(function (arr, i) {
    if (!arr) return;
    sh.getRange(2, i + 1, arr.length, 1).setValues(arr.map(function (v) { return [v]; }));
  });
  sh.setColumnWidths(1, headers.length, 150);
}

// ---------- налаштування ----------

function bot_setupSettings_() {
  var sh = bot_sheet(BOT_SHEETS.settings);
  bot_ensureHeaders_(sh, ['Параметр', 'Значення', 'Пояснення']);
  bot_styleHeader_(sh, 3);
  var last = sh.getLastRow();
  var have = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  var rows = BOT_DEFAULT_SETTINGS.filter(function (s) { return have.indexOf(s[0]) < 0; });
  if (rows.length) {
    var start = Math.max(last, 1) + 1;
    sh.getRange(start, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
  }
  sh.getRange(2, 2, 40, 1).setNumberFormat('@');
  sh.setColumnWidth(1, 200); sh.setColumnWidth(2, 220); sh.setColumnWidth(3, 520);
  delete BOT_CACHE_.settings;
}

// ---------- прайс ----------

function bot_setupPrice_() {
  var sh = bot_sheet(BOT_SHEETS.price);
  bot_ensureHeaders_(sh, BOT_PRICE_COLS);
  bot_styleHeader_(sh, 4);
  if (sh.getLastRow() < 2) {
    var rows = BOT_DEFAULT_PRICES.map(function (r) { return [r[0], r[1], bot_parseDate(r[2]), r[3]]; });
    sh.getRange(2, 1, rows.length, 4).setValues(rows);
  }
  // доповнюємо прайс типами, яких ще немає (напр. «Стікерпак» у вже працюючій таблиці); існуючі рядки не чіпаємо
  var haveTypes = {};
  bot_readPriceRows().forEach(function (r) { haveTypes[r.type] = true; });
  var missing = BOT_DEFAULT_PRICES.filter(function (r) { return !haveTypes[r[0]]; }).map(function (r) { return [r[0], r[1], bot_parseDate(r[2]), r[3]]; });
  if (missing.length && sh.getLastRow() >= 2) sh.getRange(sh.getLastRow() + 1, 1, missing.length, 4).setValues(missing);
  sh.getRange(2, 2, 200, 1).setNumberFormat('#,##0" грн"');
  sh.getRange(2, 3, 200, 1).setNumberFormat('dd.mm.yyyy');
  sh.setColumnWidths(1, 4, 170);
  sh.getRange('F1').setValue('Нова ціна = новий рядок з датою «Діє з». Старі рядки не видаляйте.').setFontColor('#777777');
  bot_syncTypeList();
}

/** Список «Тип речі» в «Довідниках» — звичайні значення з аркуша «Прайс» (без формул, щоб не було #ERROR!). */
function bot_syncTypeList() {
  var types = [];
  bot_readPriceRows().forEach(function (r) { if (!bot_isVariantPriceType_(r.type) && types.indexOf(r.type) < 0) types.push(r.type); });   // «Тип (спереду і позаду)» — лише ціна, не окремий тип
  var sh = bot_sheet(BOT_SHEETS.lists);
  sh.getRange(2, 1, 39, 1).clearContent();
  if (types.length) sh.getRange(2, 1, types.length, 1).setValues(types.map(function (t) { return [t]; }));
}

// ---------- «Замовлення» ----------

function bot_setupOrders_() {
  var sh = bot_sheet(BOT_SHEETS.orders);
  bot_ensureHeaders_(sh, BOT_ORDER_COLS.map(function (c) { return c[1]; }));
  var width = sh.getLastColumn();
  bot_styleHeader_(sh, width);
  if (sh.getMaxRows() < BOT_ORDERS_ROWS) sh.insertRowsAfter(sh.getMaxRows(), BOT_ORDERS_ROWS - sh.getMaxRows());
  var map = bot_ordersMap(sh);
  var n = sh.getMaxRows() - 1;
  function col(k) { return sh.getRange(2, map[k], n, 1); }

  col('date').setNumberFormat('dd.mm.yyyy');
  col('ttnDate').setNumberFormat('dd.mm.yyyy hh:mm');
  col('paidDate').setNumberFormat('dd.mm.yyyy');
  col('handoff').setNumberFormat('dd.mm.yyyy hh:mm');
  if (map.arrived) col('arrived').setNumberFormat('dd.mm.yyyy hh:mm');
  col('ttn').setNumberFormat('@');                               // ТТН — завжди текст
  col('msgId').setNumberFormat('@');                             // ключі «id#1» — текст, не число
  col('cost').setNumberFormat('#,##0" грн"');
  col('no').setNumberFormat('0');

  // списки з аркуша «Довідники»
  var lists = bot_sheet(BOT_SHEETS.lists);
  var listCols = { type: 'A', color: 'B', size: 'C', placement: 'D', stage: 'E', status: 'F', paid: 'G' };
  Object.keys(listCols).forEach(function (k) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInRange(lists.getRange(listCols[k] + '2:' + listCols[k] + '40'), true).setAllowInvalid(true).build();
    col(k).setDataValidation(rule);
  });
  col('prints').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['1', '2'], true).setAllowInvalid(true).build());

  // колір для «Етапу» і «Оплати»
  var rules = [];
  function addRule(k, text, bg, fg) {
    var b = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(text).setBackground(bg);
    if (fg) b.setFontColor(fg);
    rules.push(b.setRanges([col(k)]).build());
  }
  addRule('stage', 'Відмова', '#f4cccc', '#990000');
  addRule('stage', 'Отримано', '#d9ead3', '#274e13');
  addRule('stage', 'Не передана', '#fce5cd', '#b45f06');
  addRule('stage', 'В дорозі', '#cfe2f3');
  addRule('stage', 'На відділенні', '#d9d2e9');
  addRule('stage', 'Повернення', '#eeeeee');
  addRule('paid', 'Оплачено', '#d9ead3', '#274e13');
  addRule('paid', 'Спірна', '#fce5cd', '#b45f06');
  addRule('paid', 'Не оплачено', '#f4cccc', '#990000');
  sh.setConditionalFormatRules(rules);

  [map.msgId, map.arrived].forEach(function (c) { if (c) sh.hideColumns(c); });
  sh.setFrozenColumns(1);
  if (!sh.getFilter()) sh.getRange(1, 1, sh.getMaxRows(), width).createFilter();
  if (!sh.getBandings().length) {
    try { sh.getRange(1, 1, sh.getMaxRows(), width).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false); } catch (e) { /* не критично */ }
  }
  var widths = { no: 90, date: 100, print: 260, type: 130, color: 90, size: 70, placement: 150, prints: 70, ttn: 140, ttnDate: 130,
    stage: 120, npStatus: 300, cost: 110, status: 120, paid: 110, paidDate: 100, recon: 130, note: 280, handoff: 130 };
  Object.keys(widths).forEach(function (k) { if (map[k]) sh.setColumnWidth(map[k], widths[k]); });
}

// ---------- «Оплати» ----------

function bot_setupPayments_() {
  var sh = bot_sheet(BOT_SHEETS.payments);
  bot_ensureHeaders_(sh, BOT_PAY_COLS.map(function (c) { return c[1]; }));
  bot_styleHeader_(sh, sh.getLastColumn());
  var map = bot_headerMap(sh, bot_payColsAlias_());
  var n = Math.max(sh.getMaxRows() - 1, 100);
  if (sh.getMaxRows() < 101) sh.insertRowsAfter(sh.getMaxRows(), 101 - sh.getMaxRows());
  sh.getRange(2, map.date, n, 1).setNumberFormat('dd.mm.yyyy');
  [map.sum, map.accum, map.cost, map.balance].forEach(function (c) { sh.getRange(2, c, n, 1).setNumberFormat('#,##0" грн"'); });
  sh.setColumnWidths(1, sh.getLastColumn(), 140);
}


// ======================= Import.gs =======================
/**
 * Import.gs — одноразовий імпорт зі старої таблиці «Звітність Монокло — Кузнець 2026» (розділ 7.5).
 * Стару таблицю лише ЧИТАЄМО, нічого в ній не змінюємо.
 */

var BOT_OLD_ORDER_COLS_ = {
  no: ['№ з чату'], print: ['Назва принта / позиції', 'Назва принта', 'Назва'], color: ['Колір'], size: ['Розмір'],
  placement: ['Розміщення принту', 'Розміщення'], ttn: ['ТТН (Штрих-код)', 'ТТН'], cost: ['Собівартість (грн)', 'Собівартість'],
  npStatus: ['Статус доставки'], paid: ['Оплата']
};

function bot_oldFind_(headers, names) {
  var h = headers.map(function (x) { return String(x).trim().toLowerCase(); });
  for (var i = 0; i < names.length; i++) { var j = h.indexOf(names[i].toLowerCase()); if (j >= 0) return j; }
  for (var k = 0; k < names.length; k++) {
    for (var m = 0; m < h.length; m++) if (h[m].indexOf(names[k].toLowerCase()) === 0) return m;
  }
  return -1;
}

/** Читає стару таблицю (лише читання) і повертає {orders:[...], payments:[...]} у сирому вигляді. */
function bot_readOldWorkbook(url) {
  var old = SpreadsheetApp.openByUrl(url);
  var shO = old.getSheetByName('Замовлення') || old.getSheets()[0];
  var shP = old.getSheetByName('Оплати');
  var vals = shO.getDataRange().getValues();
  var hdr = vals[0];
  var ix = {};
  Object.keys(BOT_OLD_ORDER_COLS_).forEach(function (k) {
    ix[k] = bot_oldFind_(hdr, BOT_OLD_ORDER_COLS_[k]);
    if (ix[k] < 0) throw new Error('У старій таблиці не знайшов колонку «' + BOT_OLD_ORDER_COLS_[k][0] + '».');
  });
  var orders = [];
  for (var i = 1; i < vals.length; i++) {
    var r = vals[i];
    var o = { _line: i + 1 };
    Object.keys(ix).forEach(function (k) { o[k] = r[ix[k]]; });
    if ((o.no === '' || o.no === null) && !bot_trim(o.print) && !bot_normTtn(o.ttn)) continue;   // порожній рядок або рядок підсумків
    orders.push(o);
  }
  var payments = [];
  if (shP) {
    var pv = shP.getDataRange().getValues();
    var ph = pv[0];
    var pi = { no: bot_oldFind_(ph, ['№ оплати']), date: bot_oldFind_(ph, ['Дата оплати']), sum: bot_oldFind_(ph, ['Сума оплати']),
      bank: bot_oldFind_(ph, ['Спосіб / банк']), receipt: bot_oldFind_(ph, ['№ квитанції']) };
    if (pi.date < 0 || pi.sum < 0) throw new Error('У старій таблиці (аркуш «Оплати») не знайшов колонку «' + (pi.sum < 0 ? 'Сума оплати' : 'Дата оплати') + '». Оплати не імпортовано — нічого не записано.');
    for (var j = 1; j < pv.length; j++) {
      var sum = bot_toNumber(pv[j][pi.sum]);
      if (sum === null) continue;
      payments.push({ no: pv[j][pi.no], date: pv[j][pi.date], sum: sum, bank: pi.bank >= 0 ? pv[j][pi.bank] : '', receipt: pi.receipt >= 0 ? pv[j][pi.receipt] : '' });
    }
  }
  return { orders: orders, payments: payments };
}

/** Чи можна імпортувати: нова таблиця має бути порожньою (інакше з'являться дублі). */
function bot_importTargetIsEmpty() {
  return bot_readOrders().length === 0 && bot_readPayments().length === 0;
}

function bot_importFromUrl(url) {
  if (!bot_importTargetIsEmpty()) throw new Error('У новій таблиці вже є замовлення або оплати. Імпорт можливий лише в порожню таблицю — щоб не було дублів.');
  var data = bot_readOldWorkbook(url);
  var mapped = data.orders.map(function (o) { var m = bot_mapOldOrderRow(o); m._line = o._line; return m; });
  var rows = mapped.map(function (m) { return m.row; });
  var prop = bot_importPropagatePaid(rows);

  var unrecognized = [];
  mapped.forEach(function (m) {
    if (m.unrecognized.length) {
      unrecognized.push('рядок ' + m._line + ': ' + m.unrecognized.join(', '));
      m.row.note = (m.row.note ? m.row.note + '; ' : '') + BOT_NOTE_PREFIX_ + 'не розпізнано: ' + m.unrecognized.join(', ');
    }
  });

  bot_withLock(function () {
    var sh = bot_ordersSheet();
    var map = bot_ordersMap(sh);
    var width = sh.getLastColumn();
    if (rows.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 200 - sh.getMaxRows());
    var arr = rows.map(function (r) {
      var line = []; for (var i = 0; i < width; i++) line.push('');
      BOT_ORDER_COLS.forEach(function (c) {
        var v = r[c[0]];
        if (map[c[0]] && v !== null && v !== undefined) line[map[c[0]] - 1] = v;
      });
      return line;
    });
    sh.getRange(2, map.ttn, rows.length, 1).setNumberFormat('@');
    if (arr.length) sh.getRange(2, 1, arr.length, width).setValues(arr);

    // оплати: переносимо як є, формули — нові
    var ps = bot_sheet(BOT_SHEETS.payments);
    var pm = bot_headerMap(ps, bot_payColsAlias_());
    var pwidth = ps.getLastColumn();
    if (data.payments.length + 1 > ps.getMaxRows()) ps.insertRowsAfter(ps.getMaxRows(), data.payments.length + 50);
    var sumL = bot_colLetter(pm.sum), accL = bot_colLetter(pm.accum), costL = bot_colLetter(pm.cost);
    var parr = data.payments.map(function (p, i) {
      var r = i + 2, line = []; for (var k = 0; k < pwidth; k++) line.push('');
      line[pm.no - 1] = p.no; line[pm.date - 1] = p.date; line[pm.sum - 1] = p.sum; line[pm.bank - 1] = p.bank; line[pm.receipt - 1] = p.receipt;
      line[pm.accum - 1] = '=SUM($' + sumL + '$2:' + sumL + r + ')';
      line[pm.cost - 1] = "='" + BOT_SHEETS.summary + "'!$A$5";
      line[pm.balance - 1] = '=' + costL + r + '-' + accL + r;
      return line;
    });
    if (parr.length) ps.getRange(2, 1, parr.length, pwidth).setValues(parr);
    SpreadsheetApp.flush();
  });

  var cost = bot_sumBy_(rows, function (r) { return r.cost; });
  var paid = bot_sumBy_(data.payments, function (p) { return p.sum; });
  var sum = bot_ss().getSheetByName(BOT_SHEETS.summary);
  var fromSummary = { cost: sum.getRange('A5').getValue(), paid: sum.getRange('B5').getValue(), debt: sum.getRange('C5').getValue() };

  var np = { skipped: 'ключ НП не введено — дати створення ТТН і статуси підтягнуться пізніше самі, коли введете ключ (меню 🤖 Бот → Ввести ключ Нової пошти)' };
  if (bot_prop(BOT_PROP.NP_KEY)) {
    np = bot_npUpdate({ maxTtn: 3000 });
  }
  var rep = {
    rows: rows.length, cost: cost, payments: data.payments.length, paid: paid, debt: bot_round2(cost - paid), summary: fromSummary,
    propagated: prop.propagated, paidRows: rows.filter(function (r) { return r.paid === 'Оплачено'; }).length,
    unrecognized: unrecognized, np: np
  };
  bot_log('ІНФО', 'імпорт', rep.rows + ' рядків · собівартість ' + rep.cost + ' · оплат ' + rep.paid);
  return rep;
}

function bot_importReportText(rep, forTelegram) {
  var L = [];
  L.push((forTelegram ? '📥 <b>Імпорт завершено</b>' : 'Імпорт завершено'));
  L.push('Рядків замовлень: ' + rep.rows);
  L.push('Собівартість: ' + bot_fmtMoney(rep.cost) + (rep.summary ? ' (у «Підсумках»: ' + bot_fmtMoney(rep.summary.cost) + ')' : ''));
  L.push('Оплат: ' + rep.payments + ' на ' + bot_fmtMoney(rep.paid) + (rep.summary ? ' (у «Підсумках»: ' + bot_fmtMoney(rep.summary.paid) + ')' : ''));
  L.push('Борг: ' + bot_fmtMoney(rep.debt) + (rep.summary ? ' (у «Підсумках»: ' + bot_fmtMoney(rep.summary.debt) + ')' : ''));
  L.push('Рядків «Оплачено»: ' + rep.paidRows + ' (з них дооплачено за правилом «усі рядки ТТН»: ' + rep.propagated + ')');
  if (rep.np && rep.np.skipped) L.push('Нова пошта: ' + rep.np.skipped);
  else if (rep.np && rep.np.error) L.push('Нова пошта: помилка — ' + rep.np.error);
  else if (rep.np) L.push('Нова пошта: перевірено ТТН ' + rep.np.checked + ', оновлено рядків ' + rep.np.updated);
  L.push(rep.unrecognized.length ? 'Не вдалося розпізнати рядків: ' + rep.unrecognized.length : 'Усі рядки розпізнано.');
  if (rep.unrecognized.length) L = L.concat(rep.unrecognized.slice(0, 20));
  if (rep.unrecognized.length > 20) L.push('… і ще ' + (rep.unrecognized.length - 20));
  if (forTelegram) return L.map(function (l, i) { return i === 0 ? l : bot_esc(l); }).join('\n');
  return L.join('\n');
}


// ======================= TgImport.gs =======================
/**
 * TgImport.gs — разовий імпорт замовлень з експорту історії чату Telegram Desktop (messages.html).
 * Потрібно, бо боти не бачать старих повідомлень групи. Розбір — чиста логіка (перевіряється в Node),
 * далі — читання файлу з Google Диска і запис у «Замовлення».
 *
 * Ті самі правила, що й для живих замовлень: bot_parseOrderMessage (кілька замовлень в одному
 * повідомленні, спільна ТТН, номер без крапки, «ТЕРМІНОВО»). Ключ msg_id рядка = id повідомлення Telegram
 * (для 2-го і далі замовлень у повідомленні — «id.1», «id.2»), тож згодом редагування в групі оновлюють той самий рядок.
 */

var BOT_UA_MONTHS_GEN_ = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

function bot_decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCodePoint(parseInt(d, 10)); })
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

/** «3 жовтня 2026, 13:19:40» → Date (за Києвом). */
function bot_parseUaDate(str) {
  var m = String(str || '').match(/(\d{1,2})\s+([а-яіїєґ]+)\s+(\d{4})(?:,?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?)?/i);
  if (!m) return null;
  var mon = BOT_UA_MONTHS_GEN_.indexOf(m[2].toLowerCase());
  if (mon < 0) return null;
  var base = bot_makeDate(+m[3], mon + 1, +m[1]);
  return new Date(base.getTime() + (((+m[4] || 0) * 60 + (+m[5] || 0)) * 60 + (+m[6] || 0)) * 1000);
}

function bot_htmlToText_(h) {
  return bot_decodeEntities(String(h).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
}

/** messages.html → [{id, service, text, date, replyTo, from, edited}] */
function bot_parseTelegramExport(html) {
  var blocks = String(html).split('<div class="message ').slice(1);
  var out = [];
  blocks.forEach(function (b) {
    var idm = b.match(/id="message(-?\d+)"/);
    if (!idm) return;
    var isService = /^service/.test(b);
    var msg = { id: parseInt(idm[1], 10), service: '', text: '', date: null, replyTo: null, from: '', edited: false };
    if (isService) {
      var sm = b.match(/<div class="body details">\s*([\s\S]*?)\s*<\/div>/);
      msg.service = sm ? bot_htmlToText_(sm[1]).replace(/\s+/g, ' ').trim() : '';
    } else {
      var tm = b.match(/<div class="text">\s*([\s\S]*?)\s*<\/div>/);
      msg.text = tm ? bot_htmlToText_(tm[1]) : '';
      var fm = b.match(/<div class="from_name">\s*([\s\S]*?)\s*<\/div>/);
      msg.from = fm ? bot_htmlToText_(fm[1]).trim() : '';
      var rm = b.match(/GoToMessage\((\d+)\)/);
      msg.replyTo = rm ? parseInt(rm[1], 10) : null;
      var dm = b.match(/class="pull_right date details" title="([^"]+)"([^>]*)>([^<]*)/);
      if (dm) { msg.date = bot_parseUaDate(dm[1]); msg.edited = /edited|змінено|ред/i.test(dm[3]); }
    }
    out.push(msg);
  });
  return out;
}

/**
 * Бере з експорту замовлення, яких ще немає в таблиці.
 * @param opts {afterNo — пропускаємо № ≤ цього, existingNos — масив № що вже є, priceRows, threadName}
 */
function bot_planTelegramImport(messages, opts) {
  opts = opts || {};
  var threadName = opts.threadName || 'Замовлення на клієнта';
  var existing = {}; (opts.existingNos || []).forEach(function (n) { existing[n] = true; });
  var afterNo = opts.afterNo || 0;
  var byId = {}; messages.forEach(function (m) { byId[m.id] = m; });
  var rootId = null;
  messages.forEach(function (m) {
    if (rootId === null && m.service && /Створено гілку/.test(m.service) && m.service.indexOf(threadName) >= 0) rootId = m.id;
  });
  function inThread(m) {
    if (rootId === null) return true;
    var cur = m, hops = 0;
    while (cur && hops++ < 30) {
      if (cur.replyTo === rootId) return true;
      cur = cur.replyTo !== null ? byId[cur.replyTo] : null;
    }
    return false;
  }

  var plan = { rootFound: rootId !== null, rows: [], skippedOld: 0, skippedExisting: 0, repeats: 0, sharedTtn: 0, problems: [], gaps: [], firstNo: null, lastNo: null };
  var seen = {};
  messages.slice().sort(function (a, b) { return a.id - b.id; }).forEach(function (m) {
    if (m.service || !m.text || !inThread(m)) return;
    var list = bot_parseOrderMessage(m.text);
    list.forEach(function (p, idx) {
      if (seen[p.no]) { plan.repeats++; return; }               // повторна публікація (напр. «ТЕРМІНОВО») — лишаємо першу
      seen[p.no] = true;
      if (p.no <= afterNo) { plan.skippedOld++; return; }
      if (existing[p.no]) { plan.skippedExisting++; return; }
      var d = m.date || new Date();
      var kp = bot_kyivParts(d);
      var orderDate = bot_makeDate(kp.y, kp.m, kp.d);
      var b = bot_buildOrderFields_(p, orderDate, opts.priceRows || [], 'В роботі');
      var row = b.fields;
      row.stage = p.ttn ? '' : 'Немає ТТН';
      row.status = 'В роботі'; row.paid = 'Не оплачено'; row.msgId = bot_msgKey(m.id, idx);
      row.note = b.issues.length ? BOT_NOTE_PREFIX_ + b.issues.join(', ') : '';
      if (p.ttnShared) plan.sharedTtn++;
      plan.rows.push({ obj: row, yellow: b.yellow, issues: b.issues, no: p.no, tgId: m.id, hasTtn: !!p.ttn });
      if (b.issues.length) plan.problems.push('№' + p.no + ': ' + b.issues.join(', '));
    });
  });
  var nos = plan.rows.map(function (r) { return r.no; });
  if (nos.length) {
    plan.firstNo = Math.min.apply(null, nos); plan.lastNo = Math.max.apply(null, nos);
    var have = {}; nos.forEach(function (n) { have[n] = true; });
    for (var n = Math.max(plan.firstNo, afterNo + 1); n <= plan.lastNo; n++) if (!have[n] && !existing[n] && !seen[n]) plan.gaps.push(n);
  }
  return plan;
}

function bot_tgImportReportText(plan, forTelegram, done) {
  var L = [];
  L.push(done ? '📥 Імпорт замовлень з Telegram завершено' : 'Знайдено в експорті');
  L.push((done ? 'Додано' : 'Буде додано') + ' замовлень: ' + plan.rows.length + (plan.rows.length ? ' (№' + plan.firstNo + '–№' + plan.lastNo + ')' : ''));
  if (plan.sharedTtn) L.push('З них зі спільною ТТН на кілька замовлень: ' + plan.sharedTtn);
  L.push('Пропущено: уже в таблиці ' + plan.skippedExisting + ', старіші за останній № ' + plan.skippedOld + ', повторні публікації ' + plan.repeats);
  if (!plan.rootFound) L.push('⚠️ Не знайшов у файлі гілку «Замовлення на клієнта» — взяв усі повідомлення.');
  if (plan.gaps.length) L.push('Номери, яких немає в чаті: ' + plan.gaps.join(', '));
  L.push(plan.problems.length ? 'Рядки з проблемами (' + plan.problems.length + ', клітинки жовті, див. «Примітка»):' : 'Проблем у рядках немає.');
  plan.problems.slice(0, 25).forEach(function (p) { L.push('• ' + p); });
  if (plan.problems.length > 25) L.push('… і ще ' + (plan.problems.length - 25));
  return forTelegram ? L.map(function (l) { return bot_esc(l); }).join('\n') : L.join('\n');
}

// =====================================================================
// Google: читання файлів з Диска і запис
// =====================================================================

function bot_driveIdFromUrl(url) {
  var m = String(url).match(/\/d\/([-\w]{15,})/) || String(url).match(/[?&]id=([-\w]{15,})/) || String(url).match(/^([-\w]{25,})$/);
  return m ? m[1] : '';
}

/** urls — рядок з одним або кількома посиланнями (messages.html, messages2.html …). */
/** startAfter — імпортувати замовлення з № більшим за це (за замовчуванням — останній № у таблиці). */
function bot_tgImportPlan(urls, startAfter) {
  var ids = String(urls).split(/[\s,;]+/).filter(Boolean).map(bot_driveIdFromUrl);
  if (!ids.length || ids.some(function (x) { return !x; })) throw new Error('Не схоже на посилання на файл Google Диска. Завантажте messages.html на Диск → ПКМ → «Надати доступ / Копіювати посилання».');
  var messages = [];
  ids.forEach(function (id) {
    var html = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8');
    if (html.indexOf('class="message ') < 0) throw new Error('У файлі немає повідомлень Telegram. Потрібен messages.html з експорту історії чату (формат HTML).');
    messages = messages.concat(bot_parseTelegramExport(html));
  });
  var orders = bot_readOrders();
  var nos = orders.map(function (o) { return o.no; }).filter(function (n) { return n !== ''; });
  var maxNo = nos.reduce(function (a, n) { return Math.max(a, Number(n) || 0); }, 0);
  var after = (startAfter === undefined || startAfter === null || startAfter === '' || isNaN(Number(startAfter))) ? maxNo : Number(startAfter);
  var plan = bot_planTelegramImport(messages, { afterNo: after, existingNos: nos, priceRows: bot_readPriceRows() });
  plan.afterNo = after; plan.maxNoInTable = maxNo;
  return plan;
}

function bot_tgImportApply(plan) {
  var rowNums = bot_withLock(function () {
    var nos = {}; bot_readOrders().forEach(function (o) { nos[o.no] = true; });       // перевірка ще раз під блокуванням
    var items = plan.rows.filter(function (r) { return !nos[r.no]; });
    var rows = bot_appendOrderRows(items);
    bot_log('ІНФО', 'імпорт з Telegram', 'додано ' + items.length + ' замовлень');
    return rows;
  });
  if (rowNums.length && bot_prop(BOT_PROP.NP_KEY)) {
    try { bot_npUpdate({ rows: rowNums, maxTtn: 3000 }); } catch (e) { bot_log('ПОМИЛКА', 'НП після імпорту з Telegram', e.message); }
  }
  return { added: rowNums.length, rows: rowNums };
}


// ======================= PrintLibrary.gs =======================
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


// ======================= DispatchLogic.gs =======================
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


// ======================= Dispatch.gs =======================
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


// ======================= Manual.gs =======================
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


// ======================= Hub.gs =======================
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


// ======================= Uploads.gs =======================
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


// ======================= FileJobs.gs =======================
/**
 * FileJobs.gs — файли з Диска для Принт-хабу (Юрій 16.12, ідеї 1, 2, 5).
 * Хаб перевіряє кожен файл принта (прозорий фон, рамка, мокап), робить другу фарбу (B з W) і порівнює файли з фото товару.
 * Сам хаб до Диска не дістає, тож бот щохвилини бере кілька завдань і привозить байти файлу (base64).
 */

var BOT_FJ_MAX_MB = 30;               // base64 збільшує на третину, а UrlFetch приймає до 50 МБ

/** Щохвилини з bot_dispatchTick і зі швидкого циклу. Повертає кількість привезених файлів. */
function bot_hubFileJobsTick_(budgetMs) {
  if (!bot_hubEnabled_()) return 0;
  var r;
  try { r = bot_hub('get', '/api/file-jobs?n=4'); } catch (e) { if (/HTTP 404/.test(e.message)) return 0; throw e; }   // старий хаб
  var jobs = r.jobs || [], started = Date.now(), n = 0;
  budgetMs = budgetMs || 90000;
  for (var i = 0; i < jobs.length; i++) {
    if (Date.now() - started > budgetMs) break;                                  // решту хаб віддасть знову за 10 хв
    var j = jobs[i], body;
    try {
      var file = DriveApp.getFileById(j.drive_id);
      var mb = file.getSize() / 1048576;
      if (mb > BOT_FJ_MAX_MB) body = { error: 'файл завеликий для перевірки (' + mb.toFixed(1) + ' МБ)' };
      else body = { data: Utilities.base64Encode(file.getBlob().getBytes()) };
    } catch (e) {
      body = { error: 'Диск: ' + e.message };
    }
    try { bot_hub('post', '/api/file-jobs/' + j.id, body); n++; } catch (e) { bot_log('УВАГА', 'файл для Принт-хабу', j.drive_id + ': ' + e.message); }
  }
  return n;
}


// ======================= Menu.gs =======================
/**
 * Menu.gs — меню «🤖 Бот» у таблиці: перше налаштування, токени, імпорт, увімкнення/вимкнення, перевірка.
 */

var BOT_COMMANDS_ = [
  { command: 'help', description: 'Що вміє бот' },
  { command: 'borg', description: 'Борг і неоплачені ТТН' },
  { command: 'find', description: 'Знайти за ТТН або №' },
  { command: 'cancel', description: 'Скасувати замовлення: /cancel 1538' },
  { command: 'history', description: 'Останні 10 звірок' },
  { command: 'undo', description: 'Відкликати звірку: /undo ID' },
  { command: 'disputes', description: 'Відкладені спірні ТТН' },
  { command: 'files', description: 'Папка з файлами виробництва' },
  { command: 'price', description: 'Чинні ціни / нова ціна' },
  { command: 'reprice', description: 'Перерахувати неоплачені за новою ціною' },
  { command: 'manual', description: 'Ручні замовлення: хто друкує' },
  { command: 'report', description: 'Ранковий звіт зараз' },
  { command: 'month', description: 'Місячний звіт' }
];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🤖 Бот')
    .addItem('Перше налаштування', 'bot_menuSetup')
    .addItem('Ввести токен Telegram', 'bot_menuToken')
    .addItem('Ввести ключ Нової пошти', 'bot_menuNpKey')
    .addSeparator()
    .addItem('Імпорт з попередньої версії', 'bot_menuImport')
    .addItem('Імпорт замовлень з експорту Telegram', 'bot_menuTgImport')
    .addItem('Оновити бібліотеку: лише нові файли', 'bot_menuIndexPrintsDelta')
    .addItem('Оновити бібліотеку повністю (~20 хв)', 'bot_menuIndexPrints')
    .addSubMenu(SpreadsheetApp.getUi().createMenu('Автоподача на друк')
      .addItem('Ввести ключ KeyCRM', 'bot_menuKeycrmKey')
      .addItem('Тестовий режим (лише мені в особисті)', 'bot_menuDispatchTest')
      .addItem('Робочий режим (у групу виробництва)', 'bot_menuDispatchLive')
      .addItem('Вимкнути', 'bot_menuDispatchOff')
      .addItem('Перевірити зараз', 'bot_menuDispatchNow')
      .addSeparator()
      .addItem('Підключити Принт-хаб', 'bot_menuHubConnect')
      .addItem('Надіслати файли й Мапу в хаб', 'bot_menuHubSync'))
    .addSeparator()
    .addItem('Увімкнути бота', 'bot_menuEnable')
    .addItem('Вимкнути бота', 'bot_menuDisable')
    .addItem('Перевірити, що все працює', 'bot_menuHealth')
    .addItem('Відкрити лог', 'bot_menuLog')
    .addToUi();
}

function bot_ui_() { return SpreadsheetApp.getUi(); }

function bot_alert_(title, text) { bot_ui_().alert(title, text, bot_ui_().ButtonSet.OK); }

// ---------- тригер і вмикання ----------

function bot_removeTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) { var h = t.getHandlerFunction(); if (h === 'bot_poll' || h === 'bot_watchdog') ScriptApp.deleteTrigger(t); });
}

function bot_installTrigger() {
  bot_removeTriggers();
  ScriptApp.newTrigger('bot_poll').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('bot_watchdog').timeBased().everyMinutes(10).create();       // сторож: попереджає, якщо бот замовк
}

/** Вмикає бота: прибирає вебхук, реєструє команди, ставить тригер «щохвилини». Повертає @username. */
function bot_enableBot() {
  var me = bot_tg('getMe', {});
  bot_setProp(BOT_PROP.BOT_USERNAME, me.username || '');
  bot_tg('deleteWebhook', { drop_pending_updates: false });
  bot_tg('setMyCommands', { commands: BOT_COMMANDS_ });
  bot_installTrigger();
  bot_setProp(BOT_PROP.ENABLED, '1');
  bot_log('ІНФО', 'бота увімкнено', '@' + me.username);
  return me.username;
}

function bot_menuEnable() {
  try {
    var u = bot_enableBot();
    bot_alert_('Готово', 'Бот @' + u + ' увімкнений. Він перевіряє нові повідомлення щохвилини.');
  } catch (e) { bot_alert_('Не вийшло', e.message); }
}

function bot_menuDisable() {
  bot_removeTriggers();
  bot_setProp(BOT_PROP.ENABLED, '0');
  bot_log('ІНФО', 'бота вимкнено', '');
  bot_alert_('Готово', 'Бот вимкнений: нові повідомлення не обробляються. Щоб увімкнути знову — «Увімкнути бота».');
}

// ---------- токени ----------

function bot_menuToken() {
  var ui = bot_ui_();
  var r = ui.prompt('Токен Telegram', 'Вставте токен, який дав @BotFather (виглядає як 123456789:AAE…). Він збережеться приховано, не в таблиці.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return false;
  var token = r.getResponseText().trim();
  if (!/^\d+:[\w-]{20,}$/.test(token)) { bot_alert_('Токен не схожий на справжній', 'Скопіюйте його повністю з повідомлення @BotFather.'); return false; }
  bot_setProp(BOT_PROP.TG_TOKEN, token);
  try {
    var me = bot_tg('getMe', {});
    bot_setProp(BOT_PROP.BOT_USERNAME, me.username || '');
    bot_alert_('Токен прийнято', 'Бот: @' + me.username);
    return true;
  } catch (e) {
    bot_delProp(BOT_PROP.TG_TOKEN);
    bot_alert_('Telegram не прийняв токен', e.message);
    return false;
  }
}

function bot_menuNpKey() {
  var ui = bot_ui_();
  var r = ui.prompt('Ключ API Нової пошти', 'Вставте API-ключ (кабінет Нової пошти → Налаштування → Безпека → API ключі). Порожнє поле — видалити ключ.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var key = r.getResponseText().trim();
  if (!key) { bot_delProp(BOT_PROP.NP_KEY); bot_alert_('Готово', 'Ключ Нової пошти видалено.'); return; }
  bot_setProp(BOT_PROP.NP_KEY, key);
  try { bot_npPing(); bot_alert_('Ключ прийнято', 'Нова пошта відповідає. Статуси оновлюватимуться кожні 30 хвилин.'); }
  catch (e) { bot_alert_('Ключ збережено, але є помилка', e.message); }
}

// ---------- перше налаштування ----------

function bot_menuSetup() {
  var ui = bot_ui_();
  var go = ui.alert('Перше налаштування', 'Зараз я створю в цій таблиці всі потрібні аркуші, списки та «Підсумки», а потім попрошу токен Telegram. Це безпечно: готові дані не видаляються. Продовжити?', ui.ButtonSet.OK_CANCEL);
  if (go !== ui.Button.OK) return;
  bot_withLock(function () { bot_setupAll(); });
  if (!bot_prop(BOT_PROP.TG_TOKEN)) { if (!bot_menuToken()) { bot_alert_('Майже готово', 'Аркуші створено. Токен можна ввести пізніше: 🤖 Бот → Ввести токен Telegram.'); return; } }
  try {
    var u = bot_enableBot();
    bot_alert_('Готово!', 'Аркуші створено, бот @' + u + ' увімкнений.\n\nДалі:\n1) напишіть боту в особисті /start — ви станете власником;\n2) у гілці «Замовлення на клієнта» напишіть /bind orders;\n3) у гілці «Реєстри» напишіть /bind report;\n4) 🤖 Бот → Імпорт з попередньої версії.');
  } catch (e) { bot_alert_('Не вдалося увімкнути бота', e.message); }
}

// ---------- імпорт ----------

function bot_menuImport() {
  var ui = bot_ui_();
  if (!bot_importTargetIsEmpty()) {
    bot_alert_('Імпорт неможливий', 'У цій таблиці вже є замовлення або оплати. Імпорт робиться один раз у порожню таблицю — щоб не було дублів.');
    return;
  }
  var r = ui.prompt('Імпорт з попередньої версії', 'Вставте посилання на СТАРУ таблицю «Звітність Монокло — Кузнець 2026». Вона лише читається, нічого в ній не зміниться.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var url = r.getResponseText().trim();
  if (!/^https:\/\/docs\.google\.com\/spreadsheets\//.test(url)) { bot_alert_('Це не схоже на посилання', 'Скопіюйте адресу таблиці з рядка браузера.'); return; }
  try {
    bot_ss().toast('Імпортую… це може зайняти 1–2 хвилини', '🤖 Бот', 120);
    var rep = bot_importFromUrl(url);
    bot_alert_('Імпорт завершено', bot_importReportText(rep, false));
    if (bot_ownerIds().length && bot_prop(BOT_PROP.TG_TOKEN)) bot_sendToOwners(bot_importReportText(rep, true));
  } catch (e) { bot_alert_('Імпорт не вдався', e.message); }
}

// ---------- імпорт замовлень з експорту Telegram ----------

function bot_menuTgImport() {
  var ui = bot_ui_();
  var r = ui.prompt('Імпорт замовлень з експорту Telegram',
    'Вставте посилання на файл messages.html (він має лежати на вашому Google Диску). Якщо файлів кілька (messages.html, messages2.html…) — вставте всі посилання через пробіл.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  try {
    var urls = r.getResponseText();
    var last = bot_readOrders().reduce(function (a, o) { return Math.max(a, Number(o.no) || 0); }, 0);
    var r2 = ui.prompt('З якого номера?', 'Імпортувати замовлення з номером БІЛЬШИМ за… Залиште порожнім — після останнього в таблиці (зараз №' + last + ').', ui.ButtonSet.OK_CANCEL);
    if (r2.getSelectedButton() !== ui.Button.OK) return;
    var startAfter = r2.getResponseText().trim();
    if (startAfter && isNaN(Number(startAfter))) { bot_alert_('Не число', 'Потрібен номер замовлення, наприклад 1482.'); return; }
    bot_ss().toast('Читаю файл…', '🤖 Бот', 60);
    var plan = bot_tgImportPlan(urls, startAfter);
    if (!plan.rows.length) { bot_alert_('Нових замовлень немає', bot_tgImportReportText(plan, false, false)); return; }
    var go = ui.alert('Додати замовлення?', 'Останній номер у таблиці: ' + plan.afterNo + '.\n\n' + bot_tgImportReportText(plan, false, false) + '\n\nДодати їх у таблицю?', ui.ButtonSet.YES_NO);
    if (go !== ui.Button.YES) return;
    bot_ss().toast('Додаю замовлення…', '🤖 Бот', 60);
    bot_tgImportApply(plan);
    var text = bot_tgImportReportText(plan, false, true);
    bot_alert_('Готово', text);
    if (bot_ownerIds().length && bot_prop(BOT_PROP.TG_TOKEN)) bot_sendToOwners(bot_tgImportReportText(plan, true, true));
  } catch (e) { bot_alert_('Імпорт не вдався', e.message); }
}

// ---------- перевірка ----------

function bot_healthChecks() {
  var out = [];
  function add(ok, text) { out.push((ok ? '🟢 ' : '🔴 ') + text); }
  var token = bot_prop(BOT_PROP.TG_TOKEN);
  add(!!token, token ? 'Токен Telegram введено' : 'Токен Telegram не введено');
  if (token) {
    try { var me = bot_tg('getMe', {}); add(true, 'Telegram відповідає: @' + me.username); } catch (e) { add(false, 'Telegram: ' + e.message); }
    try { var wh = bot_tg('getWebhookInfo', {}); add(!wh.url, wh.url ? 'Увімкнено вебхук — натисніть «Увімкнути бота»' : 'Вебхука немає (правильно)'); } catch (e) { add(false, 'getWebhookInfo: ' + e.message); }
  }
  var triggers = ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'bot_poll'; });
  add(triggers.length === 1, triggers.length === 1 ? 'Тригер «щохвилини» працює' : (triggers.length ? 'Тригерів забагато: ' + triggers.length : 'Тригера немає — «Увімкнути бота»'));
  var last = Number(bot_prop(BOT_PROP.LAST_POLL_TS) || 0);
  var age = last ? Math.round((Date.now() - last) / 60000) : null;
  add(age !== null && age <= 3, age === null ? 'Бот ще не опитував Telegram' : 'Останнє опитування: ' + age + ' хв тому');
  var wd = ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'bot_watchdog'; }).length;
  add(wd >= 1 || String(bot_setting('WATCHDOG_MINUTES', '15')) === '0', wd >= 1 ? 'Сторож (попередження, якщо бот замовк) працює' : 'Сторожа немає — натисніть «Увімкнути бота»');
  add(bot_ownerIds().length > 0, bot_ownerIds().length ? 'Власник: ' + bot_ownerIds().join(', ') : 'Власника немає — напишіть боту /start');
  add(!!bot_setting('GROUP_CHAT_ID') && bot_setting('ORDERS_THREAD_ID') !== '', 'Гілка замовлень (/bind orders): ' + (bot_setting('ORDERS_THREAD_ID') !== '' ? 'задано' : 'не задано'));
  add(!!bot_setting('GROUP_CHAT_ID') && bot_setting('REPORT_THREAD_ID') !== '', 'Гілка звіту (/bind report): ' + (bot_setting('REPORT_THREAD_ID') !== '' ? 'задано' : 'не задано'));
  var np = !!bot_prop(BOT_PROP.NP_KEY);
  add(np, np ? 'Ключ Нової пошти введено' : 'Ключ Нової пошти не введено (статуси ТТН не оновлюватимуться)');
  if (np) { try { bot_npPing(); add(true, 'Нова пошта відповідає'); } catch (e) { add(false, 'Нова пошта: ' + e.message); } }
  try {
    var tz = bot_ss().getSpreadsheetTimeZone();
    add(/^Europe\/(Kyiv|Kiev)$/.test(tz), /^Europe\/(Kyiv|Kiev)$/.test(tz) ? 'Часовий пояс таблиці: Київ' : 'Часовий пояс таблиці: ' + tz + ' (має бути Київ: Файл → Налаштування → Часовий пояс)');
  } catch (e) { add(false, 'Не вдалося перевірити часовий пояс: ' + e.message); }
  var missing = Object.keys(BOT_SHEETS).filter(function (k) { return !bot_ss().getSheetByName(BOT_SHEETS[k]); });
  add(!missing.length, missing.length ? 'Немає аркушів: ' + missing.map(function (k) { return BOT_SHEETS[k]; }).join(', ') + ' — «Перше налаштування»' : 'Усі аркуші на місці');
  var st = bot_selfTest();
  add(st.failed === 0, 'Самоперевірка розбору замовлень: ' + st.passed + '/' + st.total);
  return out;
}

function bot_menuHealth() {
  try { bot_alert_('Перевірка', bot_healthChecks().join('\n')); } catch (e) { bot_alert_('Помилка перевірки', e.message); }
}

function bot_menuLog() {
  var sh = bot_ss().getSheetByName(BOT_SHEETS.log);
  if (!sh) { bot_alert_('Лог', 'Аркуша «Лог» ще немає — запустіть «Перше налаштування».'); return; }
  bot_ss().setActiveSheet(sh);
  sh.getRange(Math.max(sh.getLastRow(), 1), 1).activate();
}


// ======================= SelfTest.gs =======================
/**
 * SelfTest.gs — bot_selfTest(): перевірка розбору підписів замовлень і нормалізації на прикладах з ТЗ.
 * Запуск: у редакторі Apps Script вибрати bot_selfTest → «Виконати», або «Перевірити, що все працює» в меню.
 */

function bot_selfTest() {
  var cases = [];
  function t(name, fn) { cases.push({ name: name, fn: fn }); }
  function eq(a, b, what) { if (a !== b) throw new Error((what || '') + ': очікував «' + b + '», отримав «' + a + '»'); }

  t('підпис 1538 (розділ 2.1)', function () {
    var p = bot_parseOrderCaption('1538. Принт Ferar1\nХуді чорне без флісу\nL\n\nПринт позаду\n\n20451553931463');
    eq(p.ok, true, 'ok'); eq(p.no, 1538, '№'); eq(p.print, 'Принт Ferar1', 'принт'); eq(p.type, 'Худі не утеплене', 'тип');
    eq(p.color, 'Чорний', 'колір'); eq(p.size, 'L', 'розмір'); eq(p.placement, 'Позаду', 'розміщення'); eq(p.ttn, '20451553931463', 'ТТН');
    eq(p.issues.length, 0, 'помилок');
  });
  t('підпис 1539', function () {
    var p = bot_parseOrderCaption('1539. Принт Zaporizhzhia\nФутболка чорна\nS\n\nПринт позаду\n\n20451553934449');
    eq(p.type, 'Футболка', 'тип'); eq(p.size, 'S', 'розмір'); eq(p.issues.length, 0, 'помилок');
  });
  t('не замовлення ігнорується', function () {
    eq(bot_parseOrderCaption('++++++').ok, false, '++++++'); eq(bot_parseOrderCaption('FERAR1 - WHITE.png').ok, false, 'файл');
  });
  t('немає розміру → одна помилка', function () {
    var p = bot_parseOrderCaption('1541. Принт X\nФутболка чорна\nПринт позаду\n20451553934449');
    eq(p.issues.length, 1, 'кількість'); eq(p.issues[0].field, 'size', 'поле');
  });
  t('худі без уточнення → тип порожній', function () {
    var p = bot_parseOrderCaption('1542. Принт X\nХуді чорне\nL\nПринт позаду\n20451553934449');
    eq(p.type, '', 'тип'); eq(p.typeAmbiguous, true, 'ambiguous');
  });
  t('ДВА → 2 принти', function () { eq(bot_parseOrderCaption('1543. Принт нижче ДВА\nФутболка біла\nM\n20451553934449').prints, 2, 'принтів'); });
  t('кириличні розміри', function () { eq(bot_normSize('М'), 'M', 'М'); eq(bot_normSize('ХL'), 'XL', 'ХL'); eq(bot_normSize('2XL'), 'XXL', '2XL'); });
  t('ТТН: число / текст / .0', function () {
    eq(bot_normTtn(20451553931463), '20451553931463', 'число'); eq(bot_normTtn('20451553931463.0'), '20451553931463', '.0'); eq(bot_normTtn(" 2045 1553 931463'"), '20451553931463', 'пробіли');
  });
  t('розміщення', function () { eq(bot_normPlacement('Перед + Зад'), 'Спереду і позаду', 'перед+зад'); eq(bot_normPlacement('Принти як на візуалі'), 'Як на візуалі', 'візуал'); });
  t('дати Києва', function () { eq(bot_fmtDate(new Date('2026-10-07T06:00:00Z')), '07.10.2026', 'формат'); eq(bot_kyivParts(new Date('2026-10-07T06:00:00Z')).h, 9, 'година'); });
  t('категорії звірки', function () {
    var orders = [{ _row: 2, no: 1, print: 'A', type: 'Футболка', ttn: '11111111111111', cost: 420, status: 'В роботі', paid: 'Не оплачено' }];
    var d = bot_reconcileCompute([{ ttn: '11111111111111', price: 420 }, { ttn: '22222222222222', price: 420 }, { ttn: '11111111111111', price: 420 }], orders, { priceRows: [], today: new Date() });
    eq(d[0].category, 'OK', 'OK'); eq(d[1].category, 'MISSING', 'MISSING'); eq(d[2].category, 'DUP', 'DUP');
  });

  var passed = 0, failed = 0, lines = [];
  cases.forEach(function (c) {
    try { c.fn(); passed++; lines.push('✅ ' + c.name); }
    catch (e) { failed++; lines.push('❌ ' + c.name + ' — ' + e.message); }
  });
  Logger.log(lines.join('\n') + '\n\nУсього: ' + cases.length + ', успішно: ' + passed + ', помилок: ' + failed);
  return { total: cases.length, passed: passed, failed: failed, lines: lines };
}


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

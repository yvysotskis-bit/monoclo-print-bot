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

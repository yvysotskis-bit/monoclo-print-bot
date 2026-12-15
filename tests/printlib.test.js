const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBot } = require('./helpers');
const B = loadBot();
const p = n => JSON.parse(JSON.stringify(B.bot_parsePrintFileName(n)));

test('Назви файлів з папки «Принти»: код, назва, фарба', () => {
  assert.deepEqual(p('MONOCLO-2962 - Max Lovelovich - W.png'), { code: 'MONOCLO-2962', name: 'Max Lovelovich', ink: 'W', ext: 'png' });
  assert.deepEqual(p('MONOCLO-2961 - Max Lovelovich - B.png'), { code: 'MONOCLO-2961', name: 'Max Lovelovich', ink: 'B', ext: 'png' });
  assert.deepEqual(p('MONOCLO-3000 - f40 (B).png'), { code: 'MONOCLO-3000', name: 'f40', ink: 'B', ext: 'png' });
  assert.deepEqual(p('MONOCLO-3005 - VALERUN_FERRARI-W.png'), { code: 'MONOCLO-3005', name: 'VALERUN_FERRARI', ink: 'W', ext: 'png' });
  assert.deepEqual(p('MONOCLO-3026 - tokyo(W).png'), { code: 'MONOCLO-3026', name: 'tokyo', ink: 'W', ext: 'png' });
  assert.deepEqual(p('MONOCLO-3009 - Nos Inside.png'), { code: 'MONOCLO-3009', name: 'Nos Inside', ink: '', ext: 'png' });
  assert.deepEqual(p('MONOCLO-3007 - Копія "BATMAN X FERRARI V2.png"'), { code: 'MONOCLO-3007', name: 'BATMAN X FERRARI V2', ink: '', ext: '' });
  assert.deepEqual(p('MONOCLO-3068 - FRONT CHOPPERS (1).png'), { code: 'MONOCLO-3068', name: 'FRONT CHOPPERS', ink: '', ext: 'png' });
  assert.deepEqual(p('Camp Nou (w).png'), { code: '', name: 'Camp Nou', ink: 'W', ext: 'png' });
  assert.deepEqual(p('NN-PERED-W.png'), { code: '', name: 'NN-PERED', ink: 'W', ext: 'png' });
  assert.deepEqual(p('FERAR1 - WHITE.png'), { code: '', name: 'FERAR1', ink: 'W', ext: 'png' });
  assert.deepEqual(p('Pered-PB.tif'), { code: '', name: 'Pered-PB', ink: '', ext: 'tif' });
  assert.deepEqual(p('SF25-#44HAMILTIN-(B).png.png'), { code: '', name: 'SF25-#44HAMILTIN', ink: 'B', ext: 'png' });
});

test('DPI на ширину друку і поріг 300', () => {
  assert.equal(B.bot_printDpi(3425, 29), 300);
  assert.equal(B.bot_printDpi(1300, 11), 300);
  assert.equal(B.bot_printDpi('', 29), '');
  assert.equal(B.bot_printFits(3425, 29), true);
  assert.equal(B.bot_printFits(2000, 29), false);
  assert.equal(B.bot_printFits(2000, 29, 150), true);
});

test('Рядок аркуша з файлу Диска', () => {
  const row = B.bot_printRow({ id: 'X1', title: 'MONOCLO-2962 - Max Lovelovich - W.png', mimeType: 'image/png', fileSize: '13114703',
    modifiedDate: '2026-10-18T15:52:30.164Z', imageMediaMetadata: { width: 3500, height: 4200 } }, 'Принти / F1');
  assert.deepEqual(JSON.parse(JSON.stringify(row)).slice(0, 12),
    ['MONOCLO-2962', 'Max Lovelovich', 'W', 'png', 3500, 4200, 307, 808, 12.5, 'Принти / F1', '2026-10-18', 'X1']);
  assert.equal(B.bot_isPrintFile({ mimeType: 'image/png' }), true);
  assert.equal(B.bot_isPrintFile({ mimeType: 'image/vnd.adobe.photoshop' }), false);
});

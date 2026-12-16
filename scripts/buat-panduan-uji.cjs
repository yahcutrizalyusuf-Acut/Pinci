/**
 * Membuat PDF panduan untuk keluarga penguji dari docs/uji-keluarga/panduan.html (ukuran layar HP, 1 halaman).
 *   node scripts/buat-panduan-uji.cjs
 */
const path = require('path');

const akar = path.resolve(__dirname, '..');
(async () => {
  const namaModul = 'playwright';
  const { chromium } = require(namaModul);
  const b = await chromium.launch();
  // Lebar 110 mm (≈ 416 px); tinggi halaman mengikuti isi supaya selalu satu halaman panjang (enak digulir di HP).
  const p = await b.newPage({ viewport: { width: 416, height: 800 } });
  await p.emulateMedia({ media: 'print' });
  await p.goto('file://' + path.join(akar, 'docs', 'uji-keluarga', 'panduan.html'));
  await p.waitForTimeout(500);
  const tinggi = await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await p.pdf({ path: path.join(akar, 'docs', 'uji-keluarga', 'Panduan-Uji-Coba-Pintar-Main.pdf'), width: '416px', height: `${tinggi + 4}px`, printBackground: true });
  await b.close();
  console.log('Tersimpan: docs/uji-keluarga/Panduan-Uji-Coba-Pintar-Main.pdf');
})();

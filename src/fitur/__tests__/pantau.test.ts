import type { AnakPantau } from '../../data/staf';
import { kalimatKilat, perubahanKilat, ringkasPantau, tandaAnak, urutkanPantau } from '../pantau';

const anak = (o: Partial<AnakPantau>): AnakPantau => ({
  anakId: o.nama ?? 'x', nama: 'x', kelas: 4, hewan: 'kucing', masuk: '2026-12-01', terakhirLatihan: '2026-12-14', hariAktif7: 0, hariAktif14: 0,
  menitHarian: Array(14).fill(0), menitBelajar7: 0, menitMain7: 0, jenis7: {}, dampingi7: 0,
  kilat: { lembar: 0, tahap: null, detikAwal: null, detikAkhir: null, persenAkhir: null },
  setujuPemakaian: false, raporDibuka7: 0, dampingiDibuka7: 0, jawabanOrtu: {}, masukan: 0, ...o,
});

describe('pantau uji keluarga', () => {
  it('tanda: rutin ≥ 4 hari, kadang 1–3, berhenti 0, belum mulai bila tidak pernah latihan', () => {
    expect(tandaAnak(anak({ hariAktif7: 4 }))).toBe('rutin');
    expect(tandaAnak(anak({ hariAktif7: 2 }))).toBe('kadang');
    expect(tandaAnak(anak({ hariAktif7: 0 }))).toBe('berhenti');
    expect(tandaAnak(anak({ terakhirLatihan: null }))).toBe('belum_mulai');
  });

  it('Hitung Kilat dibandingkan setelah ≥ 4 lembar; negatif = lebih cepat', () => {
    expect(perubahanKilat({ lembar: 3, tahap: 1, detikAwal: 4, detikAkhir: 3, persenAkhir: 90 })).toBeNull();
    expect(perubahanKilat({ lembar: 6, tahap: 2, detikAwal: 3.2, detikAkhir: 2.5, persenAkhir: 98 })).toBe(-0.7);
    expect(kalimatKilat({ lembar: 6, tahap: 2, detikAwal: 3.2, detikAkhir: 2.5, persenAkhir: 98 })).toBe('6 lembar, tahap 2. Lebih cepat 0,7 dtk/soal (3,2 → 2,5), 98% tepat.');
    expect(kalimatKilat({ lembar: 0, tahap: null, detikAwal: null, detikAkhir: null, persenAkhir: null })).toBe('Belum mengerjakan Hitung Kilat.');
  });

  it('ringkasan kelas dan urutan yang perlu perhatian lebih dulu', () => {
    const daftar = [
      anak({ nama: 'Rani', hariAktif7: 5, setujuPemakaian: true, raporDibuka7: 2, dampingi7: 1, kilat: { lembar: 5, tahap: 2, detikAwal: 3, detikAkhir: 2.4, persenAkhir: 96 } }),
      anak({ nama: 'Budi', hariAktif7: 0 }),
      anak({ nama: 'Sari', hariAktif7: 2, setujuPemakaian: true }),
      anak({ nama: 'Tono', terakhirLatihan: null }),
    ];
    expect(ringkasPantau(daftar)).toEqual({ jumlah: 4, rutin: 1, kadang: 1, berhenti: 1, belumMulai: 1, rataHari7: 1.8, kilatLebihCepat: 1, kilatDibandingkan: 1, raporDibuka: 1, setujuPemakaian: 2, pakaiDampingi: 1 });
    expect(urutkanPantau(daftar).map((a) => a.nama)).toEqual(['Budi', 'Tono', 'Sari', 'Rani']);
  });
});

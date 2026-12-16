/**
 * Penilaian halaman Pantau Uji Keluarga (fungsi murni, mudah diuji).
 * Ukuran keberhasilan uji: anak latihan ≥ 4 hari per minggu tanpa disuruh, Hitung Kilat makin cepat dan tetap tepat,
 * orang tua membuka rapor dan memakai Mode Dampingi.
 */
import type { AnakPantau } from '../data/staf';

export type TandaPantau = 'rutin' | 'kadang' | 'berhenti' | 'belum_mulai';

export const NAMA_TANDA: Record<TandaPantau, string> = {
  rutin: 'Rutin',
  kadang: 'Kadang-kadang',
  berhenti: 'Berhenti',
  belum_mulai: 'Belum mulai',
};

/** Rutin: ≥ 4 hari aktif dalam 7 hari. Berhenti: pernah latihan tapi 0 hari dalam 7 hari. */
export function tandaAnak(a: Pick<AnakPantau, 'hariAktif7' | 'terakhirLatihan'>): TandaPantau {
  if (!a.terakhirLatihan) return 'belum_mulai';
  if (a.hariAktif7 >= 4) return 'rutin';
  if (a.hariAktif7 >= 1) return 'kadang';
  return 'berhenti';
}

/** Perubahan Hitung Kilat: negatif = lebih cepat. null bila belum cukup lembar (≥ 4) untuk dibandingkan. */
export function perubahanKilat(k: AnakPantau['kilat']): number | null {
  if (k.lembar < 4 || k.detikAwal === null || k.detikAkhir === null) return null;
  return Math.round((k.detikAkhir - k.detikAwal) * 10) / 10;
}

const koma = (n: number) => String(n).replace('.', ',');

export function kalimatKilat(k: AnakPantau['kilat']): string {
  if (!k.lembar) return 'Belum mengerjakan Hitung Kilat.';
  const p = perubahanKilat(k);
  const dasar = `${k.lembar} lembar, tahap ${k.tahap ?? 1}`;
  if (p === null) return `${dasar}. Belum cukup untuk dibandingkan.`;
  if (p < 0) return `${dasar}. Lebih cepat ${koma(-p)} dtk/soal (${koma(k.detikAwal ?? 0)} → ${koma(k.detikAkhir ?? 0)}), ${k.persenAkhir}% tepat.`;
  if (p > 0) return `${dasar}. Lebih lambat ${koma(p)} dtk/soal (${koma(k.detikAwal ?? 0)} → ${koma(k.detikAkhir ?? 0)}), ${k.persenAkhir}% tepat.`;
  return `${dasar}. Kecepatan tetap ${koma(k.detikAkhir ?? 0)} dtk/soal, ${k.persenAkhir}% tepat.`;
}

export interface RingkasPantau {
  jumlah: number;
  rutin: number;
  kadang: number;
  berhenti: number;
  belumMulai: number;
  rataHari7: number;
  /** anak yang Hitung Kilat-nya lebih cepat, dari yang bisa dibandingkan */
  kilatLebihCepat: number;
  kilatDibandingkan: number;
  /** keluarga (anak) yang orang tuanya membuka rapor minggu ini, dari yang menyetujui catatan pemakaian */
  raporDibuka: number;
  setujuPemakaian: number;
  pakaiDampingi: number;
}

export function ringkasPantau(anak: AnakPantau[]): RingkasPantau {
  const tanda = anak.map(tandaAnak);
  const dibanding = anak.map((a) => perubahanKilat(a.kilat)).filter((x): x is number => x !== null);
  const setuju = anak.filter((a) => a.setujuPemakaian);
  return {
    jumlah: anak.length,
    rutin: tanda.filter((t) => t === 'rutin').length,
    kadang: tanda.filter((t) => t === 'kadang').length,
    berhenti: tanda.filter((t) => t === 'berhenti').length,
    belumMulai: tanda.filter((t) => t === 'belum_mulai').length,
    rataHari7: anak.length ? Math.round((anak.reduce((s, a) => s + a.hariAktif7, 0) / anak.length) * 10) / 10 : 0,
    kilatLebihCepat: dibanding.filter((x) => x < 0).length,
    kilatDibandingkan: dibanding.length,
    raporDibuka: setuju.filter((a) => a.raporDibuka7 > 0).length,
    setujuPemakaian: setuju.length,
    pakaiDampingi: anak.filter((a) => a.dampingi7 > 0).length,
  };
}

/** Urutan tampil: yang perlu perhatian lebih dulu (berhenti, belum mulai, kadang, rutin). */
export function urutkanPantau(anak: AnakPantau[]): AnakPantau[] {
  const bobot: Record<TandaPantau, number> = { berhenti: 0, belum_mulai: 1, kadang: 2, rutin: 3 };
  return [...anak].sort((a, b) => bobot[tandaAnak(a)] - bobot[tandaAnak(b)] || a.hariAktif7 - b.hariAktif7 || a.nama.localeCompare(b.nama));
}

export const NAMA_JENIS_PANTAU: Record<string, string> = {
  lancar: 'Lancar',
  penempatan: 'Tes Lancar',
  kilat: 'Hitung Kilat',
  baca: 'Baca Ulang',
  inggris: 'Inggris',
  kartu: 'Gudang Ilmu',
  tka: 'TKA',
  simulasi: 'Simulasi',
  mini_tryout: 'Mini try out',
  game: 'Game',
};

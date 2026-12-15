/**
 * Pantau Uji Keluarga (staf): siapa yang latihan rutin, siapa yang berhenti, apakah Hitung Kilat makin cepat,
 * dan apakah orang tua membuka rapor serta memakai Mode Dampingi. Datanya hanya dari anak anggota kelas
 * (keluarga sudah bergabung dengan kode kelas). Tanpa rekaman, pesan, atau isi Ceritakan Lagi.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useData } from '@/data/konteks';
import { HEWAN, type HewanProfil } from '@/data/jenis';
import { daftarKelasSaya, opsiStaf, pantauUji, type AnakPantau, type RingkasKelas } from '@/data/staf';
import { huruf, warna } from '@/desain/token';
import { formatKodeKelas } from '@/fitur/kelas';
import { kalimatKilat, NAMA_JENIS_PANTAU, NAMA_TANDA, perubahanKilat, ringkasPantau, tandaAnak, urutkanPantau, type TandaPantau } from '@/fitur/pantau';
import { DAFTAR_PERTANYAAN } from '@/fitur/pertanyaan';
import { lamaHari } from '@/fitur/staf';
import { Tombol } from '@/komponen/dasar';
import { JudulKotak, KotakStaf, LatarStaf, Penanda, PesanGalat, TeksStaf, pesanGalatStaf } from '@/komponen/staf';

const WARNA_TANDA: Record<TandaPantau, { teks: string; latar: string }> = {
  rutin: { teks: warna.hijauTua, latar: warna.hijauMuda },
  kadang: { teks: '#B86E00', latar: warna.oranyeMuda },
  berhenti: { teks: '#B03C3C', latar: '#FDECEC' },
  belum_mulai: { teks: warna.teksKedua, latar: warna.abuTerang },
};

/** Batang kecil menit belajar per hari, 14 hari terakhir (kanan = hari ini). */
function BatangHarian({ menit }: { menit: number[] }) {
  const maks = Math.max(10, ...menit);
  return (
    <View accessible accessibilityLabel={`Menit belajar 14 hari terakhir: ${menit.join(', ')}`} style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 40 }}>
        {menit.map((m, i) => (
          <View key={i} style={{ flex: 1, height: m ? Math.max(4, (m / maks) * 40) : 2, borderRadius: 2, backgroundColor: m ? (i >= 7 ? warna.hijauDaun : '#A8D8BC') : warna.abuGaris }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: huruf.ortu, fontSize: 11, color: warna.teksRedup }}>14 hari lalu</Text>
        <Text style={{ fontFamily: huruf.ortu, fontSize: 11, color: warna.teksRedup }}>hari ini</Text>
      </View>
    </View>
  );
}

function KartuAnak({ a }: { a: AnakPantau }) {
  const t = tandaAnak(a);
  const w = WARNA_TANDA[t];
  const jenis = Object.entries(a.jenis7)
    .sort((x, y) => y[1] - x[1])
    .map(([j, n]) => `${NAMA_JENIS_PANTAU[j] ?? j} ${n}`)
    .join(' · ');
  const p = perubahanKilat(a.kilat);
  const jawaban = DAFTAR_PERTANYAAN.filter((q) => a.jawabanOrtu[q.kode]);
  return (
    <KotakStaf garis={t === 'berhenti' ? '#E85D5D' : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 22 }}>{HEWAN[a.hewan as HewanProfil]?.emoji ?? '🙂'}</Text>
        <View style={{ flex: 1 }}>
          <JudulKotak>
            {a.nama} · kelas {a.kelas}
          </JudulKotak>
          <TeksStaf redup>
            {a.terakhirLatihan ? `Terakhir latihan ${lamaHari(a.terakhirLatihan)}` : 'Belum pernah latihan'} · bergabung {new Date(a.masuk).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
          </TeksStaf>
        </View>
        <Penanda label={NAMA_TANDA[t]} warnaTeks={w.teks} latar={w.latar} />
      </View>
      <TeksStaf>
        <Text style={{ fontFamily: huruf.ortuTebal }}>{a.hariAktif7} hari</Text> aktif minggu ini ({a.hariAktif14} hari dalam 14 hari) · belajar {a.menitBelajar7} mnt · main {a.menitMain7} mnt
      </TeksStaf>
      <BatangHarian menit={a.menitHarian} />
      {jenis ? <TeksStaf redup>Minggu ini: {jenis}</TeksStaf> : null}
      <TeksStaf>
        <Text style={{ fontFamily: huruf.ortuTebal, color: p !== null && p < 0 ? warna.hijauTua : warna.teks }}>Hitung Kilat: </Text>
        {kalimatKilat(a.kilat)}
      </TeksStaf>
      <TeksStaf>
        <Text style={{ fontFamily: huruf.ortuTebal }}>Orang tua: </Text>
        {a.dampingi7} sesi didampingi minggu ini
        {a.setujuPemakaian ? ` · rapor dibuka ${a.raporDibuka7} hari · Mode Dampingi dibuka ${a.dampingiDibuka7} hari` : ' · catatan pemakaian tidak disetujui, jadi buka rapor tidak terlihat'}
        {a.masukan ? ` · ${a.masukan} masukan` : ''}
      </TeksStaf>
      {jawaban.length ? (
        <View style={{ gap: 2 }}>
          {jawaban.map((q) => (
            <TeksStaf key={q.kode} redup>
              {q.teks} <Text style={{ fontFamily: huruf.ortuTebal, color: warna.teks }}>{a.jawabanOrtu[q.kode]}</Text>
            </TeksStaf>
          ))}
        </View>
      ) : null}
    </KotakStaf>
  );
}

export default function PantauUji() {
  const { kelas: kelasParam } = useLocalSearchParams<{ kelas?: string }>();
  const router = useRouter();
  const { repo } = useData();
  const [daftar, setDaftar] = useState<RingkasKelas[] | null>(null);
  const [data, setData] = useState<{ hariIni: string; anak: AnakPantau[] } | null>(null);
  const [pesan, setPesan] = useState('');
  const [memuat, setMemuat] = useState(false);

  const muat = useCallback(async () => {
    const opsi = opsiStaf(repo);
    if (!opsi) return;
    setMemuat(true);
    try {
      if (kelasParam) setData(await pantauUji(opsi, kelasParam));
      else setDaftar(await daftarKelasSaya(opsi));
      setPesan('');
    } catch (e) {
      setPesan(pesanGalatStaf(e));
    } finally {
      setMemuat(false);
    }
  }, [repo, kelasParam]);

  // Muat lewat pewaktu: data datang dari server, bukan diturunkan dari keadaan layar.
  useEffect(() => {
    const t = setTimeout(muat, 0);
    return () => clearTimeout(t);
  }, [muat]);

  if (!kelasParam) {
    return (
      <LatarStaf judul="Pantau uji keluarga">
        <TeksStaf redup>Pilih kelas tempat keluarga penguji bergabung. Hanya anak yang sudah bergabung dengan kode kelas yang tampil.</TeksStaf>
        {pesan ? <PesanGalat teks={pesan} /> : null}
        {daftar === null && !pesan ? <TeksStaf redup>Memuat…</TeksStaf> : null}
        {(daftar ?? []).map((k) => (
          <Pressable key={k.id} accessibilityRole="button" accessibilityLabel={`Pantau kelas ${k.nama}`} onPress={() => router.push({ pathname: '/staf/pantau', params: { kelas: k.id } })}>
            <KotakStaf>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <JudulKotak>{k.nama}</JudulKotak>
                <TeksStaf redup>{formatKodeKelas(k.kode)}</TeksStaf>
              </View>
              <TeksStaf redup>{k.jumlahAnak} anak</TeksStaf>
            </KotakStaf>
          </Pressable>
        ))}
      </LatarStaf>
    );
  }

  const r = data ? ringkasPantau(data.anak) : null;
  return (
    <LatarStaf judul="Pantau uji keluarga">
      {pesan ? <PesanGalat teks={pesan} /> : null}
      {!data && !pesan ? <TeksStaf redup>Memuat…</TeksStaf> : null}
      {r && data ? (
        <>
          <KotakStaf>
            <JudulKotak>Ringkasan 7 hari terakhir</JudulKotak>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {(
                [
                  ['rutin', r.rutin],
                  ['kadang', r.kadang],
                  ['berhenti', r.berhenti],
                  ['belum_mulai', r.belumMulai],
                ] as [TandaPantau, number][]
              ).map(([t, n]) => (
                <Penanda key={t} label={`${NAMA_TANDA[t]}: ${n}`} warnaTeks={WARNA_TANDA[t].teks} latar={WARNA_TANDA[t].latar} />
              ))}
            </View>
            <TeksStaf>
              {r.jumlah} anak · rata-rata {String(r.rataHari7).replace('.', ',')} hari aktif per minggu. Target uji: latihan rutin (≥ 4 hari per minggu).
            </TeksStaf>
            <TeksStaf>
              Hitung Kilat makin cepat: {r.kilatLebihCepat} dari {r.kilatDibandingkan} anak yang sudah ≥ 4 lembar. Orang tua memakai Mode Dampingi: {r.pakaiDampingi} dari {r.jumlah}. Orang tua membuka rapor: {r.raporDibuka} dari {r.setujuPemakaian} keluarga yang menyetujui catatan pemakaian.
            </TeksStaf>
            <TeksStaf redup>Per {new Date(data.hariIni).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}. Data masuk setiap kali HP keluarga tersambung internet.</TeksStaf>
          </KotakStaf>
          {data.anak.length === 0 ? (
            <KotakStaf>
              <TeksStaf>Belum ada anak di kelas ini. Kirim kode kelas ke keluarga penguji; mereka memasukkannya di mode orang tua → Atur → Kelas dan pengawas.</TeksStaf>
            </KotakStaf>
          ) : null}
          {urutkanPantau(data.anak).map((a) => (
            <KartuAnak key={a.anakId} a={a} />
          ))}
        </>
      ) : null}
      <Tombol label="Muat ulang" ortu varian="garis" memuat={memuat} onPress={muat} />
    </LatarStaf>
  );
}

-- Halaman Pantau Uji Keluarga (15 Des 2026).
-- Staf memantau keluarga penguji yang sudah bergabung ke kelas uji (dengan kode kelas, jadi persetujuannya tercatat).
-- Hanya anak anggota aktif kelas yang boleh dilihat staf itu (kelas_saya). Tidak membaca rekaman, pesan, atau cerita_ulang.

-- 1. Catatan pemakaian: kejadian baru `buka_layar` (orang tua membuka Rapor atau Mode Dampingi), hanya bila disetujui.
alter table catatan_pemakaian drop constraint if exists catatan_pemakaian_kejadian_check;
alter table catatan_pemakaian add constraint catatan_pemakaian_kejadian_check
  check (kejadian in ('buka_aplikasi', 'selesai', 'berhenti', 'buka_layar'));

-- 2. Ringkasan uji per anak untuk satu kelas.
create or replace function pantau_uji(p_kelas_id uuid) returns jsonb
  language plpgsql security definer set search_path = public
as $$
declare
  v_hari date := hari_ini_wib();
  v_awal7 timestamptz := (v_hari - 6)::timestamp at time zone 'Asia/Jakarta';
  v_awal14 timestamptz := (v_hari - 13)::timestamp at time zone 'Asia/Jakarta';
  v_anak jsonb;
begin
  if p_kelas_id is null or p_kelas_id not in (select kelas_saya()) then raise exception 'tidak_boleh' using errcode = '42501'; end if;

  select coalesce(jsonb_agg(baris order by baris ->> 'nama'), '[]') into v_anak from (
    select jsonb_build_object(
      'anak_id', an.id,
      'nama', an.nama,
      'kelas', an.kelas,
      'hewan', an.hewan,
      'masuk', a.masuk,
      'terakhir_latihan', (select max(s.selesai) from sesi s where s.anak_id = an.id),
      'hari_aktif_7', (select count(distinct (s.mulai at time zone 'Asia/Jakarta')::date) from sesi s
                       where s.anak_id = an.id and s.mulai >= v_awal7),
      'hari_aktif_14', (select count(distinct (s.mulai at time zone 'Asia/Jakarta')::date) from sesi s
                        where s.anak_id = an.id and s.mulai >= v_awal14),
      -- menit belajar per hari, 14 hari terakhir (lama ke baru), tanpa game
      'menit_harian', (select coalesce(jsonb_agg(coalesce(m.menit, 0) order by h.tgl), '[]')
                       from generate_series(v_hari - 13, v_hari, interval '1 day') as h(tgl)
                       left join (select (s.mulai at time zone 'Asia/Jakarta')::date as tgl, round(sum(s.durasi_detik) / 60.0) as menit
                                  from sesi s where s.anak_id = an.id and s.mulai >= v_awal14 and s.jenis <> 'game' group by 1) m
                         on m.tgl = h.tgl::date),
      'menit_belajar_7', (select coalesce(round(sum(s.durasi_detik) / 60.0), 0) from sesi s
                          where s.anak_id = an.id and s.mulai >= v_awal7 and s.jenis <> 'game'),
      'menit_main_7', (select coalesce(round(sum(s.durasi_detik) / 60.0), 0) from sesi s
                       where s.anak_id = an.id and s.mulai >= v_awal7 and s.jenis = 'game'),
      'jenis_7', (select coalesce(jsonb_object_agg(j.jenis, j.n), '{}') from (
                    select s.jenis, count(*) as n from sesi s where s.anak_id = an.id and s.mulai >= v_awal7 group by s.jenis) j),
      'dampingi_7', (select count(*) from sesi s where s.anak_id = an.id and s.mulai >= v_awal7 and s.mode = 'dampingi'),
      'kilat', (select jsonb_build_object(
                  'lembar', count(*),
                  'tahap', max(k.level),
                  'detik_awal', (select round(avg(x.durasi_detik::numeric / nullif(x.jumlah, 0)), 1) from (
                                   select durasi_detik, jumlah from sesi where anak_id = an.id and jenis = 'kilat' and mode = 'sendiri'
                                   order by mulai limit 3) x),
                  'detik_akhir', (select round(avg(x.durasi_detik::numeric / nullif(x.jumlah, 0)), 1) from (
                                    select durasi_detik, jumlah from sesi where anak_id = an.id and jenis = 'kilat' and mode = 'sendiri'
                                    order by mulai desc limit 3) x),
                  'persen_akhir', (select round(100.0 * sum(x.benar) / nullif(sum(x.jumlah), 0)) from (
                                     select benar, jumlah from sesi where anak_id = an.id and jenis = 'kilat' and mode = 'sendiri'
                                     order by mulai desc limit 3) x))
                from sesi k where k.anak_id = an.id and k.jenis = 'kilat' and k.mode = 'sendiri'),
      'setuju_pemakaian', pemakaian_disetujui(an.id),
      'rapor_dibuka_7', (select count(*) from catatan_pemakaian c where c.anak_id = an.id and c.kejadian = 'buka_layar'
                         and c.layar = 'rapor' and c.waktu >= v_awal7),
      'dampingi_dibuka_7', (select count(*) from catatan_pemakaian c where c.anak_id = an.id and c.kejadian = 'buka_layar'
                            and c.layar = 'dampingi' and c.waktu >= v_awal7),
      -- jawaban pertanyaan mingguan terbaru keluarga ini (per kode)
      'jawaban_ortu', (select coalesce(jsonb_object_agg(t.kode, t.jawaban), '{}') from (
                         select distinct on (jp.kode) jp.kode, jp.jawaban from jawaban_pertanyaan jp
                         where jp.keluarga_id = an.keluarga_id order by jp.kode, jp.waktu desc) t),
      'masukan', (select count(*) from masukan mk where mk.keluarga_id = an.keluarga_id)
    ) as baris
    from anggota_kelas a join anak an on an.id = a.anak_id
    where a.kelas_id = p_kelas_id and a.keluar is null
  ) x;

  perform catat_kegiatan('lihat_pantau_uji', p_kelas_id::text);
  return jsonb_build_object('hari_ini', v_hari, 'anak', v_anak);
end $$;
revoke execute on function pantau_uji(uuid) from public, anon;
grant execute on function pantau_uji(uuid) to authenticated;

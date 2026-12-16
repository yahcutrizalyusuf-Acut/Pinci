-- Uji wajib untuk 20261215000000_pantau_uji.sql. Selesai tanpa pesan "GAGAL" = lulus. Semua dibatalkan di akhir (rollback).
begin;
  insert into auth.users (id, email) values
    ('00000000-0000-0000-0000-00000000005a', 'super@contoh.id'),
    ('00000000-0000-0000-0000-0000000000e1', 'pengawas@contoh.id'),
    ('00000000-0000-0000-0000-0000000000e2', 'pengawas2@contoh.id'),
    ('00000000-0000-0000-0000-0000000000a1', 'ortu-a@contoh.id');
  insert into keluarga (id, sapaan_ortu) values ('10000000-0000-0000-0000-0000000000a1', 'Bunda');
  insert into orang_tua (id, keluarga_id) values ('00000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-0000000000a1');
  insert into anak (id, keluarga_id, nama, kelas, hewan) values
    ('20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-0000000000a1', 'Yusuf', 4, 'kucing'),
    ('20000000-0000-0000-0000-0000000000a2', '10000000-0000-0000-0000-0000000000a1', 'Nisa', 2, 'gajah');
  insert into staf (id, peran, mitra_id, nama) values
    ('00000000-0000-0000-0000-00000000005a', 'super_admin', null, 'Acut'),
    ('00000000-0000-0000-0000-0000000000e1', 'pengawas', null, 'Kak Nisa'),
    ('00000000-0000-0000-0000-0000000000e2', 'pengawas', null, 'Kak Dafi');
  insert into kelas (id, nama, mitra_id, pengawas_id, kode) values
    ('40000000-0000-0000-0000-000000000001', 'Uji Keluarga', null, '00000000-0000-0000-0000-0000000000e1', 'KNCAAA'),
    ('40000000-0000-0000-0000-000000000002', 'Kelas Lain', null, '00000000-0000-0000-0000-0000000000e2', 'CHYAAA');
  insert into anggota_kelas (kelas_id, anak_id, keluarga_id, paket, coba_sampai) values
    ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-0000000000a1', 'lengkap', now() + interval '14 days');
  -- Yusuf: 3 hari aktif minggu ini; 4 lembar Hitung Kilat (makin cepat); 1 sesi didampingi; 1 game.
  insert into sesi (id, keluarga_id, anak_id, jenis, mode, kelas, level, mulai, selesai, durasi_detik, benar, jumlah, urutan_hp) values
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'kilat', 'sendiri', 4, 1, now() - interval '5 days', now() - interval '5 days', 200, 45, 50, 1),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'kilat', 'sendiri', 4, 1, now() - interval '3 days', now() - interval '3 days', 150, 48, 50, 2),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'kilat', 'sendiri', 4, 2, now() - interval '1 day', now() - interval '1 day', 125, 50, 50, 3),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'kilat', 'sendiri', 4, 2, now() - interval '1 day', now() - interval '1 day', 100, 49, 50, 4),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'lancar', 'dampingi', 4, 3, now() - interval '3 days', now() - interval '3 days', 300, 20, 20, 5),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'game', 'sendiri', 4, null, now() - interval '1 day', now() - interval '1 day', 600, 0, 0, 6),
    -- Nisa tidak di kelas uji: tidak boleh tampil
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a2', 'kilat', 'sendiri', 2, 1, now(), now(), 90, 30, 30, 7);
  insert into persetujuan (keluarga_id, orang_tua_id, anak_id, tujuan, setuju, versi_teks) values
    ('10000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'catatan_pemakaian', true, 'v1');
  insert into catatan_pemakaian (id, keluarga_id, anak_id, kejadian, layar) values
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'buka_layar', 'rapor'),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'buka_layar', 'rapor'),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'buka_layar', 'dampingi');
  insert into jawaban_pertanyaan (id, keluarga_id, kode, jawaban, waktu) values
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', 'O06', 'Belum pernah', now() - interval '8 days'),
    (gen_random_uuid(), '10000000-0000-0000-0000-0000000000a1', 'O06', '3 kali atau lebih', now() - interval '1 day');

  create temp table hasil (isi jsonb);
  grant all on hasil to authenticated;

  -- Pengawas kelas uji melihat Yusuf saja.
  set local role authenticated;
  set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e1", "role": "authenticated"}';
  insert into hasil select pantau_uji('40000000-0000-0000-0000-000000000001');
  do $$
  declare h jsonb := (select isi from hasil); y jsonb;
  begin
    if jsonb_array_length(h -> 'anak') <> 1 then raise exception 'GAGAL: jumlah anak %', jsonb_array_length(h -> 'anak'); end if;
    y := h -> 'anak' -> 0;
    if y ->> 'nama' <> 'Yusuf' then raise exception 'GAGAL: anak di luar kelas ikut tampil'; end if;
    if (y ->> 'hari_aktif_7')::int <> 3 then raise exception 'GAGAL: hari_aktif_7 = %', y ->> 'hari_aktif_7'; end if;
    if jsonb_array_length(y -> 'menit_harian') <> 14 then raise exception 'GAGAL: menit_harian bukan 14 hari'; end if;
    if (y ->> 'menit_main_7')::int <> 10 then raise exception 'GAGAL: menit_main_7 = %', y ->> 'menit_main_7'; end if;
    if (y ->> 'dampingi_7')::int <> 1 then raise exception 'GAGAL: dampingi_7 = %', y ->> 'dampingi_7'; end if;
    if (y -> 'kilat' ->> 'lembar')::int <> 4 or (y -> 'kilat' ->> 'tahap')::int <> 2 then raise exception 'GAGAL: kilat %', y -> 'kilat'; end if;
    -- 3 lembar pertama: 4; 3; 2,5 → rata 3,2 dtk/soal. 3 lembar terakhir: 3; 2,5; 2 → 2,5.
    if (y -> 'kilat' ->> 'detik_awal')::numeric <> 3.2 or (y -> 'kilat' ->> 'detik_akhir')::numeric <> 2.5 then raise exception 'GAGAL: detik kilat %', y -> 'kilat'; end if;
    if (y ->> 'rapor_dibuka_7')::int <> 2 or (y ->> 'dampingi_dibuka_7')::int <> 1 then raise exception 'GAGAL: buka layar %', y; end if;
    if y -> 'jawaban_ortu' ->> 'O06' <> '3 kali atau lebih' then raise exception 'GAGAL: jawaban terbaru %', y -> 'jawaban_ortu'; end if;
    if not (y ->> 'setuju_pemakaian')::boolean then raise exception 'GAGAL: persetujuan pemakaian tidak terbaca'; end if;
  end $$;

  -- Pengawas kelas lain tidak boleh membuka kelas uji.
  set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e2", "role": "authenticated"}';
  do $$
  begin
    begin
      perform pantau_uji('40000000-0000-0000-0000-000000000001');
      raise exception 'GAGAL: pengawas kelas lain bisa memantau kelas uji';
    exception when insufficient_privilege then null;
    end;
  end $$;

  -- Orang tua biasa tidak boleh.
  set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
  do $$
  begin
    begin
      perform pantau_uji('40000000-0000-0000-0000-000000000001');
      raise exception 'GAGAL: orang tua bisa membuka pantau uji';
    exception when insufficient_privilege then null;
    end;
  end $$;

  -- Super admin boleh; kejadian buka_layar diterima tabel.
  set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000005a", "role": "authenticated"}';
  do $$
  begin
    if jsonb_array_length(pantau_uji('40000000-0000-0000-0000-000000000001') -> 'anak') <> 1 then raise exception 'GAGAL: super admin tidak melihat kelas uji'; end if;
  end $$;
rollback;

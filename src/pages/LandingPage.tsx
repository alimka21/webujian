import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, BadgeCheck, BookOpen, Briefcase, Building2, Calendar, CalendarCheck, Car, ChevronDown,
  ClipboardList, Compass, Cpu, Eye, FileText, Fish, GraduationCap, Lightbulb, LogIn, Mail, MapPin,
  Newspaper, Phone, ShieldCheck, Target, Users, Wrench,
} from 'lucide-react';
import HeroIlustrasi from '../components/HeroIlustrasi';
import KartuBerita, { type BeritaRingkas } from '../components/KartuBerita';
import PublicLayout, { Kosong } from '../components/PublicLayout';
import { Lambang } from '../components/IkonSmk';
import { JURUSAN, KartuJurusan } from '../components/Jurusan';
import { Reveal } from '../components/ui/Reveal';
import api from '../lib/api';
import { isSiteConfigLoaded, useSiteConfig } from '../hooks/useSiteConfig';

// Ikon yang boleh dipilih admin untuk fitur unggulan, sinkron dengan FITUR_ICON_KEYS di SiteSettings.tsx
const FITUR_ICON_MAP: Record<string, React.ElementType> = {
  FileText, CalendarCheck, GraduationCap, ClipboardList, Newspaper, ShieldCheck, Users, BookOpen,
  Briefcase, Target, Compass, Lightbulb, Fish, Cpu, Car, Wrench,
};

interface FiturItem { icon: string; title: string; desc: string }
interface GuruProfil { id: string; nama: string; mataPelajaran: string; fotoUrl: string | null }

const DEFAULT_FITUR: FiturItem[] = [
  { icon: 'FileText', title: 'Ujian Online', desc: 'Ujian dengan timer otomatis, pengawasan anti-cheat, dan rekap nilai.' },
  { icon: 'CalendarCheck', title: 'Presensi Digital', desc: 'Kehadiran siswa dicatat per sesi pelajaran, lengkap dengan rekap semester.' },
  { icon: 'GraduationCap', title: 'Tracer Alumni', desc: 'Lulusan mendaftar mandiri, sebaran karir dan studinya tampil di statistik publik.' },
];

// Jumlah guru yang tampil sebelum tombol "Semua guru" ditekan
const GURU_AWAL = 8;

const TOMBOL_TERANG = 'inline-flex items-center gap-2 rounded-full bg-bone-200 px-6 py-3 font-semibold text-ink shadow-lg shadow-ink/25 transition hover:bg-white';
const TOMBOL_GARIS = 'inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-semibold text-white transition hover:bg-white/10';
const TAUTAN = 'inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-ink';

const isi = (v?: string | null) => v?.trim() || '';
// Nilai contoh bawaan skema database; dianggap belum diisi supaya angka palsu tidak tampil ke publik
const statAdmin = (v: string | null | undefined, contoh: string) => (isi(v) === contoh ? '' : isi(v));
const angka = (n: number) => n.toLocaleString('id-ID');
const gulirKe = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/** Dua huruf awal nama, tanpa gelar. */
const inisial = (nama: string) => nama.split(',')[0].split(/\s+/).filter(k => k && !k.endsWith('.'))
  .slice(0, 2).map(k => k[0].toUpperCase()).join('');

function bacaFitur(json?: string): FiturItem[] {
  try {
    const p = JSON.parse(json || '[]');
    const sah = Array.isArray(p) ? p.filter(it => it?.title) : [];
    return sah.length > 0 ? sah : DEFAULT_FITUR;
  } catch { return DEFAULT_FITUR; }
}

function SectionHeading({ eyebrow, title, desc, center, gelap }: {
  eyebrow: string; title: string; desc?: string; center?: boolean; gelap?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] ${gelap ? 'text-bone-300' : 'text-navy-600'}`}>
        <span className="h-px w-6 bg-current" /> {eyebrow}
      </p>
      <h2 className={`mt-3 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl ${gelap ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {desc && <p className={`mt-3 leading-relaxed ${gelap ? 'text-bone-100/80' : 'text-ink/70'}`}>{desc}</p>}
    </div>
  );
}

function FotoGuru({ guru }: { guru: GuruProfil }) {
  const [gagal, setGagal] = useState(false);
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-44 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-navy-600 to-navy-950 shadow-lg shadow-ink/10 ring-4 ring-white">
      <span className="bg-kawung absolute inset-0 text-white opacity-10" />
      <span className="font-display text-4xl font-extrabold text-white/90">{inisial(guru.nama)}</span>
      {guru.fotoUrl && !gagal && (
        <img src={guru.fotoUrl} alt={`Foto ${guru.nama}`} loading="lazy" onError={() => setGagal(true)} className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
      )}
    </div>
  );
}

export default function LandingPage() {
  const [berita, setBerita] = useState<BeritaRingkas[]>([]);
  const [memuatBerita, setMemuatBerita] = useState(true);
  const [guru, setGuru] = useState<GuruProfil[]>([]);
  const [memuatGuru, setMemuatGuru] = useState(true);
  const [semuaGuru, setSemuaGuru] = useState(false);
  const [alumni, setAlumni] = useState<Record<string, number> | null>(null);
  const [totalSiswa, setTotalSiswa] = useState<number | null>(null);
  const { hash } = useLocation();

  const cfg = useSiteConfig();
  const cfgSiap = !!cfg.namaSekolah || isSiteConfigLoaded();
  const namaSekolah = cfg.namaSekolah || 'Portal Sekolah';

  useEffect(() => {
    api.get('/api/berita?limit=4').then(r => setBerita(r.data || [])).catch(() => {}).finally(() => setMemuatBerita(false));
    api.get('/api/profil-guru').then(r => setGuru(Array.isArray(r) ? r : [])).catch(() => {}).finally(() => setMemuatGuru(false));

    // Angka siswa dan alumni diperbarui saat pengunjung kembali ke tab. Cache server tetap berlaku.
    const muatAngka = () => {
      if (document.visibilityState !== 'visible') return;
      api.get('/api/alumni/stats').then(r => setAlumni(r?.perStatus || {})).catch(() => {});
      api.get('/api/stats').then(r => setTotalSiswa(r?.totalSiswa ?? null)).catch(() => {});
    };
    muatAngka();
    document.addEventListener('visibilitychange', muatAngka);
    return () => document.removeEventListener('visibilitychange', muatAngka);
  }, []);

  // Tautan seperti /#jurusan dari halaman lain; diulang setelah data termuat karena tinggi halaman berubah
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, cfgSiap, memuatGuru, memuatBerita]);

  const fitur = bacaFitur(cfg.fiturUnggulan);
  const misi = isi(cfg.misi).split('\n').map(s => s.trim()).filter(Boolean);
  const visi = isi(cfg.visi);
  const tujuan = isi(cfg.tujuan);
  const sejarah = isi(cfg.sejarah);
  const jabatanKepsek = isi(cfg.kepsekJabatan) || 'Kepala Sekolah';
  const namaKepsek = isi(cfg.kepsekNama) || jabatanKepsek;
  const adaSambutan = !!(isi(cfg.kepsekSambutan) || isi(cfg.kepsekNama) || isi(cfg.kepsekFotoUrl));

  const totalAlumni = Object.values(alumni ?? {}).reduce((a, b) => a + (b || 0), 0);
  const rincianAlumni = [
    { Icon: Briefcase, label: 'Bekerja', nilai: alumni?.BEKERJA || 0 },
    { Icon: GraduationCap, label: 'Kuliah', nilai: alumni?.KULIAH || 0 },
    { Icon: Building2, label: 'Wirausaha', nilai: alumni?.WIRAUSAHA || 0 },
  ];

  const statistik = [
    { Icon: Users, nilai: totalSiswa ? angka(totalSiswa) : statAdmin(cfg.statSiswaValue, '1,250+') || '—', label: cfg.statSiswaLabel || 'Siswa Aktif' },
    { Icon: BookOpen, nilai: statAdmin(cfg.statGuruValue, '85+') || (guru.length ? angka(guru.length) : '—'), label: cfg.statGuruLabel || 'Tenaga Pendidik' },
    { Icon: GraduationCap, nilai: totalAlumni ? angka(totalAlumni) : '—', label: cfg.statAlumniLabel || 'Alumni Terdata' },
    { Icon: Calendar, nilai: isi(cfg.statTahunValue) || '—', label: cfg.statTahunLabel || 'Berdiri Sejak' },
  ];

  const identitas = [
    { label: 'Jenjang', nilai: cfg.jenjang },
    { label: cfg.statTahunLabel || 'Berdiri Sejak', nilai: cfg.statTahunValue },
    { label: 'Alamat', nilai: cfg.alamat?.replace(/\s*\n\s*/g, ', '), lebar: true },
    { label: jabatanKepsek, nilai: cfg.kepsekNama, lebar: true },
  ].filter(i => i.nilai);

  const aksesCepat = [
    { Icon: Wrench, judul: 'Jurusan', teks: 'Tiga bidang keahlian', aksi: () => gulirKe('jurusan') },
    { Icon: ClipboardList, judul: 'Ujian Online', teks: 'Masuk sebagai siswa', ke: '/login?role=SISWA' },
    { Icon: Users, judul: 'Portal Guru', teks: 'Ujian, presensi, dan nilai', ke: '/login?role=GURU' },
    { Icon: GraduationCap, judul: 'Daftar Alumni', teks: 'Isi tracer alumni', ke: '/alumni/daftar' },
  ];

  const kontak = [
    { Icon: MapPin, label: 'Alamat', nilai: cfg.alamat, href: undefined },
    { Icon: Phone, label: 'Telepon', nilai: cfg.telepon, href: `tel:${cfg.telepon?.replace(/[^\d+]/g, '')}` },
    { Icon: Phone, label: 'WhatsApp', nilai: cfg.whatsapp, href: `https://wa.me/${cfg.whatsapp?.replace(/[^\d]/g, '')}` },
    { Icon: Mail, label: 'Email', nilai: cfg.email, href: `mailto:${cfg.email}` },
  ].filter(k => k.nilai);

  const [beritaUtama, ...beritaLain] = berita;

  return (
    <PublicLayout>
      {/* ══════════ HERO ══════════ */}
      <section id="beranda" className="relative isolate scroll-mt-24 overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy-700 via-navy-900 to-navy-950" />
        <div className="bg-kawung absolute inset-0 -z-10 text-white opacity-[0.05]" />
        <div className="absolute -right-32 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-navy-300/20 blur-3xl" />
        <HeroIlustrasi className="absolute inset-x-0 bottom-0 -z-10 h-80 w-full lg:h-[27.5rem]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-80 pt-14 lg:grid-cols-12 lg:pb-[22rem] lg:pt-20">
          {/* Tanpa animasi masuk: teks hero adalah elemen LCP, jangan ditunda */}
          <div className="lg:col-span-7">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur">
              <BadgeCheck className="h-5 w-5 text-bone-300" /> {cfg.heroBadge || 'Sekolah Menengah Kejuruan'}
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {cfg.heroTitle || namaSekolah}
            </h1>
            {(cfg.heroSubtitle || cfg.tagline) && (
              <p className="mt-3 font-display text-2xl font-bold text-bone-300 text-balance sm:text-3xl">{cfg.heroSubtitle || cfg.tagline}</p>
            )}
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-bone-100/85">
              {cfg.deskripsi || 'Belajar keahlian perikanan, komputer, dan otomotif untuk siap bekerja, kuliah, atau berwirausaha.'}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {JURUSAN.map(({ nama, Ikon }) => (
                <li key={nama} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium ring-1 ring-white/10">
                  <Ikon className="h-4 w-4 text-bone-300" /> {nama}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => gulirKe('jurusan')} className={TOMBOL_TERANG}>
                Lihat Jurusan <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/login" className={TOMBOL_GARIS}><LogIn className="h-5 w-5" /> Masuk Portal</Link>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-navy-900/60 p-8 shadow-2xl backdrop-blur">
              {cfg.heroImageUrl && <img src={cfg.heroImageUrl} alt={namaSekolah} className="-mx-8 -mt-8 mb-6 aspect-video w-[calc(100%+4rem)] max-w-none object-cover" />}
              <div className={`relative mx-auto grid place-items-center rounded-full bg-white p-4 shadow-xl ring-8 ring-white/10 ${cfg.heroImageUrl ? '-mt-20 h-28 w-28' : 'h-36 w-36'}`}>
                <Lambang logoUrl={cfg.logoUrl} nama={namaSekolah} className="h-full w-full" />
              </div>
              <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.25em] text-bone-300">Identitas Sekolah</p>
              {identitas.length > 0 ? (
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  {identitas.map(i => (
                    <div key={i.label} className={i.lebar ? 'col-span-2' : ''}>
                      <dt className="text-navy-200/80">{i.label}</dt>
                      <dd className="mt-0.5 font-semibold text-white">{i.nilai}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-center font-display text-lg font-bold">{namaSekolah}</p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════ AKSES CEPAT ══════════ */}
      <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-6">
        <div className="grid gap-2 rounded-3xl bg-white p-3 shadow-xl shadow-ink/10 ring-1 ring-bone-200 sm:grid-cols-2 lg:grid-cols-4">
          {aksesCepat.map(({ Icon, judul, teks, ke, aksi }) => {
            const kelas = 'group flex items-center gap-4 rounded-2xl p-4 text-left transition hover:bg-bone-100';
            const konten = (
              <>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700 transition group-hover:bg-navy-700 group-hover:text-white"><Icon className="h-6 w-6" /></span>
                <span>
                  <span className="block font-display font-bold text-ink">{judul}</span>
                  <span className="block text-sm text-ink/60">{teks}</span>
                </span>
              </>
            );
            return ke
              ? <Link key={judul} to={ke} className={kelas}>{konten}</Link>
              : <button key={judul} onClick={aksi} className={kelas}>{konten}</button>;
          })}
        </div>
      </section>

      {/* ══════════ PROFIL ══════════ */}
      <div id="profil" className={`scroll-mt-20 ${cfgSiap ? '' : 'min-h-[44rem]'}`}>
        <section className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
          {/* Sambutan dan angka sekolah dalam satu kartu; tanpa sambutan, tersisa baris angkanya */}
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-ink/5 ring-1 ring-bone-200">
            {adaSambutan && (
              <div className="grid lg:grid-cols-12">
                <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-navy-700 to-navy-950 sm:aspect-[16/10] lg:col-span-4 lg:aspect-auto lg:min-h-[24rem]">
                  {cfg.kepsekFotoUrl ? (
                    <img src={cfg.kepsekFotoUrl} alt={`Foto ${namaKepsek}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <>
                      <div className="bg-kawung absolute inset-0 text-white opacity-10" />
                      <span className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-white/90">{inisial(namaKepsek)}</span>
                    </>
                  )}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-8">
                  <SectionHeading eyebrow="Sambutan" title={`Sambutan ${jabatanKepsek}`} />
                  <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-ink/75">
                    {isi(cfg.kepsekSambutan) || `Selamat datang di website resmi ${namaSekolah}.`}
                  </p>
                  <div className="mt-6 flex items-center gap-4">
                    <span className="h-10 w-1 rounded-full bg-navy-700" />
                    <div>
                      <p className="font-display font-bold text-ink">{namaKepsek}</p>
                      {isi(cfg.kepsekNama) && <p className="text-sm text-ink/60">{jabatanKepsek}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <dl id="statistik" className="grid grid-cols-2 gap-y-8 bg-navy-900 px-6 py-8 text-white lg:grid-cols-4 lg:divide-x lg:divide-white/10">
              {statistik.map(({ Icon, nilai, label }) => (
                <div key={label} className="flex items-center justify-center gap-4 px-2 max-sm:flex-col max-sm:gap-2 max-sm:text-center">
                  <Icon className="h-7 w-7 shrink-0 text-bone-300" />
                  <div className="flex flex-col-reverse">
                    <dt className="text-sm text-bone-100/70">{label}</dt>
                    <dd className="font-display text-3xl font-extrabold tabular-nums tracking-tight">{nilai}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {(sejarah || cfg.profilImageUrl) && (
            <div className={`mt-10 grid items-center gap-10 lg:mt-14 ${sejarah && cfg.profilImageUrl ? 'lg:grid-cols-2' : ''}`}>
              {cfg.profilImageUrl && (
                <Reveal>
                  <div className="aspect-[4/3] overflow-hidden rounded-[2rem] bg-bone-200 shadow-lg shadow-ink/10">
                    <img src={cfg.profilImageUrl} alt={`Profil ${namaSekolah}`} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                </Reveal>
              )}
              {sejarah && (
                <Reveal delay={0.1}>
                  <SectionHeading eyebrow="Tentang Kami" title="Sejarah Singkat" />
                  <p className="mt-6 whitespace-pre-line leading-relaxed text-ink/75">{sejarah}</p>
                </Reveal>
              )}
            </div>
          )}
        </section>

        {(visi || misi.length > 0 || tujuan) && (
          <section className="relative overflow-hidden bg-bone-100 py-10 lg:py-14">
            <div className="bg-kawung pointer-events-none absolute inset-0 text-navy-700 opacity-[0.035]" />
            <div className="relative mx-auto max-w-7xl px-6">
              <SectionHeading eyebrow="Profil Sekolah" title="Visi, Misi, dan Tujuan" center />
              <div className="mt-8 grid gap-6 lg:grid-cols-5">
                {visi && (
                  <Reveal className={misi.length > 0 ? 'lg:col-span-2' : 'lg:col-span-5'}>
                    <div className="relative isolate h-full overflow-hidden rounded-3xl bg-navy-800 p-8 text-white sm:p-10">
                      <div className="bg-kawung absolute inset-0 -z-10 text-white opacity-10" />
                      <span className="grid h-12 w-12 place-items-center rounded-xl bg-bone-200 text-ink"><Eye className="h-6 w-6" /></span>
                      <h3 className="mt-6 font-display text-sm font-bold uppercase tracking-[0.2em] text-bone-300">Visi</h3>
                      <p className="mt-3 whitespace-pre-line font-display text-2xl font-bold leading-snug">{visi}</p>
                    </div>
                  </Reveal>
                )}
                {misi.length > 0 && (
                  <Reveal delay={0.08} className={visi ? 'lg:col-span-3' : 'lg:col-span-5'}>
                    <div className="h-full rounded-3xl bg-white p-8 shadow-sm ring-1 ring-bone-200 sm:p-10">
                      <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-navy-700">Misi</h3>
                      <ol className="mt-6 space-y-5">
                        {misi.map((m, i) => (
                          <li key={i} className="flex gap-4">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-50 font-display text-sm font-bold text-navy-700 ring-1 ring-navy-100">{i + 1}</span>
                            <span className="pt-1 leading-relaxed text-ink/80">{m}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </Reveal>
                )}
                {tujuan && (
                  <Reveal className="lg:col-span-5">
                    <div className="flex flex-col gap-5 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-bone-200 sm:flex-row sm:p-10">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700"><Target className="h-6 w-6" /></span>
                      <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-navy-700">Tujuan</h3>
                        <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">{tujuan}</p>
                      </div>
                    </div>
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ══════════ JURUSAN ══════════ */}
      <section id="jurusan" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-10 lg:py-14">
        <SectionHeading eyebrow="Kompetensi Keahlian" title="Tiga Jurusan, Tiga Jalan Karir" desc="Pilih bidang keahlian yang sesuai dengan minat dan rencana masa depanmu." center />
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {JURUSAN.map((item, i) => (
            <Reveal key={item.nama} delay={i * 0.08} className="h-full"><KartuJurusan item={item} /></Reveal>
          ))}
        </div>
      </section>

      {/* ══════════ FITUR UNGGULAN ══════════ */}
      <section id="fitur" className="bg-bone-100 py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Yang Kami Tawarkan" title="Fitur Unggulan" center />
          <div className={`mt-8 grid gap-6 sm:grid-cols-2 ${fitur.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {fitur.map((item, i) => {
              const Icon = FITUR_ICON_MAP[item.icon] || FileText;
              return (
                <Reveal key={i} delay={(i % 3) * 0.08} className="h-full">
                  <article className="h-full rounded-3xl border border-bone-200 bg-white p-8 transition hover:-translate-y-1 hover:border-navy-200 hover:shadow-xl hover:shadow-ink/5">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-navy-600 to-navy-900 text-white shadow-lg shadow-navy-900/25"><Icon className="h-7 w-7" /></span>
                    <h3 className="mt-6 font-display text-xl font-bold text-ink">{item.title}</h3>
                    {item.desc && <p className="mt-3 leading-relaxed text-ink/70">{item.desc}</p>}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════ GURU ══════════ */}
      <section id="guru" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Guru & Tenaga Pendidik" title="Pendidik yang Membimbing Siswa" />
          {guru.length > GURU_AWAL && (
            <button onClick={() => setSemuaGuru(v => !v)} aria-expanded={semuaGuru} className={TAUTAN}>
              {semuaGuru ? 'Tampilkan lebih sedikit' : `Semua guru (${guru.length})`}
              <ChevronDown className={`h-4 w-4 transition-transform ${semuaGuru ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
        {!memuatGuru && guru.length === 0 ? (
          <Kosong className="mt-8" icon={GraduationCap} judul="Data guru belum tersedia" teks="Profil tenaga pendidik akan segera ditampilkan." />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {memuatGuru
              ? Array.from({ length: 4 }, (_, i) => <div key={i} className="mx-auto aspect-square w-full max-w-44 animate-pulse rounded-3xl bg-bone-200" />)
              : (semuaGuru ? guru : guru.slice(0, GURU_AWAL)).map(g => (
                <figure key={g.id} className="group text-center">
                  <FotoGuru guru={g} />
                  <figcaption className="mt-4">
                    <p className="font-display font-bold leading-snug text-ink">{g.nama}</p>
                    {g.mataPelajaran && <p className="mt-0.5 text-sm text-ink/60">{g.mataPelajaran}</p>}
                  </figcaption>
                </figure>
              ))}
          </div>
        )}
      </section>

      {/* ══════════ BERITA ══════════ */}
      <section id="berita" className="scroll-mt-20 bg-bone-100 py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Berita & Kegiatan" title="Kabar Terbaru dari Sekolah" />
            <Link to="/berita" className={TAUTAN}>Semua berita <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {memuatBerita ? (
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="aspect-[16/11] animate-pulse rounded-3xl bg-bone-200" />
              <div className="grid content-start gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-36 animate-pulse rounded-3xl bg-bone-200" />)}
              </div>
            </div>
          ) : !beritaUtama ? (
            <Kosong className="mt-8" icon={Newspaper} judul="Belum ada berita" teks="Berita dan pengumuman sekolah akan tampil di sini." />
          ) : (
            <div className={`mt-8 grid items-start gap-6 ${beritaLain.length > 0 ? 'lg:grid-cols-2' : 'mx-auto max-w-3xl'}`}>
              <KartuBerita item={beritaUtama} varian="utama" />
              {beritaLain.length > 0 && (
                <div className="grid content-start gap-4">{beritaLain.map(b => <KartuBerita key={b.id} item={b} />)}</div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ══════════ TRACER ALUMNI ══════════ */}
      <section id="alumni" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-10 lg:py-14">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-700 to-navy-950 px-6 py-10 text-white sm:px-12">
          <div className="bg-kawung absolute inset-0 -z-10 text-white opacity-[0.07]" />
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <SectionHeading gelap eyebrow="Tracer Alumni" title="Jejak Lulusan Kami" desc="Lihat sebaran karir dan studi alumni. Sudah lulus? Daftarkan dirimu, data tampil setelah diverifikasi sekolah." />
              <Link to="/alumni/daftar" className={`mt-8 ${TOMBOL_TERANG}`}>Daftar Alumni <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/15 sm:p-8">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-sm text-bone-100/70">Total alumni terdata</p>
                    <p className="mt-1 font-display text-5xl font-extrabold tabular-nums tracking-tight">{alumni ? angka(totalAlumni) : '—'}</p>
                  </div>
                  <GraduationCap className="h-10 w-10 text-bone-300" />
                </div>
                <ul className="mt-7 space-y-5">
                  {rincianAlumni.map(({ Icon, label, nilai }) => {
                    const persen = totalAlumni > 0 ? Math.round((nilai / totalAlumni) * 100) : 0;
                    return (
                      <li key={label}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-bone-300" /> {label}</span>
                          <span className="text-sm tabular-nums text-bone-100/80">{alumni ? `${angka(nilai)} · ${persen}%` : '—'}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-bone-300 transition-[width] duration-1000" style={{ width: `${persen}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════ KONTAK ══════════ */}
      <section id="kontak" className="scroll-mt-20 bg-bone-100 py-10 lg:py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <SectionHeading eyebrow="Kontak" title="Hubungi & Kunjungi Kami" desc="Untuk informasi dan layanan sekolah, silakan hubungi kami." />
            {kontak.length > 0 ? (
              <ul className="mt-6 space-y-3">
                {kontak.map(({ Icon, label, nilai, href }) => (
                  <li key={label} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-bone-200">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700"><Icon className="h-5 w-5" /></span>
                    <div className="min-w-0">
                      <p className="text-sm text-ink/60">{label}</p>
                      {href
                        ? <a href={href} className="break-words font-medium text-ink hover:text-navy-700">{nilai}</a>
                        : <p className="whitespace-pre-line font-medium text-ink">{nilai}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-ink/60">Belum ada informasi kontak.</p>
            )}
          </div>
          <div className="min-h-80 overflow-hidden rounded-3xl bg-white ring-1 ring-bone-200 lg:col-span-3">
            {cfg.mapsEmbedUrl ? (
              <iframe src={cfg.mapsEmbedUrl} className="h-full min-h-80 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`Peta lokasi ${namaSekolah}`} />
            ) : (
              <div className="relative grid h-full min-h-80 place-items-center text-center">
                <div className="bg-kawung absolute inset-0 text-navy-700 opacity-[0.06]" />
                <div className="relative">
                  <MapPin className="mx-auto h-12 w-12 text-navy-700" />
                  <p className="mt-3 text-sm text-ink/60">Peta lokasi belum tersedia.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

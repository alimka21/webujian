import React, { useEffect, useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap, ArrowRight, ArrowUpRight, FileText, CalendarCheck, ClipboardList,
  Newspaper, ShieldCheck, Users, Briefcase, BookOpen, Calendar,
  Target, Compass, Lightbulb, Quote, User as UserIcon, Building2, Sparkles,
} from 'lucide-react';
import SiteFooter from '../components/SiteFooter';
import PublicNavbar from '../components/layout/PublicNavbar';
import { Reveal } from '../components/ui/Reveal';
import api from '../lib/api';
import { useSiteConfig, isSiteConfigLoaded } from '../hooks/useSiteConfig';
import { cn } from '../lib/utils';

// Whitelist nama ikon Lucide yg boleh dipilih admin untuk fitur unggulan
const FITUR_ICON_MAP: Record<string, React.ElementType> = {
  FileText, CalendarCheck, GraduationCap, ClipboardList, Newspaper,
  ShieldCheck, Users, BookOpen, Briefcase, Target, Compass, Lightbulb,
};

// Fallback config — dipakai kalau admin belum atur SiteSettings
const DEFAULT_CONFIG = {
  namaSekolah: 'Portal Sekolah',
  jenjang: '',
  tagline: 'Pusat pendidikan terdepan yang mendidik generasi berprestasi.',
  deskripsi: 'Sistem manajemen sekolah terpadu — ujian online, presensi digital, tracer alumni, dan portal informasi dalam satu platform.',
  logoUrl: '',
  faviconUrl: '',
  heroImageUrl: '',
  heroBadge: '',
  heroTitle: '',
  heroSubtitle: '',
  profilImageUrl: '',
  statSiswaValue: '1,250+',
  statSiswaLabel: 'Siswa Aktif',
  statGuruValue: '85+',
  statGuruLabel: 'Tenaga Pendidik',
  statTahunValue: '2005',
  statTahunLabel: 'Berdiri Sejak',
  statAlumniLabel: 'Alumni Terdata',
  sejarah: '',
  visi: '',
  misi: '',
  tujuan: '',
  kepsekNama: '',
  kepsekJabatan: 'Kepala Sekolah',
  kepsekFotoUrl: '',
  kepsekSambutan: '',
  fiturUnggulan: '',
  alamat: '',
  telepon: '',
  email: '',
  whatsapp: '',
  facebook: '', instagram: '', twitter: '', youtube: '', tiktok: '',
};

type SiteConfig = typeof DEFAULT_CONFIG;

interface FiturItem { icon: string; title: string; desc: string }

const DEFAULT_FITUR: FiturItem[] = [
  { icon: 'FileText', title: 'Ujian Online',
    desc: 'Bank soal lengkap dengan timer otomatis, anti-cheat, dan koreksi instan. Hasil & rekap nilai langsung tersedia.' },
  { icon: 'CalendarCheck', title: 'Presensi Digital',
    desc: 'Catat kehadiran siswa per sesi pelajaran. Rekap bulanan & semester, siap diunduh dalam format Excel.' },
  { icon: 'GraduationCap', title: 'Tracer Alumni',
    desc: 'Lulusan bisa daftar mandiri. Lihat sebaran karir & pendidikan alumni lewat statistik publik.' },
];

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

/** Judul section yang konsisten di seluruh landing page. */
function SectionHeading({ eyebrow, title, desc, align = 'center', tone = 'light' }: {
  eyebrow: string; title: React.ReactNode; desc?: React.ReactNode; align?: 'center' | 'left'; tone?: 'light' | 'dark';
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <p className={cn(
        'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] mb-3',
        tone === 'dark' ? 'text-tertiary-fixed' : 'text-on-tertiary-container'
      )}>
        <span className={cn('w-6 h-px', tone === 'dark' ? 'bg-tertiary-fixed' : 'bg-on-tertiary-container')} />
        {eyebrow}
      </p>
      <h2 className={cn(
        'font-display text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-balance',
        tone === 'dark' ? 'text-white' : 'text-on-surface'
      )}>
        {title}
      </h2>
      {desc && (
        <p className={cn('mt-4 text-base md:text-lg leading-relaxed', tone === 'dark' ? 'text-on-primary/75' : 'text-on-surface-variant')}>
          {desc}
        </p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const location = useLocation();
  const [berita, setBerita] = useState<any[]>([]);
  const [alumniStats, setAlumniStats] = useState<Record<string, number>>({});
  const [totalSiswa, setTotalSiswa] = useState<number | null>(null);
  const [tabProfil, setTabProfil] = useState<'visi' | 'misi' | 'tujuan'>('visi');
  // Site config via shared hook (dedupe — semua komponen share 1 fetch)
  const siteConfig = useSiteConfig();

  const cfg = useMemo<SiteConfig>(() => {
    const merged: any = { ...DEFAULT_CONFIG };
    for (const key of Object.keys(DEFAULT_CONFIG) as (keyof SiteConfig)[]) {
      const v = (siteConfig as any)[key];
      if (v != null && String(v).trim() !== '') merged[key] = v;
    }
    return merged;
  }, [siteConfig]);

  // Loading flags — track per-fetch supaya bisa render placeholder spesifik
  // dan hindari layout shift (CLS) saat konten muncul mendadak.
  const [isLoadingBerita, setIsLoadingBerita] = useState(true);
  const [isLoadingAlumni, setIsLoadingAlumni] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  // Selesai dimuat bila namaSekolah ada, ATAU fetch config sudah selesai
  // (termasuk gagal) — supaya placeholder tidak tertinggal selamanya.
  const isCfgLoaded = !!(siteConfig as any).namaSekolah || isSiteConfigLoaded();

  useEffect(() => {
    Promise.all([
      api.get('/api/berita?limit=4').catch(() => ({ data: [] })),
      api.get('/api/alumni/stats').catch(() => ({ perStatus: {} })),
      api.get('/api/stats').catch(() => ({ totalSiswa: null })),
    ]).then(([resBerita, resAlumni, resStats]) => {
      setBerita(resBerita.data || []);
      setIsLoadingBerita(false);
      setAlumniStats(resAlumni.perStatus || {});
      setIsLoadingAlumni(false);
      setTotalSiswa(resStats.totalSiswa ?? null);
      setIsLoadingStats(false);
    });
  }, []);

  // Auto-refresh stats saat user kembali ke tab. Cache server tetap berlaku.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') {
        api.get('/api/alumni/stats')
          .then((r: any) => setAlumniStats(r?.perStatus || {}))
          .catch(() => { /* abaikan */ });
        api.get('/api/stats')
          .then((r: any) => setTotalSiswa(r?.totalSiswa ?? null))
          .catch(() => { /* abaikan */ });
      }
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  // Document title + favicon
  useEffect(() => {
    document.title = cfg.namaSekolah;
    if (cfg.faviconUrl) {
      let link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = cfg.faviconUrl;
    }
  }, [cfg.namaSekolah, cfg.faviconUrl]);

  // Datang dari halaman lain via "/#section" → scroll ke section setelah konten siap.
  useEffect(() => {
    if (!location.hash || !isCfgLoaded) return;
    const id = location.hash.slice(1);
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [location.hash, isCfgLoaded]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  // Parse fitur unggulan JSON dari config; fallback ke default kalau invalid/kosong
  const fiturList: FiturItem[] = useMemo(() => {
    if (!cfg.fiturUnggulan?.trim()) return DEFAULT_FITUR;
    try {
      const parsed = JSON.parse(cfg.fiturUnggulan);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .filter((it: any) => it && typeof it === 'object' && it.title)
          .map((it: any) => ({
            icon: typeof it.icon === 'string' ? it.icon : 'FileText',
            title: String(it.title),
            desc: String(it.desc || ''),
          }));
      }
    } catch { /* fallback */ }
    return DEFAULT_FITUR;
  }, [cfg.fiturUnggulan]);

  // Parse misi (satu poin per baris) untuk profil sekolah
  const misiList = (cfg.misi || '').split('\n').map(s => s.trim()).filter(Boolean);
  const showProfil = !!(cfg.sejarah?.trim() || cfg.visi?.trim() || cfg.misi?.trim() || cfg.tujuan?.trim() || cfg.profilImageUrl?.trim());
  const showSambutan = !!(cfg.kepsekSambutan?.trim() || cfg.kepsekNama?.trim() || cfg.kepsekFotoUrl?.trim());
  const profilTabs = ([
    { key: 'visi', label: 'Visi', Icon: Target, show: !!cfg.visi?.trim() },
    { key: 'misi', label: 'Misi', Icon: Compass, show: misiList.length > 0 },
    { key: 'tujuan', label: 'Tujuan', Icon: Lightbulb, show: !!cfg.tujuan?.trim() },
  ] as const).filter(t => t.show);
  const activeTab = profilTabs.some(t => t.key === tabProfil) ? tabProfil : profilTabs[0]?.key;

  const totalAlumni = Object.values(alumniStats).reduce((sum, n) => sum + (n || 0), 0);
  const alumniRincian = [
    { Icon: Briefcase, label: 'Bekerja', value: alumniStats.BEKERJA || 0 },
    { Icon: GraduationCap, label: 'Kuliah', value: alumniStats.KULIAH || 0 },
    { Icon: Building2, label: 'Wirausaha', value: alumniStats.WIRAUSAHA || 0 },
  ];

  const statSiswa = isLoadingStats ? '—' : (totalSiswa !== null && totalSiswa > 0 ? `${totalSiswa.toLocaleString('id-ID')}+` : (cfg.statSiswaValue || '—'));
  const stats = [
    { icon: Users, label: cfg.statSiswaLabel || 'Siswa Aktif', value: statSiswa },
    { icon: GraduationCap, label: cfg.statGuruLabel || 'Tenaga Pendidik', value: cfg.statGuruValue || '—' },
    // Alumni AUTO dari API — real-time count dari DB
    { icon: BookOpen, label: cfg.statAlumniLabel || 'Alumni Terdata', value: isLoadingAlumni ? '—' : (totalAlumni > 0 ? `${totalAlumni.toLocaleString('id-ID')}+` : '—') },
    { icon: Calendar, label: cfg.statTahunLabel || 'Berdiri Sejak', value: cfg.statTahunValue || '—' },
  ];

  const heroBadge = cfg.heroBadge || (cfg.jenjang ? `Jenjang ${cfg.jenjang} · Portal Akademik` : 'Portal Akademik Digital');
  const heroTitle = cfg.heroTitle || cfg.namaSekolah;
  const heroSubtitle = cfg.heroSubtitle || cfg.deskripsi;
  const heroImage = cfg.heroImageUrl || cfg.profilImageUrl;

  const [beritaUtama, ...beritaLain] = berita;

  return (
    <div className="min-h-screen bg-background text-on-background">
      <PublicNavbar variant="overlay" />

      {/* ═════════════════ HERO ═════════════════ */}
      <section id="top" className="relative overflow-hidden bg-primary text-on-primary">
        <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_70%_60%_at_70%_30%,black,transparent)]" aria-hidden="true" />
        <div className="absolute -top-40 right-[-10%] w-[40rem] h-[40rem] rounded-full bg-primary-container blur-3xl opacity-80" aria-hidden="true" />
        <div className="absolute bottom-[-12rem] left-[-8rem] w-[30rem] h-[30rem] rounded-full bg-secondary/45 blur-3xl" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-40 md:pt-40 md:pb-48 grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
          {/* Tanpa animasi masuk: teks hero adalah elemen LCP, jangan ditunda */}
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-tertiary-fixed opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-tertiary-fixed" />
              </span>
              {heroBadge}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">
              {heroTitle}
            </h1>
            {cfg.tagline && heroTitle !== cfg.tagline && (
              <p className="font-display text-xl sm:text-2xl font-semibold text-tertiary-fixed leading-snug max-w-xl">
                {cfg.tagline}
              </p>
            )}
            <p className="text-base sm:text-lg text-on-primary/80 max-w-xl leading-relaxed">
              {heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-tertiary-fixed text-on-tertiary-fixed h-12 px-7 font-semibold hover:bg-white transition-colors active:translate-y-px shadow-lg shadow-black/10"
              >
                Masuk Portal <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => scrollTo(showSambutan ? 'sambutan' : showProfil ? 'profil' : 'fitur')}
                className="inline-flex items-center gap-2 rounded-full ring-1 ring-white/30 text-white h-12 px-7 font-semibold hover:bg-white/10 transition-colors"
              >
                Kenali Sekolah Kami
              </button>
            </div>
          </div>

          <Reveal delay={0.15} className="relative hidden sm:block">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-on-tertiary-container/30 via-transparent to-white/10 blur-2xl" aria-hidden="true" />
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden ring-1 ring-white/15 shadow-2xl bg-white/5">
              {heroImage ? (
                <img src={heroImage} alt={cfg.namaSekolah} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-container to-primary">
                  <GraduationCap className="w-32 h-32 text-white/25" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/50 via-transparent to-transparent" aria-hidden="true" />
            </div>
            {/* Kartu melayang */}
            <div className="absolute -left-6 bottom-10 flex items-center gap-3 rounded-2xl bg-white text-on-surface px-4 py-3 shadow-xl">
              <span className="w-10 h-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <span>
                <span className="block text-sm font-bold">Ujian Online</span>
                <span className="block text-xs text-on-surface-variant">Timer & anti-cheat aktif</span>
              </span>
            </div>
            <div className="absolute -right-4 top-8 flex items-center gap-3 rounded-2xl bg-white text-on-surface px-4 py-3 shadow-xl">
              <span className="w-10 h-10 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </span>
              <span>
                <span className="block text-sm font-bold tabular-nums">{statSiswa}</span>
                <span className="block text-xs text-on-surface-variant">{cfg.statSiswaLabel || 'Siswa Aktif'}</span>
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═════════════════ STATISTIK (kartu melayang di tepi hero) ═════════════════ */}
      <section id="statistik" className="relative z-10 px-4 sm:px-6 -mt-24 md:-mt-28">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-3xl bg-surface-container-lowest shadow-[0_20px_60px_-15px_rgb(0_35_111/0.25)] ring-1 ring-outline-variant/60 overflow-hidden">
            {stats.map(({ icon: Icon, label, value }, i) => (
              <div
                key={label}
                className={cn(
                  'p-6 md:p-8 flex flex-col gap-3',
                  i % 2 === 1 && 'border-l border-outline-variant/60',
                  i >= 2 && 'border-t lg:border-t-0 border-outline-variant/60',
                  i === 2 && 'lg:border-l'
                )}
              >
                <span className="w-11 h-11 rounded-2xl bg-primary/8 text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-display text-3xl md:text-4xl font-extrabold text-primary tabular-nums tracking-tight">{value}</p>
                  <p className="text-sm text-on-surface-variant font-medium mt-1">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════ AKSES CEPAT ═════════════════ */}
      <section className="px-4 sm:px-6 pt-20 pb-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-4">
          {[
            { to: '/login?role=SISWA', Icon: BookOpen, title: 'Siswa', desc: 'Ikuti ujian online & lihat riwayat nilai.', tone: 'bg-primary/8 text-primary' },
            { to: '/login?role=GURU', Icon: ClipboardList, title: 'Guru', desc: 'Kelola ujian, presensi, dan rekap nilai.', tone: 'bg-secondary-container/60 text-on-secondary-container' },
            { to: '/alumni/daftar', Icon: GraduationCap, title: 'Alumni', desc: 'Daftarkan diri di tracer alumni sekolah.', tone: 'bg-tertiary-fixed text-on-tertiary-fixed' },
          ].map((it, i) => (
            <Reveal key={it.title} delay={i * 0.08}>
              <Link
                to={it.to}
                className="group h-full flex items-center gap-4 rounded-2xl bg-surface-container-lowest ring-1 ring-outline-variant/70 p-5 hover:ring-primary/40 hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <span className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shrink-0', it.tone)}>
                  <it.Icon className="w-6 h-6" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-display font-bold text-on-surface">{it.title === 'Alumni' ? 'Daftar Alumni' : `Masuk sebagai ${it.title}`}</span>
                  <span className="block text-sm text-on-surface-variant">{it.desc}</span>
                </span>
                <ArrowUpRight className="w-5 h-5 text-outline group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═════════════════ SAMBUTAN KEPALA SEKOLAH ═════════════════ */}
      {/* Placeholder min-h saat cfg loading — hindari shift kalau section muncul. */}
      {!isCfgLoaded ? (
        <div className="min-h-[520px]" aria-hidden="true" />
      ) : showSambutan && (
        <section id="sambutan" className="px-4 sm:px-6 py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,380px)_1fr] gap-12 lg:gap-16 items-center">
            <Reveal className="relative mx-auto w-full max-w-[340px]">
              <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] bg-tertiary-fixed" aria-hidden="true" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-dots rounded-full" aria-hidden="true" />
              {cfg.kepsekFotoUrl ? (
                <img
                  src={cfg.kepsekFotoUrl}
                  alt={cfg.kepsekNama || 'Kepala Sekolah'}
                  className="relative w-full aspect-[4/5] object-cover rounded-[2rem] shadow-xl"
                  loading="lazy"
                />
              ) : (
                <div className="relative w-full aspect-[4/5] rounded-[2rem] bg-surface-container ring-1 ring-outline-variant flex items-center justify-center">
                  <UserIcon className="w-24 h-24 text-outline-variant" />
                </div>
              )}
            </Reveal>
            <Reveal delay={0.1}>
              <SectionHeading align="left" eyebrow="Sambutan" title={`Kata Sambutan ${cfg.kepsekJabatan || 'Kepala Sekolah'}`} />
              <div className="relative mt-8">
                <Quote className="absolute -top-3 -left-2 w-12 h-12 text-primary/10" aria-hidden="true" />
                <p className="relative text-lg md:text-xl text-on-surface leading-relaxed whitespace-pre-wrap pl-6 border-l-2 border-tertiary-fixed">
                  {cfg.kepsekSambutan || 'Selamat datang di portal sekolah kami.'}
                </p>
              </div>
              {cfg.kepsekNama && (
                <div className="mt-8 pl-6">
                  <p className="font-display text-lg font-bold text-primary">{cfg.kepsekNama}</p>
                  <p className="text-sm text-on-surface-variant">{cfg.kepsekJabatan || 'Kepala Sekolah'}</p>
                </div>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* ═════════════════ PROFIL SEKOLAH ═════════════════ */}
      {!isCfgLoaded ? (
        <div className="bg-surface-container-low min-h-[640px]" aria-hidden="true" />
      ) : showProfil && (
        <section id="profil" className="relative bg-surface-container-low px-4 sm:px-6 py-24 overflow-hidden">
          <div className="absolute inset-0 bg-dots [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto space-y-14">
            <Reveal>
              <SectionHeading eyebrow="Tentang Kami" title="Profil Sekolah" desc={cfg.tagline} />
            </Reveal>

            {(cfg.sejarah?.trim() || cfg.profilImageUrl?.trim()) && (
              <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
                <Reveal>
                  {/* Aspect-ratio container — reserve height sebelum image load (hindari CLS) */}
                  <div className="w-full aspect-[4/3] rounded-[2rem] overflow-hidden ring-1 ring-outline-variant shadow-lg bg-surface-container">
                    {cfg.profilImageUrl ? (
                      <img src={cfg.profilImageUrl} alt={`Profil ${cfg.namaSekolah}`} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-outline-variant" />
                      </div>
                    )}
                  </div>
                </Reveal>
                <Reveal delay={0.1}>
                  <h3 className="font-display text-2xl font-bold text-on-surface mb-4">Sejarah Singkat</h3>
                  <p className="text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                    {cfg.sejarah || 'Belum ada cerita sejarah.'}
                  </p>
                </Reveal>
              </div>
            )}

            {profilTabs.length > 0 && activeTab && (
              <Reveal>
                <div className="rounded-[2rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 shadow-sm overflow-hidden grid md:grid-cols-[240px_1fr]">
                  <div role="tablist" aria-label="Visi, misi, dan tujuan" className="flex md:flex-col gap-1 p-3 bg-surface-container-low/60 border-b md:border-b-0 md:border-r border-outline-variant/70 overflow-x-auto">
                    {profilTabs.map(({ key, label, Icon }) => (
                      <button
                        key={key}
                        role="tab"
                        id={`tab-${key}`}
                        aria-selected={activeTab === key}
                        aria-controls={`panel-${key}`}
                        onClick={() => setTabProfil(key)}
                        className={cn(
                          'flex items-center gap-3 rounded-2xl px-4 py-3 text-left font-semibold transition-colors whitespace-nowrap',
                          activeTab === key ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                        )}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        {label}
                      </button>
                    ))}
                  </div>
                  <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} className="p-7 md:p-10 min-h-[200px]">
                    {activeTab === 'visi' && (
                      <p className="font-display text-xl md:text-2xl font-semibold text-on-surface leading-relaxed whitespace-pre-wrap">{cfg.visi}</p>
                    )}
                    {activeTab === 'misi' && (
                      <ol className="space-y-4">
                        {misiList.map((m, i) => (
                          <li key={i} className="flex gap-4">
                            <span className="w-8 h-8 rounded-full bg-primary/8 text-primary font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">{i + 1}</span>
                            <span className="text-on-surface leading-relaxed pt-1">{m}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    {activeTab === 'tujuan' && (
                      <p className="text-lg text-on-surface leading-relaxed whitespace-pre-wrap">{cfg.tujuan}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ═════════════════ FITUR UNGGULAN ═════════════════ */}
      <section id="fitur" className="px-4 sm:px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <SectionHeading
              eyebrow="Yang Kami Tawarkan"
              title="Fitur Unggulan"
              desc="Solusi digital terintegrasi untuk seluruh aktivitas akademik sekolah."
            />
          </Reveal>
          <div className={cn(
            'mt-14 grid gap-5',
            fiturList.length === 1 ? 'max-w-xl mx-auto' : fiturList.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'md:grid-cols-2 lg:grid-cols-3'
          )}>
            {fiturList.map((f, i) => {
              const Icon = FITUR_ICON_MAP[f.icon] || FileText;
              const unggulan = i === 0 && fiturList.length >= 3;
              return (
                <Reveal key={i} delay={(i % 3) * 0.08} className={cn(unggulan && 'md:col-span-2 lg:col-span-1 lg:row-span-2')}>
                  <div className={cn(
                    'group relative h-full rounded-[1.75rem] p-7 md:p-8 overflow-hidden transition-all hover:-translate-y-1',
                    unggulan
                      ? 'bg-primary text-on-primary shadow-xl shadow-primary/20'
                      : 'bg-surface-container-lowest ring-1 ring-outline-variant/70 hover:ring-primary/30 hover:shadow-lg'
                  )}>
                    {unggulan && <div className="absolute inset-0 bg-grid-light opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />}
                    <div className="relative flex flex-col h-full">
                      <span className={cn(
                        'w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110',
                        unggulan ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-primary/8 text-primary'
                      )}>
                        <Icon className="w-6 h-6" />
                      </span>
                      <h3 className={cn('font-display text-xl font-bold mb-2', unggulan ? 'text-white' : 'text-on-surface')}>{f.title}</h3>
                      <p className={cn('leading-relaxed', unggulan ? 'text-on-primary/80 text-base' : 'text-on-surface-variant text-sm')}>{f.desc}</p>
                      {unggulan && (
                        <Link to="/login" className="mt-auto pt-8 inline-flex items-center gap-2 font-semibold text-tertiary-fixed hover:gap-3 transition-all">
                          Mulai sekarang <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════════ BERITA TERBARU ═════════════════ */}
      <section id="berita" className="bg-surface-container-low px-4 sm:px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <SectionHeading align="left" eyebrow="Informasi Terkini" title="Berita Sekolah" />
            <Link
              to="/berita"
              className="inline-flex items-center gap-2 rounded-full ring-1 ring-outline-variant bg-surface-container-lowest h-11 px-5 text-sm font-semibold text-primary hover:ring-primary/40 hover:shadow-sm transition-all"
            >
              Semua Berita <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          {isLoadingBerita ? (
            <div className="grid lg:grid-cols-2 gap-6" aria-hidden="true">
              <div className="rounded-[1.75rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 overflow-hidden">
                <div className="aspect-[16/10] bg-surface-container animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-28 bg-surface-container animate-pulse rounded" />
                  <div className="h-6 w-3/4 bg-surface-container animate-pulse rounded" />
                  <div className="h-4 w-full bg-surface-container animate-pulse rounded" />
                </div>
              </div>
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex gap-4 rounded-2xl bg-surface-container-lowest ring-1 ring-outline-variant/70 p-3">
                    <div className="w-32 aspect-[4/3] rounded-xl bg-surface-container animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-3 w-20 bg-surface-container animate-pulse rounded" />
                      <div className="h-5 w-5/6 bg-surface-container animate-pulse rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : berita.length === 0 ? (
            <div className="py-16 flex flex-col items-center text-center gap-3 rounded-[1.75rem] border-2 border-dashed border-outline-variant bg-surface-container-lowest">
              <Newspaper className="w-10 h-10 text-outline-variant" />
              <p className="font-semibold text-on-surface">Belum ada berita</p>
              <p className="text-sm text-on-surface-variant">Berita dan pengumuman sekolah akan tampil di sini.</p>
            </div>
          ) : (
            <div className={cn('grid gap-6', beritaLain.length > 0 && 'lg:grid-cols-2')}>
              <Reveal>
                <Link
                  to={`/berita/${beritaUtama.slug}`}
                  className="group h-full flex flex-col rounded-[1.75rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 overflow-hidden hover:shadow-xl hover:ring-primary/30 transition-all"
                >
                  <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                    {beritaUtama.imageUrl ? (
                      <img src={beritaUtama.imageUrl} alt={beritaUtama.judul} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline-variant"><Newspaper className="w-14 h-14" /></div>
                    )}
                  </div>
                  <div className="p-6 md:p-7 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3 text-xs">
                      <span className="font-semibold text-on-tertiary-fixed bg-tertiary-fixed px-2.5 py-1 rounded-full">Terbaru</span>
                      <span className="text-on-surface-variant">{formatTanggal(beritaUtama.publishedAt ?? beritaUtama.createdAt)}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-on-surface leading-snug mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                      {beritaUtama.judul}
                    </h3>
                    {beritaUtama.ringkasan && <p className="text-on-surface-variant line-clamp-3 leading-relaxed">{beritaUtama.ringkasan}</p>}
                    <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Baca selengkapnya <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              </Reveal>
              {beritaLain.length > 0 && (
                <div className="flex flex-col gap-4">
                  {beritaLain.slice(0, 3).map((b: any, i: number) => (
                    <Reveal key={b.id} delay={i * 0.08}>
                      <Link
                        to={`/berita/${b.slug}`}
                        className="group flex gap-4 rounded-2xl bg-surface-container-lowest ring-1 ring-outline-variant/70 p-3 hover:shadow-lg hover:ring-primary/30 transition-all"
                      >
                        <div className="w-32 sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-surface-container shrink-0">
                          {b.imageUrl ? (
                            <img src={b.imageUrl} alt={b.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-outline-variant"><Newspaper className="w-8 h-8" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 py-1 pr-2 flex flex-col">
                          <p className="text-xs text-on-surface-variant mb-1.5">{formatTanggal(b.publishedAt ?? b.createdAt)}</p>
                          <h3 className="font-display font-bold text-on-surface leading-snug line-clamp-2 group-hover:text-primary transition-colors">{b.judul}</h3>
                          {b.ringkasan && <p className="hidden sm:block text-sm text-on-surface-variant line-clamp-2 mt-1.5">{b.ringkasan}</p>}
                        </div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ═════════════════ TRACER ALUMNI ═════════════════ */}
      <section id="alumni" className="relative overflow-hidden bg-primary text-on-primary px-4 sm:px-6 py-24">
        <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_left,black,transparent_70%)]" aria-hidden="true" />
        <div className="absolute -right-32 -bottom-32 w-[32rem] h-[32rem] rounded-full bg-primary-container blur-3xl" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <Reveal className="space-y-6">
            <SectionHeading
              align="left"
              tone="dark"
              eyebrow="Tracer Alumni"
              title="Lulusan kami berkarya di mana-mana"
              desc="Pantau jejak karir & pendidikan alumni. Sudah lulus? Daftar mandiri dan jadi bagian dari komunitas."
            />
            <div className="flex flex-wrap gap-3">
              <Link
                to="/alumni/daftar"
                className="inline-flex items-center gap-2 rounded-full bg-tertiary-fixed text-on-tertiary-fixed h-12 px-7 font-semibold hover:bg-white transition-colors active:translate-y-px"
              >
                Daftar Alumni <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-[2rem] bg-white/[0.06] ring-1 ring-white/15 backdrop-blur p-6 md:p-8">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <p className="text-sm text-on-primary/70">Total alumni terdata</p>
                  <p className="font-display text-5xl font-extrabold tabular-nums tracking-tight">
                    {isLoadingAlumni ? '—' : totalAlumni.toLocaleString('id-ID')}
                  </p>
                </div>
                <Users className="w-10 h-10 text-tertiary-fixed" />
              </div>
              <ul className="space-y-5">
                {alumniRincian.map(({ Icon, label, value }) => {
                  const pct = totalAlumni > 0 ? Math.round((value / totalAlumni) * 100) : 0;
                  return (
                    <li key={label}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center gap-2 font-semibold">
                          <Icon className="w-4 h-4 text-tertiary-fixed" /> {label}
                        </span>
                        <span className="text-sm tabular-nums text-on-primary/80">
                          {isLoadingAlumni ? '—' : `${value.toLocaleString('id-ID')} · ${pct}%`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden" role="presentation">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-tertiary-fixed to-on-tertiary-container transition-[width] duration-1000"
                          style={{ width: isLoadingAlumni ? '0%' : `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═════════════════ CTA ═════════════════ */}
      <section className="px-4 sm:px-6 py-20">
        <Reveal className="max-w-6xl mx-auto">
          <div className="relative overflow-hidden rounded-[2rem] bg-tertiary-fixed px-8 py-12 md:px-14 md:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="absolute -right-10 -top-10 w-56 h-56 bg-dots rounded-full opacity-70" aria-hidden="true" />
            <div className="relative max-w-xl">
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-tertiary-fixed leading-tight">
                Siap belajar dan mengajar dengan lebih mudah?
              </h2>
              <p className="mt-3 text-on-tertiary-fixed/80">
                Masuk ke portal untuk mengikuti ujian, mengelola kelas, dan memantau perkembangan akademik.
              </p>
            </div>
            <Link
              to="/login"
              className="relative inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary h-12 px-8 font-semibold hover:bg-primary-container transition-colors shrink-0"
            >
              Masuk Portal <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}

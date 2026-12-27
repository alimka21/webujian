import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Menu, Phone, X } from 'lucide-react';
import { useSiteConfig } from '../hooks/useSiteConfig';
import { Lambang } from './IkonSmk';

// id = id section di halaman depan; rute = halaman tersendiri, dipakai untuk penanda aktif
const MENU: { label: string; id: string; rute?: string }[] = [
  { label: 'Beranda', id: 'beranda' },
  { label: 'Profil', id: 'profil' },
  { label: 'Jurusan', id: 'jurusan' },
  { label: 'Guru', id: 'guru' },
  { label: 'Berita', id: 'berita', rute: '/berita' },
  { label: 'Alumni', id: 'alumni', rute: '/alumni' },
  { label: 'Kontak', id: 'kontak' },
];

/** Header semua halaman publik: bilah info, menu, dan menu ponsel. */
export default function SiteHeader() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [bagianAktif, setBagianAktif] = useState('beranda');
  const [tergulir, setTergulir] = useState(false);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const diBeranda = pathname === '/';
  const cfg = useSiteConfig();
  const namaSekolah = cfg.namaSekolah || 'Portal Sekolah';

  useEffect(() => { setMenuTerbuka(false); }, [pathname, hash]);
  useEffect(() => {
    if (!menuTerbuka) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuTerbuka(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuTerbuka]);

  useEffect(() => {
    const onScroll = () => {
      setTergulir(window.scrollY > 20);
      if (!diBeranda) return;
      // Bagian terbawah yang sudah melewati header; urutan mengikuti letak di halaman, bukan menu
      let aktif = 'beranda';
      let teratas = -Infinity;
      for (const { id } of MENU) {
        const atas = document.getElementById(id)?.getBoundingClientRect().top;
        if (atas !== undefined && atas <= 140 && atas > teratas) { teratas = atas; aktif = id; }
      }
      setBagianAktif(aktif);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [diBeranda]);

  // Di halaman depan cukup gulir; dari halaman lain pindah dulu ke halaman depan
  const buka = (id: string) => {
    setMenuTerbuka(false);
    if (diBeranda) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    else if (id === 'berita') navigate('/berita');
    else navigate(id === 'beranda' ? '/' : `/#${id}`);
  };
  const aktif = (m: (typeof MENU)[number]) =>
    diBeranda ? bagianAktif === m.id : !!m.rute && pathname.startsWith(m.rute);

  return (
    <>
      <div className="hidden bg-ink text-xs text-bone-100/80 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-2">
          <div className="flex items-center gap-5">
            {cfg.telepon && (
              <a href={`tel:${cfg.telepon.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-white">
                <Phone className="h-3.5 w-3.5 text-bone-300" /> {cfg.telepon}
              </a>
            )}
            {cfg.email && (
              <a href={`mailto:${cfg.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
                <Mail className="h-3.5 w-3.5 text-bone-300" /> {cfg.email}
              </a>
            )}
          </div>
          <span className="truncate">{cfg.tagline || `Website resmi ${namaSekolah}`}</span>
        </div>
      </div>

      <header className={`sticky top-0 z-40 border-b border-bone-200 bg-bone-50/95 backdrop-blur transition-shadow ${tergulir || menuTerbuka ? 'shadow-lg shadow-ink/5' : ''}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
          <button onClick={() => buka('beranda')} className="flex min-w-0 items-center gap-3 text-left">
            <Lambang logoUrl={cfg.logoUrl} nama={namaSekolah} className="h-12 w-12" />
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold leading-tight text-ink sm:text-lg">{namaSekolah}</span>
              {cfg.jenjang && <span className="block truncate text-xs text-ink/60">Jenjang {cfg.jenjang}</span>}
            </span>
          </button>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
            {MENU.map(m => (
              <button
                key={m.id}
                onClick={() => buka(m.id)}
                aria-current={aktif(m) ? 'page' : undefined}
                className={`rounded-md px-3 py-2 text-sm transition-colors hover:bg-navy-50 hover:text-navy-700 ${aktif(m) ? 'font-semibold text-navy-700' : 'font-medium text-ink/75'}`}
              >
                {m.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link to="/login" className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900 sm:inline-flex">
              <LogIn className="h-4 w-4" /> Masuk Portal
            </Link>
            <button
              onClick={() => setMenuTerbuka(v => !v)}
              aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuTerbuka}
              aria-controls="menu-ponsel"
              className="grid h-10 w-10 place-items-center rounded-lg text-ink hover:bg-navy-50 lg:hidden"
            >
              {menuTerbuka ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {menuTerbuka && (
          <nav id="menu-ponsel" aria-label="Menu ponsel" className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-bone-200 bg-bone-50 px-4 pb-5 pt-2 shadow-xl lg:hidden">
            {MENU.map(m => (
              <button
                key={m.id}
                onClick={() => buka(m.id)}
                className={`block w-full rounded-xl px-3 py-3 text-left font-medium transition-colors ${aktif(m) ? 'bg-navy-50 text-navy-700' : 'text-ink/80 hover:bg-bone-100'}`}
              >
                {m.label}
              </button>
            ))}
            <Link to="/login" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-navy-700 font-semibold text-white sm:hidden">
              <LogIn className="h-4 w-4" /> Masuk Portal
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}

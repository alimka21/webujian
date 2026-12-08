import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Menu, X, ArrowRight } from 'lucide-react';
import { useSiteConfig } from '../../hooks/useSiteConfig';
import { cn } from '../../lib/utils';

interface NavItem {
  label: string;
  /** id section di landing page */
  section: string;
  /** halaman tersendiri (opsional) — dipakai untuk penanda aktif */
  route?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Beranda', section: 'top' },
  { label: 'Profil', section: 'profil' },
  { label: 'Fitur', section: 'fitur' },
  { label: 'Berita', section: 'berita', route: '/berita' },
  { label: 'Alumni', section: 'alumni', route: '/alumni' },
  { label: 'Kontak', section: 'kontak' },
];

interface PublicNavbarProps {
  /**
   * overlay: transparan di atas hero gelap, berubah solid saat discroll (landing).
   * solid: selalu latar terang (halaman dalam).
   */
  variant?: 'overlay' | 'solid';
}

/** Navbar bersama untuk semua halaman publik (landing, berita, alumni). */
export default function PublicNavbar({ variant = 'solid' }: PublicNavbarProps) {
  const cfg = useSiteConfig();
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('top');

  const namaSekolah = cfg.namaSekolah || 'Portal Sekolah';
  const showProfil = !!(cfg.sejarah?.trim() || cfg.visi?.trim() || cfg.misi?.trim() || cfg.tujuan?.trim() || cfg.profilImageUrl?.trim());
  const items = NAV_ITEMS.filter(it => it.section !== 'profil' || showProfil);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Tutup menu mobile saat pindah halaman / tekan Escape
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.hash]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Penanda section aktif di landing (scroll-spy)
  useEffect(() => {
    if (!isLanding) return;
    const sections = NAV_ITEMS.map(it => document.getElementById(it.section)).filter(Boolean) as HTMLElement[];
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.25, 0.5] }
    );
    sections.forEach(s => observer.observe(s));
    return () => observer.disconnect();
  }, [isLanding, cfg.namaSekolah]);

  const goTo = (section: string) => {
    setMenuOpen(false);
    if (isLanding) {
      if (section === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'kontak') {
      // Footer (id="kontak") ada di setiap halaman publik
      document.getElementById('kontak')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(section === 'top' ? '/' : `/#${section}`);
    }
  };

  const isActive = (it: NavItem) =>
    isLanding ? activeSection === it.section : !!it.route && location.pathname.startsWith(it.route);

  // Mode transparan hanya saat di puncak halaman landing dan menu tertutup
  const transparent = variant === 'overlay' && !scrolled && !menuOpen;

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300',
        variant === 'overlay' && '-mb-[72px]',
        transparent
          ? 'bg-transparent border-b border-transparent'
          : 'bg-surface-container-lowest/90 backdrop-blur-xl border-b border-outline-variant/70 shadow-[0_1px_12px_rgb(0_35_111/0.06)]'
      )}
    >
      <nav className="max-w-7xl mx-auto h-[72px] px-4 sm:px-6 flex items-center justify-between gap-4" aria-label="Navigasi utama">
        <Link to="/" onClick={() => isLanding && window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 min-w-0">
          {cfg.logoUrl ? (
            <img src={cfg.logoUrl} alt="" className="w-10 h-10 rounded-xl object-contain bg-white p-1 shrink-0 shadow-sm" />
          ) : (
            <span className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors',
              transparent ? 'bg-white/15 text-white ring-1 ring-white/25' : 'bg-primary text-on-primary'
            )}>
              <GraduationCap className="w-5 h-5" />
            </span>
          )}
          <span className="flex flex-col min-w-0">
            <span className={cn('font-display font-bold text-[17px] leading-tight truncate transition-colors', transparent ? 'text-white' : 'text-primary')}>
              {namaSekolah}
            </span>
            {cfg.jenjang && (
              <span className={cn('text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors', transparent ? 'text-white/70' : 'text-on-surface-variant')}>
                Jenjang {cfg.jenjang}
              </span>
            )}
          </span>
        </Link>

        <ul className="hidden lg:flex items-center gap-1">
          {items.map(it => {
            const active = isActive(it);
            return (
              <li key={it.section}>
                <button
                  onClick={() => goTo(it.section)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                    transparent
                      ? active ? 'text-white bg-white/15' : 'text-white/80 hover:text-white hover:bg-white/10'
                      : active ? 'text-primary bg-primary/8' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                  )}
                >
                  {it.label}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className={cn(
              'hidden sm:inline-flex items-center gap-2 rounded-full px-5 h-10 text-sm font-semibold transition-all active:translate-y-px',
              transparent
                ? 'bg-white text-primary hover:bg-tertiary-fixed'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            )}
          >
            Masuk Portal <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setMenuOpen(o => !o)}
            className={cn(
              'lg:hidden w-10 h-10 rounded-full flex items-center justify-center transition-colors',
              transparent ? 'text-white hover:bg-white/10' : 'text-on-surface hover:bg-surface-container'
            )}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls="menu-publik-mobile"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      {menuOpen && (
        <div id="menu-publik-mobile" className="lg:hidden border-t border-outline-variant bg-surface-container-lowest px-4 pb-5 pt-2 shadow-lg">
          <ul className="flex flex-col">
            {items.map(it => (
              <li key={it.section}>
                <button
                  onClick={() => goTo(it.section)}
                  className={cn(
                    'w-full text-left px-3 py-3 rounded-xl text-base font-medium transition-colors',
                    isActive(it) ? 'text-primary bg-primary/8' : 'text-on-surface hover:bg-surface-container-low'
                  )}
                >
                  {it.label}
                </button>
              </li>
            ))}
          </ul>
          <Link
            to="/login"
            className="mt-3 flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary h-12 font-semibold"
          >
            Masuk Portal <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </header>
  );
}

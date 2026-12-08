import React, { useState } from 'react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore, Role } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Input, Label } from '../components/ui/input';
import {
  Eye, EyeOff, AlertTriangle, GraduationCap, ArrowLeft,
  Shield, ClipboardList, BookOpen, CheckCircle2, Loader2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useSiteConfig } from '../hooks/useSiteConfig';

interface RoleOption {
  value: Role;
  label: string;
  icon: React.ElementType;
}

const ROLE_OPTIONS: RoleOption[] = [
  { value: 'SUPER_ADMIN', label: 'Admin', icon: Shield },
  { value: 'GURU',        label: 'Guru',  icon: ClipboardList },
  { value: 'SISWA',       label: 'Siswa', icon: BookOpen },
];

const roleLabel = (role: Role) => ROLE_OPTIONS.find(r => r.value === role)?.label ?? 'Sistem';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  // Role awal bisa dipilih dari link landing page: /login?role=GURU
  const roleParam = searchParams.get('role') as Role | null;
  const [role, setRole] = useState<Role>(
    roleParam && ROLE_OPTIONS.some(r => r.value === roleParam) ? roleParam : 'SISWA'
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const siteConfig = useSiteConfig();
  const schoolName = siteConfig.namaSekolah || 'Portal Sekolah';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg('Semua field wajib diisi');
      return;
    }

    if ((role === 'GURU' || role === 'SUPER_ADMIN') && !identifier.includes('@')) {
      setErrorMsg('Format email tidak valid');
      return;
    }

    try {
      await login(identifier, password, role);

      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        const defaultDash: Record<Role, string> = {
          SUPER_ADMIN: '/dashboard/admin',
          GURU: '/dashboard/guru',
          SISWA: '/dashboard/siswa',
        };
        navigate(defaultDash[role], { replace: true });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login gagal, periksa kredensial Anda');
    }
  };

  const identifierLabel = role === 'SISWA' ? 'Nomor Induk Siswa (NIS)' : 'Alamat Email';
  const identifierPlaceholder = role === 'SISWA' ? 'Contoh: 20250001' : 'Contoh: email@sekolah.sch.id';

  const heroImage = siteConfig.heroImageUrl || siteConfig.profilImageUrl;

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-[1fr_1.05fr]">
      {/* Panel kiri — identitas sekolah (desktop) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary text-on-primary p-12 xl:p-16">
        {heroImage && (
          <img src={heroImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" aria-hidden="true" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-primary-container/90" aria-hidden="true" />
        <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden="true" />
        <div className="absolute -bottom-40 -right-40 w-[30rem] h-[30rem] rounded-full bg-secondary/45 blur-3xl" aria-hidden="true" />

        <Link to="/" className="relative flex items-center gap-3 w-fit">
          {siteConfig.logoUrl ? (
            <img src={siteConfig.logoUrl} alt="" className="w-11 h-11 rounded-xl object-contain bg-white p-1" />
          ) : (
            <span className="w-11 h-11 rounded-xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </span>
          )}
          <span className="font-display font-bold text-lg">{schoolName}</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl xl:text-5xl font-extrabold leading-[1.1] tracking-tight">
            Satu portal untuk seluruh kegiatan akademik.
          </h2>
          <ul className="mt-8 space-y-4">
            {['Ujian online dengan timer & anti-cheat', 'Presensi digital dan rekap per semester', 'Rekap nilai siap unduh Excel'].map(t => (
              <li key={t} className="flex items-center gap-3 text-on-primary/85">
                <CheckCircle2 className="w-5 h-5 text-tertiary-fixed shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-on-primary/60">&copy; {new Date().getFullYear()} {schoolName}</p>
      </aside>

      {/* Panel kanan — form */}
      <main className="flex flex-col min-h-screen px-4 sm:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-primary transition-colors w-fit">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-md">
            {/* Identitas (mobile) */}
            <div className="lg:hidden flex items-center gap-3 mb-8">
              {siteConfig.logoUrl ? (
                <img src={siteConfig.logoUrl} alt="" className="w-12 h-12 rounded-xl object-contain bg-surface-container-lowest ring-1 ring-outline-variant p-1" />
              ) : (
                <span className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </span>
              )}
              <span className="font-display font-bold text-lg text-primary">{schoolName}</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">Selamat datang</h1>
            <p className="mt-2 text-on-surface-variant">Masuk ke Portal Akademik untuk melanjutkan.</p>

            {/* Error banner */}
            {errorMsg && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2 rounded-xl border border-error/20 bg-error-container px-3.5 py-3 text-sm text-error font-medium"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              {/* Pilih peran — segmented control */}
              <div className="space-y-2">
                <Label>Masuk sebagai</Label>
                <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-container p-1" role="radiogroup" aria-label="Pilih peran">
                  {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => {
                    const active = role === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => { setRole(value); setErrorMsg(''); }}
                        disabled={isLoading}
                        className={cn(
                          'flex items-center justify-center gap-2 rounded-xl h-11 text-sm font-semibold transition-all',
                          active ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Identifier */}
              <div className="space-y-1.5">
                <Label htmlFor="identifier">{identifierLabel}</Label>
                <Input
                  id="identifier"
                  type={role === 'SISWA' ? 'text' : 'email'}
                  // Soft keyboard angka di mobile untuk siswa (NIS).
                  // Tetap type=text supaya leading zero NIS tidak ke-strip
                  // dan tidak ada spinner number bawaan browser.
                  inputMode={role === 'SISWA' ? 'numeric' : 'email'}
                  pattern={role === 'SISWA' ? '[0-9]*' : undefined}
                  placeholder={identifierPlaceholder}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isLoading}
                  autoComplete={role === 'SISWA' ? 'username' : 'email'}
                  className="h-12 rounded-xl text-base"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password">Kata Sandi</Label>
                  <button
                    type="button"
                    onClick={() => toast.info('Silakan hubungi administrator sekolah untuk reset password')}
                    className="text-xs text-primary hover:underline font-medium"
                  >
                    Lupa sandi?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="h-12 rounded-xl text-base pr-12"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container"
                    disabled={isLoading}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-on-primary h-12 font-semibold hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors active:translate-y-px"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? 'Memproses...' : `Masuk sebagai ${roleLabel(role)}`}
              </button>
            </form>

            <p className="mt-8 text-sm text-on-surface-variant text-center">
              Alumni? <Link to="/alumni/daftar" className="font-semibold text-primary hover:underline">Daftar di tracer alumni</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

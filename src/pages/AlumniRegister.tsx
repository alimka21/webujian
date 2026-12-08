import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  CheckCircle2, ShieldCheck, Briefcase, GraduationCap, Building2, HelpCircle,
  Users, BarChart3, Loader2, Send,
} from 'lucide-react';
import { Input, Label } from '../components/ui/input';
import { Select } from '../components/ui/select';
import api from '../lib/api';
import { cn } from '../lib/utils';
import SiteFooter from '../components/SiteFooter';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicPageHeader from '../components/layout/PublicPageHeader';

const STATUS_OPTIONS = [
  { value: 'KULIAH', label: 'Kuliah', Icon: GraduationCap },
  { value: 'BEKERJA', label: 'Bekerja', Icon: Briefcase },
  { value: 'WIRAUSAHA', label: 'Wirausaha', Icon: Building2 },
  { value: 'TIDAK_DIKETAHUI', label: 'Tidak disebutkan', Icon: HelpCircle },
];

const JURUSAN_OPTIONS = ['TKJ', 'TKRO', 'APAT'];

const CURRENT_YEAR = new Date().getFullYear();

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return <p id={id} className="text-xs text-error mt-1 font-medium">{msg}</p>;
}

export default function AlumniRegister() {
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [tahunLulus, setTahunLulus] = useState<string>(String(CURRENT_YEAR));
  const [jurusan, setJurusan] = useState('');
  const [status, setStatus] = useState<string>('KULIAH');
  const [instansi, setInstansi] = useState('');
  const [posisi, setPosisi] = useState('');
  const [kontak, setKontak] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => { document.title = 'Daftar Alumni'; }, []);

  const tanpaInstansi = status === 'TIDAK_DIKETAHUI';
  const labelInstansi = status === 'KULIAH' ? 'Nama Kampus' : status === 'WIRAUSAHA' ? 'Nama Usaha' : 'Nama Perusahaan / Instansi';
  const labelPosisi = status === 'KULIAH' ? 'Program Studi' : status === 'WIRAUSAHA' ? 'Bidang Usaha' : 'Posisi / Jabatan';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!nama.trim() || nama.trim().length < 3) errs.nama = 'Nama wajib diisi (min 3 karakter)';
    const tahun = Number(tahunLulus);
    if (!Number.isFinite(tahun) || tahun < 1950 || tahun > CURRENT_YEAR + 1) {
      errs.tahunLulus = `Tahun lulus harus antara 1950 dan ${CURRENT_YEAR + 1}`;
    }
    if (!status) errs.status = 'Pilih status saat ini';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setErrors({});

    try {
      setIsSubmitting(true);
      await api.post('/api/alumni/register', {
        nama: nama.trim(),
        nis: nis.trim() || null,
        tahunLulus: tahun,
        jurusan: jurusan.trim() || null,
        status,
        instansi: instansi.trim() || null,
        posisi: posisi.trim() || null,
        kontak: kontak.trim() || null,
      });
      setIsSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast.success('Pendaftaran berhasil dikirim');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengirim pendaftaran');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNama(''); setNis(''); setTahunLulus(String(CURRENT_YEAR));
    setJurusan(''); setStatus('KULIAH'); setInstansi('');
    setPosisi(''); setKontak(''); setIsSuccess(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNavbar />

      <PublicPageHeader
        eyebrow="Tracer Alumni"
        title="Daftar Sebagai Alumni"
        description="Bantu sekolah memetakan jejak lulusan. Data ditampilkan di statistik alumni publik setelah diverifikasi."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Alumni', to: '/#alumni' }, { label: 'Daftar' }]}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 -mt-10 pb-16 relative">
        {isSuccess ? (
          <div className="max-w-lg mx-auto rounded-[2rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 shadow-xl p-8 md:p-10 text-center">
            <span className="mx-auto w-16 h-16 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-on-surface">Terima Kasih!</h2>
            <p className="mt-2 text-on-surface-variant leading-relaxed">
              Data alumni Anda berhasil dikirim. Tim sekolah akan memverifikasi sebelum data tampil di tracer alumni publik.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/" className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary h-11 px-6 font-semibold hover:bg-primary-container transition-colors">
                Kembali ke Beranda
              </Link>
              <button onClick={resetForm} className="inline-flex items-center justify-center rounded-full ring-1 ring-outline-variant h-11 px-6 font-semibold text-on-surface hover:bg-surface-container-low transition-colors">
                Daftarkan Alumni Lain
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
            <form onSubmit={handleSubmit} noValidate className="rounded-[2rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 shadow-xl p-6 md:p-10 space-y-8">
              {/* Bagian 1 — identitas */}
              <fieldset className="space-y-5">
                <legend className="font-display text-lg font-bold text-on-surface mb-1">Data Diri</legend>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="nama">Nama Lengkap <span className="text-error">*</span></Label>
                    <Input
                      id="nama" value={nama} onChange={e => setNama(e.target.value)}
                      placeholder="Nama lengkap sesuai ijazah"
                      className={cn('h-11', errors.nama && 'border-error focus-visible:ring-error/20')}
                      aria-invalid={!!errors.nama} aria-describedby={errors.nama ? 'err-nama' : undefined}
                      autoComplete="name"
                    />
                    <FieldError id="err-nama" msg={errors.nama} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="nis">NIS <span className="text-on-surface-variant font-normal">(opsional)</span></Label>
                    <Input id="nis" value={nis} onChange={e => setNis(e.target.value)} placeholder="Nomor Induk Siswa" className="h-11" inputMode="numeric" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tahunLulus">Tahun Lulus <span className="text-error">*</span></Label>
                    <Input
                      id="tahunLulus" type="number" min={1950} max={CURRENT_YEAR + 1}
                      value={tahunLulus} onChange={e => setTahunLulus(e.target.value)}
                      className={cn('h-11', errors.tahunLulus && 'border-error focus-visible:ring-error/20')}
                      aria-invalid={!!errors.tahunLulus} aria-describedby={errors.tahunLulus ? 'err-tahun' : undefined}
                    />
                    <FieldError id="err-tahun" msg={errors.tahunLulus} />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="jurusan">Jurusan <span className="text-on-surface-variant font-normal">(opsional)</span></Label>
                    <Select id="jurusan" value={jurusan} onChange={e => setJurusan(e.target.value)} className="h-11">
                      <option value="">Pilih jurusan</option>
                      {JURUSAN_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                    </Select>
                  </div>
                </div>
              </fieldset>

              {/* Bagian 2 — aktivitas */}
              <div className="pt-8 border-t border-outline-variant/70">
              <fieldset className="space-y-5">
                <legend className="font-display text-lg font-bold text-on-surface mb-1">Aktivitas Saat Ini <span className="text-error">*</span></legend>
                <div id="status" tabIndex={-1} role="radiogroup" aria-label="Status saat ini" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {STATUS_OPTIONS.map(({ value, label, Icon }) => {
                    const active = status === value;
                    return (
                      <label
                        key={value}
                        className={cn(
                          'relative flex flex-col items-center gap-2 rounded-2xl p-4 text-center cursor-pointer ring-1 transition-all',
                          active ? 'ring-2 ring-primary bg-primary/5 text-primary' : 'ring-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                        )}
                      >
                        <input
                          type="radio" name="status" value={value} checked={active}
                          onChange={() => {
                            setStatus(value);
                            if (value === 'TIDAK_DIKETAHUI') { setInstansi(''); setPosisi(''); }
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <Icon className="w-6 h-6" />
                        <span className="text-sm font-semibold">{label}</span>
                      </label>
                    );
                  })}
                </div>
                <FieldError id="err-status" msg={errors.status} />

                {!tanpaInstansi && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="instansi">{labelInstansi}</Label>
                      <Input id="instansi" value={instansi} onChange={e => setInstansi(e.target.value)} placeholder={status === 'KULIAH' ? 'Contoh: Universitas Negeri' : 'Contoh: PT Maju Jaya'} className="h-11" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="posisi">{labelPosisi}</Label>
                      <Input id="posisi" value={posisi} onChange={e => setPosisi(e.target.value)} placeholder={status === 'KULIAH' ? 'Contoh: Teknik Informatika' : 'Contoh: Teknisi Jaringan'} className="h-11" />
                    </div>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="kontak">Kontak <span className="text-on-surface-variant font-normal">(opsional — email atau no. HP)</span></Label>
                  <Input id="kontak" value={kontak} onChange={e => setKontak(e.target.value)} placeholder="Hanya untuk keperluan verifikasi" className="h-11" />
                </div>
              </fieldset>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary h-12 font-semibold hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {isSubmitting ? 'Mengirim...' : 'Kirim Data Alumni'}
              </button>
            </form>

            {/* Info samping */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              {[
                { Icon: BarChart3, title: 'Statistik publik', desc: 'Data Anda membantu menampilkan sebaran karir & studi lulusan.' },
                { Icon: ShieldCheck, title: 'Diverifikasi sekolah', desc: 'Setiap pendaftaran dimoderasi sebelum tampil di halaman publik.' },
                { Icon: Users, title: 'Kontak tetap privat', desc: 'Email / nomor HP hanya dipakai sekolah untuk verifikasi.' },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex gap-4 rounded-2xl bg-surface-container-lowest ring-1 ring-outline-variant/70 p-5">
                  <span className="w-10 h-10 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-on-surface">{title}</p>
                    <p className="text-sm text-on-surface-variant mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </aside>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

import { toast } from 'sonner';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Search, FileSpreadsheet, Users, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Select } from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { ErrorState } from '../../../components/ui/ErrorState';
import api from '../../../lib/api';
import { getSemesterSekarang, daftarTahunAjaran } from '../../../lib/utils';

interface UjianKolom {
  id: string;
  judul: string;
  mataPelajaran: string;
  tipeUjian: string | null;
  tanggalMulai: string | null;
}

interface RekapSemester {
  kelas: { id: string; nama: string };
  periode: { label: string };
  mapel: string | null;
  mapelTersedia: string[];
  ujian: UjianKolom[];
  siswa: { id: string; nis: string; nama: string; nilai: Record<string, number | null>; rataRata: number | null; jumlahDiikuti: number }[];
  ringkasan: { rataKelas: number | null; tertinggi: number | null; terendah: number | null; jumlahUjian: number; jumlahSiswa: number };
}

const TIPE_LABEL: Record<string, string> = {
  LATIHAN: 'Latihan',
  ULANGAN_HARIAN: 'UH',
  UTS: 'UTS',
  UAS: 'UAS',
};

// Warna sel nilai: ≥75 tuntas, 60–74 cukup, <60 perlu remedial.
const warnaNilai = (v: number | null) => {
  if (v === null) return 'text-outline-variant';
  if (v >= 75) return 'text-on-secondary-container bg-secondary-container/40';
  if (v >= 60) return 'text-on-tertiary-fixed bg-tertiary-fixed/50';
  return 'text-error bg-error-container';
};

const tampilNilai = (v: number | null) => (v === null ? '—' : Number.isInteger(v) ? v : v.toFixed(1));

export default function RekapNilaiSemester() {
  const awal = getSemesterSekarang();
  const [kelasList, setKelasList] = useState<any[]>([]);
  const [kelasId, setKelasId] = useState('');
  const [mapel, setMapel] = useState('');
  const [semester, setSemester] = useState<1 | 2>(awal.semester);
  const [tahunAjaran, setTahunAjaran] = useState(awal.tahunAjaran);
  const [cari, setCari] = useState('');

  const [data, setData] = useState<RekapSemester | null>(null);
  const [isLoadingKelas, setIsLoadingKelas] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const fetchKelas = async () => {
    try {
      setIsLoadingKelas(true);
      setError(null);
      const res = await api.get('/api/guru/kelas');
      setKelasList(res);
      if (res.length > 0) setKelasId(prev => prev || res[0].id);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat daftar kelas');
    } finally {
      setIsLoadingKelas(false);
    }
  };

  useEffect(() => { fetchKelas(); }, []);

  const query = `kelasId=${kelasId}&semester=${semester}&tahunAjaran=${encodeURIComponent(tahunAjaran)}${mapel ? `&mapel=${encodeURIComponent(mapel)}` : ''}`;

  const fetchRekap = async () => {
    if (!kelasId) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.get<RekapSemester>(`/api/guru/nilai/semester?${query}`);
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat rekap nilai semester');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRekap(); }, [query]);

  // Ganti kelas/semester → daftar mapel ikut berubah, jadi filter mapel di-reset.
  const ubahFilterUtama = (fn: () => void) => { fn(); setMapel(''); };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await api.download(`/api/guru/nilai/semester/export?${query}`, 'Rekap_Nilai_Semester.xlsx');
      toast.success('File Excel berhasil diunduh');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengunduh file');
    } finally {
      setIsExporting(false);
    }
  };

  const siswaTampil = useMemo(() => {
    if (!data) return [];
    const q = cari.trim().toLowerCase();
    if (!q) return data.siswa;
    return data.siswa.filter(s => s.nama.toLowerCase().includes(q) || s.nis.includes(q));
  }, [data, cari]);

  const adaUjian = (data?.ujian.length ?? 0) > 0;

  return (
    <Card>
      <CardHeader className="pb-4 border-b border-outline-variant space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label htmlFor="rs-kelas" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Kelas</label>
            <Select id="rs-kelas" value={kelasId} onChange={e => ubahFilterUtama(() => setKelasId(e.target.value))} disabled={kelasList.length === 0}>
              {kelasList.length === 0 && <option value="">Belum ada kelas</option>}
              {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="rs-mapel" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Mata Pelajaran</label>
            <Select id="rs-mapel" value={mapel} onChange={e => setMapel(e.target.value)} disabled={!data || data.mapelTersedia.length === 0}>
              <option value="">Semua Mapel</option>
              {data?.mapelTersedia.map(m => <option key={m} value={m}>{m}</option>)}
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="rs-semester" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Semester</label>
            <Select id="rs-semester" value={semester} onChange={e => ubahFilterUtama(() => setSemester(Number(e.target.value) as 1 | 2))}>
              <option value={1}>Ganjil (Jul–Des)</option>
              <option value={2}>Genap (Jan–Jun)</option>
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="rs-ta" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Tahun Ajaran</label>
            <Select id="rs-ta" value={tahunAjaran} onChange={e => ubahFilterUtama(() => setTahunAjaran(e.target.value))}>
              {daftarTahunAjaran().map(ta => <option key={ta} value={ta}>{ta}</option>)}
            </Select>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <Input
              placeholder="Cari nama atau NIS..."
              value={cari}
              onChange={e => setCari(e.target.value)}
              className="pl-9"
              aria-label="Cari siswa"
            />
          </div>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isExporting || !adaUjian}
            className="gap-2 bg-secondary-container/30 text-on-secondary-container border-secondary/30 hover:bg-secondary-container/60"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isExporting ? 'Mengunduh...' : 'Download Excel'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {isLoadingKelas || (isLoading && !data) ? (
          <div className="py-16 flex flex-col items-center gap-3 text-on-surface-variant">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <p className="text-sm">Memuat...</p>
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={kelasList.length === 0 ? fetchKelas : fetchRekap} />
        ) : kelasList.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center gap-3 border-2 border-dashed border-outline-variant rounded-xl">
            <Users className="w-10 h-10 text-outline-variant" />
            <div>
              <p className="font-semibold text-on-surface">Belum ada kelas</p>
              <p className="text-sm text-on-surface-variant">Anda belum terdaftar mengajar di kelas mana pun.</p>
            </div>
            <Link to="/dashboard/guru/siswa"><Button variant="outline" size="sm">Kelola Siswa & Kelas</Button></Link>
          </div>
        ) : !data || !adaUjian ? (
          <div className="py-16 flex flex-col items-center text-center gap-3 border-2 border-dashed border-outline-variant rounded-xl">
            <FileSpreadsheet className="w-10 h-10 text-outline-variant" />
            <div>
              <p className="font-semibold text-on-surface">Belum ada ujian di periode ini</p>
              <p className="text-sm text-on-surface-variant max-w-md">
                Tidak ada ujian{mapel ? ` ${mapel}` : ''} untuk kelas ini pada {data?.periode.label ?? 'semester terpilih'}.
              </p>
            </div>
            {mapel ? (
              <Button variant="outline" size="sm" onClick={() => setMapel('')}>Tampilkan Semua Mapel</Button>
            ) : (
              <Link to="/dashboard/guru/ujian/baru"><Button size="sm">Buat Ujian</Button></Link>
            )}
          </div>
        ) : (
          <div className={`space-y-6 transition-opacity ${isLoading ? 'opacity-60' : ''}`}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-surface-container-low border border-outline-variant p-4 rounded-xl">
                <p className="text-sm text-on-surface-variant font-medium mb-1">Jumlah Ujian</p>
                <p className="text-2xl font-bold text-on-surface">{data.ringkasan.jumlahUjian}</p>
              </div>
              <div className="bg-primary-container/15 border border-primary/20 p-4 rounded-xl">
                <p className="text-sm text-primary font-medium mb-1">Rata-rata Kelas</p>
                <p className="text-2xl font-bold text-primary">{tampilNilai(data.ringkasan.rataKelas)}</p>
              </div>
              <div className="bg-secondary-container/30 border border-secondary/20 p-4 rounded-xl">
                <p className="text-sm text-secondary font-medium mb-1">Nilai Tertinggi</p>
                <p className="text-2xl font-bold text-on-secondary-container">{tampilNilai(data.ringkasan.tertinggi)}</p>
              </div>
              <div className="bg-error-container border border-error/20 p-4 rounded-xl">
                <p className="text-sm text-error font-medium mb-1">Nilai Terendah</p>
                <p className="text-2xl font-bold text-error">{tampilNilai(data.ringkasan.terendah)}</p>
              </div>
            </div>

            <p className="text-sm text-on-surface-variant">
              <span className="font-semibold text-on-surface">{data.kelas.nama}</span> · {data.periode.label} · {data.mapel || 'Semua mapel'}
            </p>

            <div className="overflow-x-auto border border-outline-variant rounded-xl">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                  <tr>
                    <th className="px-3 py-3 font-semibold w-10 text-center sticky left-0 bg-surface-container-low">No</th>
                    <th className="px-3 py-3 font-semibold text-left min-w-[200px] sticky left-10 bg-surface-container-low">Siswa</th>
                    {data.ujian.map(u => (
                      <th key={u.id} className="px-3 py-3 font-medium text-center min-w-[110px] align-bottom">
                        {!data.mapel && <p className="text-[10px] uppercase tracking-wide text-outline">{u.mataPelajaran}</p>}
                        <p className="font-semibold text-on-surface line-clamp-2" title={u.judul}>{u.judul}</p>
                        <p className="text-[11px] text-outline mt-0.5">
                          {TIPE_LABEL[u.tipeUjian || ''] || u.tipeUjian || '-'}
                          {u.tanggalMulai && ` · ${new Date(u.tanggalMulai).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}`}
                        </p>
                      </th>
                    ))}
                    <th className="px-3 py-3 font-semibold text-center min-w-[90px] bg-primary-container/15 text-primary">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {siswaTampil.map((s, idx) => (
                    <tr key={s.id} className="group hover:bg-surface-container-low/70">
                      <td className="px-3 py-3 text-center text-outline sticky left-0 bg-surface-container-lowest group-hover:bg-surface-container-low">{idx + 1}</td>
                      <td className="px-3 py-3 sticky left-10 bg-surface-container-lowest group-hover:bg-surface-container-low">
                        <p className="font-semibold text-on-surface">{s.nama}</p>
                        <p className="text-xs text-on-surface-variant">NIS {s.nis}</p>
                      </td>
                      {data.ujian.map(u => {
                        const v = s.nilai[u.id];
                        return (
                          <td key={u.id} className="px-3 py-3 text-center">
                            <span className={`inline-flex min-w-[2.5rem] justify-center px-2 py-0.5 rounded-md font-semibold ${warnaNilai(v)}`}>
                              {tampilNilai(v)}
                            </span>
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-center bg-primary-container/5">
                        <span className={`inline-flex min-w-[2.75rem] justify-center px-2 py-0.5 rounded-md font-bold ${warnaNilai(s.rataRata)}`}>
                          {tampilNilai(s.rataRata)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {siswaTampil.length === 0 && (
                    <tr>
                      <td colSpan={data.ujian.length + 3} className="px-4 py-10 text-center text-on-surface-variant">
                        {cari ? `Tidak ada siswa yang cocok dengan "${cari}".` : 'Belum ada siswa di kelas ini.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-outline">
              "—" = siswa belum mengikuti / belum menyelesaikan ujian. Rata-rata dihitung dari ujian yang sudah diikuti.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

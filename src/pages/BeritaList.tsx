import { toast } from 'sonner';
import React, { useCallback, useEffect, useState } from 'react';
import { Newspaper, Search } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Pagination } from '../components/ui/pagination';
import { ErrorState } from '../components/ui/ErrorState';
import KartuBerita, { type BeritaRingkas } from '../components/KartuBerita';
import PublicLayout, { Kosong, Memuat, PageHeader } from '../components/PublicLayout';
import api from '../lib/api';

const PAGE_SIZE = 9;

export default function BeritaList() {
  const [items, setItems] = useState<BeritaRingkas[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchBerita = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await api.get(`/api/berita?page=${page}&limit=${PAGE_SIZE}`);
      setItems(res.data || []);
      setTotal(res.total || 0);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memuat berita');
      toast.error(err.message || 'Gagal memuat berita');
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { document.title = 'Berita & Pengumuman'; }, []);

  useEffect(() => {
    fetchBerita();
    window.scrollTo(0, 0);
  }, [fetchBerita]);

  const q = search.toLowerCase().trim();
  const filtered = q
    ? items.filter(b => b.judul.toLowerCase().includes(q) || (b.ringkasan ?? '').toLowerCase().includes(q))
    : items;

  return (
    <PublicLayout>
      <PageHeader
        title="Berita & Pengumuman"
        desc="Kabar terbaru seputar prestasi siswa, kegiatan sekolah, dan informasi penting untuk seluruh warga sekolah."
        jejak={[{ label: 'Berita' }]}
      />

      <div className="relative z-10 mx-auto -mt-12 max-w-7xl px-6 pb-24">
        {/* Pencarian */}
        <div className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-xl shadow-ink/10 ring-1 ring-bone-200 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink/50" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari judul atau ringkasan..."
              aria-label="Cari berita"
              className="h-12 rounded-2xl border-0 bg-bone-100 pl-11"
            />
          </div>
        </div>

        <div className="mt-12">
          {isLoading ? (
            <Memuat teks="Memuat berita..." />
          ) : errorMsg ? (
            <ErrorState message={errorMsg} onRetry={fetchBerita} />
          ) : filtered.length === 0 ? (
            <Kosong
              icon={Newspaper}
              judul={q ? 'Berita tidak ditemukan' : 'Belum ada berita'}
              teks={q ? 'Tidak ada berita yang cocok dengan pencarian.' : 'Belum ada berita yang dipublikasikan.'}
            >
              {q && (
                <button
                  onClick={() => { setSearch(''); setPage(1); }}
                  className="rounded-full bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900"
                >
                  Tampilkan semua berita
                </button>
              )}
            </Kosong>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map(b => <KartuBerita key={b.id} item={b} varian="grid" />)}
              </div>
              {!q && total > PAGE_SIZE && (
                <div className="mt-10 overflow-hidden rounded-3xl bg-white ring-1 ring-bone-200 [&>div]:border-t-0">
                  <Pagination currentPage={page} totalItems={total} itemsPerPage={PAGE_SIZE} onPageChange={setPage} itemLabel="berita" />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

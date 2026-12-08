import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, ArrowRight, Newspaper, X, Loader2 } from 'lucide-react';
import { Pagination } from '../components/ui/pagination';
import { ErrorState } from '../components/ui/ErrorState';
import { Reveal } from '../components/ui/Reveal';
import api from '../lib/api';
import SiteFooter from '../components/SiteFooter';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicPageHeader from '../components/layout/PublicPageHeader';

const PAGE_SIZE = 9;

interface BeritaItem {
  id: string;
  slug: string;
  judul: string;
  ringkasan: string | null;
  imageUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
}

const formatDate = (iso: string | null) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function BeritaList() {
  const [items, setItems] = useState<BeritaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  // Dinaikkan untuk memaksa fetch ulang (tombol "Muat Ulang")
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setIsLoading(true);
        setErrorMsg(null);
        const res = await api.get(`/api/berita?page=${page}&limit=${PAGE_SIZE}`);
        setItems(res.data || []);
        setTotal(res.total || 0);
      } catch (err: any) {
        setErrorMsg(err.message || 'Gagal memuat berita');
      } finally {
        setIsLoading(false);
      }
    };
    fetchBerita();
    window.scrollTo(0, 0);
  }, [page, reloadKey]);

  useEffect(() => { document.title = 'Berita & Pengumuman'; }, []);

  const q = search.toLowerCase().trim();
  const filtered = q
    ? items.filter(b => b.judul.toLowerCase().includes(q) || (b.ringkasan ?? '').toLowerCase().includes(q))
    : items;
  // Halaman pertama tanpa pencarian → artikel terbaru ditampilkan besar
  const tampilkanSorotan = page === 1 && !q && filtered.length > 1;
  const [sorotan, ...sisanya] = filtered;
  const grid = tampilkanSorotan ? sisanya : filtered;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNavbar />

      <PublicPageHeader
        eyebrow="Informasi Terkini"
        title="Berita & Pengumuman"
        description="Kabar terbaru seputar prestasi siswa, kegiatan sekolah, dan informasi penting untuk seluruh warga sekolah."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Berita' }]}
      >
        <div className="mt-8 max-w-xl relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul atau ringkasan berita..."
            aria-label="Cari berita"
            className="w-full h-14 rounded-full bg-white text-on-surface pl-13 pr-12 text-base shadow-xl shadow-black/10 placeholder:text-outline focus:outline-none focus:ring-4 focus:ring-tertiary-fixed/60"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </PublicPageHeader>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 w-full">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center text-center gap-3 text-on-surface-variant">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p>Memuat...</p>
          </div>
        ) : errorMsg ? (
          <ErrorState message={errorMsg} onRetry={() => setReloadKey(k => k + 1)} />
        ) : filtered.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center gap-3 rounded-[1.75rem] border-2 border-dashed border-outline-variant">
            <Newspaper className="w-12 h-12 text-outline-variant" />
            <p className="font-semibold text-on-surface">
              {q ? 'Tidak ada berita yang cocok' : 'Belum ada berita'}
            </p>
            <p className="text-sm text-on-surface-variant max-w-sm">
              {q ? `Coba kata kunci lain selain "${search}".` : 'Berita dan pengumuman sekolah akan tampil di sini setelah dipublikasikan.'}
            </p>
            {q ? (
              <button onClick={() => setSearch('')} className="mt-2 rounded-full bg-primary text-on-primary h-10 px-5 text-sm font-semibold hover:bg-primary-container transition-colors">
                Hapus Pencarian
              </button>
            ) : (
              <Link to="/" className="mt-2 rounded-full bg-primary text-on-primary h-10 px-5 text-sm font-semibold inline-flex items-center hover:bg-primary-container transition-colors">
                Kembali ke Beranda
              </Link>
            )}
          </div>
        ) : (
          <>
            {q && (
              <p className="mb-6 text-sm text-on-surface-variant">
                {filtered.length} hasil untuk <span className="font-semibold text-on-surface">"{search}"</span> di halaman ini
              </p>
            )}

            {tampilkanSorotan && sorotan && (
              <Reveal className="mb-10">
                <Link
                  to={`/berita/${sorotan.slug}`}
                  className="group grid md:grid-cols-2 rounded-[2rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 overflow-hidden hover:shadow-xl hover:ring-primary/30 transition-all"
                >
                  <div className="aspect-[16/10] md:aspect-auto md:min-h-[320px] bg-surface-container overflow-hidden">
                    {sorotan.imageUrl ? (
                      <img src={sorotan.imageUrl} alt={sorotan.judul} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline-variant"><Newspaper className="w-16 h-16" /></div>
                    )}
                  </div>
                  <div className="p-7 md:p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4 text-xs">
                      <span className="font-semibold text-on-tertiary-fixed bg-tertiary-fixed px-2.5 py-1 rounded-full">Terbaru</span>
                      <span className="text-on-surface-variant inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{formatDate(sorotan.publishedAt ?? sorotan.createdAt)}</span>
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface leading-tight mb-3 group-hover:text-primary transition-colors">
                      {sorotan.judul}
                    </h2>
                    {sorotan.ringkasan && <p className="text-on-surface-variant leading-relaxed line-clamp-3">{sorotan.ringkasan}</p>}
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Baca selengkapnya <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {grid.map((b, i) => (
                <Reveal key={b.id} delay={(i % 3) * 0.06}>
                  <Link
                    to={`/berita/${b.slug}`}
                    className="group flex flex-col h-full rounded-[1.5rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 overflow-hidden hover:shadow-lg hover:ring-primary/30 hover:-translate-y-0.5 transition-all"
                  >
                    <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                      {b.imageUrl ? (
                        <img src={b.imageUrl} alt={b.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-outline-variant"><Newspaper className="w-12 h-12" /></div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <p className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-2.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(b.publishedAt ?? b.createdAt)}
                      </p>
                      <h2 className="font-display text-lg font-bold text-on-surface leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {b.judul}
                      </h2>
                      {b.ringkasan && <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">{b.ringkasan}</p>}
                      <span className="mt-auto pt-5 text-sm font-semibold text-primary inline-flex items-center gap-1.5">
                        Baca selengkapnya <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            {!q && total > PAGE_SIZE && (
              <div className="mt-12 rounded-2xl bg-surface-container-lowest ring-1 ring-outline-variant/70">
                <Pagination
                  currentPage={page}
                  totalItems={total}
                  itemsPerPage={PAGE_SIZE}
                  onPageChange={setPage}
                  itemLabel="berita"
                />
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

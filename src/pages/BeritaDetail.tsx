import { toast } from 'sonner';
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Calendar, Share2, Link as LinkIcon, FileText } from 'lucide-react';
import { Button } from '../components/ui/button';
import api from '../lib/api';
import KartuBerita, { formatTanggal, type BeritaRingkas } from '../components/KartuBerita';
import PublicLayout, { Kosong, Memuat, PageHeader } from '../components/PublicLayout';

export default function BeritaDetail() {
  const { slug } = useParams();
  const [berita, setBerita] = useState<any>(null);
  const [beritaLain, setBeritaLain] = useState<BeritaRingkas[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setIsLoading(true);
        window.scrollTo(0, 0);
        const [detail, listResp] = await Promise.all([
          api.get(`/api/berita/${slug}`).catch(() => null),
          api.get('/api/berita?limit=4').catch(() => ({ data: [] })),
        ]);
        if (detail) {
          setBerita(detail);
          document.title = detail.judul;
          const lain = (listResp.data || []).filter((b: any) => b.id !== detail.id).slice(0, 3);
          setBeritaLain(lain);
        } else {
          setBerita(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    if (slug) fetchDetail();
  }, [slug]);

  // ── Share handlers ────────────────────────────────────────
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link disalin ke clipboard');
    } catch {
      toast.error('Gagal menyalin link');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: berita?.judul ?? 'Berita Sekolah',
          text: berita?.ringkasan ?? berita?.judul ?? '',
          url: shareUrl,
        });
      } catch (e: any) {
        if (e?.name !== 'AbortError') toast.error('Gagal membuka menu berbagi');
      }
    } else {
      handleCopyLink();
    }
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`${berita?.judul ?? ''}\n${shareUrl}`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };
  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
  };
  const shareTwitter = () => {
    const text = encodeURIComponent(berita?.judul ?? '');
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <Memuat teks="Memuat berita..." />
      </PublicLayout>
    );
  }

  if (!berita) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-6 py-24">
          <Kosong icon={FileText} judul="Berita Tidak Ditemukan" teks="Mungkin artikel sudah dihapus atau link tidak valid.">
            <Link to="/berita" className="inline-flex rounded-full bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900">
              Lihat semua berita
            </Link>
          </Kosong>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <PageHeader
        title={berita.judul}
        jejak={[{ label: 'Berita', to: '/berita' }, { label: 'Artikel' }]}
        className="!max-w-4xl"
      >
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-bone-100/85">
          <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-bone-300" /> {formatTanggal(berita.publishedAt ?? berita.createdAt)}</span>
        </p>
      </PageHeader>

      <div className="relative z-10 mx-auto -mt-12 w-full max-w-4xl px-4 pb-20 sm:px-6">
        {/* Rasio tetap supaya tata letak tidak bergeser saat gambar selesai dimuat */}
        {berita.imageUrl && (
          <div className="mb-8 aspect-[16/9] w-full overflow-hidden rounded-3xl bg-bone-200 shadow-xl shadow-ink/10">
            <img src={berita.imageUrl} alt={berita.judul} className="h-full w-full object-cover" />
          </div>
        )}

        {/* Konten */}
        <article className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-bone-200 md:p-10">
          {berita.ringkasan && (
            <p className="mb-8 border-l-4 border-navy-700 pl-5 text-lg font-medium leading-relaxed text-ink/80">
              {berita.ringkasan}
            </p>
          )}
          <div className="whitespace-pre-wrap text-[17px] leading-[1.85] text-ink/85 md:text-lg">{berita.konten}</div>

          {/* Share */}
          <div className="mt-10 pt-6 border-t border-bone-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span className="font-display font-bold text-ink">Bagikan artikel</span>
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={handleNativeShare} title="Bagikan">
                  <Share2 className="w-4 h-4 mr-1.5" /> Bagikan
                </Button>
                <Button variant="outline" size="sm" onClick={shareWhatsApp} aria-label="WhatsApp">
                  WhatsApp
                </Button>
                <Button variant="outline" size="sm" onClick={shareFacebook} aria-label="Facebook">
                  Facebook
                </Button>
                <Button variant="outline" size="sm" onClick={shareTwitter} aria-label="X / Twitter">
                  X / Twitter
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopyLink} aria-label="Salin link">
                  <LinkIcon className="w-4 h-4 mr-1.5" /> Salin
                </Button>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* Berita lain */}
      {beritaLain.length > 0 && (
        <section className="bg-bone-100 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Berita Lainnya</h2>
              <Link to="/berita" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-ink">
                Semua berita <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {beritaLain.map(b => <KartuBerita key={b.id} item={b} varian="grid" />)}
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}

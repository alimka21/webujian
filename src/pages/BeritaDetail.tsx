import { toast } from 'sonner';
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Share2, Link as LinkIcon, Newspaper, Loader2, MessageCircle, Facebook, Twitter } from 'lucide-react';
import api from '../lib/api';
import SiteFooter from '../components/SiteFooter';
import PublicNavbar from '../components/layout/PublicNavbar';
import { Reveal } from '../components/ui/Reveal';

export default function BeritaDetail() {
  const { slug } = useParams();
  const [berita, setBerita] = useState<any>(null);
  const [beritaLain, setBeritaLain] = useState<any[]>([]);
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

  const tanggal = (iso: string, panjang = false) => new Date(iso).toLocaleDateString('id-ID', panjang
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { day: 'numeric', month: 'short', year: 'numeric' });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-on-surface-variant py-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p>Memuat...</p>
        </div>
      </div>
    );
  }

  if (!berita) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-32">
          <span className="w-16 h-16 rounded-2xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center mb-5">
            <Newspaper className="w-8 h-8" />
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface mb-2">Berita Tidak Ditemukan</h1>
          <p className="text-on-surface-variant mb-7 max-w-sm">Mungkin artikel sudah dihapus atau tautannya tidak valid.</p>
          <Link to="/berita" className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary h-11 px-6 font-semibold hover:bg-primary-container transition-colors">
            <ArrowLeft className="w-4 h-4" /> Lihat Semua Berita
          </Link>
        </div>
        <SiteFooter />
      </div>
    );
  }

  // Estimasi waktu baca ±200 kata/menit
  const menitBaca = Math.max(1, Math.round(String(berita.konten || '').split(/\s+/).filter(Boolean).length / 200));
  const shareButtons = [
    { label: 'Bagikan', Icon: Share2, onClick: handleNativeShare },
    { label: 'WhatsApp', Icon: MessageCircle, onClick: shareWhatsApp },
    { label: 'Facebook', Icon: Facebook, onClick: shareFacebook },
    { label: 'X / Twitter', Icon: Twitter, onClick: shareTwitter },
    { label: 'Salin tautan', Icon: LinkIcon, onClick: handleCopyLink },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNavbar />

      <main className="flex-1 w-full">
        {/* Header artikel */}
        <header className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 md:pt-14">
          <Link to="/berita" className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-primary transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Semua Berita
          </Link>
          <Reveal>
            <span className="inline-flex text-xs font-semibold text-on-tertiary-fixed bg-tertiary-fixed px-2.5 py-1 rounded-full mb-5">
              Berita Sekolah
            </span>
            <h1 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-extrabold tracking-tight text-on-surface leading-[1.15] text-balance">
              {berita.judul}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4" />{tanggal(berita.publishedAt ?? berita.createdAt, true)}</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" />{menitBaca} menit baca</span>
            </div>
          </Reveal>
        </header>

        {/* Gambar utama — aspect-ratio container reserve height sebelum image load (hindari CLS) */}
        {berita.imageUrl && (
          <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 mt-10">
            <div className="w-full aspect-[16/9] overflow-hidden rounded-[2rem] bg-surface-container shadow-lg">
              <img src={berita.imageUrl} alt={berita.judul} className="w-full h-full object-cover" />
            </div>
          </Reveal>
        )}

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <article>
            {berita.ringkasan && (
              <p className="font-display text-xl md:text-2xl font-semibold text-on-surface leading-relaxed mb-8 pb-8 border-b border-outline-variant">
                {berita.ringkasan}
              </p>
            )}
            <div className="text-[17px] md:text-lg text-on-surface/90 leading-[1.85] whitespace-pre-wrap">
              {berita.konten}
            </div>
          </article>

          {/* Bagikan */}
          <div className="mt-12 rounded-2xl bg-surface-container-low ring-1 ring-outline-variant/70 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="font-semibold text-on-surface">Bagikan artikel ini</p>
            <div className="flex gap-2 flex-wrap">
              {shareButtons.map(({ label, Icon, onClick }) => (
                <button
                  key={label}
                  onClick={onClick}
                  aria-label={label}
                  title={label}
                  className="w-11 h-11 rounded-full bg-surface-container-lowest ring-1 ring-outline-variant text-on-surface-variant hover:bg-primary hover:text-on-primary hover:ring-primary flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Berita lainnya */}
        {beritaLain.length > 0 && (
          <section className="bg-surface-container-low py-16 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-end justify-between gap-4 mb-8">
                <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">Berita Lainnya</h2>
                <Link to="/berita" className="text-sm font-semibold text-primary inline-flex items-center gap-1.5 hover:gap-2.5 transition-all">
                  Semua berita <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {beritaLain.map((b: any, i: number) => (
                  <Reveal key={b.id} delay={i * 0.06}>
                    <Link
                      to={`/berita/${b.slug}`}
                      className="group flex flex-col h-full rounded-[1.5rem] bg-surface-container-lowest ring-1 ring-outline-variant/70 overflow-hidden hover:shadow-lg hover:ring-primary/30 transition-all"
                    >
                      <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                        {b.imageUrl ? (
                          <img src={b.imageUrl} alt={b.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-outline-variant"><Newspaper className="w-10 h-10" /></div>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <p className="text-xs text-on-surface-variant mb-2">{tanggal(b.publishedAt ?? b.createdAt)}</p>
                        <h3 className="font-display font-bold text-on-surface leading-snug line-clamp-2 group-hover:text-primary transition-colors">{b.judul}</h3>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

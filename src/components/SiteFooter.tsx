import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Facebook, Instagram, Twitter, Youtube, Music2,
  MapPin, Mail, Phone, MessageCircle,
} from 'lucide-react';
import { useSiteConfig } from '../hooks/useSiteConfig';

const DEFAULT_TAGLINE = 'Pusat pendidikan terdepan yang mendidik generasi berprestasi.';

export default function SiteFooter() {
  const rawCfg = useSiteConfig();
  // Apply default kalau tagline kosong supaya footer tidak terlihat janggal.
  const cfg = { ...rawCfg, tagline: rawCfg.tagline?.trim() ? rawCfg.tagline : DEFAULT_TAGLINE };

  const socials = [
    { url: cfg.facebook,  label: 'Facebook',  Icon: Facebook },
    { url: cfg.instagram, label: 'Instagram', Icon: Instagram },
    { url: cfg.twitter,   label: 'Twitter / X', Icon: Twitter },
    { url: cfg.youtube,   label: 'YouTube',   Icon: Youtube },
    { url: cfg.tiktok,    label: 'TikTok',    Icon: Music2 },
  ].filter(s => s.url && s.url.trim() !== '');

  const namaSekolah = cfg.namaSekolah || 'Portal Sekolah';
  const adaKontak = !!(cfg.alamat || cfg.email || cfg.telepon || cfg.whatsapp);

  return (
    <footer id="kontak" className="relative overflow-hidden bg-[#0b1535] text-white/80">
      <div className="absolute inset-0 bg-grid-light opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr]">
          {/* Identitas sekolah */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              {cfg.logoUrl ? (
                <img src={cfg.logoUrl} alt="" className="w-11 h-11 rounded-xl object-contain bg-white p-1" />
              ) : (
                <span className="w-11 h-11 rounded-xl bg-white/10 ring-1 ring-white/15 text-tertiary-fixed flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </span>
              )}
              <div>
                <p className="font-display font-bold text-lg text-white leading-tight">{namaSekolah}</p>
                {cfg.jenjang && (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Jenjang {cfg.jenjang}</p>
                )}
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/65 max-w-sm">{cfg.tagline}</p>
            {socials.length > 0 && (
              <div className="flex gap-2">
                {socials.map(({ url, label, Icon }) => (
                  <a
                    key={label}
                    href={url ?? '#'}
                    target="_blank" rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/8 ring-1 ring-white/10 hover:bg-tertiary-fixed hover:text-on-tertiary-fixed text-white flex items-center justify-center transition-colors"
                    aria-label={label}
                    title={label}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Tautan cepat */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">Tautan</h4>
            <ul className="space-y-3 text-sm">
              {[
                { to: '/', label: 'Beranda' },
                { to: '/berita', label: 'Berita & Pengumuman' },
                { to: '/alumni/daftar', label: 'Daftar Alumni' },
                { to: '/login', label: 'Masuk Portal' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-tertiary-fixed transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">Hubungi Kami</h4>
            {adaKontak ? (
              <ul className="space-y-3.5 text-sm">
                {cfg.alamat && (
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-tertiary-fixed" />
                    <span className="whitespace-pre-wrap">{cfg.alamat}</span>
                  </li>
                )}
                {cfg.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="w-4 h-4 shrink-0 text-tertiary-fixed" />
                    <a href={`mailto:${cfg.email}`} className="hover:text-tertiary-fixed transition-colors break-all">{cfg.email}</a>
                  </li>
                )}
                {cfg.telepon && (
                  <li className="flex items-center gap-3">
                    <Phone className="w-4 h-4 shrink-0 text-tertiary-fixed" />
                    <a href={`tel:${cfg.telepon.replace(/[^\d+]/g, '')}`} className="hover:text-tertiary-fixed transition-colors">{cfg.telepon}</a>
                  </li>
                )}
                {cfg.whatsapp && (
                  <li className="flex items-center gap-3">
                    <MessageCircle className="w-4 h-4 shrink-0 text-tertiary-fixed" />
                    <a
                      href={`https://wa.me/${cfg.whatsapp.replace(/[^\d]/g, '')}`}
                      target="_blank" rel="noopener noreferrer"
                      className="hover:text-tertiary-fixed transition-colors"
                    >
                      WhatsApp {cfg.whatsapp}
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-sm text-white/50">Informasi kontak belum diatur.</p>
            )}
          </div>

          {/* Peta lokasi — hanya muncul kalau admin sudah set mapsEmbedUrl */}
          {cfg.mapsEmbedUrl && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">Lokasi</h4>
              <div className="rounded-2xl overflow-hidden ring-1 ring-white/15">
                <iframe
                  src={cfg.mapsEmbedUrl}
                  className="w-full h-44"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`Lokasi ${namaSekolah}`}
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-white/50">
          <p>&copy; {new Date().getFullYear()} {namaSekolah}. Semua hak dilindungi.</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors">
            Kembali ke atas ↑
          </button>
        </div>
      </div>
    </footer>
  );
}

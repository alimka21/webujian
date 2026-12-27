import React from 'react';
import { Car, Cpu, Fish } from 'lucide-react';
import { Ikan, Mobil, jalurGigi } from './IkonSmk';

function Kanvas({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="220" fill="#162c54" />
      <circle cx="200" cy="112" r="104" fill="#2a4a80" opacity="0.55" />
      {children}
    </svg>
  );
}

function IlustrasiPerikanan() {
  return (
    <Kanvas>
      <circle cx="316" cy="48" r="20" fill="#dccfb8" />
      {/* Perahu nelayan */}
      <g transform="translate(140 100)">
        <path d="M58 0 V-72 M58 -70 L112 -6 M58 -70 L4 -6" stroke="#eae3d4" strokeWidth="2.5" fill="none" />
        <path d="M63 -62 L92 -14 H63 Z" fill="#8fa5c8" />
        <rect x="10" y="-28" width="38" height="26" rx="3" fill="#dccfb8" />
        <rect x="17" y="-21" width="10" height="10" fill="#1d3869" /><rect x="32" y="-21" width="10" height="10" fill="#1d3869" />
        <path d="M-20 -4 H132 Q122 24 102 26 H10 Q-10 24 -20 -4 Z" fill="#eae3d4" />
        <path d="M-17 4 H129 L126 11 H-14 Z" fill="#1d3869" />
      </g>
      <path d="M0 118 q17 -9 34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 V220 H0 Z" fill="#3b5f99" />
      <path d="M0 142 q17 -7 34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0" fill="none" stroke="#8fa5c8" strokeWidth="2" opacity="0.5" />
      <Ikan transform="translate(112 172) scale(1.15)" warna="#dccfb8" sirip="#eae3d4" />
      <Ikan transform="translate(208 190) scale(0.85)" warna="#f5f1e8" sirip="#bccae0" />
      <Ikan transform="translate(296 168) scale(-1.05 1.05)" warna="#dccfb8" sirip="#eae3d4" />
      <g fill="none" stroke="#f5f1e8" strokeWidth="1.6" opacity="0.7"><circle cx="154" cy="158" r="4" /><circle cx="162" cy="146" r="2.5" /><circle cx="246" cy="172" r="3.5" /></g>
    </Kanvas>
  );
}

function IlustrasiKomputer() {
  return (
    <Kanvas>
      {/* Simpul jaringan */}
      <g stroke="#8fa5c8" strokeWidth="2" fill="none"><path d="M46 52 L92 34 L128 58 M46 52 L58 104 M354 44 L312 30 L278 56 M354 44 L352 74" /></g>
      <g fill="#dccfb8"><circle cx="46" cy="52" r="7" /><circle cx="92" cy="34" r="5" /><circle cx="58" cy="104" r="5" /><circle cx="354" cy="44" r="7" /><circle cx="312" cy="30" r="5" /></g>
      {/* Monitor */}
      <rect x="112" y="50" width="176" height="112" rx="9" fill="#eae3d4" />
      <rect x="121" y="59" width="158" height="94" rx="4" fill="#0a162d" />
      <path d="M150 82 l-13 13 l13 13 M184 82 l13 13 l-13 13 M173 78 l-11 34" fill="none" stroke="#dccfb8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M212 82 H262 M212 95 H248 M212 108 H256 M137 132 H262" stroke="#8fa5c8" strokeWidth="5" strokeLinecap="round" />
      <path d="M186 162 H214 L220 184 H180 Z" fill="#bccae0" />
      <rect x="160" y="182" width="80" height="8" rx="4" fill="#eae3d4" />
      {/* Peladen */}
      <rect x="318" y="76" width="56" height="114" rx="6" fill="#0a162d" />
      {[86, 111, 136, 161].map((y, i) => (
        <g key={y}>
          <rect x="325" y={y} width="42" height="19" rx="3" fill="#1d3869" />
          <circle cx="333" cy={y + 9.5} r="2.6" fill={i % 2 ? '#dccfb8' : '#7fc79a'} />
          <path d={`M342 ${y + 9.5} H361`} stroke="#8fa5c8" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
      {/* Papan sirkuit */}
      <rect x="32" y="128" width="58" height="58" rx="7" fill="#dccfb8" />
      <rect x="45" y="141" width="32" height="32" rx="3" fill="#1d3869" />
      <path d="M44 128 V118 M61 128 V118 M78 128 V118 M44 186 V196 M61 186 V196 M78 186 V196 M32 143 H22 M32 160 H22 M90 143 H100 M90 160 H100" stroke="#dccfb8" strokeWidth="4" strokeLinecap="round" />
      <path d="M0 200 H400 V220 H0 Z" fill="#102141" />
    </Kanvas>
  );
}

function IlustrasiOtomotif() {
  return (
    <Kanvas>
      <path d={jalurGigi(66, 58, 36, 27, 10)} fill="#8fa5c8" opacity="0.75" /><circle cx="66" cy="58" r="12" fill="#162c54" />
      <path d={jalurGigi(112, 92, 21, 15, 8)} fill="#dccfb8" /><circle cx="112" cy="92" r="6.5" fill="#1d3869" />
      {/* Kunci pas */}
      <g transform="translate(336 66) rotate(40)" fill="#eae3d4">
        <rect x="-6" y="-24" width="12" height="62" rx="5" />
        <path d="M-15 -48 V-34 A15 15 0 0 0 15 -34 V-48 L6 -40 V-32 H-6 V-40 Z" />
        <circle cx="0" cy="40" r="11" /><circle cx="0" cy="40" r="5" fill="#2a4a80" />
      </g>
      {/* Mobil di atas pengangkat dua tiang */}
      <g fill="#dccfb8"><rect x="94" y="96" width="12" height="104" rx="2" /><rect x="294" y="96" width="12" height="104" rx="2" /></g>
      <Mobil transform="translate(106 88) scale(1.88)" warna="#eae3d4" kaca="#1d3869" pelek="#8fa5c8" />
      <path d="M100 160 H300" stroke="#dccfb8" strokeWidth="8" strokeLinecap="round" />
      <path d="M0 200 H400 V220 H0 Z" fill="#102141" />
      <rect x="176" y="178" width="52" height="22" rx="3" fill="#8fa5c8" /><path d="M190 178 V171 H214 V178 M176 188 H228" fill="none" stroke="#1d3869" strokeWidth="3" />
    </Kanvas>
  );
}

/** Jurusan yang dibuka sekolah. Ubah di sini bila nama atau keterangannya berganti. */
export const JURUSAN = [
  {
    nama: 'Perikanan', Ikon: Fish, Ilustrasi: IlustrasiPerikanan,
    teks: 'Budidaya ikan, pengelolaan kualitas air, pembenihan, hingga penanganan hasil panen.',
  },
  {
    nama: 'Teknik Komputer dan Informatika', Ikon: Cpu, Ilustrasi: IlustrasiKomputer,
    teks: 'Perakitan komputer, jaringan, server, dan dasar pemrograman.',
  },
  {
    nama: 'Teknik Otomotif', Ikon: Car, Ilustrasi: IlustrasiOtomotif,
    teks: 'Perawatan dan perbaikan mesin, sasis, serta kelistrikan kendaraan.',
  },
];

export function KartuJurusan({ item }: { item: (typeof JURUSAN)[number] }) {
  const { nama, teks, Ikon, Ilustrasi } = item;
  return (
    <article className="group h-full overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-bone-200 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10">
      <div className="aspect-[400/220] overflow-hidden"><Ilustrasi /></div>
      <div className="relative p-7 pt-10">
        <span className="absolute -top-7 left-7 grid h-14 w-14 place-items-center rounded-2xl bg-navy-700 text-white shadow-lg ring-4 ring-white">
          <Ikon className="h-7 w-7" />
        </span>
        <h3 className="font-display text-xl font-bold text-ink">{nama}</h3>
        <p className="mt-3 leading-relaxed text-ink/70">{teks}</p>
      </div>
    </article>
  );
}

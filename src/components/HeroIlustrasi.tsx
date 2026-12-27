import React, { useId } from 'react';
import { Ikan, Mobil, jalurGigi } from './IkonSmk';

// Posisi bintang [x, y, radius] pada kanvas 1440 x 500
const BINTANG: [number, number, number][] = [
  [90, 100, 1.6], [210, 170, 1.2], [330, 80, 1.4], [440, 140, 1.8], [560, 70, 1.2],
  [650, 110, 1.6], [820, 75, 1.3], [900, 150, 1.7], [1040, 90, 1.3], [1170, 160, 1.5],
  [1290, 85, 1.8], [1390, 170, 1.2],
];

function Pohon({ x, y, s = 1 }: { x: number; y: number; s?: number; key?: React.Key }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-26" width="6" height="28" fill="#0a162d" />
      <ellipse cx="0" cy="-52" rx="21" ry="32" fill="#162c54" />
      <path d="M0 -80 A21 32 0 0 1 0 -20 Z" fill="#1d3869" />
    </g>
  );
}

/** Lab komputer: jendela berisi layar monitor. */
function LabKomputer() {
  return (
    <g>
      <path d="M484 262 L502 238 H642 L660 262 Z" fill="#2a4a80" />
      <rect x="492" y="262" width="160" height="104" fill="#1d3869" />
      <rect x="504" y="276" width="126" height="68" rx="3" fill="#dccfb8" />
      <path d="M567 276 V344" stroke="#1d3869" strokeWidth="4" />
      {[514, 577].map((x, i) => (
        <g key={x}>
          <rect x={x} y="288" width="43" height="30" rx="3" fill="#102141" />
          <path d={i ? `M${x + 7} 310 l7 -8 l6 5 l9 -12 l7 7` : `M${x + 14} 297 l-6 6 l6 6 M${x + 29} 297 l6 6 l-6 6 M${x + 24} 295 l-5 16`} fill="none" stroke="#bccae0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${x + 21} 318 V326 M${x + 11} 327 H${x + 32}`} stroke="#102141" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ))}
      <rect x="504" y="334" width="126" height="10" fill="#8f7f62" />
    </g>
  );
}

/** Menara jaringan di atap lab komputer. */
function MenaraJaringan() {
  return (
    <g stroke="#bccae0" strokeLinecap="round" fill="none">
      <path d="M536 238 L552 150 L568 238 M540 216 H564 M544 194 H560 M548 172 H556 M540 216 L560 194 M564 216 L544 194" strokeWidth="2.4" />
      <g className="hero-sinyal" strokeWidth="2.6">
        <path d="M541 153 A14 14 0 0 1 541 133 M563 153 A14 14 0 0 0 563 133" />
        <path d="M532 161 A26 26 0 0 1 532 125 M572 161 A26 26 0 0 0 572 125" opacity="0.6" />
      </g>
      <circle cx="552" cy="143" r="4.5" fill="#dccfb8" stroke="none" />
    </g>
  );
}

/** Bengkel otomotif: pintu terbuka dengan mobil di atas pengangkat. */
function Bengkel() {
  return (
    <g>
      <path d="M780 262 L798 238 H948 L966 262 Z" fill="#2a4a80" />
      <rect x="788" y="262" width="170" height="104" fill="#1d3869" />
      <rect x="802" y="274" width="142" height="92" fill="#dccfb8" />
      <path d="M802 274 H944 V286 H802 Z" fill="#8fa5c8" />
      <path d="M802 278 H944 M802 282 H944" stroke="#1d3869" strokeWidth="1" opacity="0.6" />
      <g fill="#2a4a80">
        <rect x="810" y="290" width="7" height="76" /><rect x="929" y="290" width="7" height="76" />
        <rect x="814" y="339" width="118" height="5" />
      </g>
      <Mobil transform="translate(823 306) scale(0.98 0.85)" warna="#1d3869" kaca="#eae3d4" pelek="#bccae0" />
      <path d="M842 366 V352 H862 V366 M884 366 V356 H908 V366" fill="#102141" />
    </g>
  );
}

function Perahu() {
  return (
    <g transform="translate(228 392)">
      <path d="M36 -4 V-66" stroke="#eae3d4" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 -62 L78 -16 M36 -62 L-12 -14" stroke="#bccae0" strokeWidth="1.4" />
      <path d="M40 -60 L64 -20 H40 Z" fill="#8fa5c8" opacity="0.55" />
      <rect x="-2" y="-26" width="30" height="22" rx="2" fill="#dccfb8" />
      <rect x="4" y="-20" width="8" height="8" fill="#1d3869" /><rect x="16" y="-20" width="8" height="8" fill="#1d3869" />
      <path d="M-24 -6 H94 Q86 16 70 18 H0 Q-16 16 -24 -6 Z" fill="#eae3d4" />
      <path d="M-21 0 H92 L89 6 H-18 Z" fill="#2a4a80" />
    </g>
  );
}

/** Keramba jaring apung. */
function Keramba() {
  return (
    <g transform="translate(396 392)">
      <path d="M0 0 H92 L108 20 H-16 Z" fill="#0a162d" opacity="0.55" />
      <path d="M0 0 H92 L108 20 H-16 Z M46 0 V20 M-8 10 H100" fill="none" stroke="#dccfb8" strokeWidth="3" strokeLinejoin="round" />
      {[-16, 46, 108].map(x => <circle key={x} cx={x} cy="21" r="4" fill="#8fa5c8" />)}
    </g>
  );
}

/**
 * Ilustrasi SMK di malam hari: kolam dan perahu (Perikanan), lab komputer dan menara jaringan
 * (Teknik Komputer dan Informatika), serta bengkel mobil (Teknik Otomotif). Murni dekorasi.
 * Unsur ketiga jurusan berada di x 430-1010 supaya tetap terlihat di ponsel.
 */
export default function HeroIlustrasi({ className = '' }: { className?: string }) {
  // Unik supaya ilustrasi bisa dipakai lebih dari sekali di satu halaman
  const id = useId().replace(/\W/g, '');

  return (
    <svg viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`cahaya-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8fa5c8" stopOpacity="0.4" />
          <stop offset="1" stopColor="#8fa5c8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`air-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b5f99" /><stop offset="1" stopColor="#162c54" />
        </linearGradient>
      </defs>

      {BINTANG.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#f5f1e8" className="hero-bintang" style={{ animationDelay: `${(i % 5) * 0.8}s` }} />
      ))}

      {/* Cahaya dan roda gigi besar di belakang gedung */}
      <ellipse cx="720" cy="290" rx="380" ry="210" fill={`url(#cahaya-${id})`} />
      <g fill="none" stroke="#bccae0" strokeOpacity="0.18" strokeWidth="1.5">
        <path d={jalurGigi(720, 330, 268, 242, 24)} />
        <circle cx="720" cy="330" r="205" strokeDasharray="3 9" />
      </g>

      <path d="M0 330 C180 260 330 300 480 318 S780 262 960 306 S1280 250 1440 300 V500 H0 Z" fill="#162c54" opacity="0.75" />

      <MenaraJaringan />
      <LabKomputer />
      <Bengkel />

      {/* Gedung utama; roda gigi di atap */}
      <rect x="640" y="222" width="160" height="144" fill="#2a4a80" />
      <path d="M626 224 L720 160 L814 224 Z" fill="#eae3d4" />
      <path d="M654 216 L720 171 L786 216 Z" fill="#1d3869" />
      <path d={jalurGigi(720, 199, 14, 10.5, 8)} fill="#dccfb8" />
      <circle cx="720" cy="199" r="4.5" fill="#1d3869" />
      <g fill="#eae3d4">
        {[652, 682, 748, 778].map(x => <rect key={x} x={x} y="232" width="10" height="126" />)}
        <rect x="640" y="224" width="160" height="7" />
      </g>
      <path d="M702 358 V296 A18 18 0 0 1 738 296 V358 Z" fill="#dccfb8" />
      <path d="M720 278 V358" stroke="#1d3869" strokeWidth="2" />
      <path d="M632 358 H808 V364 H632 Z M622 364 H818 V372 H622 Z" fill="#bccae0" />

      {/* Bendera Merah Putih */}
      <path d="M720 160 V98" stroke="#eae3d4" strokeWidth="3" strokeLinecap="round" />
      <g className="hero-bendera">
        <path d="M721 100 C736 92 748 108 766 100 V113 C748 121 736 105 721 113 Z" fill="#c8343a" />
        <path d="M721 113 C736 105 748 121 766 113 V126 C748 134 736 118 721 126 Z" fill="#f5f1e8" />
      </g>

      {/* Halaman, jalan, dan pohon */}
      <path d="M0 374 C240 350 460 368 720 366 S1210 340 1440 374 V500 H0 Z" fill="#102141" />
      <path d="M700 370 H740 L836 500 H604 Z" fill="#dccfb8" opacity="0.28" />
      <path d="M790 420 C1000 396 1220 392 1440 402 V446 C1220 432 1000 436 768 466 Z" fill="#0a162d" />
      <path d="M800 442 C1010 416 1220 412 1440 424" fill="none" stroke="#dccfb8" strokeWidth="2.5" strokeDasharray="20 16" opacity="0.6" />
      {([[52, 366, 0.9], [120, 362, 0.7], [1040, 362, 1], [1090, 360, 0.75], [1300, 360, 1], [1370, 364, 0.75]] as const).map(([x, y, s]) => (
        <Pohon key={x} x={x} y={y} s={s} />
      ))}
      <Mobil transform="translate(1130 372) scale(1.25)" warna="#dccfb8" kaca="#1d3869" pelek="#8fa5c8" />

      {/* Kolam budidaya, keramba, dan perahu */}
      <path d="M0 384 H560 C606 384 626 398 610 414 C588 440 560 470 540 500 H0 Z" fill={`url(#air-${id})`} />
      <path d="M560 384 C606 384 626 398 610 414 C588 440 560 470 540 500" fill="none" stroke="#dccfb8" strokeWidth="4" opacity="0.6" />
      <Perahu />
      <Keramba />
      <g stroke="#bccae0" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.5">
        <path d="M60 412 q12 -7 24 0 t24 0 M150 436 q12 -7 24 0 t24 0 M330 432 q12 -7 24 0 t24 0 M470 436 q10 -6 20 0 t20 0 M90 462 q12 -7 24 0 t24 0" />
      </g>
      <g className="hero-ikan">
        <Ikan transform="translate(554 380) rotate(-32) scale(0.95)" warna="#dccfb8" sirip="#8fa5c8" />
      </g>
      <path d="M534 410 q18 -8 36 0 M526 417 q26 -10 52 0" fill="none" stroke="#f5f1e8" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

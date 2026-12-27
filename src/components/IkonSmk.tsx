import React from 'react';

/** Garis luar roda gigi, dipakai lambang dan semua ilustrasi. */
export function jalurGigi(cx: number, cy: number, rLuar: number, rDalam: number, gigi: number): string {
  const langkah = (Math.PI * 2) / gigi;
  const titik = (r: number, sudut: number) => `${(cx + r * Math.cos(sudut)).toFixed(2)} ${(cy + r * Math.sin(sudut)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < gigi; i++) {
    const a = i * langkah;
    d += `${i ? 'L' : 'M'}${titik(rDalam, a - langkah * 0.3)} L${titik(rLuar, a - langkah * 0.17)} L${titik(rLuar, a + langkah * 0.17)} L${titik(rDalam, a + langkah * 0.3)} `;
  }
  return `${d}Z`;
}

/** Ikan menghadap kanan, berpusat di (0, 0), panjang sekitar 56. */
export function Ikan({ transform, warna, sirip, mata = '#0a162d' }: { transform?: string; warna: string; sirip: string; mata?: string }) {
  return (
    <g transform={transform}>
      <path d="M-18 0 L-34 -12 Q-29 0 -34 12 Z" fill={sirip} />
      <path d="M-6 -10 Q2 -20 12 -9 Z" fill={sirip} />
      <path d="M-22 0 C-12 -15 12 -15 24 0 C12 15 -12 15 -22 0 Z" fill={warna} />
      <path d="M8 -8 Q3 0 8 8" fill="none" stroke={sirip} strokeWidth="2" strokeLinecap="round" />
      <path d="M-4 2 L-10 9 L0 8 Z" fill={sirip} />
      <circle cx="15" cy="-3" r="2" fill={mata} />
    </g>
  );
}

/** Mobil tampak samping, 100 x 46, roda menyentuh y = 39. */
export function Mobil({ transform, warna, kaca, roda = '#0a162d', pelek = '#dccfb8' }: {
  transform?: string; warna: string; kaca: string; roda?: string; pelek?: string;
}) {
  return (
    <g transform={transform}>
      <path d="M0 30 V19 Q0 12 8 11 L24 9 L37 -4 Q41 -7 46 -7 H66 Q71 -7 74 -3 L84 9 L94 11 Q100 13 100 20 V30 Z" fill={warna} />
      <path d="M31 9 L41 -1 H53 V9 Z M57 9 V-1 H66 Q69 -1 71 2 L76 9 Z" fill={kaca} />
      <path d="M94 15 H100 V20 H94 Z" fill="#f5f1e8" />
      {[22, 78].map(x => (
        <g key={x}>
          <circle cx={x} cy="30" r="9" fill={roda} />
          <circle cx={x} cy="30" r="4" fill={pelek} />
        </g>
      ))}
    </g>
  );
}

/**
 * Logo sekolah dari Pengaturan Situs, atau /logo.png selama belum termuat.
 * Jangan dibulatkan: logo berbentuk segi lima, sudutnya akan terpotong.
 */
export function Lambang({ logoUrl, nama, className }: { logoUrl?: string; nama: string; className: string }) {
  return <img src={logoUrl || '/logo.png'} alt={`Logo ${nama}`} className={`${className} shrink-0 object-contain`} />;
}

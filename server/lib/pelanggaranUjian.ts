// Aturan pelanggaran ujian. Hitungan di server adalah yang berlaku; browser siswa
// hanya menampilkannya, sehingga muat ulang halaman tidak mengembalikan hitungan ke nol.
import { prisma } from './prisma';

/** Ujian dihentikan server saat jumlah pelanggaran mencapai angka ini. */
export const BATAS_PELANGGARAN = 3;

export const DIHITUNG = [
  'TAB_SWITCH', 'FULLSCREEN_EXIT', 'WINDOW_BLUR', 'DEVTOOLS',
  'SCREENSHOT_ATTEMPT', 'PASTE_DETECTED', 'AI_EXTENSION',
];
/** Dicatat untuk guru dan admin, tetapi tidak menghentikan ujian. */
const HANYA_DICATAT = ['PINTASAN_DIBLOKIR', 'MASUK_ULANG'];

export const tipeDikenal = (tipe: unknown): tipe is string =>
  typeof tipe === 'string' && (DIHITUNG.includes(tipe) || HANYA_DICATAT.includes(tipe));

export const hitungPelanggaran = (sesiId: string) =>
  prisma.pelanggaran.count({ where: { sesiId, tipe: { in: DIHITUNG } } });

/**
 * Kapan kunci jawaban boleh dilihat siswa: setelah jadwal ujian ditutup DAN tidak ada lagi
 * siswa yang waktunya masih berjalan (siswa bisa mulai menjelang jadwal ditutup).
 */
export async function statusKunci(ujianId: string, tanggalSelesai: Date | null, durasi: number) {
  if (!tanggalSelesai) return { terbuka: false, dibukaAt: null };
  if (Date.now() <= tanggalSelesai.getTime()) return { terbuka: false, dibukaAt: tanggalSelesai };
  const terakhir = await prisma.sesiUjian.findFirst({
    where: { ujianId, status: 'SEDANG_BERLANGSUNG', mulaiAt: { not: null } },
    orderBy: { mulaiAt: 'desc' },
    select: { mulaiAt: true },
  });
  if (!terakhir || lewatWaktu(terakhir.mulaiAt, durasi)) return { terbuka: true, dibukaAt: null };
  return { terbuka: false, dibukaAt: new Date(batasWaktu(terakhir.mulaiAt, durasi)!.getTime() + TOLERANSI_MS) };
}

/** Toleransi jaringan setelah waktu habis sebelum server menolak jawaban. */
export const TOLERANSI_MS = 2 * 60 * 1000;

export function batasWaktu(mulaiAt: Date | null, durasiMenit: number): Date | null {
  return mulaiAt ? new Date(mulaiAt.getTime() + durasiMenit * 60 * 1000) : null;
}

export function lewatWaktu(mulaiAt: Date | null, durasiMenit: number): boolean {
  const batas = batasWaktu(mulaiAt, durasiMenit);
  return !!batas && Date.now() > batas.getTime() + TOLERANSI_MS;
}

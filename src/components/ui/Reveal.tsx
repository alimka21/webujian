import React from 'react';
import { motion } from 'motion/react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Jeda dalam detik — dipakai untuk efek berurutan (stagger) pada grid. */
  delay?: number;
  /** Jarak geser awal (px). 0 = hanya fade. */
  y?: number;
}

/**
 * Animasi muncul saat elemen masuk viewport (sekali saja).
 * Pengguna dengan pengaturan "kurangi gerakan" otomatis hanya mendapat
 * fade, karena App dibungkus <MotionConfig reducedMotion="user">.
 */
export function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

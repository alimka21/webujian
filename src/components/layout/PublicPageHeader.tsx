import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb { label: string; to?: string }

interface PublicPageHeaderProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: Crumb[];
  /** Konten tambahan di bawah deskripsi (mis. kotak pencarian). */
  children?: React.ReactNode;
  /** Lebar kontainer — samakan dengan konten halaman. */
  maxWidth?: 'max-w-3xl' | 'max-w-4xl' | 'max-w-6xl' | 'max-w-7xl';
}

/** Header (hero kecil) untuk halaman publik selain landing. */
export default function PublicPageHeader({
  eyebrow, title, description, breadcrumbs, children, maxWidth = 'max-w-6xl',
}: PublicPageHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-primary text-on-primary">
      <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden="true" />
      <div className="absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-primary-container blur-3xl opacity-70" aria-hidden="true" />
      <div className="absolute -bottom-40 left-1/3 w-[22rem] h-[22rem] rounded-full bg-secondary/45 blur-3xl" aria-hidden="true" />

      <div className={`relative ${maxWidth} mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-14 md:pb-20`}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-on-primary/70">
              {breadcrumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                  {c.to ? (
                    <Link to={c.to} className="hover:text-white transition-colors">{c.label}</Link>
                  ) : (
                    <span className="text-white font-medium line-clamp-1" aria-current="page">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && (
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-tertiary-fixed mb-4">
            <span className="w-6 h-px bg-tertiary-fixed" />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] max-w-3xl text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-4 text-base md:text-lg text-on-primary/80 max-w-2xl leading-relaxed">{description}</p>
        )}
        {children}
      </div>
    </header>
  );
}

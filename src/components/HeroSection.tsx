'use client';

import { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SearchBox from '@/components/SearchBox';
import { pickNextHeroBackdrop, type HeroBackdropItem } from '@/services/tmdb';
import { pickMixedTrends, trendKey, type TrendPill } from '@/lib/trends';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
  initialBackdrop: HeroBackdropItem;
  backdrops: HeroBackdropItem[];
  trends?: TrendPill[];
}

export default function HeroSection({
  initialBackdrop,
  backdrops,
  trends = []
}: HeroSectionProps) {
  const [currentBackdrop, setCurrentBackdrop] = useState(initialBackdrop);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const previous = Number(sessionStorage.getItem('home_backdrop'));
        const next = previous === initialBackdrop.id ? pickNextHeroBackdrop(backdrops, previous) : initialBackdrop;
        if (!next) return;
        setCurrentBackdrop(next);
        sessionStorage.setItem('home_backdrop', String(next.id));
      } catch { /* The server already selected a random background. */ }
    }, 0);
    return () => clearTimeout(timer);
  }, [initialBackdrop, backdrops]);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [visibleTrends, setVisibleTrends] = useState(trends.slice(0, 5));

  useEffect(() => {
    const timer = setTimeout(() => {
      let previous: string[] = [];
      try {
        const saved = JSON.parse(sessionStorage.getItem('home_trends') || '[]');
        if (Array.isArray(saved)) previous = saved.filter(item => typeof item === 'string');
      } catch { /* Trends also work when storage is unavailable. */ }
      const selected = pickMixedTrends(trends, previous);
      setVisibleTrends(selected);
      try {
        sessionStorage.setItem('home_trends', JSON.stringify(selected.map(trendKey)));
      } catch { /* Storage is optional. */ }
    }, 0);
    return () => clearTimeout(timer);
  }, [trends]);

  return (
    <section className={styles.heroWrapper} aria-label="Subtitle search portal">
      {/* Background Image Layer */}
      <div className={styles.backdropLayer}>
        {currentBackdrop?.backdropUrl && (
          <Image
            src={currentBackdrop.backdropUrl}
            alt={currentBackdrop.title || 'Movie Backdrop'}
            fill
            preload
            sizes="100vw"
            quality={75}
            className={styles.backdropImage}
            onLoad={() => setImageLoaded(true)}
            style={{
              opacity: imageLoaded ? 1 : 0.7,
            }}
          />
        )}
      </div>

      {/* Fade only the bottom edge into the page background. */}
      <div className={styles.gradientOverlay} />

      {/* Centered Hero Content */}
      <div className={styles.heroContent}>
        <h1 className={styles.heroTitle}>
          Download free movie and TV show subtitles
        </h1>
        <p className={styles.heroSubtitle}>
          Compare languages and releases for your video
        </p>

        {/* Central Search Box */}
        <div className={styles.searchContainer}>
          <Suspense fallback={<div className="spinner" />}>
            <SearchBox />
          </Suspense>
        </div>

        {/* SubDL Trends Row (⚡ Trends: Silo, Reacher, Mutiny...) */}
        {visibleTrends.length > 0 && (
          <div className={styles.trendsRow} aria-label="Trending movies and TV shows">
            <span className={styles.trendsLabel}>⚡ Trends:</span>
            {visibleTrends.map((item) => (
              <Link
                key={trendKey(item)}
                href={`/title/${item.type}/${item.id}`}
                className={styles.trendLink}
              >
                {item.title}
              </Link>
            ))}
          </div>
        )}

        {/* Quick Language Shortcuts */}
        <div className={styles.quickLanguages}>
          <Link href="/subtitles" className={styles.langLink}>All languages</Link>
          <span className={styles.separator}>|</span>
          <Link href="/subtitles/english" className={styles.langLink}>
            English Subtitles
          </Link>
          <span className={styles.separator}>|</span>
          <Link href="/subtitles/arabic" className={styles.langLink}>
            Arabic Subtitles
          </Link>
          <span className={styles.separator}>|</span>
          <Link href="/subtitles/french" className={styles.langLink}>
            French Subtitles
          </Link>
          <span className={styles.separator}>|</span>
          <Link href="/subtitles/spanish" className={styles.langLink}>
            Spanish Subtitles
          </Link>
          <span className={styles.separator}>|</span>
          <Link href="/subtitles/persian" className={styles.langLink}>
            Farsi/Persian Subtitles
          </Link>
        </div>
      </div>

      {/* Subtle Bottom Backdrop Attribution Badge */}
      {currentBackdrop && (
        <Link
          href={`/title/${currentBackdrop.mediaType}/${currentBackdrop.id}`}
          className={styles.backdropBadge}
          title={`View subtitles for ${currentBackdrop.title}`}
        >
          <span>🎬 {currentBackdrop.title} {currentBackdrop.year ? `(${currentBackdrop.year})` : ''}</span>
        </Link>
      )}
    </section>
  );
}

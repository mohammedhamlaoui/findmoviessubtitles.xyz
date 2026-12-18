import { Browse } from './collections';
import { featuredMovies } from '@/lib/featuredMovies';
import Link from 'next/link';
import { Metadata } from 'next';
import MediaCard from '@/components/MediaCard';
import HeroSection from '@/components/HeroSection';
import { getTrendingMedia, getHeroBackdropPool, pickNextHeroBackdrop } from '@/services/tmdb';
import { SITE_CONFIG } from '@/lib/config/site';
import { Suspense } from 'react';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Download Free Movie & TV Subtitles | Find Movies Subtitles' },
  description: 'Find subtitles by movie title or TV episode. Compare languages, release names and hearing-impaired captions before choosing a download.',
  alternates: {
    canonical: '/'
  }
};

export default async function Home() {
  const [trending, backdropPool, trendingMovies, trendingShows] = await Promise.all([
    getTrendingMedia(),
    getHeroBackdropPool(),
    getTrendingMedia('movie'),
    getTrendingMedia('tv'),
  ]);

  const initialBackdrop = pickNextHeroBackdrop(backdropPool);

  // Interleave the top ten of each category so the server-rendered row is mixed too.
  const trendPills = Array.from({ length: 10 }, (_, index) => [trendingMovies[index], trendingShows[index]])
    .flat()
    .filter(item => item !== undefined)
    .map(item => ({
      id: item.id,
      title: item.title || item.name || '',
      type: item.media_type,
    }))
    .filter(item => item.title);

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": SITE_CONFIG.name,
    "url": SITE_CONFIG.url,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${SITE_CONFIG.url}/search?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* SubDL-Style Edge-to-Edge Hero with Random TMDB Backdrop & Gradient */}
      {!initialBackdrop && <h1 className="container">Download free movie and TV show subtitles</h1>}
      {initialBackdrop && (
        <HeroSection
          initialBackdrop={initialBackdrop}
          backdrops={backdropPool}
          trends={trendPills}
        />
      )}

      <div className={`container ${styles.homeWrapper}`}>
        <section className={styles.latestSection} aria-labelledby="featured">
          <div className={styles.sectionHeader}>
            <h2 id="featured">Featured movie subtitles</h2>
            <p>Choose a film to compare languages and releases.</p>
          </div>
          <ul className="titleLinks">
            {featuredMovies.map(([id, title, year]) => (
              <li key={id}><a href={`/title/movie/${id}`}>{title} <span>({year})</span></a></li>
            ))}
          </ul>
          <Link className="browseLink" href="/search?browse=top-rated">Browse top-rated movies and TV shows →</Link>
        </section>

      <section className={styles.latestSection}>
        <h2>Browse subtitles by genre, year or language</h2>
        <Browse />
      </section>
      {trending.length > 0 && <section className={styles.trendingSection}>
        <div className={styles.sectionHeader}>
          <h2>Popular Titles</h2>
          <p>Movies and TV shows trending on TMDB</p>
        </div>

        <div className={styles.mediaGrid}>
          <Suspense fallback={
            <div className="flex-center" style={{ minHeight: '200px', width: '100%' }}>
              <div className="spinner" />
            </div>
          }>
            {(trending || []).map((item) => (
              <MediaCard key={`${item.media_type}-${item.id}`} media={item} />
            ))}
          </Suspense>
        </div>
      </section>}

      {/* SEO Content Section */}
      <section className={styles.seoSection}>
        <div className={styles.seoCard}>
          <h2>Download Subtitles for Movies & TV Shows</h2>
          <p>
            Search by title and check the year to distinguish remakes. For a series, choose the season and episode first.
            Compare the source in your video filename (such as BluRay or WEB-DL) with the subtitle release.
          </p>
          <p>
            If you want sound effects and speaker labels, look for hearing-impaired captions.
            Extract ZIP archives before opening the subtitle file in your player.
          </p>
        </div>

        <div className={styles.faqCard}>
          <h2>Frequently Asked Questions</h2>
          <div className={styles.faqList}>
            <details className={styles.faqItem}>
              <summary>How do I load SRT subtitles in VLC or other players?</summary>
              <div className={styles.faqAnswer}>
                <p>Simply download the <code>.srt</code> file for your language. For most media players like VLC or MPC-HC, you can drag and drop the subtitle file directly onto the playing video, or rename the subtitle file to match the video file name exactly and keep them in the same folder.</p>
              </div>
            </details>
            <details className={styles.faqItem}>
              <summary>What is a Full Season subtitle pack?</summary>
              <div className={styles.faqAnswer}>
                <p>A Full Season pack is a compressed ZIP archive containing subtitle files for all episodes of a specific TV series season. This is perfect for binge-watching your favorite shows without downloading files episode-by-episode.</p>
              </div>
            </details>
            <details className={styles.faqItem}>
              <summary>Why are my subtitles out of sync?</summary>
              <div className={styles.faqAnswer}>
                <p>For a constant delay, adjust the subtitle offset in your player. If the delay grows over time, check the video cut and frame rate against the release notes.</p>
              </div>
            </details>
          </div>
        </div>
      </section>

      </div>
    </>
  );
}

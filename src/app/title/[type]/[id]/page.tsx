import { cache } from 'react';
import { getCatalog } from '@/app/subtitles/catalog';
import { shelves } from '@/app/collections';
import { languages as supportedLanguages } from '@/lib/discovery';
import { featuredMovies } from '@/lib/featuredMovies';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMediaDetails, getSeasonDetails, getPosterUrl } from '@/services/tmdb';
import { fetchUnifiedSubtitles } from '@/services/subtitles';
import { SITE_CONFIG } from '@/lib/config/site';
import TitleDetailsClient from './TitleDetailsClient';
import styles from './page.module.css';

interface Episode {
  episode_number: number;
  name: string;
  overview: string;
}

interface TitlePageProps {
  params: Promise<{ type: 'movie' | 'tv'; id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const loadInventory = cache(async (tmdbId: number, type: 'movie' | 'tv', season?: number, languagesStr?: string) =>
  fetchUnifiedSubtitles({ tmdbId, type, season, episode: type === 'tv' ? 1 : undefined, languagesStr })
    .catch(() => ({ subtitles: [], incomplete: true })));

export async function generateMetadata({ params, searchParams }: TitlePageProps): Promise<Metadata> {
  const { type, id } = await params;
  const parsedId = parseInt(id, 10);
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(parsedId) || (type !== 'movie' && type !== 'tv')) {
    return {};
  }

  const details = await getMediaDetails(parsedId, type);
  if (!details) {
    return {
      title: `Title Not Found`,
      description: 'The requested movie or TV show could not be found.',
    };
  }

  const title = type === 'tv' ? details.name || details.title : details.title;
  const dateStr = type === 'tv' ? details.first_air_date : details.release_date;
  const year = dateStr ? new Date(dateStr).getFullYear().toString() : '';
  const label = year ? `${title} (${year})` : title;
  const pageTitle = `${label} Subtitles`;
  const pageDescription = type === 'tv'
    ? `Find ${label} subtitles by season and episode. Compare languages, episode files and full season packs.`
    : `Find subtitles for ${label}. Compare release names, languages and hearing-impaired captions to match your copy of the film.`;
  const posterUrl = getPosterUrl(details.poster_path, 'w500');

  const { languages } = await searchParams;
  const results = type === 'movie' && (!languages || languages === 'all')
    ? await loadInventory(parsedId, type, undefined, undefined) : null;
  const empty = results && !results.incomplete && !results.subtitles.length;
  return {
    robots: empty ? { index: false, follow: true } : undefined,
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: `/title/${type}/${id}`,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: `/title/${type}/${id}`,
      images: [
        {
          url: details.poster_path ? posterUrl : '/brand/fs-og-image.png',
          width: details.poster_path ? 500 : 1200,
          height: details.poster_path ? 750 : 630,
          alt: `${title} Poster`,
        },
      ],
      type: type === 'tv' ? 'video.tv_show' : 'video.movie',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [details.poster_path ? posterUrl : '/brand/fs-og-image.png'],
    },
  };
}

export default async function Page({ params, searchParams }: TitlePageProps) {
  const { type, id } = await params;
  const { languages = '' } = await searchParams;
  const parsedId = parseInt(id, 10);
  
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(parsedId) || (type !== 'movie' && type !== 'tv')) {
    notFound();
  }

  const details = await getMediaDetails(parsedId, type);
  if (!details) {
    notFound();
  }

  const title = type === 'tv' ? details.name || details.title : details.title;
  const posterUrl = getPosterUrl(details.poster_path, 'w500');
  const firstSeason = type === 'tv'
    ? details.seasons?.find(s => s.season_number > 0)?.season_number ?? details.seasons?.[0]?.season_number ?? 1
    : undefined;
  const [seasonData, inventory] = await Promise.all([
    firstSeason !== undefined ? getSeasonDetails(parsedId, firstSeason) : null,
    loadInventory(parsedId, type, firstSeason,
      typeof languages === 'string' && languages && languages !== 'all' ? languages : undefined),
  ]);
  const initialEpisodes: Episode[] = seasonData?.episodes || [];
  const tracks = type === 'movie' ? (await getCatalog()).tracks.filter(t => t.id === parsedId) : [];
  const matches = type === 'movie' ? (await shelves()).filter(s =>
    s.items.some(item => item.href === '/title/movie/' + parsedId)) : [];
  const releases = new Set(inventory.subtitles.map(row => row.release_name).filter(Boolean));
  const { recommendations, ...clientDetails } = details;
  const related = (recommendations?.results ?? [])
    .filter(item => item.id !== parsedId && item.media_type === type && (item.title || item.name))
    .slice(0, 6)
    .map(item => ({ id: item.id, name: item.title || item.name, year: (item.release_date || item.first_air_date)?.slice(0, 4) }));
  const suggestions = related.length ? related : featuredMovies
    .filter(([movieId]) => type !== 'movie' || movieId !== parsedId)
    .slice(0, 6).map(([id, name, year]) => ({ id, name, year }));

  // Schema.org JSON-LD structures
  const breadcrumbListSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': `${SITE_CONFIG.url}/`
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': type === 'movie' ? 'Movies' : 'TV Shows',
        'item': `${SITE_CONFIG.url}/search?browse=top-rated&type=${type}`
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': title,
        'item': `${SITE_CONFIG.url}/title/${type}/${id}`
      }
    ]
  };

  const mainSchema = type === 'movie' ? {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    'name': title,
    'description': details.overview,
    'image': details.poster_path ? posterUrl : undefined,
    'datePublished': details.release_date,
    'genre': details.genres?.map(g => g.name) || [],
  } : {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    'name': title,
    'description': details.overview,
    'image': details.poster_path ? posterUrl : undefined,
    'datePublished': details.first_air_date,
    'genre': details.genres?.map(g => g.name) || [],
    'numberOfSeasons': details.number_of_seasons,
    'numberOfEpisodes': details.number_of_episodes
  };

  return (
    <>
      {/* Schema.org Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbListSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(mainSchema).replace(/</g, '\\u003c') }}
      />

      <div className="container" style={{ paddingTop: '24px' }}>
        {/* Semantic Breadcrumbs navigation */}
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/" className={styles.breadcrumbLink}>
            Home
          </Link>
          <span className={styles.breadcrumbSeparator}>/</span>
          <Link href={`/search?browse=top-rated&type=${type}`} className={styles.breadcrumbLink}>
            {type === 'movie' ? 'Movies' : 'TV Shows'}
          </Link>
          <span className={styles.breadcrumbSeparator}>/</span>
          <span className={styles.breadcrumbCurrent}>{title}</span>
        </nav>
      </div>

      <TitleDetailsClient
        key={`${type}-${id}-${languages}`}
        id={parsedId}
        type={type}
        details={clientDetails}
        initialEpisodes={initialEpisodes}
        initialSubtitles={inventory.subtitles}
        initialIncomplete={inventory.incomplete}
        initialLanguage={typeof languages === 'string' ? languages : undefined}
      />

      {type === 'movie' && <section className="container discovery">
        <h2>Matching subtitles for {title}</h2>
        {releases.size > 0 && <p>{inventory.incomplete ? 'Partial results · ' : ''}{releases.size} distinct release names in these results · {new Set(inventory.subtitles.map(row => row.language)).size} languages · {inventory.subtitles.filter(row => row.hi).length} tracks marked H.I.</p>}
        <p>Match the year {details.release_date?.slice(0,4)} and video source first. A different cut can fall out of sync after a scene change.</p>
        <nav className="discoveryNav">
          <Link href="/tools/subtitle-file-matcher">Compare filenames</Link>
          <Link href="/tools/subtitle-sync">Adjust timing</Link>
          <Link href="/guides/sdh-vs-forced-subtitles">Choose a caption type</Link>
          {tracks.map(t => <Link prefetch={false} key={t.path} href={t.path}>{t.name} releases</Link>)}
          {matches.map(s => <Link prefetch={false} key={s.path} href={s.path}>{s.title}</Link>)}
        </nav>
      </section>}
      <nav className="container discoveryNav" aria-label="Subtitle collections">
        <Link prefetch={false} href="/subtitles">Browse by language</Link>
        <Link prefetch={false} href="/tools">Free subtitle tools</Link>
        <Link prefetch={false} href="/report">Report a subtitle issue</Link>
        {supportedLanguages.filter(([, name]) => inventory.subtitles.some(row => row.language === name)).map(([slug, name]) =>
          <Link prefetch={false} key={slug} href={`/subtitles/${slug}`}>{name} subtitles</Link>)}
        {type === 'tv' && details.seasons?.filter(s => s.season_number > 0 && s.episode_count > 0).map(s =>
          <Link prefetch={false} key={s.id} href={`/title/tv/${id}/season/${s.season_number}/episode/1`}>Season {s.season_number} premiere</Link>)}
      </nav>
      <nav className={`container ${styles.seoTextBlock}`} aria-labelledby="more-titles">
        <h2 id="more-titles">{related.length ? (type === 'movie' ? 'Related movies' : 'Related TV shows') : 'More movie subtitles'}</h2>
        <ul className="titleLinks">
          {suggestions.map(item => (
            <li key={item.id}>
              <Link prefetch={false} href={`/title/${related.length ? type : 'movie'}/${item.id}`}>
                {item.name} {item.year && <span>({item.year})</span>}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/search?q=popular" className="browseLink">Browse popular movies and TV shows →</Link>
      </nav>
    </>
  );
}

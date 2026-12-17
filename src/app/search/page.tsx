import type { Metadata } from 'next';
import { Suspense } from 'react';
import SearchResultsClient from './SearchResultsClient';
import { getBrowseMedia, searchMedia } from '@/services/tmdb';
import { getBrowseMode } from '@/lib/catalog';

interface SearchPageProps {
  searchParams: Promise<{ q?: string; browse?: string; type?: string; year?: string; languages?: string }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q = '', browse, type, year } = await searchParams;
  const mode = getBrowseMode(q, browse, type);
  const category = type === 'movie' ? 'Movies' : type === 'tv' ? 'TV Shows' : 'Movies & TV Shows';
  const filtered = year && year !== 'all';
  const query = !mode && q.trim();
  const canonical = mode === 'top-rated'
    ? `/search?browse=top-rated${category === 'Movies & TV Shows' ? '' : `&type=${type}`}`
    : mode === 'popular' ? '/search?q=popular' : '/search';
  const title = mode === 'top-rated' ? `Top Rated ${category} Subtitles`
    : mode === 'popular' ? 'Popular Movie & TV Subtitles'
    : query ? `Subtitle results for "${query}"` : 'Search Movie & TV Subtitles';
  const description = mode
    ? `Browse ${mode === 'popular' ? 'popular' : 'top-rated'} ${category.toLowerCase()} and find subtitles in your language.`
    : 'Search for movie and TV subtitles by title and release year.';
  return {
    title,
    description,
    robots: { index: !query && !filtered, follow: true },
    alternates: { canonical: query ? `/search?q=${encodeURIComponent(query)}` : canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: ['/brand/fs-og-image.png'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/fs-og-image.png'] },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = '', browse, type = 'all', year = 'all' } = await searchParams;
  const browseMode = getBrowseMode(q, browse, type);
  const catalog = browseMode ? await getBrowseMedia(browseMode) : null;
  const results = catalog ? catalog.results : q.trim() ? await searchMedia(q) : [];
  const mediaType = type === 'movie' || type === 'tv' ? type : 'all';

  return (
    <Suspense fallback={
      <div className="container flex-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    }>
      <SearchResultsClient
        initialResults={results}
        key={`${browseMode || 'search'}-${q}-${mediaType}-${year}`}
        query={browseMode ? '' : q}
        browseMode={browseMode}
        isDemo={catalog?.isDemo ?? false}
        initialType={mediaType}
        initialYear={year}
      />
    </Suspense>
  );
}

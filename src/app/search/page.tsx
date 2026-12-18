import type { Metadata } from 'next';
import { cache, Suspense } from 'react';
import SearchResultsClient from './SearchResultsClient';
import { getBrowseMedia, searchMedia } from '@/services/tmdb';
import { getBrowseMode, catalogPage, catalogPath } from '@/lib/catalog';

const loadCatalog = cache(getBrowseMedia);

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function filters(params: Awaited<SearchPageProps['searchParams']>) {
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  return { filter: first(params.filter), page: catalogPage(first(params.page)), q: first(params.q), browse: first(params.browse), type: first(params.type),
    year: first(params.year), languages: first(params.languages) };
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { filter, page, q = '', browse, type, year, languages } = filters(await searchParams);
  const mode = getBrowseMode(q, browse, type);
  const catalog = mode ? await loadCatalog(mode, page) : null;
  const category = type === 'movie' ? 'Movie' : type === 'tv' ? 'TV Show' : 'Movie & TV Show';
  const filtered = filter || (year && year !== 'all') || (languages && languages !== 'all');
  const query = !mode && q.trim();
  const canonical = mode ? catalogPath(mode, page, type) : '/search';
  const heading = mode === 'top-rated' ? `Top Rated ${category} Subtitles`
    : mode === 'popular' ? 'Popular Movie & TV Subtitles'
    : query ? `Subtitle results for "${query}"` : 'Search Movie & TV Subtitles';
  const title = mode && page > 1 ? `${heading} – Page ${page}` : heading;
  const description = mode
    ? `Browse ${mode === 'popular' ? 'popular' : 'top-rated'} ${category.toLowerCase()} titles and find subtitles in your language.`
    : 'Search for movie and TV subtitles by title and release year.';
  return {
    title,
    description,
    robots: { index: Boolean(catalog && !catalog.isDemo && !filtered && !query), follow: true },
    alternates: { canonical: query ? `/search?q=${encodeURIComponent(query)}` : canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: ['/brand/fs-og-image.png'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/fs-og-image.png'] },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { filter, languages, page, q = '', browse, type = 'all', year = 'all' } = filters(await searchParams);
  const browseMode = getBrowseMode(q, browse, type);
  const catalog = browseMode ? await loadCatalog(browseMode, page) : null;
  const results = catalog ? catalog.results : q.trim() ? await searchMedia(q) : [];
  const selected = browseMode === 'popular' ? filter : type;
  const mediaType = selected === 'movie' || selected === 'tv' ? selected : 'all';

  return (
    <Suspense fallback={
      <div className="container flex-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    }>
      <SearchResultsClient
        page={page}
        language={languages}
        initialResults={results}
        key={`${page}-${browseMode || 'search'}-${q}-${mediaType}-${year}`}
        query={browseMode ? '' : q}
        browseMode={browseMode}
        isDemo={catalog?.isDemo ?? false}
        initialType={mediaType}
        initialYear={year}
      />
    </Suspense>
  );
}

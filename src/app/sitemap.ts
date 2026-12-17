import { MetadataRoute } from 'next';
import { 
  getPopularMovies, 
  getPopularTVShows, 
  getTopRatedMovies, 
  getTopRatedTVShows,
} from '@/services/tmdb';
import { SITE_CONFIG } from '@/lib/config/site';

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = new Set([
    '/', '/search', '/search?q=popular', '/search?browse=top-rated',
    '/search?browse=top-rated&type=movie', '/search?browse=top-rated&type=tv',
  ]);
  const sources = [getPopularMovies, getPopularTVShows, getTopRatedMovies, getTopRatedTVShows];
  const pages = await Promise.allSettled(
    sources.flatMap(source => Array.from({ length: 5 }, (_, i) => source(i + 1)))
  );
  for (const page of pages) {
    if (page.status === 'rejected') continue;
    for (const { id, media_type } of page.value) {
      if (Number.isSafeInteger(id) && id > 0 && (media_type === 'movie' || media_type === 'tv')) {
        paths.add(`/title/${media_type}/${id}`);
      }
    }
  }
  // Next 16 inserts loc values verbatim into XML.
  return Array.from(paths, path => ({ url: SITE_CONFIG.url + path.replaceAll('&', '&amp;') }));
}

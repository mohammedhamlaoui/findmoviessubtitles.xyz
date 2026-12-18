import { tools } from './tools/catalog';
import { guides } from './guides/topics';
import { collections, checkedEpisodes } from './subtitles/catalog';
import { episodePath } from '@/lib/discovery';
import { catalogPages, catalogPath } from '@/lib/catalog';
import { featuredMovies } from '@/lib/featuredMovies';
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
    '/', '/tools', ...tools.map(tool => `/tools/${tool.slug}`),
    '/guides', ...guides.map(item => `/guides/${item.slug}`),
    '/subtitles', ...collections.filter(item => item.films.length >= 3).map(item => item.path),
    ...checkedEpisodes.map(([id, season, episode]) => episodePath(id, season, episode)),
    ...checkedEpisodes.map(([id]) => `/title/tv/${id}`),
    ...featuredMovies.map(([id]) => `/title/movie/${id}`),
    ...catalogPages.flatMap(page => [
      catalogPath('popular', page), catalogPath('top-rated', page),
      catalogPath('top-rated', page, 'movie'), catalogPath('top-rated', page, 'tv'),
    ]),
  ]);
  const sources = [getPopularMovies, getPopularTVShows, getTopRatedMovies, getTopRatedTVShows];
  const pages = await Promise.allSettled(
    sources.flatMap(source => catalogPages.map(page => source(page)))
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

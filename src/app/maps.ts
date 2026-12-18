import { shelves } from './collections';
import { tools } from './tools/catalog';
import { guides } from './guides/topics';
import { getCatalog } from './subtitles/catalog';
import { episodePath } from '@/lib/discovery';
import { catalogPages, catalogPath } from '@/lib/catalog';
import { featuredMovies } from '@/lib/featuredMovies';
import { trust } from '@/lib/trust';
import {
  getPopularMovies,
  getPopularTVShows,
  getTopRatedMovies,
  getTopRatedTVShows,
} from '@/services/tmdb';
import { SITE_CONFIG } from '@/lib/config/site';

export const groups = ['pages', 'movies', 'series', 'episodes', 'languages', 'tools', 'guides'] as const;
type Group = typeof groups[number];
const xml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function documentXml(tag: 'urlset' | 'sitemapindex', rows: string[]) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<${tag} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</${tag}>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

export function sitemapIndex() {
  return documentXml('sitemapindex', groups.map(key =>
    `<sitemap><loc>${SITE_CONFIG.url}/sitemap-${key}.xml</loc></sitemap>`));
}

export async function renderMap(group: Group) {
  const paths = new Map<string, string | undefined>();
  const add = (path: string, modified?: string) => paths.set(path, modified);
  if (group === 'pages') {
    add('/');
    for (const shelf of await shelves()) add(shelf.path);
    trust.forEach(item => add('/' + item.slug));
    for (const page of catalogPages) {
      add(catalogPath('popular', page));
      for (const type of [undefined, 'movie', 'tv']) add(catalogPath('top-rated', page, type));
    }
  } else if (group === 'guides' || group === 'tools') {
    add('/' + group);
    for (const item of group === 'guides' ? guides : tools) add('/' + group + '/' + item.slug);
  } else {
    const { inventory, collections, checkedEpisodes, tracks } = await getCatalog();
    if (group === 'languages') {
      add('/subtitles');
      for (const track of tracks) add(track.path, inventory.changes['movie/' + track.id]);
      for (const item of collections) {
        if (item.films.length >= 3) add(item.path, inventory.changes['language/' + item.name]);
      }
    } else if (group === 'episodes') {
      for (const [id, season, episode] of checkedEpisodes)
        add(episodePath(id, season, episode), inventory.changes[`tv/${id}/${season}/${episode}`]);
    } else {
      const type = group === 'movies' ? 'movie' : 'tv';
      const sources = type === 'movie' ? [getPopularMovies, getTopRatedMovies] : [getPopularTVShows, getTopRatedTVShows];
      const pages = await Promise.allSettled(sources.flatMap(source => catalogPages.map(page => source(page))));
      const blocked = new Set(inventory.empty);
      const include = (id: number) => {
        const key = type + '/' + id;
        if (Number.isSafeInteger(id) && id > 0 && !blocked.has(key)) add('/title/' + key, inventory.changes[key]);
      };
      for (const key of inventory.archive) if (key.startsWith(type + '/')) include(Number(key.split('/')[1]));
      if (type === 'movie') featuredMovies.forEach(([id]) => include(id));
      else checkedEpisodes.forEach(([id]) => include(id));
      for (const page of pages) if (page.status === 'fulfilled') page.value.forEach(item => include(item.id));
    }
  }
  return documentXml('urlset', [...paths].map(([path, date]) => {
    const modified = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `<lastmod>${date}</lastmod>` : '';
    return `<url><loc>${xml(SITE_CONFIG.url + path)}</loc>${modified}</url>`;
  }));
}

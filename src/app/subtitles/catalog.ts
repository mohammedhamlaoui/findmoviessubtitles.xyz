import { cache } from 'react';
import { languages } from '@/lib/discovery';
import { featuredMovies } from '@/lib/featuredMovies';
import seed from '@/lib/subtitleInventory.json';

type Inventory = {
  checked: string;
  movies: Record<string, string[]>;
  episodes: number[][];
  archive: string[];
  extra: Record<string, [string, number]>;
  changes: Record<string, string>;
  checks: Record<string, string>;
  empty: string[];
  series?: Record<string, string>;
};

async function readInventory(): Promise<Inventory> {
  if (process.env.VERCEL_ENV === 'production') {
    try {
      const response = await fetch('https://raw.githubusercontent.com/mohammedhamlaoui/findmoviessubtitles.xyz/catalog-data/inventory.json',
        { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500) });
      if (response.ok) {
        const data: Inventory = await response.json();
        if (data.checked && data.changes && data.checks && Array.isArray(data.empty) &&
          data.archive.every(path => /^(movie|tv)\/[1-9]\d*$/.test(path)) &&
          data.episodes.every(row => row.length === 3 && row.every(n => Number.isSafeInteger(n) && n > 0)) &&
          Object.values(data.movies).every(Array.isArray) && data.extra) return data;
      }
    } catch { console.warn('Using bundled subtitle inventory'); }
  }
  return seed as unknown as Inventory;
}

export const getCatalog = cache(async () => {
  const inventory = await readInventory();
  const films: (readonly [number, string, number])[] = [...featuredMovies];
  for (const [id, [title, year]] of Object.entries(inventory.extra)) {
    if (Number.isSafeInteger(Number(id)) && !films.some(f => f[0] === Number(id))) films.push([Number(id), title, year]);
  }
  const collections = languages.map(([slug, name, tip]) => ({
    slug, name, tip, path: `/subtitles/${slug}`,
    films: films.filter(([id]) => inventory.movies[id]?.includes(name)),
  }));
  return { inventory, collections, checkedEpisodes: inventory.episodes };
});

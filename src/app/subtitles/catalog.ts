import { languages } from '@/lib/discovery';
import { featuredMovies } from '@/lib/featuredMovies';
import inventory from '@/lib/subtitleInventory.json';

const movies: Record<string, string[]> = inventory.movies;
export const collections = languages.map(([slug, name, tip]) => ({
  slug, name, tip, path: `/subtitles/${slug}`,
  films: featuredMovies.filter(([id]) => movies[id]?.includes(name)),
})).filter(collection => collection.films.length > 0);

export const checkedEpisodes: number[][] = inventory.episodes;

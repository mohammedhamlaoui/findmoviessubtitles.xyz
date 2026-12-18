import Link from 'next/link';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getCatalog } from './subtitles/catalog';
import seedGenres from '@/lib/movieGenres.json';
import { episodeCode, episodePath } from '@/lib/discovery';

type Entry = { href: string; label: string; detail: string };
type Shelf = { path: string; title: string; intro: string; items: Entry[] };
export const shelves = cache(async () => {
  const { inventory: db, films } = await getCatalog();
  const genres: Record<string, string[]> = { ...seedGenres, ...db.genres };
  const available = films.filter(([id]) => db.movies[id]?.length && !db.empty.includes('movie/' + id));
  const entries = (rows: typeof films) => rows.map(([id, title, year]) => ({
    href: '/title/movie/' + id, label: title + ' (' + year + ')', detail: db.movies[id].join(' · ')
  }));
  const result: Shelf[] = [];
  function add(path: string, title: string, intro: string, items: Entry[]) {
    if (items.length >= 3) result.push({ path, title, intro, items });
  }
  add('/movie-subtitles', 'Movie subtitles by title', 'Browse films alphabetically. The languages below were found during our last complete checks. Open a film to compare releases.', entries([...available].sort((a,b) => a[1].localeCompare(b[1]))));
  add('/tv-subtitles', 'TV episode subtitles', 'Choose the exact episode before comparing release names. These listings exclude full season packs.', db.episodes.map(([id,s,e]) => ({
    href: episodePath(id,s,e), label: db.series?.[id] || (id === 1396 ? 'Breaking Bad' : 'Series ' + id), detail: episodeCode(s,e)
  })));
  add('/latest-subtitles', 'Latest movie releases with subtitles', 'Browse by film release year, newest first. Check the edition and source on each title before choosing a file.', entries([...available].sort((a,b) => b[2]-a[2]).slice(0,12)));
  for (const year of Array.from(new Set(available.map(f => f[2]))).sort((a,b)=>b-a)) {
    add('/movies/' + year, year + ' movie subtitles', 'Looking for a remake? Match the original release year ' + year + ' and compare the runtime with your edition.', entries(available.filter(f => f[2] === year)));
  }
  for (const name of Array.from(new Set(available.flatMap(([id]) => genres[id] || []))).sort()) {
    if (!/^[a-zA-Z ]+$/.test(name)) continue;
    add('/genres/' + name.toLowerCase().replaceAll(' ', '-'), name + ' movie subtitles', 'Find ' + name.toLowerCase() + ' films with available translations. Look for H.I. captions if you want sound effects and speaker labels.', entries(available.filter(([id]) => genres[id]?.includes(name))));
  }
  return result;
});

export async function Browse({ current }: { current?: string }) {
  const all = await shelves();
  return <nav className="discoveryNav" aria-label="Browse subtitle collections">
    {all.filter(s => s.path !== current).map(s => <Link key={s.path} prefetch={false} href={s.path}>{s.title.replace(' movie subtitles','')}</Link>)}
    <Link href="/subtitles">By language</Link><Link href="/guides">Playback guides</Link>
  </nav>;
}

async function find(path: string) {
  return (await shelves()).find(s => s.path === path) ?? notFound();
}
export async function meta(path: string) {
  const s = await find(path);
  return { title: s.title, description: s.intro, alternates: { canonical: path } };
}
export async function Collection({ path }: { path: string }) {
  const s = await find(path);
  return <article className="container discovery">
    <nav><Link href="/">Home</Link> / {s.title}</nav>
    <h1>{s.title}</h1><p>{s.intro}</p>
    <ul className="titleLinks">{s.items.map(item => <li key={item.href}>
      <Link prefetch={false} href={item.href}>{item.label}<br/><span>{item.detail}</span></Link>
    </li>)}</ul>
    <h2>Explore more subtitles</h2><Browse current={path}/>
    <Link href="/tools/subtitle-file-matcher">Check a release against your video filename →</Link>
  </article>;
}

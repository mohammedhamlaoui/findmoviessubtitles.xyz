import Link from 'next/link';
import { getCatalog } from './catalog';
import { episodeCode, episodePath } from '@/lib/discovery';

export const metadata = {
  title: 'Browse Movie Subtitles by Language',
  description: 'Explore movie subtitle collections by language and browse individual TV episodes.',
  alternates: { canonical: '/subtitles' },
  openGraph: { title: 'Browse subtitles by language', url: '/subtitles', type: 'website' },
};

export const revalidate = 3600;

export default async function Subtitles() {
  const { collections, checkedEpisodes, inventory } = await getCatalog();
  return <article className="container discovery">
    <nav><Link prefetch={false} href="/">Home</Link> / Subtitles</nav>
    <h1>Movie subtitles by language</h1>
    <p>Choose a language to see films with matching releases in our featured collection.</p>
    <ul className="titleLinks">
      {collections.filter(item => item.films.length).map(({ path, name, films }) => <li key={path}>
        <Link prefetch={false} href={path}>{name} subtitles <span>· {films.length} films</span></Link>
      </li>)}
    </ul>
    <h2>TV episode subtitles</h2>
    {[...new Set(checkedEpisodes.map(([id]) => id))].map(id => (
      <section key={id}>
        <Link prefetch={false} href={'/title/tv/' + id}>{inventory.series?.[id] || 'Breaking Bad'} · All seasons</Link>
        <nav className="discoveryNav" aria-label="Featured episodes">
          {checkedEpisodes.filter(([series]) => id === series).map(([, season, episode]) =>
            <Link prefetch={false} key={episodePath(id, season, episode)} href={episodePath(id, season, episode)}>{episodeCode(season, episode)}</Link>)}
        </nav>
      </section>
    ))}
    <Link prefetch={false} href="/search?browse=top-rated&type=tv">Browse TV shows →</Link>
  </article>;
}

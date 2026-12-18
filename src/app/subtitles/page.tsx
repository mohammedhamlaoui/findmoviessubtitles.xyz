import Link from 'next/link';
import { collections, checkedEpisodes } from './catalog';
import { episodeCode, episodePath } from '@/lib/discovery';

export const metadata = {
  title: 'Browse Movie Subtitles by Language',
  description: 'Explore movie subtitle collections by language and browse individual TV episodes.',
  alternates: { canonical: '/subtitles' },
  openGraph: { title: 'Browse subtitles by language', url: '/subtitles', type: 'website' },
};

export default function Subtitles() {
  return <article className="container discovery">
    <nav><Link prefetch={false} href="/">Home</Link> / Subtitles</nav>
    <h1>Movie subtitles by language</h1>
    <p>Choose a language to see films with matching releases in our featured collection.</p>
    <ul className="titleLinks">
      {collections.map(({ path, name, films }) => <li key={path}>
        <Link prefetch={false} href={path}>{name} subtitles <span>· {films.length} films</span></Link>
      </li>)}
    </ul>
    <h2>TV episode subtitles</h2>
    <Link prefetch={false} href="/title/tv/1396">Breaking Bad · All seasons</Link>
    <nav className="discoveryNav" aria-label="Featured episodes">
      {checkedEpisodes.map(([id, season, episode]) =>
        <Link prefetch={false} key={episodePath(id, season, episode)} href={episodePath(id, season, episode)}>{episodeCode(season, episode)}</Link>)}
      <Link prefetch={false} href="/search?browse=top-rated&type=tv">Browse TV shows →</Link>
    </nav>
  </article>;
}

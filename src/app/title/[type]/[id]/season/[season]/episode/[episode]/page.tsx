import Link from 'next/link';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import SubtitleList from '@/components/SubtitleList';
import { getMediaDetails, getSeasonDetails } from '@/services/tmdb';
import { fetchUnifiedSubtitles } from '@/services/subtitles';
import { SITE_CONFIG } from '@/lib/config/site';
import { episodeCode, episodePath, matchesEpisode, validNumbers } from '@/lib/discovery';

type Params = { type: string; id: string; season: string; episode: string };
type Props = { params: Promise<Params> };
type Episode = { episode_number: number; name: string; overview?: string; air_date?: string };

const load = cache(async (type: string, rawId: string, rawSeason: string, rawEpisode: string) => {
  if (type !== 'tv' || !validNumbers(rawId, rawSeason, rawEpisode)) notFound();
  const [id, season, episode] = [rawId, rawSeason, rawEpisode].map(Number);
  const show = await getMediaDetails(id, 'tv');
  if (!show || !show.seasons?.some(s => s.season_number === season)) notFound();
  const data = await getSeasonDetails(id, season);
  if (!Array.isArray(data?.episodes)) throw new Error('Season catalog unavailable');
  const episodes: Episode[] = data.episodes;
  const index = episodes.findIndex(ep => ep.episode_number === episode);
  if (index < 0) notFound();
  const current = episodes[index];
  const name = show.name || show.title;
  const label = `${name} ${episodeCode(season, episode)}`;
  const path = episodePath(id, season, episode);
  const result = await fetchUnifiedSubtitles({ tmdbId: id, type, season, episode });
  const rows = result.subtitles.filter(row => !row.fullSeason &&
    (row.season == null || row.season === season) && (row.episode == null || row.episode === episode) &&
    matchesEpisode(row.release_name, season, episode));
  return { id, season, episode, name, label, path, current, rows, incomplete: result.incomplete,
    previous: episodes[index - 1], next: episodes[index + 1] };
});

function resolveEpisode({ type, id, season, episode }: Params) {
  return load(type, id, season, episode);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { label, current, path, rows, season, episode } = await resolveEpisode(await params);
  const title = `${label} Subtitles – ${current.name}`;
  const description = `Compare subtitles for ${label}, “${current.name}” (season ${season}, episode ${episode}). Filter by language, release and caption type.`;
  return { title, description, alternates: { canonical: path }, robots: { index: rows.length > 0, follow: true },
    openGraph: { title, description, url: path, type: 'video.episode', images: ['/brand/fs-og-image.png'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/fs-og-image.png'] } };
}

export default async function EpisodePage({ params }: Props) {
  const { id, season, episode, name, label, path, current, rows, incomplete, previous, next } = await resolveEpisode(await params);
  const series = `/title/tv/${id}`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'TVEpisode', name: current.name,
    episodeNumber: episode, datePublished: current.air_date || undefined, url: SITE_CONFIG.url + path,
    partOfSeason: { '@type': 'TVSeason', seasonNumber: season },
    partOfSeries: { '@type': 'TVSeries', name, url: SITE_CONFIG.url + series },
  };
  return <article className="container discovery">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <nav aria-label="Breadcrumb"><Link prefetch={false} href="/">Home</Link> / <Link prefetch={false} href={series}>{name}</Link> / Season {season}</nav>
    <h1>{label} Subtitles</h1>
    <h2>{current.name}</h2>
    {current.overview && <p>{current.overview}</p>}
    <nav className="discoveryNav" aria-label="Episode navigation">
      {previous && <Link prefetch={false} rel="prev" href={episodePath(id, season, previous.episode_number)}>← {episodeCode(season, previous.episode_number)}</Link>}
      <Link prefetch={false} href={series}>All seasons</Link>
      {next && <Link prefetch={false} rel="next" href={episodePath(id, season, next.episode_number)}>{episodeCode(season, next.episode_number)} →</Link>}
    </nav>
    {incomplete && <p role="status">Some sources are unavailable. Results may be incomplete.</p>}
    <SubtitleList key={path} mediaTitle={label} subtitles={rows} />
    <Link prefetch={false} className="browseLink" href="/subtitles">Browse subtitles by language →</Link>
    <Link href="/report" className="browseLink">Report an episode mismatch →</Link>
  </article>;
}

import Link from 'next/link';
import { guides } from './topics';

export const metadata = {
  title: 'Subtitle guides for movies and TV shows',
  description: 'Choose a subtitle release, load SRT files, fix timing and resolve Arabic text problems.',
  alternates: { canonical: '/guides' },
  openGraph: { title: 'Subtitle guides', url: '/guides' },
};

export default function Guides() {
  return <article className="container discovery">
    <nav><Link href="/">Home</Link> / Guides</nav>
    <h1>Subtitle guides</h1>
    {guides.map(item => <section key={item.slug}>
      <h2><Link className="browseLink" href={`/guides/${item.slug}`}>{item.title} →</Link></h2>
      <p>{item.intro}</p>
    </section>)}
  </article>;
}

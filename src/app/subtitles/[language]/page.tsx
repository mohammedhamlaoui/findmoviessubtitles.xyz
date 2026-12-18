import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/config/site';
import inventory from '@/lib/subtitleInventory.json';
import { collections } from '../catalog';

type Props = { params: Promise<{ language: string }> };
function collection(language: string) {
  return collections.find(item => item.slug === language) ?? notFound();
}

export function generateStaticParams() {
  return collections.map(({ slug }) => ({ language: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, path, films } = collection((await params).language);
  const title = `${name} Movie Subtitles`;
  const description = `Find ${name} subtitles for ${films.slice(0, 3).map(film => film[1]).join(', ')} and more. Compare releases and hearing-impaired captions.`;
  return { title, description, alternates: { canonical: path }, robots: { index: films.length >= 3, follow: true },
    openGraph: { title, description, type: 'website', url: path, images: ['/brand/fs-og-image.png'] },
    twitter: { title, description, card: 'summary_large_image', images: ['/brand/fs-og-image.png'] } };
}

export default async function LanguagePage({ params }: Props) {
  const { name, path, slug, films, tip } = collection((await params).language);
  const items = films.map(([id, title, year]) => ({ title, year, href: `/title/movie/${id}?languages=${slug}` }));
  const schema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${name} Movie Subtitles`,
    url: SITE_CONFIG.url + path, mainEntity: { '@type': 'ItemList', numberOfItems: items.length,
      itemListElement: items.map(({ title, year, href }, i) => ({
        '@type': 'ListItem', position: i + 1, name: `${title} (${year})`, url: SITE_CONFIG.url + href,
      })),
    },
  };
  return <article className="container discovery">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <nav><Link prefetch={false} href="/">Home</Link> / <Link prefetch={false} href="/subtitles">Languages</Link> / {name}</nav>
    <h1>{name} movie subtitles</h1>
    <p>{tip}</p>
    <h2>{items.length} featured films</h2>
    <p>Checked on {inventory.checked}. Choose a movie to view current {name} releases.</p>
    <ul className="titleLinks">
      {items.map(({ title, year, href }) => <li key={href}><Link prefetch={false} href={href}>{title} <span>({year})</span></Link></li>)}
    </ul>
    <nav className="discoveryNav" aria-label="Other subtitle languages">
      {collections.filter(item => item.slug !== slug).map(item => <Link prefetch={false} key={item.path} href={item.path}>{item.name}</Link>)}
    </nav>
  </article>;
}

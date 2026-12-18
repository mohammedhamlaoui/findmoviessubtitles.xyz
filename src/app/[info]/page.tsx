import Link from 'next/link';
import { notFound } from 'next/navigation';
import { contact, trust } from '@/lib/trust';
import { SITE_CONFIG } from '@/lib/config/site';

type Props = { params: Promise<{ info: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => trust.map(({ slug }) => ({ info: slug }));
function findPage(info: string) {
  return trust.find(page => page.slug === info) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const page = findPage((await params).info);
  const title = page.title;
  const description = page.sections[0][1].split('. ')[0].replace(/\.$/, '') + '.';
  const url = '/' + page.slug;
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website' as const }, twitter: { title, description } };
}
export default async function Info({ params }: Props) {
  const page = findPage((await params).info);
  const schema = { '@context': 'https://schema.org',
    '@type': page.slug === 'about' ? 'AboutPage' : page.slug === 'contact' ? 'ContactPage' : 'WebPage',
    name: page.title, url: SITE_CONFIG.url + '/' + page.slug };
  return <article className="container discovery">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <nav><Link href="/">Home</Link> / {page.title}</nav>
    <h1>{page.title}</h1>
    {page.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
    {page.subject && <p>Email <a style={{ textDecoration: 'underline' }}
      href={'mailto:' + contact + '?subject=' + encodeURIComponent(page.subject)}>{contact}</a></p>}
    {page.slug === 'sources' && <nav className="discoveryNav">
      <a href="https://www.themoviedb.org/">TMDB</a><a href="https://subdl.com/">SubDL</a>
      <a href="https://subsource.net/">SubSource</a><a href="https://www.opensubtitles.com/">OpenSubtitles</a>
    </nav>}
    <Link href={page.href} className="browseLink">{page.link} →</Link>
  </article>;
}

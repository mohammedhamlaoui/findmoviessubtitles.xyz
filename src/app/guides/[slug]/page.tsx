import { tools } from '@/app/tools/catalog';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides } from '../topics';
import { SITE_CONFIG } from '@/lib/config/site';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
function topic(slug: string) {
  return guides.find(item => item.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { title, intro: description, slug } = topic((await params).slug);
  const url = `/guides/${slug}`;
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, type: 'article' as const, url },
    twitter: { title, description } };
}
export default async function Guide({ params }: Props) {
  const item = topic((await params).slug);
  const schema = { '@context': 'https://schema.org', '@type': 'Article', headline: item.title,
    description: item.intro, url: `${SITE_CONFIG.url}/guides/${item.slug}` };
  return <article className="container discovery">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <nav><Link href="/">Home</Link> / <Link href="/guides">Subtitle guides</Link></nav>
    <h1>{item.title}</h1>
    <p>{item.intro}</p>
    {item.steps.map(([heading, body], i) => <section key={heading}>
      <h2>{i + 1}. {heading}</h2><p>{body}</p>
    </section>)}
    <Link href={item.href} className="browseLink">{item.link} →</Link>
    {tools.filter(tool => tool.guide === item.slug).map(tool =>
      <Link className="browseLink" key={tool.slug} href={'/tools/' + tool.slug}>Open {tool.name} →</Link>)}
  </article>;
}

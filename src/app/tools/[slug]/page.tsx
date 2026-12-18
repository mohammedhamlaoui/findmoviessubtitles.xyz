import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/config/site';
import { guides } from '@/app/guides/topics';
import { tools } from '../catalog';
import Workbench from '../Workbench';
import s from '../tools.module.css';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => tools.map(({ slug }) => ({ slug }));
function lookup(slug: string) {
  return tools.find(tool => tool.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { name, description, slug } = lookup((await params).slug);
  const title = 'Free ' + name;
  const url = '/tools/' + slug;
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website' as const, images: ['/brand/fs-og-image.png'] },
    twitter: { title, description, card: 'summary_large_image' as const, images: ['/brand/fs-og-image.png'] } };
}

export default async function ToolPage({ params }: Props) {
  const tool = lookup((await params).slug);
  const schema = {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: tool.name,
    description: tool.description, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any',
    url: SITE_CONFIG.url + '/tools/' + tool.slug, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  };
  return <article className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <Link href="/tools">← All subtitle tools</Link>
    <h1>{tool.name}</h1>
    <p>{tool.description}</p>
    <nav className={s.tabs} aria-label="Subtitle tools">
      {tools.map(item => <Link key={item.slug} href={'/tools/' + item.slug}
        aria-current={tool.slug === item.slug ? 'page' : undefined}>{item.short}</Link>)}
    </nav>
    <Workbench key={tool.slug} slug={tool.slug} />
    <aside><p>{tool.tip}</p><Link href={'/guides/' + tool.guide}>{guides.find(g => g.slug === tool.guide)?.title} →</Link></aside>
  </article>;
}

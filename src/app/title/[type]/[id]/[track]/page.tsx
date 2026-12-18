import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalog } from '@/app/subtitles/catalog';

export const revalidate = 3600;
type Props = { params: Promise<{ type: string; id: string; track: string }> };
async function lookup({ params }: Props) {
  const { type, id, track } = await params;
  return (await getCatalog()).tracks.find(t => t.path === '/title/' + type + '/' + id + '/' + track) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const t = await lookup(props);
  return { title: t.title + ' (' + t.year + ') ' + t.name + ' subtitles',
    description: 'Compare ' + t.name + ' releases for ' + t.title + ' (' + t.year + ') and match your video source before downloading.',
    alternates: { canonical: t.path } };
}
export default async function Track(props: Props) {
  const t = await lookup(props);
  const movie = '/title/movie/' + t.id;
  return <article className="container discovery">
    <nav><Link href={'/subtitles/' + t.slug}>{t.name} subtitles</Link> / <Link href={movie}>{t.title}</Link></nav>
    <h1>{t.title} ({t.year}) {t.name} subtitles</h1>
    <p>{t.tip} Compare the source and edition with your filename. These examples come from the last complete check and availability can change.</p>
    <Link href={movie + '?languages=' + t.slug} className="browseLink">View current {t.name} downloads →</Link>
    <h2>Release names to compare</h2>
    <ol style={{overflowWrap:'anywhere',lineHeight:1.9,paddingInlineStart:24}}>{t.names.map(name => <li key={name}>{name}</li>)}</ol>
    <Link href="/tools/subtitle-file-matcher">Compare video and subtitle filenames →</Link>
  </article>;
}

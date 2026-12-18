import Link from 'next/link';
import { tools } from './catalog';
import s from './tools.module.css';

export const metadata = {
  title: 'Free Subtitle Tools',
  description: 'Sync SRT subtitles, create WebVTT tracks, repair text encoding and match subtitle files in your browser.',
  alternates: { canonical: '/tools' },
  openGraph: { title: 'Free subtitle tools', url: '/tools' },
};

export default function Tools() {
  return <article className={s.wrap}>
    <Link href="/">← Find Movies Subtitles</Link>
    <h1>Free subtitle tools</h1>
    <p>Work directly in your browser. Your files stay on your device.</p>
    <div className={s.directory}>
      {tools.map(tool => <Link key={tool.slug} href={'/tools/' + tool.slug}>
        <span aria-hidden>{tool.icon}</span>
        <div><h2>{tool.name}</h2><p>{tool.description}</p></div>
        <b aria-hidden>→</b>
      </Link>)}
    </div>
  </article>;
}

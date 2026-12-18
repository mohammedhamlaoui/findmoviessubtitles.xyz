import { trust } from '@/lib/trust';
import Link from 'next/link';
import styles from './Footer.module.css';
import { SITE_CONFIG } from '@/lib/config/site';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerContainer}`}>
        <div className={styles.left}>
          <p className={styles.brand}>{SITE_CONFIG.domain}</p>
          <nav aria-label="Subtitle resources">
            <Link href="/subtitles" className={styles.link}>Languages</Link> · <Link href="/guides" className={styles.link}>Subtitle guides</Link> · <Link href="/tools" className={styles.link}>Free tools</Link>
          </nav>
          <p className={styles.copy}>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.domain}. All rights reserved.
          </p>
        </div>
        <div className={styles.right}>
          <p className={styles.credits}>
            Powered by{' '}
            <a href="https://subdl.com" target="_blank" rel="noopener noreferrer" className={styles.link}>
              SubDL
            </a>
            ,{' '}
            <a href="https://subsource.net" target="_blank" rel="noopener noreferrer" className={styles.link}>
              SubSource
            </a>
            , <a href="https://www.opensubtitles.com/" className={styles.link}>OpenSubtitles</a> and{' '}
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className={styles.link}>
              TMDB
            </a>.
          </p>
        </div>
      </div>
      <nav className={`container ${styles.trust}`} aria-label="Site information">
        {trust.map(page => <Link prefetch={false} key={page.slug} href={'/' + page.slug}>{page.title}</Link>)}
      </nav>
    </footer>
  );
}

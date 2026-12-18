import { Collection, meta } from '../collections';

export const revalidate = 3600;
export async function generateMetadata() {
  return meta('/movie-subtitles');
}
export default async function Page() {
  return <Collection path={'/movie-subtitles'} />;
}

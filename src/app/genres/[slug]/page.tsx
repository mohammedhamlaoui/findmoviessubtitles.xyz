import { Collection, meta } from '../../collections';

export const revalidate = 3600;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return meta('/genres/' + (await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Collection path={'/genres/' + (await params).slug} />;
}

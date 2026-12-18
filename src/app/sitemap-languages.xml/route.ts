import { renderMap } from '../maps';

export const dynamic = 'force-static';
export const revalidate = 3600;
export function GET() { return renderMap('languages'); }

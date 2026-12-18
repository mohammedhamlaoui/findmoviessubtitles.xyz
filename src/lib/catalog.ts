export type BrowseMode = 'top-rated' | 'popular';

export function getBrowseMode(query: string, browse?: string, type?: string): BrowseMode | undefined {
  if (browse === 'top-rated') return 'top-rated';
  // Keep old navigation bookmarks working without searching for the word "popular".
  if (query.trim().toLowerCase() === 'popular') {
    return type === 'movie' || type === 'tv' ? 'top-rated' : 'popular';
  }
  return undefined;
}

export const catalogPages = [1, 2, 3, 4, 5] as const;

export function catalogPage(value?: string) {
  return catalogPages.find(page => String(page) === value) ?? 1;
}

export function catalogPath(mode: BrowseMode, page: number, type?: string) {
  const section = mode === 'popular' ? 'q=popular'
    : 'browse=top-rated' + (type === 'movie' || type === 'tv' ? `&type=${type}` : '');
  return `/search?${section}${page > 1 ? `&page=${page}` : ''}`;
}

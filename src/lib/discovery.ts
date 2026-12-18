export const languages = [
  ['english', 'English', 'For dialogue plus music and sound cues, look for the H.I. label.'],
  ['arabic', 'Arabic', 'If Arabic letters appear disconnected, try a player with right-to-left shaping and an Arabic font.'],
  ['french', 'French', 'Check the release notes for Canadian or European French and match the film cut.'],
  ['spanish', 'Spanish', 'Check the release notes for Latin American or European Spanish.'],
  ['hindi', 'Hindi', 'Use a font with Devanagari support if your player shows boxes in place of letters.'],
  ['persian', 'Farsi/Persian', 'Choose a font that supports Persian letters and right-to-left text.'],
] as const;

export function episodeCode(season: number, episode: number) {
  return `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
}

export function episodePath(id: number, season: number, episode: number) {
  return `/title/tv/${id}/season/${season}/episode/${episode}`;
}

export function validNumbers(...parts: string[]) {
  return parts.every(value => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)));
}

export function matchesEpisode(release: string, season: number, episode: number) {
  const tags = [...release.matchAll(/(?:s(?:eason)?[ ._-]*(\d+)[ ._-]*e(?:p(?:isode)?)?[ ._-]*(\d+)|(\d{1,2})x(\d{1,3})(?!\d))/gi)];
  return tags.length > 0 && tags.every(tag =>
    Number(tag[1] ?? tag[3]) === season && Number(tag[2] ?? tag[4]) === episode);
}

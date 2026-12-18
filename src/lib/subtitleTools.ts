export function decode(bytes: Uint8Array, encoding: string) {
  if (encoding === 'auto') {
    encoding = bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le'
      : bytes[0] === 254 && bytes[1] === 255 ? 'utf-16be' : 'utf-8';
  }
  let text: string;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    throw Error('Cannot read this encoding. Select the original character set and check the preview.');
  }
  if (!text.trim() || text.includes('\0')) throw Error('Choose a non-empty text subtitle or change the source encoding.');
  return text;
}

function clock(value: string) {
  const [hours, minutes, seconds, ms] = value.split(/[:,.]/).map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + ms;
}

function stamp(ms: number, vtt: boolean) {
  const parts = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60];
  return parts.map(n => String(n).padStart(2, '0')).join(':') + (vtt ? '.' : ',') + String(ms % 1000).padStart(3, '0');
}

export function transform(input: string, seconds: number, vtt: boolean) {
  if (!Number.isFinite(seconds) || Math.abs(seconds) > 86400) throw Error('Enter a delay within 24 hours.');
  const offset = Math.round(seconds * 1000);
  const blocks = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim().split(/\n(?:[ \t]*\n)+/);
  const output: string[] = [];
  let dropped = 0;
  for (const [i, block] of blocks.entries()) {
    const lines = block.split('\n');
    if (/^\d+$/.test(lines[0].trim())) lines.shift();
    const m = lines.shift()?.trim().match(/^(\d{1,6}:[0-5]\d:[0-5]\d[,.]\d{3})\s*-->\s*(\d{1,6}:[0-5]\d:[0-5]\d[,.]\d{3})$/);
    if (!m || !lines.join('').trim() || lines.some(l => l.includes('-->'))) {
      throw Error('Check SRT block ' + (i + 1) + '. Use a time range, text and a blank line between captions.');
    }
    const start = clock(m[1]) + offset;
    const end = clock(m[2]) + offset;
    if (end <= start) throw Error('End time must follow the start in block ' + (i + 1) + '.');
    if (end <= 0) { dropped++; continue; }
    const range = stamp(Math.max(0, start), vtt) + ' --> ' + stamp(end, vtt);
    const body = lines.join('\n');
    output.push((vtt ? '' : (output.length + 1) + '\n') + range + '\n' +
      (vtt ? body.replace(/<\/?font\b[^>]*>/gi, '').replace(/<(?!\/?[ibu]>)/gi, '&lt;') : body));
  }
  if (!output.length) throw Error('All captions end before zero. Reduce the shift.');
  return { text: (vtt ? 'WEBVTT\n\n' : '') + output.join('\n\n') + '\n', count: output.length, dropped };
}

function info(filename: string) {
  const name = filename.toLowerCase().replace(/\.(mkv|avi|mp4|mov|webm|srt|vtt|ass|ssa|m4v|ts)$/i, '');
  const episode = name.match(/s(\d{1,3})[ ._-]*ep?(\d{1,4})|(?:^|[\s._-])(\d{1,2})x(\d{1,3})(?!\d)/);
  const year = name.match(/(?:^|\D)((?:19|20)\d{2})(?!\d)/)?.[1];
  const source = name.match(/blu[ .-]?ray|b[dr]rip|web[ .-]?(?:dl|rip)|hdtv|dvd(?:rip)?/)?.[0].replace(/[ .-]/g, '');
  const resolution = name.match(/(?:2160|1080|720|480)p/)?.[0];
  const clean = (episode ? name.slice(0, episode.index) : name)
    .split(/(?:^|[ ._-])(?:2160p|1080p|720p|480p|bluray|web|hdtv|brrip|x26[45]|dvdrip|[12]\d{3}(?!\d))/)[0];
  const words: string[] = clean.match(/[\p{L}\p{N}]+/gu) || [];
  return { words, year, source, resolution,
    episode: episode ? Number(episode[1] ?? episode[3]) + '/' + Number(episode[2] ?? episode[4]) : '' };
}

export function rankFiles(video: string, files: string[]) {
  const target = info(video);
  return files.map((name, index) => {
    const sub = info(name);
    const reasons: string[] = [];
    let points = 0;
    let conflict = false;
    for (const key of ['episode', 'year', 'source', 'resolution'] as const) {
      if (!target[key] || !sub[key]) continue;
      const same = target[key] === sub[key];
      reasons.push(key + (same ? ' matches' : ' differs'));
      if (!same && (key === 'episode' || key === 'year')) conflict = true;
      points += same ? (key === 'episode' ? 8 : 2) : -2;
    }
    const title = target.words.length > 0 && target.words.every(w => sub.words.includes(w));
    if (title) { points += 10; reasons.unshift('title matches'); }
    else if (target.words.length && sub.words.length) { conflict = true; reasons.unshift('check title'); }
    if (target.episode && !sub.episode) reasons.push('episode unknown');
    const strong = title && target.episode === sub.episode && !conflict && !reasons.includes('source differs');
    return { name, index, reasons, status: conflict ? 'Mismatch' : strong ? 'Likely match' : 'Review',
      score: conflict ? -100 : points + (strong ? 20 : 0) };
  }).sort((a,b) => b.score - a.score);
}

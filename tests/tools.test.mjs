import test from 'node:test';
import assert from 'node:assert/strict';
import { transform, rankFiles, decode } from '../src/lib/subtitleTools.ts';

const srt = '1\r\n00:00:00,250 --> 00:00:01,000\r\nمرحبا\r\nWorld\r\n\r\n2\r\n00:59:59,999 --> 01:00:02,123\r\n<i>Bye</i>';
test('sync carries milliseconds and preserves multiline Unicode', () => {
  const shifted = transform(srt, .001, false);
  assert.match(shifted.text, /01:00:00,000 --> 01:00:02,124/);
  assert.match(shifted.text, /مرحبا\nWorld/);
  assert.equal(shifted.count, 2);
});
test('earlier captions clamp or drop and reindex', () => {
  assert.match(transform(srt, -.5, false).text, /00:00:00,000 --> 00:00:00,500/);
  const out = transform(srt, -1, false);
  assert.equal(out.dropped, 1);
  assert.ok(out.text.startsWith('1\n00:59:58,999'));
  assert.throws(() => transform(srt,-4000,false));
});
test('VTT uses dots, a header, and blank lines', () => {
  assert.equal(transform(srt,0,true).text, 'WEBVTT\n\n00:00:00.250 --> 00:00:01.000\nمرحبا\nWorld\n\n00:59:59.999 --> 01:00:02.123\n<i>Bye</i>\n');
});
test('rejects broken cues instead of exporting partial content', () => {
  for (const bad of ['', srt + '\n\nbroken', srt.replace('01,000','00,001'), srt.replace('59:59','65:59')])
    assert.throws(() => transform(bad,0,true));
});
test('Arabic legacy, UTF-8 and UTF-16 BOM decoding', () => {
  const arabic = Uint8Array.of(0xe3,0xd1,0xcd,0xc8,0xc7);
  assert.equal(decode(arabic,'windows-1256'),'مرحبا');
  assert.throws(() => decode(arabic,'auto'));
  assert.equal(decode(new TextEncoder().encode('أهلا'),'auto'),'أهلا');
  assert.equal(decode(Uint8Array.of(255,254,65,0),'auto'),'A');
});
test('rank same episode and source ahead of conflicting files', () => {
  const result = rankFiles('Harbor.S01E03.1080p.WEB-DL.mkv',['Harbor.S01E04.srt','Harbor.S1E3.BluRay.srt','Harbor.1x03.1080p.WEB-DL.en.srt']);
  assert.deepEqual(result.map(x => x.index),[2,1,0]);
  assert.equal(result[2].status,'Mismatch');
  assert.equal(rankFiles('Film.2025.mp4',['Film.2023.srt'])[0].status,'Mismatch');
});

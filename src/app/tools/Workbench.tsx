'use client';

import { useState, useRef, useMemo } from 'react';
import { decode, transform, rankFiles } from '@/lib/subtitleTools';
import type { Tool } from './catalog';
import s from './tools.module.css';

const sample = '1\n00:00:02,450 --> 00:00:04,700\nDid you hear that?\n\n2\n00:00:06,000 --> 00:00:08,100\nJust the wind.\n';
const formats = {
  auto: 'Auto (UTF-8 or UTF-16 BOM)', 'utf-8': 'UTF-8', 'windows-1256': 'Arabic · Windows-1256',
  'iso-8859-6': 'Arabic · ISO-8859-6', 'windows-1252': 'Western · Windows-1252',
  'windows-1250': 'Central Europe · Windows-1250', 'windows-1251': 'Cyrillic · Windows-1251',
  'windows-1253': 'Greek · Windows-1253', 'windows-1254': 'Turkish · Windows-1254',
  'windows-1255': 'Hebrew · Windows-1255', 'utf-16le': 'UTF-16 LE', 'utf-16be': 'UTF-16 BE',
  'shift_jis': 'Japanese · Shift JIS', gb18030: 'Chinese · GB18030', 'euc-kr': 'Korean · EUC-KR',
};

function download(data: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(data);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export default function Workbench({ slug }: { slug: Tool['slug'] }) {
  const match = slug === 'subtitle-file-matcher';
  const sync = slug === 'subtitle-sync';
  const fix = slug === 'subtitle-encoding-fixer';
  const vtt = slug === 'srt-to-vtt';
  const [video, setVideo] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [bytes, setBytes] = useState<Uint8Array>();
  const [encoding, setEncoding] = useState('auto');
  const [delay, setDelay] = useState('1.000');
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const accept = match || fix ? '.srt,.vtt,.ass,.ssa' : '.srt';
  const base = video.trim().split(/[\\/]/).pop()?.replace(/\.(mp4|mov|avi|mkv|webm|m4v|ts)$/i, '') || '';
  const ranked = useMemo(() => rankFiles(video, files.map(file => file.name)), [files, video]);

  async function select(list: File[]) {
    const current = ++request.current;
    setError(''); setFiles([]); setBytes(undefined); setBusy(false);
    if (!list.length) return;
    if (!match && list.length > 1) return setError('Select one subtitle file at a time.');
    if (list.some(f => !accept.split(',').some(ext => f.name.toLowerCase().endsWith(ext))))
      return setError('Choose subtitle files ending in ' + accept.replaceAll(',', ', ') + '. Extract ZIP files first.');
    if (match) { setFiles(list); return; }
    if (list[0].size > 5 * 1024 * 1024) return setError('Select a subtitle smaller than 5 MB.');
    setBusy(true);
    try {
      const data = await list[0].arrayBuffer();
      if (current === request.current) { setBytes(new Uint8Array(data)); setFiles(list); }
    } catch { if (current === request.current) setError('Could not read the file. Choose it again.'); }
    finally { if (current === request.current) setBusy(false); }
  }

  const result = useMemo<{ text: string; error?: string; count: number; dropped: number } | undefined>(() => {
    if (!bytes) return;
    try {
      const text = decode(bytes, encoding);
      if (fix) return { text, count: 0, dropped: 0 };
      if (sync && (!delay.trim() || Number(delay) < 0)) throw Error('Enter a positive duration or zero.');
      return transform(text, sync ? direction * Number(delay) : 0, vtt);
    } catch (e) { return { error: (e as Error).message, text: '', count: 0, dropped: 0 }; }
  }, [bytes, encoding, delay, direction, sync, fix, vtt]);
  const name = files[0]?.name || '';
  const out = name.replace(/\.[^.]+$/, vtt ? '.vtt' : fix ? '.utf8$&' : '.synced.srt');
  return <section className={s.panel} aria-label="File workspace">
    {match && <div className={s.row}>
      <label className={s.grow}>Video filename
        <input value={video} onChange={e => setVideo(e.target.value)} placeholder="Harbor.S01E03.1080p.WEB-DL.mkv" />
      </label>
      <label className={s.file}>Choose video<input type="file" accept="video/*,.mkv" onChange={e => {
        if (e.target.files?.[0]) setVideo(e.target.files[0].name);
        e.target.value = '';
      }} /></label>
    </div>}
    <label className={s.drop} onDragOver={e => e.preventDefault()} onDrop={e => {
      e.preventDefault(); select(Array.from(e.dataTransfer.files));
    }}>
      <input type="file" aria-label="Choose subtitles" multiple={match} accept={accept}
        onChange={e => { select(Array.from(e.target.files || [])); e.target.value = ''; }} />
      <span className={s.upload}>↑</span>
      <strong>{busy ? 'Reading…' : files.length ? match ? files.length + ' subtitles selected' : name : match ? 'Choose subtitle files' : 'Choose a subtitle file'}</strong>
      <span>or drop {match ? 'files' : 'a file'} here · {accept.replaceAll(',', ' / ')}{!match && ' · 5 MB max'}</span>
    </label>
    <div className={s.actions}>
      <small>Private · Files stay on this device</small>
      <button onClick={() => {
        if (files.length) { select([]); return; }
        if (match) setVideo('Harbor.S01E03.1080p.WEB-DL.mkv');
        select(match ? ['Harbor.S01E04.srt','Harbor.S01E03.1080p.WEB-DL.en.srt','Harbor.S01E03.BluRay.srt'].map(n =>
          new File([sample], n)) : [new File([fix ? new Uint8Array([...new TextEncoder().encode('1\n00:00:02,450 --> 00:00:04,700\n'), 0xe3,0xd1,0xcd,0xc8,0xc7]) : sample], 'Harbor.srt')]);
        setEncoding(fix ? 'windows-1256' : 'auto');
      }}>{files.length ? 'Clear files' : 'Try a sample'}</button>
    </div>
    {!match && <div className={s.row}>
      {sync && <>
        <label>Direction<select value={direction} onChange={e => setDirection(Number(e.target.value))}>
          <option value={1}>Later (+)</option><option value={-1}>Earlier (−)</option>
        </select></label>
        <label>Seconds<input type="number" step="0.001" min="0" max="86400" value={delay} onChange={e => setDelay(e.target.value)} /></label>
      </>}
      <label className={s.grow}>Original encoding<select value={encoding} onChange={e => setEncoding(e.target.value)}>
        {Object.entries(formats).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
      </select></label>
    </div>}
    {(error || result?.error) && <p role="alert">{error || result?.error}</p>}
    {result?.text && <div>
      <div className={s.actions}><strong>Output preview</strong><small>{fix ? 'UTF-8' : result.count + ' captions'}</small></div>
      {!!result.dropped && <p role="status">{result.dropped} captions ending before zero were removed.</p>}
      <pre dir="auto">{result.text.slice(0, 3000)}</pre>
      <button className={s.primary} onClick={() => download(new Blob([result.text], {type:'text/plain;charset=utf-8'}), out)}>Download {out}</button>
    </div>}
    {match && files.length > 0 && (!base ? <p>Enter the video filename to compare releases.</p> :
      ranked.map(item => <div key={item.index} className={s.match}>
        <strong>{item.name}</strong>
        <p>{item.status} · {item.reasons.join(', ') || 'No shared release details'}</p>
        <button onClick={() => download(files[item.index], base + item.name.slice(item.name.lastIndexOf('.')))}>Save renamed copy</button>
      </div>))}
  </section>;
}

"""Incrementally refresh public metadata. No provider credentials or file downloads."""
import datetime
import json
import re
import subprocess
import time
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / 'src/lib/subtitleInventory.json'
BASE = 'https://www.findmoviesubtitles.com/api/'
TODAY = datetime.datetime.now(datetime.timezone.utc).date().isoformat()


def fetch(path):
    raw = subprocess.check_output(['curl', '-fsS', '--max-time', '35', BASE + path])
    return json.loads(raw)


def update(db, key, rows):
    """Use only complete provider responses. Track content changes separately from checks."""
    kind, raw_id, *numbers = key.split('/')
    ident = int(raw_id)
    if kind == 'movie':
        labels = sorted({row['language'] for row in rows if row['language'] in
                         ('English', 'French', 'Arabic', 'Spanish', 'Hindi', 'Farsi/Persian')})
        previous = db['movies'].get(raw_id, [])
        if set(labels) != set(previous):
            db['changes'][key] = TODAY
            for label in set(labels) ^ set(previous):
                db['changes']['language/' + label] = TODAY
        # Publish only short release labels, never provider download links.
        releases = {}
        for label in labels:
            names = sorted({row['release_name'].strip() for row in rows
                            if row['language'] == label and isinstance(row.get('release_name'), str)
                            and 4 <= len(row['release_name'].strip()) <= 150
                            and '://' not in row['release_name']})
            if len(names) >= 3:
                releases[label] = names[:12]
        prior = db.setdefault('releases', {}).get(raw_id, {})
        if prior != releases:
            db['changes'][key] = TODAY
        db['releases'][raw_id] = releases
        db['movies'][raw_id] = labels
        if rows and key in db['empty']:
            db['empty'].remove(key)
        if not rows and key not in db['empty']:
            db['empty'].append(key)
    else:
        season, episode = map(int, numbers)
        item = [ident, season, episode]
        def matches(row):
            tags = re.findall(r'(?i)s(?:eason)?[ ._-]*(\d+)[ ._-]*e(?:p(?:isode)?)?[ ._-]*(\d+)', row['release_name'])
            return (not row['fullSeason'] and row.get('episode') in (episode, None)
                    and row.get('season') in (season, None) and tags
                    and all((int(s), int(e)) == (season, episode) for s, e in tags))
        found = any(matches(row) for row in rows)
        if found != (item in db['episodes']):
            db['changes'][key] = TODAY
            if found:
                db['episodes'].append(item)
            else:
                db['episodes'].remove(item)
    db.setdefault('checks', {})[key] = TODAY


def refresh(db):
    trending = fetch('trending')['results']
    for film in trending:
        if film.get('media_type') in ('movie', 'tv') and isinstance(film.get('id'), int):
            key = f"{film['media_type']}/{film['id']}"
            if key not in db['archive']:
                db['archive'].append(key)
    checks = db.setdefault('checks', {})
    attempts = db.setdefault('attempts', {})
    series = db.setdefault('series', {'1396': 'Breaking Bad'})
    for show in trending:
        if show.get('media_type') == 'tv' and show.get('name'):
            series[str(show['id'])] = show['name']
    pool = sorted((k for k in db['archive'] if k.startswith('movie/')),
                  key=lambda k: attempts.get(k, checks.get(k, db['checked'] if k.split('/')[1] in db['movies'] else '')))
    # Reserve slots for both existing collections and newly discovered titles.
    known = sorted(('movie/' + i for i in db['movies']), key=lambda k: attempts.get(k, checks.get(k, db['checked'])))
    fresh = ['movie/' + str(f['id']) for f in trending if f.get('media_type') == 'movie'
             and str(f['id']) not in db['movies']]
    episodes = [f'tv/1396/1/{n}' for n in range(1, 8)] + [f'tv/{i}/1/1' for i in series if i != '1396']
    episodes.sort(key=lambda k: attempts.get(k, checks.get(k, '')))
    genres = db.setdefault('genres', {})
    # Refresh a rotating series, including premieres beyond the first season.
    schedule = db.setdefault('seasonChecks', {})
    if series:
        show_id = min(series, key=lambda i: schedule.get(i, ''))
        schedule[show_id] = TODAY
        try:
            show = fetch('details?type=tv&id=' + show_id)['details']
            aired = [s for s in show.get('seasons', []) if s['season_number'] > 0
                     and s.get('air_date') and s['air_date'] <= TODAY]
            if aired:
                number = max(s['season_number'] for s in aired)
                season = fetch(f'details/season?tvId={show_id}&seasonNumber={number}')
                candidates = [f"tv/{show_id}/{number}/{ep['episode_number']}" for ep in season['episodes']
                              if ep.get('air_date') and ep['air_date'] <= TODAY and ep['episode_number'] > 0]
                candidates.sort(key=lambda k: attempts.get(k, ''), reverse=False)
                episodes = candidates[:2] + episodes
        except (KeyError, ValueError, subprocess.CalledProcessError):
            print('Season discovery unavailable for', show_id)
    unseen = [k for k in pool if k.split('/')[1] not in db['movies']]
    batch = list(dict.fromkeys(fresh[:2] + known[:6] + unseen[:8] + episodes[:5]))
    success = 0
    for key in batch:
        kind, ident, *numbers = key.split('/')
        attempts[key] = TODAY
        try:
            if numbers == ['1', '1'] and [int(ident), 1, 1] not in db['episodes'] and ident != '1396':
                season = fetch(f'details/season?tvId={ident}&seasonNumber=1')
                if not any(ep['episode_number'] == 1 for ep in season['episodes']):
                    continue
            if kind == 'movie' and ident not in genres:
                film = fetch('details?type=movie&id=' + ident)['details']
                year = (film.get('release_date') or '')[:4]
                if not year.isdigit() or not film.get('title'):
                    continue
                genres[ident] = [g['name'] for g in film.get('genres', [])]
                db['extra'][ident] = [film['title'], int(year)]
            query = f'subtitles?type={kind}&id={ident}'
            if numbers:
                query += f'&season={numbers[0]}&episode={numbers[1]}'
            result = fetch(query)
            if result.get('incomplete') is not False:
                print('Keeping previous results for', key)
                continue
            update(db, key, result['subtitles'])
            success += 1
        except (subprocess.CalledProcessError, KeyError, ValueError):
            print('Lookup failed for', key)
        finally:
            time.sleep(8)
    if not success:
        raise RuntimeError('No complete responses. Snapshot unchanged.')
    db['refreshed'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
    return db


if __name__ == '__main__':
    inventory = refresh(json.loads(OUTPUT.read_text(encoding='utf8')))
    OUTPUT.write_text(json.dumps(inventory, ensure_ascii=False, indent=2) + '\n', encoding='utf8')

"""Refresh public catalog evidence without replacing good data on provider errors."""
import datetime
import json
from pathlib import Path
import re
import subprocess
import time

root = Path(__file__).resolve().parents[1]
output = root / 'src/lib/subtitleInventory.json'
movies = re.findall(r"^  \[(\d+),", (root / 'src/lib/featuredMovies.ts').read_text(encoding='utf8'), re.M)
episodes = [(1396, 1, n) for n in range(1, 8)]


def lookup(query):
    url = 'https://www.findmoviesubtitles.com/api/subtitles?' + query
    for wait in (0, 65):
        time.sleep(wait)
        result = json.loads(subprocess.check_output(['curl', '-fsS', '--max-time', '35', url]))
        if result.get('incomplete') is False or ('type=tv' in query and result.get('subtitles')):
            time.sleep(3)
            return result['subtitles']
    raise RuntimeError('Incomplete provider results. Existing snapshot preserved.')


def check_episodes():
    checked = []
    for show, season, episode in episodes:
        rows = lookup(f'id={show}&type=tv&season={season}&episode={episode}')
        pattern = rf'(?i)S0*{season}E0*{episode}(?!\d)'
        if any(not row['fullSeason'] and re.search(pattern, row['release_name']) for row in rows):
            checked.append([show, season, episode])
        elif not rows:
            raise RuntimeError('No episode inventory. Recheck before refreshing.')
    return checked


if __name__ == '__main__':
    data = {}
    for movie in movies:
        rows = lookup(f'id={movie}&type=movie')
        data[movie] = sorted({row['language'] for row in rows if row['language'] != 'Unknown'})
    snapshot = dict(checked=str(datetime.date.today()), movies=data, episodes=check_episodes())
    output.write_text(json.dumps(snapshot, indent=2) + '\n', encoding='utf8')

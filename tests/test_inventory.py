import runpy
import unittest
from pathlib import Path
from unittest.mock import patch

script = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'scripts/refresh-subtitles.py'))
update = script['update']


class InventoryTest(unittest.TestCase):
    def setUp(self):
        self.db = dict(checked='2026-01-01', movies={'1': ['Arabic']}, episodes=[],
                       archive=['movie/1'], extra={}, changes={}, empty=[], checks={})

    def test_change_dates(self):
        update(self.db, 'movie/1', [{'language': 'Arabic'}])
        self.assertEqual(self.db['changes'], {})
        update(self.db, 'movie/1', [{'language': 'French'}])
        self.assertEqual(set(self.db['changes']), {'movie/1', 'language/Arabic', 'language/French'})

    def test_empty_and_recovery(self):
        update(self.db, 'movie/1', [])
        self.assertEqual(self.db['empty'], ['movie/1'])
        update(self.db, 'movie/1', [{'language': 'Arabic'}])
        self.assertFalse(self.db['empty'])

    def test_release_threshold_and_cleanup(self):
        rows = [dict(language='Arabic', release_name=name) for name in
                ['Film.WEB', 'Film.WEB', 'https://example.com', 'Film.HD']]
        update(self.db, 'movie/1', rows)
        self.assertEqual(self.db['releases']['1'], {})
        update(self.db, 'movie/1', rows + [dict(language='Arabic', release_name='Film.BluRay')])
        self.assertEqual(len(self.db['releases']['1']['Arabic']), 3)
        update(self.db, 'movie/1', [])
        self.assertFalse(self.db['releases']['1'])

    def test_season_discovery(self):
        def fake(path):
            if path == 'trending':
                return {'results': []}
            if path.startswith('details?type=tv'):
                return {'details': {'seasons': [{'season_number': 2, 'air_date': '2020-01-01'}]}}
            if path.startswith('details/season'):
                return {'episodes': [{'episode_number': 1, 'air_date': '2020-02-01'},
                                     {'episode_number': 2, 'air_date': '2999-01-01'}]}
            if path.endswith('season=2&episode=1'):
                return {'incomplete': False, 'subtitles': [dict(fullSeason=False, release_name='Show S02E01')]}
            return {'incomplete': True}
        with patch.dict(update.__globals__, fetch=fake), patch('time.sleep'):
            script['refresh'](self.db)
        self.assertEqual(self.db['episodes'], [[1396, 2, 1]])
        self.assertNotIn('tv/1396/2/2', self.db['attempts'])

    def test_episode_mismatch(self):
        row = dict(fullSeason=False, release_name='Test S01E02')
        update(self.db, 'tv/1396/1/1', [row])
        self.assertFalse(self.db['episodes'])
        update(self.db, 'tv/1396/1/2', [row])
        self.assertEqual(self.db['episodes'], [[1396, 1, 2]])

    def test_outage_preserves_inventory(self):
        def fake(path):
            return {'results': []} if path == 'trending' else {'incomplete': True, 'subtitles': []}
        with patch.dict(update.__globals__, fetch=fake), patch('time.sleep'):
            with self.assertRaises(RuntimeError):
                script['refresh'](self.db)
        self.assertEqual(self.db['movies']['1'], ['Arabic'])
        self.assertFalse(self.db['changes'])


if __name__ == '__main__':
    unittest.main()

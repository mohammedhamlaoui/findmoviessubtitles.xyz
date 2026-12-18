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

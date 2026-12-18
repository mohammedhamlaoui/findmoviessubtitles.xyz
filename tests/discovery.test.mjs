import test from 'node:test';
import assert from 'node:assert/strict';
import { episodeCode, episodePath, matchesEpisode, validNumbers } from '../src/lib/discovery.ts';

test('canonical episode segments use positive safe integers', () => {
  assert.equal(episodePath(1396, 1, 2), '/title/tv/1396/season/1/episode/2');
  assert.equal(episodeCode(1, 12), 'S01E12');
  assert.ok(validNumbers('1396', '1', '12'));
  for (const bad of ['0','-1','01','1e2','1.2','9007199254740992']) assert.ok(!validNumbers('1', bad));
});

test('release tags must identify the requested episode', () => {
  for (const name of ['S01E01','S1 EP01','Season 1 Episode 1','1x01']) assert.ok(matchesEpisode(name, 1, 1));
  for (const name of ['S1 EP02','S01E10','S02E01','S01E01.S01E02','Complete Season','untagged']) {
    assert.ok(!matchesEpisode(name, 1, 1));
  }
});

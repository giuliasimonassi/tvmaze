import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Episode } from '../src/api/types.ts'
import { episodeLabel, filterEpisodes, groupBySeason, isSpecial } from '../src/lib/episodes.ts'

function ep(id: number, season: number, number: number | null, type = 'regular'): Episode {
  return { id, url: '', name: `Ep ${id}`, season, number, type, airdate: null, runtime: null, rating: null, image: null, summary: null }
}

test('isSpecial recognises TVmaze special types', () => {
  assert.equal(isSpecial({ type: 'significant_special' }), true)
  assert.equal(isSpecial({ type: 'insignificant_special' }), true)
  assert.equal(isSpecial({ type: 'special' }), true)
  assert.equal(isSpecial({ type: 'regular' }), false)
  assert.equal(isSpecial({ type: null }), false)
})

test('episodeLabel formats numbered, special and unnumbered episodes', () => {
  assert.equal(episodeLabel(ep(1, 1, 1)), 'S01 E01')
  assert.equal(episodeLabel(ep(2, 12, 105)), 'S12 E105')
  assert.equal(episodeLabel(ep(3, 2, null, 'significant_special')), 'Special')
  assert.equal(episodeLabel(ep(4, 3, null)), 'S03')
})

test('groupBySeason sorts seasons and keeps airing order inside each', () => {
  const groups = groupBySeason([ep(1, 2, 2), ep(2, 1, 1), ep(3, 2, 1), ep(4, 1, 2)])
  assert.deepEqual(groups.map((g) => g.season), [1, 2])
  assert.deepEqual(groups[1].episodes.map((e) => e.id), [1, 3])
})

test('filterEpisodes hides specials unless included', () => {
  const list = [ep(1, 1, 1), ep(2, 1, null, 'significant_special')]
  assert.deepEqual(filterEpisodes(list, false).map((e) => e.id), [1])
  assert.deepEqual(filterEpisodes(list, true).map((e) => e.id), [1, 2])
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  tone,
  suggest,
  visualSignal,
  reflections,
  actionFor,
  validEntry,
  summarize,
} from '../src/reflect.js'
import { entriesMarkup, library } from '../src/library.js'
import { tracks } from '../src/audio.js'

test('empty and unfamiliar input has no prediction', () => {
  for (const s of ['', '    ', 'xqzx', '東京']) assert.equal(tone(s), null)
  assert.equal(suggest(null, null, null), null)
})
test('positive, negative, mixed and negated notes', () => {
  assert.equal(tone('I had an amazing day!').index, 4)
  assert.equal(tone('I am sad').index, 1)
  assert.equal(tone('I feel overwhelmed').index, 0)
  assert.equal(tone('I am not very happy').index, 1)
  assert.equal(tone('I don’t feel good').index, 1)
  assert.equal(tone('I am proud but tired.').label, 'mixed')
  assert.equal(tone('Okay.').index, 2)
})
test('a picked mood always overrides suggestions, even a zero', () => {
  assert.equal(suggest(0, tone('amazing'), { index: 3 }), 0)
  assert.equal(suggest(null, tone('awful'), { index: 3 }), null)
  assert.equal(suggest(null, null, { index: 1 }), 1)
})
test('uncertain, missing and multiple faces abstain', () => {
  const person = { expressions: { happy: 0.75, sad: 0.25 } }
  for (const faces of [[], [person, person], [{ expressions: { happy: 0.5, sad: 0.5 } }]])
    assert.equal(visualSignal(faces), null)
  assert.equal(visualSignal([person]).index, 3)
  assert.equal(visualSignal([{ expressions: { neutral: 0.95 } }]).index, null)
})
test('each mood has distinct actions and an existing track', () => {
  for (let i = 0; i < 5; i++) {
    assert.ok(tracks[reflections[i][4]])
    assert.notEqual(actionFor(i, '', 0), actionFor(i, '', 1))
  }
  assert.notEqual(actionFor(1, 'work deadline'), actionFor(1, 'family'))
})
const sample = {
  id: 'test-1',
  note: '<img src=x onerror=alert(1)>',
  mood: 0,
  variant: 0,
  time: new Date(2026, 0, 1, 12).getTime(),
}
test('storage record validation and literal journal output', () => {
  assert.ok(validEntry(sample))
  for (const invalid of [
    { mood: 6 },
    { id: '" onclick="x' },
    { note: 7 },
    { time: Infinity },
    { variant: 10 },
  ])
    assert.ok(!validEntry({ ...sample, ...invalid }))
  assert.ok(!entriesMarkup([sample]).includes('<img'))
  assert.ok(entriesMarkup([sample], 'rough').includes('&lt;img'))
  assert.ok(entriesMarkup([sample], 'no entry').includes('No matching'))
})
test('summaries include today, roll over year and skip absent days', () => {
  const now = new Date(2026, 0, 1, 17)
  const stats = summarize(
    [
      sample,
      { ...sample, mood: 4 },
      { ...sample, time: new Date(2025, 11, 26, 19).getTime() },
      { ...sample, time: new Date(2025, 11, 25, 23).getTime() },
    ],
    7,
    now,
  )
  assert.equal(stats.total, 3)
  assert.equal(stats.active, 2)
  assert.deepEqual(stats.counts, [2, 0, 0, 0, 1])
  assert.equal(stats.timeline.at(-1).avg, 2)
  assert.equal(stats.timeline[1].avg, null)
  assert.equal(stats.timeline[0].day, '2025-12-26')
})
test('no fabricated journal entries or charts', () => {
  assert.match(library([], 'journal', 7), /first page/)
  assert.match(library([], 'insights', 30), /first check-in/)
})

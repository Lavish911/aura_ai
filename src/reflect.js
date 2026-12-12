import { afinn165 } from 'afinn-165'

const lexicon = Object.assign(Object.create(null), afinn165, {
  calm: 2,
  relaxed: 2,
  grateful: 3,
  happy: 3,
  peaceful: 2,
  wonderful: 4,
  amazing: 4,
  ecstatic: 4,
  loved: 3,
  great: 4,
  fantastic: 4,
  overjoyed: 4,
  awesome: 4,
  thrilled: 4,
  proud: 3,
  excited: 3,
  good: 2,
  okay: 0,
  ok: 0,
  fine: 0,
  heavy: -2,
  low: -2,
  tired: -2,
  tense: -2,
  exhausted: -3,
  drained: -2,
  difficult: -2,
  overwhelmed: -4,
  down: -2,
  miserable: -4,
  rough: -4,
  stressed: -3,
  anxious: -3,
  nervous: -2,
  worried: -2,
  terrible: -4,
  awful: -4,
  heartbroken: -4,
  sad: -3,
  angry: -3,
  lonely: -3,
  burnt: -1,
  bored: -1,
  busy: 0,
  meh: 0,
  content: 2,
  rested: 2,
  '😊': 3,
  '😔': -2,
  '😢': -3,
  '😭': -4,
  '😍': 4,
  '😡': -4,
  '🙂': 2,
  '😐': 0,
})
export function tone(note) {
  const words =
    note
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)?|[.,;!?]|[\u{1F600}-\u{1F64F}]/gu) || []
  let neg = 0,
    boost = 1,
    sum = 0,
    hits = 0,
    pos = false,
    negative = false
  for (const word of words) {
    if (/^(?:[.,;!?]|but|although|however|yet|and)$/.test(word)) {
      neg = 0
      boost = 1
      continue
    }
    if (/^(?:no|not|never|hardly|neither|cannot|dont|isnt)$|n't$/.test(word)) {
      neg = 3
      continue
    }
    if (/^(?:really|very|so|extremely|super|absolutely)$/.test(word)) {
      boost = 1.5
      continue
    }
    if (word in lexicon) {
      let weight = lexicon[word]
      if (neg) weight = weight === 0 ? -2 : -Math.sign(weight) * Math.min(2, Math.abs(weight))
      sum += weight * boost
      hits++
      pos ||= weight > 0
      negative ||= weight < 0
      neg = 0
      boost = 1
    } else if (neg) neg--
  }
  if (!hits) return null
  if (pos && negative) return { index: 2, label: 'mixed' }
  const index = sum >= 4 ? 4 : sum > 0 ? 3 : sum <= -4 ? 0 : sum < 0 ? 1 : 2
  return { index, label: ['heavy', 'low', 'even', 'positive', 'upbeat'][index] }
}

export function visualSignal(predictions) {
  if (!predictions || predictions.length !== 1) return null
  const [best, second] = Object.entries(predictions[0].expressions).sort((a, b) => b[1] - a[1])
  if (!best || best[1] < 0.6 || best[1] - (second?.[1] || 0) < 0.2) return null
  const scores = {
    happy: 3,
    sad: 1,
    angry: 1,
    fearful: 1,
    disgusted: 1,
    surprised: null,
    neutral: null,
  }
  if (!Object.hasOwn(scores, best[0])) return null
  return { label: best[0], index: scores[best[0]] }
}

// A chosen mood always wins. No automatic save or personality inference.
export function suggest(chosen, text, photo) {
  if (Number.isInteger(chosen)) return chosen
  if (text && photo?.index != null && (text.index - 2) * (photo.index - 2) < 0) return null
  return text?.index ?? photo?.index ?? null
}

export const reflections = [
  [
    'A little room to breathe',
    'The next few minutes can be simple.',
    'Set one thing aside for today and make yourself a glass of water.',
    'Put on a quiet track and let the first minute pass without doing anything else.',
    2,
  ],
  [
    'Take it gently',
    'Some days ask for a slower pace.',
    'Write down one thing that could wait until tomorrow.',
    'Find a patch of light by a window. Notice three colors outside.',
    1,
  ],
  [
    'A pause in the middle',
    'An ordinary day has details worth keeping.',
    'Step away from the screen for a minute and listen for the farthest sound you can hear.',
    'Write one sentence about a small detail you usually pass by.',
    0,
  ],
  [
    'Hold on to this',
    'A good moment can be worth a second look.',
    'Name the smallest thing that went right today. Give it a line in your journal.',
    'Take a favorite song on a short walk, even if it’s just around the room.',
    0,
  ],
  [
    'Let it spill over',
    'Joy has a way of growing when it’s shared.',
    'Send someone a short note about what made you smile today.',
    'Pick one detail from today you’d love to remember next year. Write it down.',
    3,
  ],
]
export function actionFor(mood, note, variant = 0) {
  if (!variant) {
    if (/\b(?:work|deadline|exam|study|project|meeting|job)\b/i.test(note))
      return mood < 3
        ? 'Write down the next small step for later. Close your work for the length of one song.'
        : 'Jot down one thing you did that helped today go well. Keep it for your next busy day.'
    if (/\b(?:friends?|family|sister|brother|partner|lonely)\b/i.test(note))
      return mood < 3
        ? 'Think of someone you feel comfortable with. If you want company, send a simple “Are you free to talk?”'
        : 'Tell someone what you appreciated about spending time with them today.'
    if (/\b(?:sleep|tired|exhausted|drained)\b/i.test(note))
      return 'Put the screen down for a few minutes. Choose one small task to leave for another day.'
  }
  return reflections[mood][2 + variant]
}

export function dateKey(time) {
  const date = new Date(time)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function summarize(entries, days, now = new Date()) {
  const dates = Array.from({ length: days }, (_, i) =>
    dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1 + i)),
  )
  const byDay = new Map(dates.map((d) => [d, []]))
  const counts = [0, 0, 0, 0, 0]
  for (const entry of entries) {
    const bucket = byDay.get(dateKey(entry.time))
    if (!bucket) continue
    counts[entry.mood]++
    bucket.push(entry.mood)
  }
  const timeline = dates.map((day) => {
    const list = byDay.get(day)
    return {
      day,
      total: list.length,
      avg: list.length ? list.reduce((a, b) => a + b, 0) / list.length : null,
    }
  })
  return {
    timeline,
    counts,
    active: timeline.filter((t) => t.total).length,
    total: counts.reduce((a, b) => a + b, 0),
  }
}
export function validEntry(x) {
  return (
    !!x &&
    typeof x.id === 'string' &&
    /^[a-z0-9-]+$/i.test(x.id) &&
    Number.isFinite(x.time) &&
    !isNaN(new Date(x.time).getTime()) &&
    typeof x.note === 'string' &&
    x.note.length <= 1500 &&
    Number.isInteger(x.mood) &&
    x.mood >= 0 &&
    x.mood < 5 &&
    (x.variant === 0 || x.variant === 1)
  )
}

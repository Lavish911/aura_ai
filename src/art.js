const paths = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  chart: '<path d="M4 20v-6M10 20V5m6 15V9m5 11V3" stroke-width="2.3"/>',
  gear: '<path d="m10 2-.7 2.5-2 .9-2.5-1-2 3.4 1.9 1.9-.1 2.8-2 1.9 2 3.6 2.7-.6 2 1.3.7 3.3h4l.7-3.3 2-1.3 2.7.6 2-3.6-2-1.9-.1-2.8 1.9-1.9-2-3.4-2.5 1-2-.9L14 2Z"/><circle cx="12" cy="11.5" r="3.3"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.6q-1.4.7-1.4 2.2m0 3h.01"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
  camera:
    '<path d="M3 7h4l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  play: '<path d="M7 4.5Q7 3 8.5 4l12 7q1.5 1 0 2l-12 7Q7 21 7 19.5Z" fill="currentColor" stroke="none"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  next: '<path d="M4 5v14l11-7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="2.6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  speaker: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  heart: '<path d="M12 21C-9 8 8-2 12 7c4-9 21 1 0 14Z"/>',
  shuffle: '<path d="M3 6c10 0 7 12 17 12m-3 3 3-3-3-3M3 18q4 0 7-4m4-6q2-2 6-2m-3-3 3 3-3 3"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
}
export const icon = (name) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`

export const moods = ['Rough', 'Low', 'Okay', 'Good', 'Great']
export const colors = ['#e88774', '#90b2cc', '#e9bc5c', '#a7c080', '#ff904b']
const shapes = [
  'M37 5C44 18 53-3 57 14Q57 24 68 22C79 23 68 33 73 39S78 51 65 52C64 66 60 69 49 65Q40 82 32 68C20 75 16 69 16 60C1 60 2 48 8 43Q-4 32 10 27Q5 12 22 16Q25 0 37 5',
  'M10 33C14 21 27 8 42 8C55 9 62 25 70 39Q86 70 43 71Q-8 74 10 33',
  'M40 6C60 5 74 18 74 39Q75 71 43 74C20 76 5 62 6 39C7 19 20 6 40 6',
  'M39 11C55-4 70 12 65 25C84 31 76 53 67 53C68 70 51 79 40 68C25 80 8 67 13 53C-3 46 1 26 15 25C12 10 29 1 39 11',
  'M40 1 47 13 58 5 59 20 73 18 67 31 80 37 67 44 77 54 62 55 64 70 51 64 47 78 38 67 29 78 25 64 12 71 15 56 1 54 11 43 0 35 14 31 8 18 22 20 23 6 34 14Z',
]
const faces = [
  'M23 32l9 3m15 0 9-3M31 53q9-10 18 0',
  'M25 39q4 5 8 0m14 0q4 5 8 0M34 54q6-5 12 0',
  'M28 34v3m24-3v3M34 49h12',
  'M27 35v3m25-3v3M30 46q10 14 20 0',
  'M25 36q4-8 8 0m14 0q4-8 8 0M29 43q11 18 22 0',
]
export function face(n) {
  return `<svg class="face" viewBox="0 0 80 80" fill="none" aria-hidden="true"><path fill="${colors[n]}" d="${shapes[n]}"/><path d="${faces[n]}" stroke="#252c23" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>${n === 4 ? '<path d="M30 43q10 21 20 0Z" fill="#252c23"/>' : ''}</svg>`
}
export function renderMoods(selected) {
  return `<div class="moods" role="group" aria-label="Choose a mood">${moods.map((m, i) => `<button type="button" data-mood="${i}" aria-pressed="${i === selected}">${face(i)}<span>${m}</span></button>`).join('')}</div>`
}

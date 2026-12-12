import { moods, face, colors, icon } from './art.js'
import { summarize } from './reflect.js'
const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
export const escapeHTML = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const timestamp = (time) => dateFmt.format(time)
export function entriesMarkup(entries, filter = '') {
  const filtered = entries.filter((e) =>
    (e.note + ' ' + moods[e.mood] + ' ' + timestamp(e.time))
      .toLowerCase()
      .includes(filter.toLowerCase()),
  )
  if (!filtered.length) return '<p>No matching entries. Try another word or mood.</p>'
  return filtered
    .map(
      (e) =>
        `<button class="entry" data-id="${e.id}">${face(e.mood)}<span><b>${moods[e.mood]}</b> <small>${timestamp(e.time)}</small><span class="preview">${escapeHTML(e.note) || 'Mood check-in'}</span></span>${icon('arrow')}</button>`,
    )
    .join('')
}
export function library(entries, page, days) {
  const journal = page === 'journal'
  const title = journal ? 'Your <em>journal</em>' : 'Mood <em>insights</em>'
  const head = `<div class="libhead"><h1>${title}</h1><a class="secondary" href="#check-in">${icon('plus')} Check-in</a></div>`
  if (!entries.length)
    return (
      head +
      `<div class="empty">${face(journal ? 3 : 4)}<h2>${journal ? 'Your first page is waiting' : 'See your mood over time'}</h2>
    <p>${journal ? 'Save a reflection to keep it in this browser.' : 'Save your first check-in to start your chart.'}</p><a class="primary" href="#check-in">Check in now ${icon('arrow')}</a></div>`
    )
  if (journal)
    return (
      head +
      `<label class="search">Search journal<input id="search" type="search" placeholder="Search notes, dates or moods…" maxlength="100"></label><div id="entries">${entriesMarkup(entries)}</div>`
    )
  const stats = summarize(entries, days),
    max = Math.max(...stats.counts)
  const frequent = stats.counts.flatMap((c, i) => (c === max && c ? [moods[i]] : []))
  const tabs = `<div class="tabs">${[7, 30].map((d) => `<button aria-pressed="${d === days}" data-days="${d}">${d} days</button>`).join('')}</div>`
  if (!stats.total)
    return head + tabs + '<p>No entries in this period. Try a longer range or save a check-in.</p>'
  return (
    head +
    tabs +
    `<div class="stats"><div><b>${stats.total}</b>Check-ins</div><div><b>${stats.active}</b>Days logged</div><div><b>${frequent.length === 1 ? frequent[0] : 'Mixed'}</b>Most frequent</div></div>
  <section class="chartBox"><h2>Daily mood</h2><p>Each bar shows the average of that day’s check-ins. A dash means no entry.</p>
  <div class="bars">${stats.timeline
    .map(({ day, total, avg }, i) => {
      const date = new Date(day + 'T12:00:00')
      const label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
      const desc = total
        ? `${label} · ${moods[Math.round(avg)]} · ${total} check-in${total > 1 ? 's' : ''}`
        : label + ' · No entry'
      return `<button class="barDay" aria-label="${desc}" title="${desc}"><span style="height:${total ? (avg + 1) * 20 : 2}%;background:${total ? colors[Math.round(avg)] : '#dad7cc'}"></span><small>${days === 7 ? date.toLocaleDateString('en', { weekday: 'short' }) : i % 5 === 0 ? date.getDate() : ''}</small></button>`
    })
    .join('')}</div><p id="dayLabel" aria-live="polite">Select a day for its details.</p></section>
  <section class="chartBox"><h2>Mood breakdown</h2>${moods.map((m, i) => `<div class="meter">${face(i)}${m}<div><span style="width:${(stats.counts[i] / stats.total) * 100}%;background:${colors[i]}"></span></div>${stats.counts[i]}</div>`).join('')}</section>`
  )
}

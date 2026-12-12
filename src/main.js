import { icon, face, moods, renderMoods } from './art.js'
import { tone, suggest, reflections, actionFor, validEntry } from './reflect.js'
import { tracks, playMusic, stopMusic, volume } from './audio.js'
import { library, entriesMarkup, escapeHTML, timestamp } from './library.js'
import { camera, dictate } from './inputs.js'

const $ = (s) => document.querySelector(s)
const on = (s, fn) => {
  const el = $(s)
  if (el) el.onclick = fn
}
const each = (s, fn) => document.querySelectorAll(s).forEach(fn)
const key = 'aura.entries.v2'
const modal = $('#modal'),
  content = $('#content')
let days = 7,
  track = 0,
  playing = false,
  level = 0.55,
  cleanup,
  toastTimer,
  saving = false
let draft = blank(),
  result = null
function blank() {
  return { chosen: null, note: '', photo: null }
}
function notify(text) {
  const el = $('.toast')
  el.textContent = text
  el.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (el.hidden = true), 3900)
}
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(data) || !data.every(validEntry)) throw Error()
    return data
  } catch {
    notify('Journal unavailable. Check browser storage permissions.')
    return null
  }
}
function change(fn) {
  const list = read()
  if (!list) return false
  try {
    localStorage.setItem(key, JSON.stringify(fn(list)))
    return true
  } catch {
    notify('Could not save. Free up browser storage or allow site data.')
    return false
  }
}
function close() {
  cleanup?.()
  cleanup = null
  modal.close()
  $('#sheet').replaceChildren()
}
function dialog(title, body, onClose) {
  if (modal.open) close()
  $('#sheet').innerHTML =
    `<div class="sheethead"><h2 id="dialog-title">${title}</h2><button class="round" id="close" aria-label="Close">${icon('close')}</button></div>${body}`
  cleanup = onClose
  modal.showModal()
  on('#close', close)
}
modal.oncancel = (e) => {
  e.preventDefault()
  close()
}
modal.onclick = (e) => {
  if (e.target === modal) close()
}
function speak(words) {
  const synth = window.speechSynthesis
  if (!synth) return notify('Reading aloud is unavailable in this browser.')
  if (synth.speaking) {
    synth.cancel()
    return
  }
  const voice = new SpeechSynthesisUtterance(words)
  voice.lang = 'en'
  voice.rate = 0.93
  const button = $('#speak'),
    reset = () => (button.innerHTML = icon('speaker') + ' Read aloud')
  voice.onend = reset
  voice.onerror = (e) => {
    reset()
    if (!['canceled', 'interrupted'].includes(e.error))
      notify('Speech unavailable. Check your browser’s voice settings.')
  }
  button.textContent = 'Stop reading'
  synth.speak(voice)
}
function audioUI() {
  const listen = $('#listen')
  if (listen && result) {
    const recommended = reflections[result.mood][4]
    listen.innerHTML =
      icon(track === recommended && playing ? 'pause' : 'play') + ' ' + tracks[recommended][0]
  }
  const [name, type] = tracks[track]
  $('.tname').textContent = name
  $('.ttype').textContent = type
  $('#play').innerHTML = icon(playing ? 'pause' : 'play')
  $('#play').setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + name)
  $('.player').classList.toggle('playing', playing)
}
async function setMusic(index, play = true) {
  track = index
  try {
    if (play) await playMusic(index, level)
    else stopMusic()
    playing = play
  } catch {
    stopMusic()
    playing = false
    notify('Audio unavailable. Check sound permissions or try another browser.')
  }
  audioUI()
}
function trackList() {
  dialog(
    'Soundscapes',
    tracks
      .map(
        ([name, type], i) =>
          `<button data-track="${i}" class="trackOption">${icon(i === track && playing ? 'pause' : 'play')}<strong>${name}</strong><small>${type}</small></button>`,
      )
      .join('') +
      `<label>Volume<input aria-label="Music volume" type="range" min="0" max="100" value="${level * 100}" id="level"></label>`,
  )
  each(
    '[data-track]',
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.track
        setMusic(i, i !== track || !playing)
        close()
      }),
  )
  $('#level').oninput = (e) => {
    level = e.target.value / 100
    volume(level)
  }
}
each('[data-i]', (el) => (el.outerHTML = icon(el.dataset.i)))
$('.wave').innerHTML = Array.from(
  { length: 36 },
  (_, i) =>
    `<span style="height:${5 + Math.round(24 * Math.abs(Math.sin(i * 1.24) * Math.sin(i * 0.241 + 0.7)))}px;animation-delay:-${i * 0.18}s"></span>`,
).join('')
audioUI()
on('#play', () => setMusic(track, !playing))
on('#skip', () => setMusic((track + 1) % tracks.length, true))
on('#tracks', trackList)
on('#about', () =>
  dialog(
    'How Aura works',
    `<h3>1. Check in</h3><p>Pick a mood, describe your day in English or add a photo. One input is enough. Your mood choice takes priority.</p>
<h3>2. Review the suggestion</h3><p>Aura checks the tone of your words using a sentiment dictionary. A small neural network can read an expression from a photo. Both run on your device and can misread context. Only you know how you feel.</p>
<h3>3. Keep what helps</h3><p>Choose a reflection, play its soundscape or try a small activity. Save only the check-ins you want in your journal. Aura offers prompts for reflection, not medical advice.</p>
<button id="privacy" class="secondary">Privacy &amp; settings ${icon('arrow')}</button>`,
  ),
)
function settings() {
  const entries = read()
  dialog(
    'Settings & privacy',
    `<h3>On this browser</h3><p>${entries ? entries.length + ' saved check-in' + (entries.length === 1 ? '' : 's') + '.' : 'Storage unavailable.'} Notes, dates, moods and activity choices stay in local browser storage. Anyone using this browser profile can read them. Clearing site data removes them.</p>
    <p>Photos are discarded after analysis. Optional dictation and read-aloud may use your browser’s speech provider. No account, tracking scripts or cloud journal.</p>
    <div class="actions"><button id="export" class="secondary" ${!entries?.length ? 'disabled' : ''}>${icon('download')} Export JSON</button><button id="erase" class="danger" ${!entries?.length ? 'disabled' : ''}>Clear journal</button></div>
    <p class="small">Aura AI · Built by <a href="https://github.com/Lavish911/aura_ai" target="_blank" rel="noopener noreferrer">Lavish Rahangdale</a></p>`,
  )
  on('#export', () => {
    const data = read()
    if (!data) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    )
    a.download = 'aura-journal.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  })
  on('#erase', () => confirmRemoval())
}
on('#settings', settings)
$('#sheet').addEventListener('click', (e) => {
  if (e.target.closest('#privacy')) settings()
})
function confirmRemoval(id) {
  dialog(
    id ? 'Delete this check-in?' : 'Clear your journal?',
    `<p>${id ? 'This saved entry' : 'All saved check-ins in this browser'} will be deleted permanently.</p>
  <div class="actions"><button id="cancel" class="secondary">Cancel</button><button id="remove" class="danger">${id ? 'Delete entry' : 'Delete all entries'}</button></div>`,
  )
  on('#cancel', close)
  on('#remove', () => {
    if (change((list) => (id ? list.filter((e) => e.id !== id) : []))) {
      close()
      route()
      notify(id ? 'Entry deleted' : 'Journal cleared')
    }
  })
}
function moodButton(button, index) {
  each('#content [data-mood]', (b) =>
    b.setAttribute('aria-pressed', String(b === button && index !== null)),
  )
}
function composer() {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  content.innerHTML = `<div class="eyebrow">${icon('calendar')}${date}</div>
    <h1>How are you<br>feeling <em>today?</em></h1>
    ${renderMoods(draft.chosen)}
    <div class="paper">
      <textarea id="note" rows="3" maxlength="1500" aria-label="Write about your day" placeholder="What’s on your mind?">${escapeHTML(draft.note)}</textarea>
      <div class="tools">
        <button id="voice">${icon('mic')} Voice</button>
        <button id="photo">${icon('camera')} Photo</button>
        <small id="count">${draft.note.length} / 1500</small>
      </div>
    </div>
    ${draft.photo ? `<button id="detach" class="badge">Expression cue · ${draft.photo.label} ${icon('close')}</button>` : ''}
    <p id="notice" class="message" role="status"></p>
    <button class="primary cta" id="reflect">Reflect with Aura ${icon('arrow')}</button>
    <div class="privacy">${icon('lock')} Your journal stays on this device</div>`
  const note = $('#note')
  note.oninput = () => {
    draft.note = note.value
    $('#count').textContent = note.value.length + ' / 1500'
    $('#notice').textContent = ''
  }
  each(
    '[data-mood]',
    (b) =>
      (b.onclick = () => {
        draft.chosen = draft.chosen === +b.dataset.mood ? null : +b.dataset.mood
        moodButton(b, draft.chosen)
        $('#notice').textContent = ''
      }),
  )
  on('#photo', () =>
    camera({
      dialog,
      close,
      apply: (photo) => {
        draft.photo = photo
        composer()
      },
    }),
  )
  on('#detach', () => {
    draft.photo = null
    composer()
  })
  on('#voice', () =>
    dictate({
      dialog,
      close,
      apply: (text) => {
        const full = (draft.note + ' ' + text).trim()
        if (full.length > 1500) notify('Note trimmed to 1,500 characters.')
        note.value = full.slice(0, 1500)
        note.oninput()
        note.focus()
      },
    }),
  )
  on('#reflect', () => {
    if (!draft.note.trim() && !draft.photo && draft.chosen === null) {
      $('#notice').textContent = 'Choose a mood, add a note or use a photo to begin.'
      return
    }
    const text = tone(draft.note),
      mood = suggest(draft.chosen, text, draft.photo)
    const cues = []
    if (draft.note.trim())
      cues.push(
        text
          ? 'Your words suggest ' +
              (['even', 'upbeat'].includes(text.label) ? 'an ' : 'a ') +
              text.label +
              ' tone.'
          : 'Your note has no clear tone I can read.',
      )
    if (draft.photo) cues.push('The expression model suggests “' + draft.photo.label + '”.')
    if (mood === null) {
      $('#notice').textContent = cues.join(' ') + ' Choose the mood that feels right to you.'
      return
    }
    result = { mood, variant: 0, cues: cues.join(' '), manual: draft.chosen !== null }
    renderResult()
    window.scrollTo(0, 0)
  })
}
function renderResult() {
  window.speechSynthesis?.cancel()
  const { mood, variant, cues, manual } = result
  const [title, quote, , , recommend] = reflections[mood]
  const action = actionFor(mood, draft.note, variant)
  if (!playing) {
    track = recommend
    audioUI()
  }
  content.innerHTML = `<button class="back" id="back">${icon('back')} Edit check-in</button>
    <div class="resultTag">${face(mood)}<span>${manual ? 'Your mood' : 'Suggested mood'} · ${moods[mood]}</span><button id="correct">Change</button></div>
    <h1 class="resultTitle">${title}</h1>
    <p class="quote">${quote}</p>
    ${cues ? `<p class="cues">${cues} ${manual ? 'Your selection takes priority.' : 'You can adjust this above.'}</p>` : ''}
    <div class="suggestion"><div class="eyebrow">A small step <button id="swap" aria-label="Suggest another activity">${icon('shuffle')}</button></div><p>${action}</p></div>
    <div class="extras"><button id="listen">${icon(track === recommend && playing ? 'pause' : 'play')} ${tracks[recommend][0]}</button>
      ${window.speechSynthesis ? `<button id="speak">${icon('speaker')} Read aloud</button>` : ''}</div>
    <button class="primary cta" id="save">Save to journal ${icon('book')}</button>
    <button class="discard" id="discard">Start over without saving</button>`
  on('#correct', () => {
    dialog('How do you feel?', renderMoods(mood))
    each(
      '#sheet [data-mood]',
      (b) =>
        (b.onclick = () => {
          draft.chosen = result.mood = +b.dataset.mood
          result.manual = true
          result.variant = 0
          close()
          renderResult()
        }),
    )
  })
  on('#speak', () => speak(title + '. ' + quote + ' ' + action))
  on('#listen', () => setMusic(recommend, track !== recommend || !playing))
  on('#swap', () => {
    result.variant = 1 - variant
    renderResult()
  })
  on('#back', () => {
    result = null
    route()
  })
  on('#discard', () => {
    draft = blank()
    result = null
    route()
  })
  on('#save', () => {
    if (saving) return
    saving = true
    const entry = {
      id: crypto.randomUUID(),
      time: Date.now(),
      mood,
      note: draft.note.trim(),
      variant,
    }
    if (change((list) => [entry, ...list])) {
      draft = blank()
      result = null
      notify('Check-in saved to this browser')
      location.hash = 'journal'
    }
    saving = false
  })
}
function showEntry(id) {
  const entry = read()?.find((e) => e.id === id)
  if (!entry) {
    route()
    return
  }
  const { mood, time, note, variant } = entry
  dialog(
    moods[mood],
    `<p class="date">${timestamp(time)}</p><p class="fullNote">${escapeHTML(note) || 'Mood check-in'}</p>
    <h3>${reflections[mood][0]}</h3><p>${actionFor(mood, note, variant)}</p>
    <div class="actions"><button class="secondary" id="replay">${icon('play')} ${tracks[reflections[mood][4]][0]}</button><button class="danger" id="delete">Delete entry</button></div>`,
  )
  on('#delete', () => confirmRemoval(id))
  on('#replay', () => {
    setMusic(reflections[mood][4])
    close()
  })
}
function route() {
  if (modal.open) close()
  window.speechSynthesis?.cancel()
  const page = ['#insights', '#journal'].includes(location.hash)
    ? location.hash.slice(1)
    : 'check-in'
  each('nav a', (a) => {
    if (a.hash === '#' + page) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  const home = page === 'check-in'
  document.title =
    'Aura — ' + (home ? 'Daily check-in' : page === 'journal' ? 'Journal' : 'Insights')
  $('#spread').hidden = !home
  $('#library').hidden = home
  if (home) {
    $('#library').replaceChildren()
    if (result) renderResult()
    else composer()
  } else {
    if (playing) setMusic(track, false)
    content.replaceChildren()
    const entries = read()
    $('#library').innerHTML = entries
      ? library(entries, page, days)
      : '<h2>Journal unavailable</h2><p>Enable browser storage to see your journal.</p>'
    if ($('#search'))
      $('#search').oninput = (e) =>
        ($('#entries').innerHTML = entriesMarkup(entries, e.target.value))
    if ($('#entries'))
      $('#entries').onclick = (e) => {
        const row = e.target.closest('[data-id]')
        if (row) showEntry(row.dataset.id)
      }
    each(
      '[data-days]',
      (b) =>
        (b.onclick = () => {
          days = +b.dataset.days
          route()
        }),
    )
    each('.barDay', (b) => (b.onclick = () => ($('#dayLabel').textContent = b.title)))
  }
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', route)
window.addEventListener('storage', (e) => {
  if (e.key === key && location.hash !== '#check-in' && location.hash) route()
})
window.addEventListener('pagehide', () => {
  close()
  stopMusic()
  playing = false
  audioUI()
  window.speechSynthesis?.cancel()
})
route()

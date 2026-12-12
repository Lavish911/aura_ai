import { visualSignal } from './reflect.js'
import { icon } from './art.js'
let model
async function loadModels() {
  if (!window.faceapi)
    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = '/face-api.js'
      script.onload = resolve
      script.onerror = () => {
        script.remove()
        reject(new Error('Could not load the image reader.'))
      }
      document.head.append(script)
    })
  const api = window.faceapi
  await api.tf.setBackend('cpu')
  await api.tf.ready()
  await Promise.all([
    api.nets.tinyFaceDetector.loadFromUri('/models'),
    api.nets.faceExpressionNet.loadFromUri('/models'),
  ])
  return api
}
export async function scanPhoto(source) {
  model ??= loadModels().catch((error) => {
    model = null
    throw error
  })
  const api = await model
  const predictions = await api.detectAllFaces(
    source,
    new api.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 }),
  )
  if (!predictions.length) return 'No clear face found. Try a brighter, front-facing photo.'
  if (predictions.length > 1) return 'Please use a photo with just you in it.'
  const [crop] = await api.extractFaces(source, predictions)
  const expressions = await api.recognizeFaceExpressions(crop)
  return (
    visualSignal([{ expressions }]) ||
    'The expression was unclear. Try another photo or choose a mood.'
  )
}
const $ = (s) => document.querySelector(s)

export function camera({ dialog, close, apply }) {
  let stream,
    active = true
  const stop = () => stream?.getTracks().forEach((t) => t.stop())
  dialog(
    'Add an expression',
    `
    <p>Use a photo of yourself for an optional expression cue. The model runs here. The photo is never uploaded or saved.</p>
    <video id="viewfinder" muted playsinline hidden></video>
    <p id="photoStatus" class="message" role="status"></p>
    <div class="actions"><button class="primary" id="capture">${icon('camera')} Open camera</button>
    <button class="secondary" id="upload">Choose photo</button></div>
    <input type="file" id="file" accept="image/jpeg,image/png,image/webp" hidden>`,
    () => {
      active = false
      stop()
    },
  )
  const video = $('#viewfinder'),
    msg = $('#photoStatus'),
    capture = $('#capture'),
    upload = $('#upload'),
    input = $('#file')
  function reset() {
    stop()
    stream = null
    video.hidden = true
    video.srcObject = null
    capture.textContent = 'Open camera'
    capture.disabled = false
    upload.disabled = false
  }
  async function analyze(source) {
    capture.disabled = true
    upload.disabled = true
    msg.textContent = 'Reading expression on this device…'
    try {
      const w = source.videoWidth || source.width,
        h = source.videoHeight || source.height
      if (!w || !h) throw new Error('Invalid image')
      const canvas = document.createElement('canvas')
      const factor = Math.min(1, 800 / Math.max(w, h))
      canvas.width = w * factor
      canvas.height = h * factor
      canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
      stop()
      video.hidden = true
      await new Promise(requestAnimationFrame)
      if (!active) return
      const result = await scanPhoto(canvas)
      canvas.width = canvas.height = 0
      if (!active) return
      if (typeof result === 'string') msg.textContent = result
      else {
        close()
        apply(result)
      }
    } catch {
      msg.textContent = 'Could not read this photo. Try a clear JPEG or choose a mood instead.'
    } finally {
      if (active) reset()
    }
  }
  upload.onclick = () => input.click()
  input.onchange = async () => {
    const file = input.files[0]
    input.value = ''
    if (!file) return
    if (
      file.size > 12 * 1024 * 1024 ||
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    ) {
      msg.textContent = 'Choose a JPEG, PNG or WebP under 12 MB.'
      return
    }
    capture.disabled = upload.disabled = true
    try {
      const bmp = await createImageBitmap(file)
      if (active) await analyze(bmp)
      bmp.close()
    } catch {
      msg.textContent = 'This image could not be opened. Try a different file.'
      reset()
    }
  }
  capture.onclick = async () => {
    if (stream) {
      await analyze(video)
      return
    }
    capture.disabled = upload.disabled = true
    msg.textContent = 'Waiting for camera access…'
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      if (!active) {
        stop()
        return
      }
      video.srcObject = stream
      video.hidden = false
      await video.play()
      capture.disabled = upload.disabled = false
      capture.textContent = 'Take photo'
      msg.textContent = ''
    } catch {
      reset()
      msg.textContent = 'Camera unavailable. Check camera permissions or choose a saved photo.'
    }
  }
}

export function dictate({ dialog, close, apply }) {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Speech) {
    dialog(
      'Voice input',
      '<p>This browser has no speech recognition. Use the dictation key on your keyboard or type your note instead.</p>',
    )
    return
  }
  let rec,
    finalText = '',
    live = '',
    active = true
  dialog(
    'Voice note',
    `<p>Your browser may send speech to its recognition provider. Aura only uses the transcript you choose to insert.</p>
    <p class="transcript" id="speech" role="status">Speak in English after starting.</p>
    <div class="actions"><button class="primary" id="record">${icon('mic')} Start listening</button><button class="secondary" id="insert" disabled>Insert text</button></div>`,
    () => {
      active = false
      rec?.abort()
    },
  )
  const display = $('#speech'),
    record = $('#record'),
    insert = $('#insert')
  insert.onclick = () => {
    close()
    apply((finalText + ' ' + live).trim())
  }
  record.onclick = () => {
    if (rec) {
      rec.stop()
      record.disabled = true
      return
    }
    try {
      rec = new Speech()
      rec.lang = 'en-IN'
      rec.interimResults = true
      rec.continuous = false
      live = finalText = ''
      insert.disabled = true
      rec.onresult = (e) => {
        if (!active) return
        const results = Array.from(e.results)
        finalText = results
          .filter((x) => x.isFinal)
          .map((x) => x[0].transcript)
          .join(' ')
        live = results
          .filter((x) => !x.isFinal)
          .map((x) => x[0].transcript)
          .join(' ')
        display.textContent = (finalText + ' ' + live).trim()
        insert.disabled = !display.textContent
      }
      rec.onerror = (e) => {
        display.textContent =
          e.error === 'not-allowed'
            ? 'Microphone access denied. Check browser permissions or type instead.'
            : 'No speech captured. Check your connection and microphone, or type a note.'
      }
      rec.onend = () => {
        rec = null
        record.disabled = false
        record.textContent = 'Try again'
        if (display.textContent === 'Listening…') display.textContent = 'No speech detected.'
      }
      rec.start()
      record.textContent = 'Stop'
      display.textContent = 'Listening…'
    } catch {
      rec = null
      display.textContent = 'Speech recognition is unavailable. Try using keyboard dictation.'
    }
  }
}

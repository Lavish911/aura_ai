// Four original, continuously evolving scores. No stream, tracking or audio downloads.
export const tracks = [
  ['Golden Hour', 'Ambient piano', [48, 55, 60, 64, 67, 71, 74, 79], 1.15],
  ['After the Rain', 'Felt keys & rain', [45, 52, 57, 60, 64, 67, 71, 76], 1.55],
  ['Quiet Pines', 'Low strings & wind', [38, 45, 50, 53, 57, 60, 65, 69], 1.85],
  ['Daybreak', 'Soft bells', [53, 60, 65, 69, 72, 74, 79, 81], 0.86],
]
let ctx, master, interval, step, noise
const notes = [4, 6, 3, 5, 2, 4, 3, 6, 7, 5, 4, 3, 6, 4, 2, 3]
function note(pitch, when, duration, level, wave = 'sine') {
  const osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = wave
  osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
  gain.gain.setValueAtTime(0, when)
  gain.gain.linearRampToValueAtTime(level, when + (duration > 5 ? 0.85 : 0.055))
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)
  osc.connect(gain).connect(master)
  osc.start(when)
  osc.stop(when + duration + 0.02)
}
function ambience(index) {
  if (index !== 1 && index !== 2) return
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  noise = ctx.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  const filter = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  filter.type = 'lowpass'
  filter.frequency.value = index === 1 ? 2400 : 480
  gain.gain.value = index === 1 ? 0.07 : 0.135
  noise.connect(filter).connect(gain).connect(master)
  noise.start()
}
export function stopMusic() {
  clearInterval(interval)
  if (!master) return
  const fading = master,
    oldNoise = noise
  fading.gain.cancelScheduledValues(ctx.currentTime)
  fading.gain.setTargetAtTime(0, ctx.currentTime, 0.06)
  setTimeout(() => {
    oldNoise?.stop()
    fading.disconnect()
  }, 400)
  master = null
  noise = null
}
export function volume(value) {
  if (master) master.gain.setTargetAtTime(value, ctx.currentTime, 0.05)
}
export async function playMusic(index, level) {
  ctx ??= new AudioContext()
  await ctx.resume()
  stopMusic()
  const [, , scale, beat] = tracks[index]
  master = ctx.createGain()
  master.gain.value = level
  master.connect(ctx.destination)
  ambience(index)
  step = 0
  let next = ctx.currentTime
  function schedule() {
    next = Math.max(ctx.currentTime, next)
    while (next < ctx.currentTime + 0.35) {
      if (step % 4 === 0) {
        note(scale[(step / 4) % 2], next, beat * 6, 0.14)
        note(scale[2 + ((step / 4) % 3)], next, beat * 5, 0.07)
      }
      const n = scale[notes[step % 16]]
      note(n, next, beat * 3.3, 0.115)
      note(n + 12, next, beat * 1.4, index === 3 ? 0.065 : 0.024)
      if (step % 8 === 3) note(scale[5], next + beat / 2, beat * 2, 0.056)
      step++
      next += beat
    }
  }
  schedule()
  interval = setInterval(schedule, 200)
}

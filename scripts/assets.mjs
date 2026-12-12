import { mkdir, copyFile } from 'node:fs/promises'

const base = 'node_modules/@vladmandic/face-api'
await mkdir('public/models', { recursive: true })
await mkdir('public/fonts', { recursive: true })
for (const name of ['tiny_face_detector_model', 'face_expression_model']) {
  for (const ext of ['.bin', '-weights_manifest.json']) {
    await copyFile(base + '/model/' + name + ext, 'public/models/' + name + ext)
  }
}
await copyFile(base + '/dist/face-api.js', 'public/face-api.js')
for (const [from, to] of [
  [base + '/LICENSE', 'models/LICENSE.txt'],
  ['node_modules/afinn-165/license', 'models/AFINN.txt'],
  ['node_modules/@fontsource-variable/fraunces/LICENSE', 'fonts/Fraunces.txt'],
  ['node_modules/@fontsource-variable/dm-sans/LICENSE', 'fonts/DM-Sans.txt'],
])
  await copyFile(from, 'public/' + to)
for (const file of [
  'fraunces-latin-standard-normal',
  'fraunces-latin-standard-italic',
  'dm-sans-latin-wght-normal',
]) {
  const family = file.split('-latin-')[0]
  await copyFile(
    'node_modules/@fontsource-variable/' + family + '/files/' + file + '.woff2',
    'public/fonts/' + file + '.woff2',
  )
}

# Aura AI

A browser-based mood journal with five mood choices, optional text and photo cues, and four original soundscapes. You decide how to label each entry and whether to save it. No account or API key is required.

**[Open Aura](https://aura-by-lavish.vercel.app/)** · [Journal](https://aura-by-lavish.vercel.app/#journal) · [Insights](https://aura-by-lavish.vercel.app/#insights) · [Run locally](#run-locally)

[![Aura check-in screen with five illustrated moods, a note field and the Golden Hour soundscape beside a lakeside landscape](docs/check-in.jpg)](https://aura-by-lavish.vercel.app/)

## Try a check-in

1. Write “I feel overwhelmed by my work deadline” and select **Reflect with Aura**. You can also start by choosing a mood.
2. Review the suggested mood. Use **Change** to correct it or shuffle the suggested activity.
3. Play **Quiet Pines** or select the track title to browse all four soundscapes and adjust the volume.
4. Choose **Save to journal**. Search for “deadline” in **Journal**, then compare the 7-day and 30-day views in **Insights**.

## How Aura handles uncertainty

Suppose you write “I had a fantastic afternoon with my friends” and the photo model labels your expression as sad. Aura asks you to choose a mood. It uses your selection for the reflection and chart, even when the other cues disagree.

| Input | How it works | What happens when the signal is unclear |
| --- | --- | --- |
| Mood selection | Pick Rough, Low, Okay, Good or Great. | Your choice always takes priority. |
| English note | [Text analysis](src/reflect.js) combines AFINN-165 with extra vocabulary, negation and emphasis rules. | Unrecognized text produces no suggestion. Mixed positive and negative cues get a mixed label. |
| Optional photo | [Photo analysis](src/inputs.js) loads Tiny Face Detector and a facial expression network on demand. | Aura rejects group shots, frames without a clear face and uncertain predictions. A neutral or surprised expression alone leaves the mood open. |

Text analysis can miss sarcasm or context. A facial expression cannot establish how you feel. Aura offers prompts for reflection and makes no personality or clinical assessments.

## Music and history

- **Soundscapes** — [Web Audio](src/audio.js) generates Golden Hour, After the Rain, Quiet Pines and Daybreak from oscillators, envelopes and filtered noise. No streaming account is needed.
- **Reflections** — [Authored prompts](src/reflect.js) pair the selected mood with activities. A note about work, friends or sleep can change the suggestion.
- **Insights** — [The chart](src/library.js) groups saved entries by local calendar day. Each bar averages that day’s check-ins. A dash means no entry.

## Privacy and browser support

Aura processes notes and photos on your device. It discards photos and expression scores. **Save to journal** stores the mood, note, timestamp, entry ID and activity choice in this browser’s local storage.

Entries do not sync between devices. Anyone with access to the browser profile can read them. Clearing site data removes them. **Settings → Export JSON** downloads a plain-text copy that includes your notes.

Camera capture requires HTTPS or localhost and permission. You can also choose a JPEG, PNG or WebP up to 12 MB. Dictation and read-aloud depend on browser support and may use the browser’s online speech provider. Typing and mood selection work without media permissions.

## Run locally

Use Node.js 22.12+ or 24 with npm.

```sh
git clone https://github.com/Lavish911/aura_ai.git
cd aura_ai
npm ci
npm run dev
```

Open the local URL printed by Vite. The [asset script](scripts/assets.mjs) copies fonts, licenses and model files from the locked dependencies.

### Test and build

```sh
npm test
npm run build
npm run preview
```

- The [eight regression tests](tests/logic.test.js) cover sentiment, uncertain inputs, overrides, recommendations, journal validation, HTML escaping, empty states and calendar boundaries.
- With the development server running, open [the photo test page](tests/photo.html) at `/tests/photo.html` to check the landscape and sample photos. Vite excludes this page and its fixtures from the production build.
- [Vercel](vercel.json) runs the tests before building and serves only `dist/`.

## Project history and credits

The [archived Streamlit prototype](prototype/) used DeepFace, a transformer classifier and a shared CSV. Its research draft describes that earlier design. The current app starts with an empty journal and imports no previous CSV records.

Built by [Lavish Rahangdale](https://github.com/Lavish911) with [face-api](https://github.com/vladmandic/face-api), [AFINN-165](https://github.com/words/afinn-165), Fraunces and DM Sans. The mood icons are custom SVGs. The [landscape](public/golden-hour.webp) was created for Aura with OpenAI image generation.

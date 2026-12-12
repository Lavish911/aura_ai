# Aura AI

**[Open Aura](https://aura-by-lavish.vercel.app/)** · [Journal](https://aura-by-lavish.vercel.app/#journal) · [Insights](https://aura-by-lavish.vercel.app/#insights)

A mood journal for a short daily check-in. Choose a mood, write about your day, or add an optional photo. Review a reflection, try a small activity and listen to an original soundscape. No account or API key is needed.

## Try it

1. Write “I’m tired after a long day at work” or pick one of five moods.
2. Select **Reflect with Aura**. Check the suggested mood, choose **Change** to adjust it, or shuffle the activity.
3. Play a soundscape. Select its title to change tracks or volume.
4. Select **Save to journal**. Search the journal or explore **Insights** for the last 7 or 30 days.

## What runs on the device

- **Text** uses the AFINN-165 English sentiment lexicon, additional vocabulary, limited negation handling and intensity rules. Mixed signals and missing information are handled separately. Sarcasm, slang, other languages and complex context can be misread.
- **Photos** use the Tiny Face Detector and expression network from [@vladmandic/face-api](https://github.com/vladmandic/face-api). The app loads these models from its own origin on demand. Photos with no clear face or multiple faces are rejected. An expression is an uncertain visual cue. No face matching, identity or personality classification is performed.
- **Review** gives priority to your own selection. When cues conflict or are insufficient, Aura asks you to choose. Reflections and activities come from a small authored collection with context rules. The app is for self-reflection, not clinical assessment.
- **Music** is synthesized with the Web Audio API. Four looping pieces use different scales, tempos, envelopes and filtered noise. No streaming service is needed.
- **Journal** stores the chosen mood, optional note, time, entry ID and activity variant only after you save. Entries live in this browser’s local storage. Charts group them by local calendar day, excluding days without data from the averages.

## Privacy and browser support

Notes and photos are processed locally. Photos and facial scores are discarded. This browser profile’s journal is readable by others with access to it, is not encrypted by the app and does not sync across devices. Clearing site storage removes entries. Export a JSON copy in settings before clearing data. The export contains the notes in plain text.

Camera capture needs HTTPS or localhost and permission. You can also choose a JPEG, PNG or WebP file up to 12 MB. Voice input and read-aloud depend on browser support and can use browser-provided online speech services. Typing and manual check-in remain available without media permissions. This release starts with an empty journal and does not need any server-side user data.

## Development

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm test
npm run dev
```

Open the URL printed by Vite. For a production build, run `npm run build` and `npm run preview`. The assets script copies the fonts, licenses, expression model, face detector and browser runtime from locked npm dependencies. Only `dist/` is deployed. Vercel runs the test suite before building.

### Verification

- `npm test` checks sentiment, abstention, user overrides, activity selection, escaping, journal validation and date aggregation.
- In the development server, `/tests/photo.html` exercises the model against the landscape and face-api package fixtures. This test page and its sample photos are excluded from the published build.
- For a manual check, save a sample entry, refresh, filter it in Journal, compare both Insights ranges, export, delete the test entry and confirm the empty state.

### Source

| Path | Purpose |
| --- | --- |
| [src/reflect.js](src/reflect.js) | Signal interpretation, prompts, validation and daily summaries |
| [src/inputs.js](src/inputs.js) | Photo inference, stream cleanup and dictation |
| [src/audio.js](src/audio.js) | Web Audio soundscapes |
| [src/library.js](src/library.js) | Journal and insights views |
| [tests](tests) | Regression tests and model check |
| [prototype](prototype) | Archived Streamlit version and original research draft, excluded from the web build |

The earlier experiment used DeepFace, a transformer classifier and a shared CSV. Its original research draft documents that experiment and does not describe the current implementation. A fresh journal starts empty. No past CSV records are imported.

Typography uses Fraunces and DM Sans through Fontsource. Text analysis uses the [AFINN-165 package](https://github.com/words/afinn-165). The landscape was created for Aura using OpenAI image generation. The mood illustrations are custom SVGs.

Built by [Lavish Rahangdale](https://github.com/Lavish911).

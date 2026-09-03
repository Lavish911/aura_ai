# AURA AI 🧠🎵

**A multimodal AI recommendation system that combines facial-expression signals and text analysis to generate personalized content and wellness-oriented suggestions.**

AURA AI is a Streamlit application built as an exploration of **Computer Vision + NLP + rule-based recommendation systems**. It combines visual emotion inference with text-based sentiment/personality proxies, then uses the resulting signals to select music, quotes, and simple activities.

> **Project scope:** AURA AI is an experimental/academic AI project. Its emotion and personality outputs are model-based proxies and should not be treated as psychological, medical, or clinical assessments.

## ✨ What It Does

- **Multimodal input** — accepts a written description of the user's day and an optional camera image.
- **Facial-expression analysis** — uses DeepFace to infer a dominant emotion from an image.
- **Text analysis** — uses a pretrained Transformers sentiment model plus lightweight keyword heuristics to derive an introvert/extrovert proxy.
- **Context-aware recommendations** — combines `(emotion, personality)` and maps the result to JSON-backed music, quote, and task recommendations.
- **Mood analytics** — stores analysis history in CSV and visualizes emotion distribution with Plotly.
- **Voice interaction** — supports microphone speech-to-text and local text-to-speech responses.

## 🔄 System Flow

```text
             ┌──────────────────┐
             │   User Inputs    │
             │ Text + Camera    │
             └────────┬─────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌──────────────────┐    ┌──────────────────┐
│   Text Analysis  │    │ Emotion Analysis │
│ Transformers +   │    │    DeepFace      │
│ Keyword Heuristics│    │                 │
└────────┬─────────┘    └────────┬─────────┘
         │                       │
         └───────────┬───────────┘
                     ▼
          ┌─────────────────────┐
          │ Recommendation      │
          │ Engine              │
          │ Emotion + Personality│
          └──────────┬──────────┘
                     ▼
       ┌───────────────────────────┐
       │ Song · Quote · Wellness   │
       │ Task + Mood History       │
       └───────────────────────────┘
```

## 🧠 Technical Approach

### 1. Emotion Detection

Camera input is converted from RGB to BGR before being passed to DeepFace. The application requests emotion analysis and uses the dominant detected emotion as the visual signal. The implementation also includes a neutral fallback when analysis fails or no usable prediction is returned.

### 2. Text / Personality Proxy

The text pipeline is intentionally lightweight rather than claiming to perform a validated personality assessment:

1. Check for predefined social/solitude-related keywords.
2. If no strong keyword is found, run a pretrained sentiment-analysis Transformer.
3. Map the resulting signal to an **Introvert / Extrovert proxy** for the recommendation layer.

This makes the project useful as a prototype while being transparent about the limitations of the approach.

### 3. Recommendation Engine

The recommendation layer is deterministic in structure but randomly selects from available content for variety. It loads playlists, quotes, and tasks from JSON files and maps the `(Emotion, Personality)` combination to an output recommendation.

## 🎙️ Voice Mode

AURA AI also includes a simple voice interface:

- **Speech-to-text:** `SpeechRecognition` with Google recognition.
- **Text-to-speech:** `pyttsx3`.
- Speech output runs in a separate thread so the Streamlit UI is not blocked while audio is played.

## 📊 Mood Analytics

Each analysis can be recorded with:

- Timestamp
- Date
- Detected emotion
- Personality proxy
- User note

The history is stored in `data/history.csv` and visualized through an interactive Plotly chart and recent-entry table.

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Language | Python |
| UI | Streamlit |
| Computer Vision | DeepFace, OpenCV, NumPy |
| NLP | Hugging Face Transformers, PyTorch |
| Voice | SpeechRecognition, pyttsx3 |
| Data & Analytics | Pandas, Plotly |
| Recommendation Data | JSON |

## 📁 Project Structure

```text
.
├── app.py
├── data/
│   ├── history.csv
│   ├── playlists.json
│   ├── quotes.json
│   └── tasks.json
├── modules/
│   ├── analytics.py
│   ├── emotion_detection.py
│   ├── personality_nlp.py
│   ├── recommender.py
│   └── voice_interaction.py
└── research_paper_draft.md
```

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Lavish911/aura_ai.git
cd aura_ai
```

### 2. Create a virtual environment

**Windows:**

```bash
python -m venv .venv
.venv\Scripts\activate
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

The project currently does not include a `requirements.txt`, so install the runtime dependencies directly:

```bash
pip install streamlit deepface transformers torch tf-keras opencv-python-headless SpeechRecognition pyttsx3 pandas plotly pyaudio
```

> **Note:** `PyAudio` may require platform-specific installation steps, especially on Windows or Linux. Voice Mode is optional; the core Streamlit application can be used without microphone input.

### 4. Start the application

```bash
python -m streamlit run app.py
```

Then open the local Streamlit URL shown in your terminal.

## 🔬 Research Context

The repository also contains a draft describing the project's multimodal recommendation concept and methodology. The implementation should be treated as a prototype: the current personality module uses keyword heuristics and sentiment classification rather than a trained personality classifier.

## ⚠️ Limitations

- Facial-expression models infer visual expressions; they do **not** directly measure a person's true internal emotional state.
- The Introvert/Extrovert output is a simplified proxy and is not a validated personality assessment.
- Recommendations are driven by a lightweight rule/data-mapping layer rather than a learned recommender model.
- Voice recognition depends on an internet connection for Google speech recognition.
- Local CSV history is not designed as a secure multi-user data store.

## 📄 License

This repository is provided for academic/portfolio use. See the repository contents for the current licensing status.

## 👤 Author

**Lavish Rahangdale**  
AI/ML Engineer · Full-Stack Developer

- Portfolio: https://chic-cupcake-e22e59.netlify.app/
- GitHub: https://github.com/Lavish911

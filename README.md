# AURA AI 🧠🎵

**A Personality & Emotion Based Life Recommendation Engine.**

AURA AI analyzes your **Personality** (from your text/diary) and your **Real-time Emotions** (from your face) to give you the perfect:
-   🎵 Music Playlist
-   💬 Daily Quote
-   🧘 Wellness Task

## 🚀 Features (Full Fledged)
-   **Multimodal Analysis**: Combines Computer Vision (DeepFace) and NLP (Transformers).
-   **🎙️ Voice Mode**: Speak to the AI and hear it speak back! (Speech-to-Text + Text-to-Speech).
-   **📈 Mood Analytics**: Tracks your mood over time with interactive graphs.
-   **Real-Time Emotion Detection**: Instantly detects if you are Happy, Sad, Angry, or Neutral.
-   **Personality Insights**: Understands if you are feeling Introverted, Extroverted, Anxious, or Calm.

## 🛠️ Tech Stack
-   **Language**: Python 3.9+
-   **Frontend**: Streamlit (for rapid, interactive UI)
-   **Computer Vision**: DeepFace (TensorFlow/Keras)
-   **NLP**: HuggingFace Transformers (Sentiment Analysis)
-   **Voice**: SpeechRecognition, pyttsx3
-   **Analytics**: Pandas, Plotly

## 📦 Installation

1.  **Clone the repository** (or download the folder):
    ```bash
    cd aura_ai
    ```

2.  **Install Dependencies**:
    ```bash
    pip install streamlit deepface transformers torch tf-keras opencv-python-headless SpeechRecognition pyttsx3 pandas plotly pyaudio
    ```
    *(Note: If `pyaudio` fails to install, you may need to install it manually or use a pre-built wheel, but `pip` usually works on modern Windows).*

3.  **Run the App**:
    ```bash
    # Try this first:
    streamlit run app.py
    
    # If that fails (command not found), use this:
    python -m streamlit run app.py
    ```

## 📂 Project Structure
-   `app.py`: The main application file (now with Tabs!).
-   `modules/`: Contains the AI logic.
    -   `emotion_detection.py`: Handles webcam and face analysis.
    -   `personality_nlp.py`: Handles text analysis.
    -   `recommender.py`: The logic engine.
    -   `voice_interaction.py`: Handles microphone and speakers.
    -   `analytics.py`: Handles history and graphs.
-   `data/`: JSON files and `history.csv`.

## 📝 How it Works (The "Unique" Part)
Most apps only look at *one* thing (just your face OR just your text). AURA AI looks at **BOTH**.
-   If you type "I'm going to a party" (Extrovert) but your face looks "Sad", AURA AI detects the conflict and might suggest a "Hype Up" playlist to get you in the mood.
-   If you type "I want to be alone" (Introvert) and look "Neutral", it respects your space with "Lo-Fi Beats".

## 📄 License
Academic Use / MIT License.

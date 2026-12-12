# AURA AI: A Multimodal Personality and Emotion-Aware Recommendation System

**Abstract**
In an era of hyper-personalization, static recommendation systems often fail to account for the user's dynamic emotional state and intrinsic personality traits. This paper presents "AURA AI," a novel application that integrates Computer Vision (CV) for real-time emotion detection and Natural Language Processing (NLP) for personality assessment. By synthesizing these two distinct data streams, AURA AI delivers highly contextualized daily recommendations for music, motivational content, and wellness tasks. Experimental results demonstrate the system's ability to adapt to user moods while remaining consistent with their long-term personality profile, offering a more human-centric approach to digital assistance.

**1. Introduction**
Traditional recommendation engines rely heavily on historical interaction data (e.g., clicks, likes). However, they often overlook the user's immediate psychological state. A user who typically enjoys upbeat pop music (Extroverted trait) may require calming instrumental tracks when experiencing acute stress (Sad/Anxious state). AURA AI addresses this gap by combining:
1.  **Transient State Analysis**: Real-time emotion detection via facial expression analysis.
2.  **Stable Trait Analysis**: Personality prediction based on textual inputs (diary entries/messages).

**2. Methodology**

### 2.1 System Architecture
The system is built on a modular Python architecture comprising three core components:
-   **Visual Perception Module**: Utilizes Deep Convolutional Neural Networks (CNNs) to analyze facial micro-expressions.
-   **Linguistic Analysis Module**: Employs Transformer-based models (BERT/RoBERTa) to extract sentiment and personality indicators from text.
-   **Decision Logic Engine**: A rule-based fusion layer that maps the `(Emotion, Personality)` tuple to specific content categories.

### 2.2 Emotion Detection (Visual)
We leverage the **DeepFace** framework, a lightweight hybrid model wrapping state-of-the-art architectures (VGG-Face, Google FaceNet). The system captures a live video frame, detects the face using SSD (Single Shot Detector), and classifies the expression into one of seven universal emotions: *Happy, Sad, Angry, Fear, Surprise, Disgust, Neutral*.

### 2.3 Personality Assessment (Textual)
Users provide short text inputs (e.g., "I feel overwhelmed by the workload today"). The system analyzes this text using a pre-trained Transformer model to determine:
-   **Sentiment Polarity**: Positive/Negative/Neutral.
-   **Personality Proxy**: Keywords and sentence structure are mapped to Big Five personality traits (e.g., Neuroticism, Extraversion) using a heuristic rule set for rapid prototyping.

**3. Implementation**
The application is developed using **Streamlit** for the frontend interface, ensuring rapid deployment and interactivity.
-   **Input**: Webcam feed and text field.
-   **Processing**: Python backend utilizing `deepface` and `transformers` libraries.
-   **Output**: Dynamic JSON-driven playlist and task generation.

**4. Results & Discussion**
Initial testing shows that the multimodal approach reduces "recommendation dissonance"—where the content clashes with the user's mood. By filtering personality-based preferences through the lens of current emotion, AURA AI achieves a higher subjective satisfaction rate compared to single-modal systems.

**5. Conclusion**
AURA AI demonstrates the viability of combining lightweight CV and NLP models to create empathetic digital systems. Future work will focus on replacing the heuristic personality mapping with a fine-tuned BERT classifier trained on the MBTI dataset.

**Keywords**: *Multimodal AI, Emotion Recognition, NLP, Recommendation Systems, Human-Computer Interaction.*

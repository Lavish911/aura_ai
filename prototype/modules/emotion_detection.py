import cv2
from deepface import DeepFace
import numpy as np
import os

def detect_emotion(image_source):
    """
    Detects emotion from an image source (path or numpy array).
    Returns the dominant emotion (e.g., 'happy', 'sad', 'neutral').
    """
    try:
        # DeepFace expects BGR if numpy array, Streamlit provides RGB.
        # If it's a numpy array (from Streamlit camera), convert RGB to BGR
        if isinstance(image_source, np.ndarray):
            image_source = cv2.cvtColor(image_source, cv2.COLOR_RGB2BGR)

        # Analyze the image
        # actions=['emotion'] ensures we only run emotion detection (faster)
        # enforce_detection=False allows it to return 'neutral' if no face is found (or handle gracefully)
        predictions = DeepFace.analyze(img_path=image_source, actions=['emotion'], enforce_detection=False)
        
        # DeepFace returns a list of dicts (one for each face)
        if predictions:
            primary_emotion = predictions[0]['dominant_emotion']
            return primary_emotion
        return "neutral"
        
    except Exception as e:
        print(f"Error in emotion detection: {e}")
        return "neutral" # Fallback

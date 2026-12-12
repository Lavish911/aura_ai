from transformers import pipeline

# Initialize the sentiment analysis pipeline
# We use a lightweight model for speed: distilbert-base-uncased-finetuned-sst-2-english
try:
    sentiment_analyzer = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
except Exception as e:
    print(f"Warning: Could not load transformer model. Using fallback logic. Error: {e}")
    sentiment_analyzer = None

def analyze_personality(text):
    """
    Analyzes text to determine a personality proxy (Introvert vs Extrovert).
    Logic:
    - Positive Sentiment + High Confidence -> Extrovert (Social, Energetic)
    - Negative Sentiment / Low Energy -> Introvert (Reserved, Deep thinker)
    
    Returns: 'Extrovert' or 'Introvert'
    """
    if not text or not text.strip():
        return "Introvert" # Default

    # 1. Keyword Heuristics (Strong indicators override sentiment)
    text_lower = text.lower()
    extrovert_keywords = ['party', 'friends', 'social', 'excited', 'dance', 'talk', 'meet']
    introvert_keywords = ['alone', 'book', 'quiet', 'home', 'sleep', 'tired', 'think']

    for word in extrovert_keywords:
        if word in text_lower:
            return "Extrovert"
    
    for word in introvert_keywords:
        if word in text_lower:
            return "Introvert"

    # 2. Sentiment Analysis (Fallback if no keywords)
    if sentiment_analyzer:
        result = sentiment_analyzer(text)[0]
        label = result['label'] # POSITIVE or NEGATIVE
        score = result['score']

        if label == 'POSITIVE':
            return "Extrovert"
        else:
            return "Introvert"
    
    return "Introvert" # Fallback

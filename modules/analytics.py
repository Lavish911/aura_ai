import pandas as pd
import os
from datetime import datetime
import plotly.express as px

DATA_FILE = os.path.join("data", "history.csv")

def save_mood(emotion, personality, note=""):
    """
    Saves the current mood analysis to a CSV file.
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    date = datetime.now().strftime("%Y-%m-%d")
    
    new_data = pd.DataFrame({
        "Timestamp": [timestamp],
        "Date": [date],
        "Emotion": [emotion],
        "Personality": [personality],
        "Note": [note]
    })

    if not os.path.exists(DATA_FILE):
        new_data.to_csv(DATA_FILE, index=False)
    else:
        new_data.to_csv(DATA_FILE, mode='a', header=False, index=False)

def load_history():
    """
    Loads the history CSV.
    """
    if not os.path.exists(DATA_FILE):
        return pd.DataFrame(columns=["Timestamp", "Date", "Emotion", "Personality", "Note"])
    return pd.read_csv(DATA_FILE)

def get_mood_counts():
    """
    Returns a DataFrame of emotion counts for plotting.
    """
    df = load_history()
    if df.empty:
        return None
    return df['Emotion'].value_counts().reset_index()

def get_personality_trend():
    """
    Returns data for personality trend.
    """
    df = load_history()
    if df.empty:
        return None
    return df

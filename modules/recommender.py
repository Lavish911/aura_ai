import json
import os
import random

# Load Data
def load_json(filename):
    path = os.path.join("data", filename)
    try:
        with open(path, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

playlists = load_json("playlists.json")
quotes = load_json("quotes.json")
tasks = load_json("tasks.json")

def get_recommendations(emotion, personality):
    """
    Returns a dictionary with song, quote, and task based on inputs.
    """
    # Normalize inputs
    emotion = emotion.capitalize() # Happy, Sad, etc.
    personality = personality.capitalize() # Introvert, Extrovert

    # Handle unknown emotions (map to Neutral)
    valid_emotions = ["Happy", "Sad", "Angry", "Neutral"]
    if emotion not in valid_emotions:
        emotion = "Neutral"

    # 1. Get Playlist
    # Structure: playlists[Emotion][Personality] -> List of dicts
    try:
        playlist_options = playlists.get(emotion, {}).get(personality, [])
        if playlist_options:
            song = random.choice(playlist_options)
        else:
            song = {"title": "Relaxing Lo-Fi", "link": "https://www.youtube.com/watch?v=5qap5aO4i9A"}
    except:
        song = {"title": "Relaxing Lo-Fi", "link": "https://www.youtube.com/watch?v=5qap5aO4i9A"}

    # 2. Get Quote
    # Structure: quotes[Emotion] -> List of strings
    try:
        quote_options = quotes.get(emotion, ["Keep going."])
        quote = random.choice(quote_options)
    except:
        quote = "Keep going."

    # 3. Get Task
    # Structure: tasks[Emotion] -> List of strings
    try:
        task_options = tasks.get(emotion, ["Take a deep breath."])
        task = random.choice(task_options)
    except:
        task = "Take a deep breath."

    return {
        "song": song,
        "quote": quote,
        "task": task
    }

import speech_recognition as sr
import pyttsx3
import threading

# Initialize Text-to-Speech engine
try:
    engine = pyttsx3.init()
except:
    engine = None

def speak(text):
    """
    Uses Text-to-Speech to read the text aloud.
    Runs in a separate thread to avoid blocking the UI.
    """
    if not engine:
        return

    def _speak():
        try:
            engine.say(text)
            engine.runAndWait()
        except:
            pass
    
    thread = threading.Thread(target=_speak)
    thread.start()

def listen():
    """
    Listens to the microphone and returns the text.
    Returns: (text, error_message)
    """
    r = sr.Recognizer()
    with sr.Microphone() as source:
        try:
            # Adjust for ambient noise
            r.adjust_for_ambient_noise(source, duration=1)
            audio = r.listen(source, timeout=5, phrase_time_limit=10)
            
            text = r.recognize_google(audio)
            return text, None
        except sr.WaitTimeoutError:
            return None, "Listening timed out. Please speak louder."
        except sr.UnknownValueError:
            return None, "Could not understand audio."
        except sr.RequestError:
            return None, "Could not request results (Internet required)."
        except Exception as e:
            return None, f"Error: {e}"

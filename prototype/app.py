import streamlit as st
import numpy as np
from PIL import Image
from modules import emotion_detection, personality_nlp, recommender

# Page Config
st.set_page_config(
    page_title="AURA AI",
    page_icon="🧠",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for Glassmorphism
st.markdown("""
<style>
    .stApp {
        background-color: #0e1117;
    }
    .css-1d391kg {
        background-color: rgba(255, 255, 255, 0.05);
        backdrop-filter: blur(10px);
        border-radius: 10px;
        padding: 20px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    h1 {
        color: #ffffff;
        text-align: center;
        font-family: 'Helvetica Neue', sans-serif;
    }
    .stButton>button {
        background: linear-gradient(45deg, #FF4B2B, #FF416C);
        color: white;
        border: none;
        border-radius: 25px;
        height: 50px;
        width: 100%;
        font-weight: bold;
    }
</style>
""", unsafe_allow_html=True)

# Header
st.title("🧠 AURA AI")
st.markdown("<h3 style='text-align: center; color: #aaaaaa;'>Personality & Emotion Based Recommendation Engine</h3>", unsafe_allow_html=True)
st.markdown("---")

# Sidebar
with st.sidebar:
    st.header("About")
    st.info("AURA AI analyzes your facial expressions and text input to provide personalized life recommendations.")
    st.markdown("### 🛠️ Tech Stack")
    st.code("Python\nStreamlit\nDeepFace\nTransformers", language="text")

# Main Layout
tab1, tab2, tab3 = st.tabs(["✨ Daily Aura", "📈 Mood Analytics", "🎙️ Voice Mode"])

# --- TAB 1: DAILY AURA (Original) ---
with tab1:
    col1, col2 = st.columns([1, 1])

    with col1:
        st.subheader("1. How are you feeling?")
        user_text = st.text_area("Write a few sentences about your day...", height=150, placeholder="I had a long day at work, but I'm excited for the weekend...")

        st.subheader("2. Show me your face")
        camera_image = st.camera_input("Take a selfie")

    with col2:
        st.subheader("3. Your AURA Analysis")
        
        if st.button("✨ Analyze My Aura", key="analyze_btn"):
            if not user_text and not camera_image:
                st.warning("Please provide both text and a photo!")
            else:
                with st.spinner("Analyzing your Vibe..."):
                    # 1. Analyze Personality (Text)
                    personality = "Introvert" # Default
                    if user_text:
                        personality = personality_nlp.analyze_personality(user_text)
                    
                    # 2. Analyze Emotion (Face)
                    emotion = "Neutral" # Default
                    if camera_image:
                        # Convert Streamlit buffer to numpy array
                        img = Image.open(camera_image)
                        img_array = np.array(img)
                        emotion = emotion_detection.detect_emotion(img_array)
                    
                    # 3. Get Recommendations
                    recs = recommender.get_recommendations(emotion, personality)

                    # 4. Save to History (Analytics)
                    from modules import analytics
                    analytics.save_mood(emotion, personality, user_text if user_text else "Camera only")

                    # Display Results
                    st.success("Analysis Complete!")
                    
                    # Metrics
                    m1, m2 = st.columns(2)
                    m1.metric("Detected Emotion", emotion.capitalize())
                    m2.metric("Personality Type", personality)

                    st.markdown("---")
                    
                    # Recommendations
                    st.markdown(f"### 🎵 Recommended Song")
                    st.markdown(f"**[{recs['song']['title']}]({recs['song']['link']})**")
                    
                    st.markdown(f"### 💬 Daily Quote")
                    st.info(f"*{recs['quote']}*")
                    
                    st.markdown(f"### 🧘 Wellness Task")
                    st.warning(f"**{recs['task']}**")

# --- TAB 2: MOOD ANALYTICS ---
with tab2:
    st.header("📈 Your Mood History")
    from modules import analytics
    import plotly.express as px
    
    df = analytics.load_history()
    
    if df.empty:
        st.info("No data yet! Go to the 'Daily Aura' tab and analyze your mood first.")
    else:
        # 1. Pie Chart of Emotions
        st.subheader("Emotion Distribution")
        counts = df['Emotion'].value_counts().reset_index()
        counts.columns = ['Emotion', 'Count']
        fig = px.pie(counts, values='Count', names='Emotion', title='Your Emotional Spectrum', hole=0.4)
        fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="white")
        st.plotly_chart(fig, use_container_width=True)

        # 2. Recent History Table
        st.subheader("Recent Entries")
        st.dataframe(df.tail(10))

# --- TAB 3: VOICE MODE ---
with tab3:
    st.header("🎙️ Voice Interaction")
    st.info("Speak to AURA AI instead of typing!")
    
    from modules import voice_interaction
    
    col_v1, col_v2 = st.columns([1, 2])
    
    with col_v1:
        if st.button("🎤 Start Listening"):
            with st.spinner("Listening..."):
                text, error = voice_interaction.listen()
                
                if error:
                    st.error(error)
                elif text:
                    st.success(f"You said: '{text}'")
                    
                    # Analyze this text immediately
                    p_type = personality_nlp.analyze_personality(text)
                    st.metric("Detected Personality from Voice", p_type)
                    
                    # Speak back a response
                    response = f"I heard you say {text}. You seem {p_type} today."
                    voice_interaction.speak(response)

st.markdown("---")
st.caption("AURA AI Project | IEEE Submission 2025")

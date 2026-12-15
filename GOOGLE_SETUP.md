# Param (परम) — One-Click Google Account & Gemini Live Setup Guide

या २ मिनिटांच्या सेटअपनंतर तुम्ही एकदाच तुमच्या Google अकाउंटने Sign in करून **Google Drive, Gmail, Calendar, YouTube, Photos Picker** आणि **Gemini Live** वापरू शकता.

---

## Step 1: Google AI Studio API Key मिळवा (Gemini + Gemini Live साठी)
1. [Google AI Studio API Keys](https://aistudio.google.com/apikey) वर जा.
2. **Create API Key** वर क्लिक करा आणि key कॉपी करा.
3. एन्व्हायर्नमेंट व्हेरिएबलमध्ये सेट करा (किंवा थेट Param च्या UI मध्ये पेस्ट करा):
   ```bash
   export GEMINI_API_KEY="AIza..."
   ```

---

## Step 2: मोफत Google OAuth Desktop Client ID बनवा (Drive, Gmail, Calendar, YouTube, Photos साठी)
1. [Google Cloud Console](https://console.cloud.google.com/) उघडा आणि नवीन प्रोजेक्ट तयार करा (उदा. `Param-Assistant`).
2. **APIs & Services → Library** मध्ये जाऊन हे APIs **Enable** करा:
   - Google Drive API
   - Gmail API
   - Google Calendar API
   - Google Tasks API
   - YouTube Data API v3
   - Google Photos Picker API
3. **APIs & Services → OAuth consent screen**:
   - User Type: **External** निवडा, App name `Param` टाका.
   - **Test users** मध्ये तुमचा स्वतःचा Gmail पत्ता ॲड करा (यामुळे Google Verification ची गरज लागत नाही!).
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Desktop app** निवडा आणि मिळालेला Client ID सेट करा:
     ```bash
     export GOOGLE_OAUTH_CLIENT_ID="xxxx.apps.googleusercontent.com"
     export GOOGLE_OAUTH_CLIENT_SECRET="GOCSPX-..." # optional
     ```

---

## Step 3: रन करा
```bash
npm test
npm start
```
ब्राउझरमध्ये `http://127.0.0.1:4173` उघडून **Connect Google** वर क्लिक करा — टोकन सुरक्षितपणे `~/.gg/google-oauth.json` मध्ये सेव्ह होऊन आपोआप रिफ्रेश होतील.

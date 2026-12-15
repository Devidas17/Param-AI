<h1 align="center">Param AI (परम) — Ultra-Lite Edition</h1>

<p align="center">
  <strong>तुमचा स्वतःचा हलका, फास्ट, मराठी & हिंदी JARVIS-स्टाईल AI डेस्कटॉप कंपॅनियन.</strong><br>
  पूर्णपणे <strong>Gemini Live API</strong> आणि <strong>One-Click Google Connect</strong> वर आधारित — <strong>Zero Fish Audio, Zero Claude SDK, Zero 670 MB ONNX/Parakeet ब्लोट.</strong>
</p>

## हे का वेगळं आणि हलकं आहे?
- **शून्य एक्स्ट्रा npm पॅकेजेस:** सर्व बॅकएंड Node.js 22+ च्या बिल्ट-इन `WebSocket`, `fetch`, `crypto`, `http` वर चालतो — `npm install` चीही गरज नाही!
- **Gemini Live API (WebSocket):** रिअल-टाइम 16 kHz माईक स्ट्रीम, दर १.५ सेकंदांनी लाईव्ह स्क्रीन शेअरिंग, 24 kHz नेटिव्ह ऑडिओ (`Charon` व्हॉईस) आणि Barge-in.
- **Param (परम) पर्सनॅलिटी:** हिंदी-डब्ड JARVIS स्टाईल — शांत, नम्र, तीक्ष्ण, मराठी-प्रमुख आणि हिंदी/इंग्लिशमध्ये सहज संवाद.
- **One-Click Google Connect:** एकदाच Google Sign-In (OAuth 2.0 PKCE) करून **Google Drive, Gmail, Calendar, YouTube** आणि **Photos Picker** जोडा ([GOOGLE_SETUP.md](GOOGLE_SETUP.md)).
- **७ बिल्ट-इन स्किल्स:** `youtube-research`, `gemini-live-screen-copilot`, `google-ecosystem-connect`, `deep-web-research`, `code-debug-and-review`, `marathi-hindi-bilingual-pro`, `daily-jarvis-briefing`.

## ५ सेकंदात सुरू करा (Instant Run — Node 22+)
```bash
git clone https://github.com/Devidas17/Param-AI.git
cd Param-AI
npm test
npm start
```
मग ब्राउझरमध्ये **`http://127.0.0.1:4173`** उघडा, तुमची मोफत [Google AI Studio API Key](https://aistudio.google.com/apikey) टाका आणि **Start Gemini Live** वर क्लिक करा!

## डेस्कटॉप `.exe` बिल्ड (Tauri 2)
```bash
npm run tauri:build
```

## License & Credits
- **AGPL-3.0** लायसन्सखाली ओपन-सोर्स.
- Param गायरोस्कोप Canvas ॲनिमेशन [KenKaiii/Roamies](https://github.com/KenKaiii/Roamies) वरून प्रेरित व कस्टमाईज केलेले आहे.

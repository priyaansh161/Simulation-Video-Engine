# Live-streaming Awkward Scale with OBS (Windows 11)

Goal: stream the creation of videos on @awkwardscale while the AI assistant works, without ever showing a secret.

## 1. Enable live streaming on YouTube (do this first, 24 h lead time)
1. YouTube Studio → **Settings → Channel → Feature eligibility → Intermediate features** → **Verify phone number** (code by text or call).
2. Then open **Create → Go live** once. YouTube may take **up to 24 hours** to activate live streaming. Do this a day before you want to stream.
3. Check eligibility on the same Feature eligibility tab. You need a verified channel and no live-streaming restrictions in the last 90 days. Some YouTube pages state subscriber minimums for *mobile* streaming only; a computer with OBS does not need them. Whatever that tab says today is the final word.

## 2. Install OBS and run the wizard
1. Download OBS Studio only from **obsproject.com** and install it.
2. On first launch the **Auto-Configuration Wizard** opens (re-open: **Tools → Auto-Configuration Wizard**). Choose **Optimize for streaming**, canvas 1920x1080, **30 FPS**, service **YouTube**, then connect your account (see section 3).
3. Check these in **Settings → Output** (Advanced mode):
   - Encoder: **NVIDIA NVENC H.264** if your laptop has an NVIDIA GPU, otherwise **x264** (more CPU use; try preset veryfast).
   - Rate control **CBR**, bitrate **4,500-6,000 kbps** (YouTube's range for 1080p30 is roughly 3-8 Mbps; use the low end if your Wi-Fi is weak).
   - **Keyframe interval 2 s.**
   - Audio bitrate **128-160 kbps** (Settings → Audio, 44.1 or 48 kHz stereo).
4. Settings → Video: base and output 1920x1080, **30 FPS**.
5. Use a wired connection or strong Wi-Fi. Plug the laptop in.

## 3. Connect to YouTube (and protect the key)
- Preferred: **Settings → Stream → Service YouTube → Connect Account** (browser sign-in; no key to copy).
- Fallback: copy the **stream key** from YouTube Studio → Go live → Stream settings, paste into **Settings → Stream** (Service "YouTube - RTMPS").
- **The stream key is a secret.** Anyone with it can broadcast on your channel. Never paste it in chat, never show Settings → Stream or the Studio stream-settings page on screen. If it leaks, click the reset/regenerate button in YouTube Studio.

## 4. Scenes
Create a scene **"Build"** and add sources (bottom-left **+**):
- **Window Capture**: Claude desktop app (capture method *Windows 10 (1903 and up)*; untick "Capture Cursor" if you prefer).
- **Window Capture**: terminal or browser window showing the Remotion/Three.js preview.
- **Media Source** or a second Window Capture of a video player showing rendered clips.
- Optional **Video Capture Device**: webcam in a corner.
- Audio: **Mic/Auxiliary** and **Desktop Audio** (Settings → Audio). Aim for mic peaks in the yellow (about -12 dB), music/desktop audio around -20 to -30 dB.
- Also make scenes **"Starting soon"** (image/text), **"Be right back"** and a plain **"Hidden"** scene.
- **Panic hotkey:** Settings → Hotkeys → set "Switch to scene: Hidden" (e.g. Ctrl+Alt+H) and "Mute" for mic and desktop audio. Test it.
- Never use **Display Capture** (whole screen). Window Capture shows only the chosen window, so notifications and other windows stay out. Pop-ups that sit inside a captured window still appear.

## 5. Privacy checklist before going live
- [ ] Windows Do Not Disturb on; close mail, chat, password manager.
- [ ] No `.env` or `secrets/` files open in any editor, tab or file explorer. Don't run commands that print them.
- [ ] No API keys, tokens or your email visible (browser profile menu, Claude account menu, terminal prompt).
- [ ] No full file paths with personal names (the OneDrive path contains one): use a short folder alias, or hide the path bar/prompt, or work from a renamed junction.
- [ ] Capture only specific windows (section 4), never the full screen.
- [ ] Do a **Private or Unlisted test stream** first, 5 minutes, then **watch it back** and pause on every frame with text.
- [ ] Tell the assistant not to read or echo secrets while live.

## 6. YouTube Studio live settings
Create → **Go live → Stream** (use **Schedule stream** for a future time; it gives a shareable link and a waiting room).
- **Title/description:** e.g. "Building an AI-animated what-if video live | Awkward Scale". Say that the assistant is an AI and the videos are AI-produced.
- **Visibility:** Private/Unlisted for the test, Public only when you decide.
- **Category:** Science & Technology (or Entertainment).
- **Audience:** "No, it's not made for kids".
- **Altered content / synthetic media:** answer **Yes** (AI-generated visuals/voice that look realistic) as the form prompts; when unsure, disclose.
- **Latency:** *Normal* for most quality; *Low* if you chat live; *Ultra-low* only for heavy interaction (can lower quality).
- **DVR:** On (viewers can rewind; also lets you save it as a replay).
- Check the stream health panel: **Good** before clicking **Go live**.

## 7. 10-line pre-flight checklist
1. Phone verified, live access active.
2. Laptop on charger, Wi-Fi/ethernet stable.
3. Windows notifications off.
4. OBS: 1080p30, CBR, keyframe 2 s, audio 128-160 kbps.
5. Only window captures in the scene; no full screen.
6. Stream key hidden; Settings → Stream closed.
7. `.env`, `secrets/`, email, password manager: closed.
8. Mic and desktop audio levels checked, hotkeys tested.
9. Studio title, AI disclosure, not-for-kids, DVR set.
10. Test stream watched back; then start, wait for "Good" health.

**Common problems**
- *Dropped frames / "network" warning:* lower bitrate to 3,500-4,500 kbps, use ethernet, close cloud sync (pause OneDrive while streaming).
- *Encoding overloaded:* switch to NVENC, or x264 veryfast, or drop to 720p30.
- *Black capture window:* run OBS and the app at the same privilege level, change the capture method (Windows 10 1903+ ↔ BitBlt), and on dual-GPU laptops set OBS to the same GPU in Windows Settings → Graphics.
- *No audio:* check Desktop Audio/Mic device in Settings → Audio, the Audio Mixer isn't muted, and Windows privacy lets apps use the microphone.
- *Studio says "no data":* wait 10-20 s after starting; confirm you're signed in to the right channel.

## Sources
- YouTube Help, [Get access to intermediate and advanced features](https://support.google.com/youtube/answer/9891124)
- YouTube Help, [Get started with live streaming](https://support.google.com/youtube/answer/2474026)
- YouTube Help, [Choose live encoder settings, bitrates, and resolutions](https://support.google.com/youtube/answer/2853702)
- OBS Project, [Quick Start Guide](https://obsproject.com/kb/quick-start-guide)
- OBS Project, [How to stream to YouTube with OBS Studio](https://obsproject.com/forum/resources/how-to-stream-to-YouTube-with-OBS-Studio.232/)

Note: written from search results, not full page reads. Menu names change; the 24 h wait and subscriber thresholds especially should be confirmed in YouTube Studio.

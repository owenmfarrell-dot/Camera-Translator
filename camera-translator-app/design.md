# Camera Translator App - Design Document

## Overview
A mobile app that lets users point their camera at text (signs, books, menus) and instantly see a translated version overlaid on the image. Includes ad monetization to support the MVP.

---

## Screen List

### 1. **Home Screen**
- Banner ad at bottom (non-intrusive)
- Large "Start Scanning" button (primary action)
- Quick access to recent scans (carousel or list)
- Language selector dropdown
- History button (navigation to History screen)

### 2. **Camera Screen**
- Full-screen live camera view
- Text detection indicator (shows when text is detected)
- Tap-to-capture button (centered at bottom)
- Auto-detect toggle (optional)
- Back button to return to Home

### 3. **Results Screen**
- Detected text displayed with translation
- Toggle buttons: Original | Translated | Side-by-side
- Overlay image showing text on camera capture
- Save to History button
- Share button
- Interstitial ad (after every 2-3 translations, skippable after 5 seconds)
- Back to Camera button

### 4. **History Screen**
- List of past scans with thumbnails
- Tap to reopen translation
- Delete individual items
- Clear all history option
- Native ad blended into list (looks like "suggested app" tile)

### 5. **Settings Screen** (Optional for MVP)
- Language preferences
- Ad preferences (opt-in to reward ads)
- Clear history
- About / Privacy

---

## Primary Content and Functionality

### Home Screen
- **Content**: Welcome message, language selector, recent scans carousel
- **Functionality**: 
  - Tap "Start Scanning" → Navigate to Camera Screen
  - Tap recent scan → Navigate to Results Screen with cached data
  - Change language → Update app-wide language preference
  - Tap History → Navigate to History Screen

### Camera Screen
- **Content**: Live camera feed from device camera
- **Functionality**:
  - Real-time text detection (visual indicator when text is found)
  - Tap capture button → Capture image and send to OCR
  - Auto-detect toggle → Automatically capture when text is detected
  - Back button → Return to Home

### Results Screen
- **Content**: Captured image, detected text, translated text, overlay options
- **Functionality**:
  - Toggle Original/Translated/Side-by-side → Update overlay display
  - Save to History → Store scan result locally
  - Share → Open system share sheet
  - Interstitial ad (every 2-3 scans)
  - Back to Camera → Return to Camera Screen

### History Screen
- **Content**: List of past scans with small thumbnails and detected text preview
- **Functionality**:
  - Tap scan → Navigate to Results Screen with cached data
  - Swipe to delete → Remove individual scan
  - Clear all → Remove all history
  - Native ad tile (blended into list)

---

## Key User Flows

### Flow 1: First-Time Scan
1. User opens app → Home Screen
2. Tap "Start Scanning" → Camera Screen
3. Point camera at text → Text detection indicator appears
4. Tap capture button → Image captured
5. OCR processes text → Results Screen
6. See translated text with overlay
7. Tap Save → Stored in History
8. Tap Back to Camera → Return to Camera Screen

### Flow 2: Reward Ad Unlock
1. User completes 3 scans
2. Results Screen shows "Watch ad for 30 min unlimited scans"
3. Tap reward ad → Video plays
4. After completion → 30-minute timer starts
5. During timer → No interstitial ads shown
6. After timer expires → Ads resume

### Flow 3: View History
1. User taps History button → History Screen
2. See list of past scans
3. Tap scan → Results Screen with cached data
4. Modify overlay or share
5. Tap Back → Return to History

---

## Color Choices

| Element | Color | Hex |
|---------|-------|-----|
| Primary (Buttons, Accents) | Vibrant Blue | #0A7EA4 |
| Background | White | #FFFFFF |
| Surface (Cards) | Light Gray | #F5F5F5 |
| Text (Primary) | Dark Gray | #11181C |
| Text (Secondary) | Medium Gray | #687076 |
| Border | Light Gray | #E5E7EB |
| Success | Green | #22C55E |
| Error | Red | #EF4444 |
| Ad Container | Subtle Gray | #F0F0F0 |

---

## Technical Considerations

### OCR Implementation
- Use **Google ML Kit** for real-time text detection (fast, accurate)
- Fallback to **Tesseract.js** if ML Kit unavailable
- Process images locally (no cloud upload for privacy)

### Translation
- Use **Google Translate API** or **DeepL API**
- Support 5-10 common languages: English, Spanish, French, Chinese, Japanese, German, Portuguese, Italian, Korean, Arabic
- Cache translations to reduce API calls

### Ad Monetization
- **Banner Ad**: Bottom of Home Screen (always visible)
- **Interstitial Ad**: After every 2-3 translations (skippable after 5 seconds)
- **Native Ad**: Blended into History list (looks like app recommendation)
- **Reward Ad**: "Watch ad for 30 min unlimited scans" (optional, best UX)

### Local Storage
- Use **AsyncStorage** for scan history, language preferences, ad tracking
- Store image thumbnails and detected text locally
- No backend required for MVP (guest mode only)

---

## Success Metrics
- Time to first translation < 5 seconds
- % of users completing first scan
- Ad impressions per session
- Retention after Day 1 / Day 7
- Average scans per user per day

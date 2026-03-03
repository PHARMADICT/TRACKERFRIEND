# 💊 BootsRx — Shift Log & Mandatory Checklist PWA

A progressive web app for **Boots Pharmacy pharmacists** to manage shifts, mandatory checklists, proof attachments, and clock records — all saved locally on your iPhone.

---

## ✨ Features

| Feature | Details |
|---|---|
| **3D Flip Widget** | Taps START SHIFT → widget flips 180° revealing urgent reminders |
| **Name + Message** | *"VYSAKH!! TAKE THE KEY!!"* — fully customisable in Settings |
| **8-Hour Countdown** | Live HH:MM:SS timer counting down from shift start |
| **3 Long Vibrations** | Fires on START SHIFT and at shift start time alarm |
| **Mandatory Checklist** | Clock In · Temp Chart · Key Sign · Handover · Cash · Sales |
| **Proof Photos** | FINISH SHIFT locked until photo(s) attached |
| **Clock Records** | Every shift: Clock In, Clock Out, Total Hours saved forever |
| **Export CSV** | One tap to get all clock records as a spreadsheet |
| **Custom Tasks** | Add your own tasks (e.g. CD Book Check) in Settings |
@@ -20,51 +20,51 @@ A progressive web app for **Boots Pharmacy pharmacists** to manage shifts, manda
| **Timetable OCR** | Upload rota photo → auto-scan → tap shift time to set |
| **Shift History** | All completed shifts stored locally with full details |
| **Offline Ready** | Full offline support via Service Worker |
---

## 📱 Install on iPhone

1. Open `index.html` URL in **Safari** (not Chrome)
2. Tap the **Share** button (box with arrow)
3. Tap **Add to Home Screen**
4. Tap **Add** — icon appears on your home screen
5. Open from home screen — runs as a standalone app ✅

---

## 🗂 File Structure

```
bootsrx/
├── index.html          ← Main PWA entry point
├── manifest.json       ← PWA manifest (name, icons, display)
├── sw.js               ← Service worker (offline caching)
├── css/
│   └── style.css       ← All styles (variables, flip card, animations)
├── js/
│   ├── state.js        ← State management + localStorage
│   ├── timer.js        ← 8hr countdown, alarm polling, vibration
│   ├── checklist.js    ← Task list render + interactions
│   ├── timetable.js    ← OCR upload + manual entry
│   ├── ui.js           ← All UI rendering, nav, settings, summary
│   └── app.js          ← Entry point, SW registration, global fns
└── icons/
    ├── icon-72.png     ← PWA icons (all sizes)
    ├── icon-96.png
    ├── icon-128.png
    ├── icon-144.png
    ├── icon-152.png
    ├── icon-192.png
    ├── icon-384.png
    └── icon-512.png
```

---

## 🚀 Deploy on GitHub Pages

1. Create a new GitHub repo (e.g. `bootsrx`)
2. Upload **all files** keeping the folder structure
3. Go to **Settings → Pages**
4. Set Source: **Deploy from a branch**, branch: `main`, folder: `/ (root)`
5. Save — your PWA is live at `https://yourusername.github.io/bootsrx/`

---

## ⚙️ Customise

Open the app → **Settings tab** to change:

- **Your Name** — shown on widget flip (e.g. `VYSAKH`)
- **Shift Duration** — countdown timer (default: 8 hours)
- **Flip Message** — urgent reminder text (e.g. `TAKE THE KEY!!`)
- **Alarms** — toggle shift start alarm + 15-min warning
- **Custom Tasks** — add/remove checklist items
- **Export** — JSON full backup or CSV clock records

---

## 🔒 Mandatory Rules (enforced)

The **FINISH SHIFT** button is locked until:
- ✅ Shift started (START SHIFT pressed)
- ✅ Staff name(s) entered
- ✅ All **required** tasks completed (marked with blue dot)
- ✅ At least one proof photo attached

---

## 📊 Clock Records & CSV Export

Every finished shift is automatically saved with:
- **Date** and **Day of week**
- **Scheduled** start/end times
- **Actual** clock-in and clock-out times
- **Total duration**
- **Staff names**

Export as CSV to paste into a spreadsheet or send to your manager.

---

## 🛠 Tech Stack

- **Vanilla JS** — no frameworks, fast and lightweight
- **CSS Custom Properties** — consistent design tokens
- **3D CSS Transforms** — widget flip animation
- **IndexedDB-compatible localStorage** — persistent offline storage
- **Tesseract.js** — in-browser OCR for rota image scanning
- **Service Worker** — full offline support
- **Web Vibration API** — haptic feedback on iPhone

---

## 📝 Checklist Items (Default)

**SHIFT START** (Required)
- Clock In ⭐
- Temperature Chart (Inside °C + Outside °C) ⭐
- Key Sign ⭐
- Take Key ⭐

**DURING SHIFT** (Optional)
- Fridge Temperature Check
- Near Expiry Check

**HANDOVER** (Required)
- E-Key Handover ⭐
- E-Cash Handover ⭐
- Sales Update in Tracker ⭐
- Waste Disposed
- Dispensary Cleared

*Custom tasks can be added in Settings.*

---

## License

Personal use — Boots Pharmacy pharmacist tool. Not affiliated with Boots UK Ltd.

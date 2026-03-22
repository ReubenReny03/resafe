<p align="center">
  <img src="assets/icon.png" width="120" alt="Resafe logo" />
</p>

<h1 align="center">Resafe</h1>

<p align="center">
  A private, offline-first vault for your cards, documents, and sensitive files.
  <br />
  Built with React Native + Expo. Everything stays on your device.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Android-brightgreen?style=flat-square" />
  <img src="https://img.shields.io/badge/built%20with-Expo%2054-blue?style=flat-square&logo=expo" />
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square" />
</p>

---

## What is Resafe?

Resafe is a personal privacy vault app that lets you store scanned cards (ID, credit, loyalty), documents (PDFs, photos, ZIPs), and structured notes behind a PIN lock — all completely offline. No cloud sync, no account required, no data leaves your device.

---

## Features

| | Feature |
|---|---|
| 🔒 | **PIN lock** — SHA-256 hashed PIN stored in SecureStore, required on every open |
| 🗂️ | **Folders** — Organise your vault into named folders with custom icons |
| 💳 | **Cards** — Store front & back images of any card with a flip animation |
| 📄 | **Documents** — Attach images, PDFs, ZIPs, or any file type |
| 🏷️ | **Custom fields** — Add structured key/value details to any card or document |
| 📋 | **One-tap copy** — Copy any field value to clipboard instantly |
| 📤 | **Share & Download** — Share or save images and files directly from the vault |
| 🔍 | **Search** — Full-text search across all items in your vault |
| 💾 | **Backup & Restore** — Export your entire vault (with images) to a single `.resafe` file and restore it on any device |
| 🌑 | **Dark mode** — Material Design 3 dark theme throughout |

---

## Screenshots

> _Coming soon_

---

## Tech Stack

- **React Native** via Expo SDK 54
- **React Navigation v7** — Stack + Bottom Tabs
- **AsyncStorage** — vault data persistence
- **expo-secure-store** + **expo-crypto** — PIN hashing & secure storage
- **expo-image-picker** — camera & gallery access
- **expo-document-picker** — any file type support
- **expo-file-system** (next API) — backup read/write
- **expo-sharing** — file sharing
- **expo-media-library** — save images to gallery
- **expo-clipboard** — one-tap field copy
- **expo-linear-gradient** — CTA buttons
- **Manrope + Inter** fonts via @expo-google-fonts

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (for development)

### Install & Run

```bash
git clone https://github.com/ReubenReny03/resafe.git
cd resafe
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone.

---

## Build APK

This project uses [EAS Build](https://docs.expo.dev/build/introduction/).

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

The `preview` profile produces a direct-install `.apk`. The `production` profile produces an `.aab` for the Play Store.

---

## Project Structure

```
resafe/
├── App.js                     # Entry point, font loading, nav init
├── app.json                   # Expo config + permissions
├── eas.json                   # EAS build profiles
├── assets/                    # Icons, splash screen
└── src/
    ├── components/            # Reusable UI (AppBar, PinPad, DeleteModal, …)
    ├── hooks/                 # useAuth, useVault
    ├── navigation/            # AppNavigator (Stack + Tabs)
    ├── screens/               # All screens
    ├── storage/               # authStorage, vaultStorage, backupStorage
    ├── theme/                 # colors, typography, spacing
    └── utils/                 # fieldCallback (modal ↔ screen data passing)
```

---

## Privacy

- **No network requests.** The app has no internet permission and makes no outbound connections.
- **No analytics, no tracking, no ads.**
- All data is stored locally in AsyncStorage and the device filesystem.
- PIN is never stored in plain text — it is SHA-256 hashed with a random salt before being written to SecureStore.

---

## License

MIT © [Reuben Reny](https://github.com/ReubenReny03)

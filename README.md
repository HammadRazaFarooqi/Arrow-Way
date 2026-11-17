# Arrow Way

Arrow Way is an offline puzzle game built with React Native 0.88.1, React 19.3.0 and Expo SDK 58. Tap an arrow with a clear route to send it off the grid. A blocked arrow stays in place and costs one of your three lives.

## Run on Windows with Expo Go

1. Extract the ZIP and open PowerShell in the `Arrowway` folder. Use [Node.js 24 LTS](https://nodejs.org/en/download) version 24.3 or later.
2. Install and start the app.

   ```powershell
   npm ci
   npm start
   ```

3. Install the [SDK 58 version of Expo Go for Android](https://expo.dev/go?sdkVersion=58&platform=android&device=true). Expo's page points to Google Play when that version is current. Use its version picker if the Play Store version has moved to a newer SDK. Connect the phone and PC to the same Wi-Fi and scan the QR code from Expo Go. If the LAN connection fails, try `npx expo start --go --tunnel`.

Expo Go supports basic UI and gameplay testing. Google Mobile Ads adds native modules and requires a development build. The ad slot stays empty in Expo Go, and the rewarded revive is unavailable there. Check the native splash in an installed build.

## Test AdMob on Android

### Local development build

1. Install Android Studio with the SDK required by Expo SDK 58 (compile SDK 37), Android SDK Platform-Tools, and the version of Build-Tools and NDK requested by the build. Configure `ANDROID_HOME` and add its `platform-tools` folder to PATH. Use Android Studio's bundled JDK or a compatible standalone JDK. See [Expo's Android setup instructions](https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=physical&mode=development-build).
2. Start an Android Studio emulator with Google Play services, or connect an Android phone with USB debugging enabled. Accept the device's USB debugging prompt.
3. From the project folder, run:

   ```powershell
   adb devices
   npm run android
   ```

   This generates the Android project, builds and installs the development app, and starts Metro. For later JavaScript changes, start Metro with `npm run start:dev`.

### EAS development APK

If you prefer a hosted build, use your Expo account and the included development profile.

```powershell
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile development
npm run start:dev
```

Install the APK from the EAS build page and open it using the development server QR code. If EAS prompts you to create or link an Expo project, follow its prompt. Rebuild and reinstall the app whenever you change native dependencies or AdMob plugin settings. For a previously generated local Android directory, run `npx expo prebuild --platform android` before rebuilding.

### What to check

| Placement | Expected result |
| --- | --- |
| Main menu | A Google test banner can appear below the menu. |
| Level cleared | A loaded interstitial can appear after the final arrow exits. The result opens immediately when no ad is ready. |
| Out of lives | The optional rewarded ad restores exactly one life after the SDK confirms the reward. Closing early grants no life. |
| Offline or ads disabled | The board and retry flow work. Unavailable ads leave no progression gate. |

Use **Settings → Disable test ads** during development to test the ad-free path. The checked-in `src/ads/config.json` contains Google's official test IDs and a clearly labelled set of production placeholders. The shipped configuration requests test ads only. See [Google's Android test ad units](https://developers.google.com/admob/android/test-ads) and the [AdMob Expo setup guide](https://docs.page/invertase/react-native-google-mobile-ads/installation/expo).

## Features and puzzle progression

- Original launcher icon, native splash and sound effects. The app loads the save before opening the main menu.
- Directional arrow exits, blocked-path feedback, three lives and a one-time rewarded revive per level. A retry starts the same puzzle with three lives and preserves whether its ad revive was already used.
- Pause, resume and restart. The app settles a move already accepted before a pause or background event exactly once, then pauses if the level is still active.
- Saved level, remaining arrows, lives and settings using local storage. Sound, haptics and Reduce Motion are configurable, and the game also respects the device's Reduce Motion setting.
- A fit-to-screen board with two zoom steps and drag-to-pan for larger grids. Arrow accessibility labels describe direction, position and blocked or clear status.
- Deterministic levels with validated clear sequences. Grid increases start at levels 14, 33 and 65. The maximum is 16 × 16. The generator continues producing new boards after the size and density limits are reached.

| Level starts at | Grid |
| ---: | --- |
| 1 | 10 × 10 |
| 14 | 12 × 12 |
| 33 | 14 × 14 |
| 65 | 16 × 16 |

Adjust the milestones in `src/game/difficulty.ts`. To see a level's seed, board and solution, run `npm run level -- 14`, or use **Settings → Development only → Show solution** in a development session.

## Verification

```powershell
npm run typecheck
npm test
npm run check:sdk
npm run export:android
```

The generator suite replays 300 solutions, checks that every move follows the correct path, checks milestone sizes and difficulty trends, and verifies seed repeatability. The flow tests cover life loss, level failure, retry, reward gating, repeated ad events, level completion and progression to a larger grid.

Refer to [TESTING.md](TESTING.md) for the checks performed on this ZIP and the Android device checklist.

## Before publishing

- Check the availability of **Arrow Way** in the app stores and relevant trademark databases.
- Choose your own final Android package ID and iOS bundle identifier before creating store listings.
- Replace the ad placeholders and connect production IDs only after reviewing the applicable consent and store disclosure requirements. The delivered project is configured for Google test ads.
- Play through on Android hardware and confirm native ads, audio, vibration, startup artwork, touch handling and animation performance. Verify on iOS separately if you plan to publish there.

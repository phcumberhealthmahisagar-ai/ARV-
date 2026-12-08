# Rabies Dose Planner (Android + offline web app)

A small date-planning app for intradermal anti-rabies vaccine visits. It has no patient-name or patient-record fields and stores only the last selected first-dose date on the device.

## Date calculation

Day 0 is the date the first vaccine dose was actually given. The app adds the labelled number of full calendar days to that date:

- Day 0: first-dose date
- Day 3: first-dose date + 3 calendar days
- Day 7: first-dose date + 7 calendar days
- Day 28: first-dose date + 28 calendar days

**Example:** for a first dose on **09/12/2026** (9 December 2026), the app shows:

| Visit | Date |
|---|---|
| Day 0 | 09/12/2026 |
| Day 3 | 12/12/2026 |
| Day 7 | 16/12/2026 |
| Day 28 | 06/01/2027 |

This is a date-planning aid, not a substitute for medical advice. Follow the treating clinician or vaccination clinic if their instructions differ.

## App logo

The custom Rabies Dose Planner logo is included in `public/branding/rabies-dose-planner-logo.png`. A simplified calendar, shield, dog and syringe mark is used for the app header, browser/PWA icon and Android launcher icon so it stays legible at small sizes. The GitHub Actions workflow applies the Android launcher icon files when it creates the native Android project.

## Build an Android APK using GitHub Actions

1. Create a new GitHub repository.
2. Extract this ZIP on your computer.
3. Upload the **contents of the `rabies-dose-planner` folder** to the root of the GitHub repository. Make sure `.github/workflows/build-android.yml` is included at that exact path.
4. Commit and push to the `main` branch (or `master`). GitHub Actions will start automatically.
5. In the repository, open **Actions** → **Build Android APK** → the latest successful run.
6. Under **Artifacts**, download `rabies-dose-planner-android-apk`. Extract the artifact ZIP to get `app-debug.apk`.
7. Transfer `app-debug.apk` to the Android phone and install it. Android may ask you to allow installation from the app used to open the APK.

You can also start a build manually from **Actions** → **Build Android APK** → **Run workflow**.

### ZIP vs APK

The ZIP provided with this project is the source project for GitHub; it is not itself an Android installer. GitHub Actions builds the installable `app-debug.apk` and attaches it as a workflow artifact. This is a debug-signed APK for direct testing/sideloading, not a Play Store release APK.

## Run locally

Requires Node.js 20 and Java 17 for Android builds.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. To build the static web app:

```bash
npm run build
```

To create and build Android locally:

```bash
npm run build
npx cap add android
npx cap sync android
node scripts/apply-android-icons.mjs
cd android
./gradlew assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

## Features

- Calculates Day 0, Day 3, Day 7 and Day 28 dates using full calendar-day offsets.
- Defaults to the phone's current local date.
- Lets the user select a different first-dose date.
- Copies all four visit dates to the clipboard.
- Remembers only the last selected date on that device.
- Offline support after assets are cached or packaged in the Android app.
- Custom app logo and Android launcher icon.

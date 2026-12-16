# Focus

Focus is a quiet, iPod-inspired home screen for Android. It keeps its notes,
lists, settings, imported music, and gym logs on the device; it does not need
an account or a network connection to run. The Gym section uses the Reps
workout tracker, packaged with its required runtime assets for offline use.
Online backup and iPod inbox syncing are disabled; Reps supports local backup
files. Reps is adapted from [SammyJ3000/reps-gym-app](https://github.com/SammyJ3000/reps-gym-app)
under its included MIT license.

The minimum Android version is 8 (API 26). Focus does not require Google Play
Services or Huawei Mobile Services and requests no Internet permission.

## Build an APK

No Android Studio installation is needed. Push this folder to a GitHub
repository and open **Actions**. The **Build APK** workflow runs on pushes, or
you can start it with **Run workflow**. Download the `focus-debug-apk` artifact
from the finished run and install `app-debug.apk` on your Android device.

For a local build, install Node.js 24+, Java 21, and the Android SDK, then run:

```sh
npm ci
npm run gym:build
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`.

## Preview the app

```sh
python3 -m http.server -d www
```

Open `http://localhost:8000` in a browser.

## Use Focus as your home screen

On Android, open **Settings → Apps → Default apps → Home app** and choose
**Focus**. The exact menu labels vary by phone.

## Customize

- The Focus home screen and settings are in [`www/index.html`](www/index.html).
- The Gym app source is in [`src/gym/app.jsx`](src/gym/app.jsx); run
  `npm run gym:build` after editing it. Its runtime assets and licenses are in
  [`www/gym/`](www/gym/).
- In a workout, swipe a set row left to delete it; hold its numbered handle
  and drag it to reorder.
- The Home screen’s “This week” strip is a progress summary, not a selector;
  the session rows on Train open that session’s editor.
- At the end of the full programme, “Download summary” saves a JSON file with
  the plan, logged sessions, weigh-ins, and photos from the first and last
  programme weeks.
- Select multiple progress photos at once. Open a photo full-screen to pinch or
  use the zoom controls, then swipe or use the arrows to browse the gallery.
- “Compare” shows the first and latest photos side by side; tap it to choose
  different photos to compare.
- Gym streaks now count consecutive weeks where every planned session is
  logged. Saved sessions update total visits automatically; you can add or
  remove past visits to include workouts from before using Focus.
- Wordle offers an offline daily puzzle and a replayable practice mode. Both
  modes save progress on this device.
- The To Do List reorders live as you drag a task's handle; the up/down arrow
  keys also work when a handle is focused.
- Android Back steps through Gym's open sheets and screens before returning
  from Gym to Focus's home screen. Other Focus sections return to the home
  screen directly. The last open section is restored when Focus is reopened.
- Change `appId` and `appName` in [`capacitor.config.json`](capacitor.config.json)
  before sharing the app. Use a unique reverse-domain ID, such as
  `com.yourname.focus`. If you change the ID, also update `applicationId` and
  `namespace` in `android/app/build.gradle`; if you change the name, update the
  app label in `android/app/src/main/res/values/strings.xml`.
- The status-bar option is in Settings. Swipe down from the top edge to reveal
  the status bar temporarily when it is hidden; the setting is reapplied when
  you return to Focus.
- Settings also has a shortcut to Android's Home app settings, where you can
  choose Focus or another installed launcher as the default.

The APK built by GitHub Actions is a debug build for personal use. A signed
release build can be added later.

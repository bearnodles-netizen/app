# Focus

Focus is a quiet, iPod-inspired home screen for Android. It keeps its notes,
lists, settings, and imported music on the device; it does not need an account
or a network connection to run.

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

- The app is a single file: [`www/index.html`](www/index.html).
- Change `appId` and `appName` in [`capacitor.config.json`](capacitor.config.json)
  before sharing the app. Use a unique reverse-domain ID, such as
  `com.yourname.focus`. If you change the ID, also update `applicationId` and
  `namespace` in `android/app/build.gradle`; if you change the name, update the
  app label in `android/app/src/main/res/values/strings.xml`.
- The preset gym exercises are in the `GYM` list near the top of the script.

The APK built by GitHub Actions is a debug build for personal use. A signed
release build can be added later.

# Simple Budget

A web app wrapped for Android with Capacitor. It lets you add wallets and track expenses with tags. Amounts are displayed in USD, expenses cannot exceed the selected wallet's balance, and data is stored in local storage.

## Web app

1. Run `npm test`.
2. Run `python3 -m http.server 8080 --directory www`.
3. Open `http://localhost:8080`.

## Android

1. Install Node.js 22 or later and Android Studio with the Android SDK.
2. Run `npm install`.
3. Run `npx cap sync android`.
4. Run `cd android && ./gradlew assembleDebug`.

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

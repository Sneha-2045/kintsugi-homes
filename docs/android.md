# Rylestate Android build

The Android project bundles a local TanStack Start SPA using Capacitor 8. The website retains its Nitro build. Mobile public listing reads use the existing production APIs at https://www.rylestate.com through Capacitor's native HTTP transport. Location Intelligence also uses native HTTP on Android and retains the service's existing access requirements.

## Build

Install Node 22.13 or later in the 22.x line, Java 21, and Android SDK 36. From the repository root run

```sh
npm ci
npm run android:sync
npm run android:bundle
```

Sync builds `mobile-dist/` and copies it into the Android project. Open `android/` in Android Studio for native development. Gradle produces the unsigned release bundle at `android/app/build/outputs/bundle/release/app-release.aab`.

The application ID is `com.rylestate.app`, version name `1.0.0`, and version code `1`. Minimum SDK is 26 and target SDK is 36. The Play icon is `mobile-web/play-icon-512.png`. Launcher and splash artwork live under `android/app/src/main/res/`.

## Mobile location resources

The rental market snapshot calculates counts and median asking rents from public Rylestate property inventory. It can differ from the website's rental feed. The location directory combines that inventory, available bundled listing records and the public rental city list. City pages load rental listings on demand. Inventory and directory results are cached in memory for 15 minutes, and failed loads may be retried. The snapshot and sitemap loaded on Android, and the Albuquerque city page opened from the snapshot. Other cities and large inventories still need verification.

## Verification and release status

- Android API 35 emulator — bundled home, rental search with price and bedroom filters, rental details, property details and Android Back to the filtered results passed. Buy displayed sale listings and opened the matching property. Property map page rendered. Screen layouts were checked at 1080 × 2400 and 720 × 1280.
- Opening a public property URL explicitly in the app worked from both warm and cold starts. Android's verified website association was not tested. Compact floating-control spacing was adjusted and checked on the rebuilt app.
- Android Nearby Places reached the existing service and displayed its sign-in requirement. Signed-in results, maps and travel comparisons remain unverified.
- Public production API smoke tests (`node --test scripts/check-mobile-public-data.mjs`) passed inventory/detail, rental filter/detail and the Repliers sale query used by the Buy screen. All three passed without modifying production data.
- `npm run test:comparison` passed 11 tests. `npm run test:concierge` passed 12 tests. `npm run build` and `npm run android:sync` passed. Gradle `bundleRelease` and `assembleDebug` passed.
- Repository-wide `npx tsc --noEmit` failed on existing errors across the website and server. The changed mobile modules and report route had no reported errors.
- Authentication and session persistence, profile and password changes, booking and cancellation, uploads, payment and webhook confirmation, concierge on Android, offline behavior and external links have not been verified end to end. Verified Android App Links remain outstanding.
- Registration, profile updates, booking, uploads and payment outcomes require an isolated test environment to exercise without changing production records or initiating real payments. Signed-in Location Intelligence and permission behavior remain unverified.

The bundle is unsigned and has not been published. Before Play submission, complete the outstanding device tests, verify app links, review current Play requirements, configure release signing and complete the Play Console listing, privacy and policy declarations. The existing privacy page is https://www.rylestate.com/data-privacy. Production readiness has not been established.

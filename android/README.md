# Find It! Android wrapper

This is a Trusted Web Activity wrapper for the Find It! PWA at `https://find-it2.netlify.app/`.

- Play package ID: `com.deskapps.findit`
- The first Play upload must use this exact package ID.
- The PWA files must be deployed before building so `/manifest.webmanifest`, the app icons, and `/sw.js` are available from the production origin.
- A persistent upload keystore is required to sign Play bundles. Keep it private and backed up; future uploads must use the same upload key unless Google Play resets it.
- After signing, publish `/.well-known/assetlinks.json` on the PWA origin with the package ID and SHA-256 certificate fingerprint from the Play App Signing setup. Without a matching Digital Asset Links statement, Android will show browser UI around the web app.
- The current project README says Google Cloud Vision SafeSearch is prepared but not active in production. Configure the function secret and align the privacy notice before public release.

Bubblewrap setup/build commands:

```sh
npx @bubblewrap/cli update --skipVersionUpgrade
npx @bubblewrap/cli build
```

The Play Console app should be created as a free game. Challenge packs can still be monetised later as in-app purchases if that plan is restored; changing the app itself from free to paid after publication is not allowed.

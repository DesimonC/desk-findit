# Find it! for Google Play

The Android wrapper opens https://find-it2.netlify.app/ as a Trusted Web Activity. Play Console uses `findit.deskapps`. Internal release V1 already used code 2. Version 2.0.0 uses code 3.

## Build on the Chromebook

From the original checkout with the upload key at `android/android-keystore.jks`, run the following in the Linux terminal.

```bash
cd ~/desk-findit
git fetch origin main && bash -c "$(git show FETCH_HEAD:android/build-play-v2.sh)"
```

This builds from a temporary copy of the fetched Android sources without changing local tracked files. Enter the original passwords only in the local Bubblewrap prompts. Upload the resulting Find-it-v2.0.0-code3.aab to the intended test track. Keep the key private and backed up. Do not generate a replacement.

The public certificate in `/.well-known/assetlinks.json` is the Play signing certificate. The Chromebook uses the separate upload key. Verify the website serves that JSON over HTTPS before device testing. The game itself updates via Netlify. Confirm the agreement is remembered after relaunch, and test host review and guest rejoining. Play Integrity host enforcement remains separate from this release.

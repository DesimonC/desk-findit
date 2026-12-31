# Find It! hosting rollout

Only release the Android client, web client and findit-api together after a Play internal test. Existing Android 1.0.0 installations cannot request a hosting pass. Deploying the API by itself blocks existing hosts, including in-progress games.

## Configuration

1. Link a Google Cloud project to com.deskapps.findit in Play Console and enable Play Integrity. Set FINDIT_PLAY_PROJECT_NUMBER in the build machine's private Gradle properties. The default 0 leaves hosting disabled.
2. In Supabase Edge Function secrets set FINDIT_PLAY_SERVICE_ACCOUNT to the JSON credentials of a dedicated service account in the linked project authorised for Play Integrity decoding. Set FINDIT_HOST_SIGNING_KEY to an independent high-entropy secret (at least 32 random bytes, encoded as text). Keep both out of Git, the web bundle and Android resources.
3. Build the checked-in Android project with Gradle and the existing upload signing configuration. Preserve the custom launcher and manifest if regenerating with Bubblewrap. Check version code 2 is free. Verify Digital Asset Links against the Play app signing certificate.
4. Use a separate test deployment of the web client and Edge Function for internal testing. Point the test build's launcher, verified origin, and JS API configuration at that deployment. Deploy the entire findit-api directory including both new modules. Keep the same API gateway authentication configuration.
5. Run node --test tests/play-host.test.mjs. Test a Play-installed build with a licensed account on Android, and a browser or iPhone as guest. Check under-16, exactly 16, leap days, invalid dates, rejected proof, Play unavailability, and guest joining by link and code. Confirm only the host has the invitation button. Check host review, voting and deletion. Test host launch after a refresh or four-hour expiry, including reopening the app on the same device to resume from the saved session.
6. Drain active games before switching the production API and website. Verify the new Play release is available to hosts first. If rollback is necessary, restore the previous API and web release together.

## Limits

The device uses its clock and a self-declared date. This does not verify identity, age, parental authority or control downloads. The 16+ rule applies to hosting. The launcher checks Google Play as installer. Google verifies app recognition and licensing. The API issues a four-hour bearer pass held in tab memory. Relaunch after a reload. Never log proofs or pass headers. Invitation links and codes can be forwarded and are not proof that a guest is known to the host.

Review the actual child audience, Google Play Families requirements, data safety disclosures and permissions before release. Host verification does not provide parental controls for guest photo sharing.

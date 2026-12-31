#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
key="$PWD/android/android-keystore.jks"
out="$HOME/Find-it-v2.0.0-code3.aab"
[[ -s "$key" ]] || { echo "Original upload key missing at $key. Do not create another key." >&2; exit 1; }
[[ ! -e "$out" ]] || out="$HOME/Find-it-v2.0.0-code3-$(date +%Y%m%d-%H%M%S).aab"
work=$(mktemp -d "$HOME/findit-build.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
git archive FETCH_HEAD android | tar -x -C "$work"
cd "$work/android"
chmod +x gradlew
ln -s "$key" android-keystore.jks
node - <<'JS'
const manifest=require('./twa-manifest.json');
const fs=require('fs'), gradle=fs.readFileSync('app/build.gradle','utf8');
if(manifest.packageId!=='findit.deskapps'||manifest.appVersionCode!==3||manifest.appVersion!=='2.0.0'||
   !gradle.includes('applicationId "findit.deskapps"')||!gradle.includes('versionCode 3\n')||
   !gradle.includes('versionName "2.0.0"'))throw Error('Unexpected release settings');
JS
npx --yes @bubblewrap/cli build --signingKeyPath=android-keystore.jks --signingKeyAlias=findit-upload
python3 - <<'PY'
from zipfile import ZipFile
with ZipFile('app-release-bundle.aab') as bundle:
    files = bundle.namelist()
    if bundle.testzip() or not any(p.upper().startswith('META-INF/') and p.upper().endswith(('.RSA','.EC','.DSA')) for p in files):
        raise SystemExit('Bundle is damaged or missing its signature')
    manifest = bundle.read('base/manifest/AndroidManifest.xml')
    if b'findit.deskapps' not in manifest or b'2.0.0' not in manifest:
        raise SystemExit('Unexpected package or version in bundle')
PY
cp app-release-bundle.aab "$out"
printf '\nUpload this bundle to Google Play Console:\n%s\n' "$out"

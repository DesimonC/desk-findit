// Called only on the result decoded by Google, never on a client-supplied verdict.
export function validPlayVerdict(payload, now = Date.now()) {
  const pkg = "com.deskapps.findit";
  const request = payload?.requestDetails;
  const app = payload?.appIntegrity;
  const age = now - Number(request?.timestampMillis);
  return request?.requestPackageName === pkg &&
    request.requestHash === "5YbMFjr4DPvEl_j23YBE7ILmgl77RiHpHt-yZMFYX38" &&
    age >= -30000 && age <= 180000 &&
    app?.packageName === pkg && Number(app.versionCode) >= 2 &&
    app.appRecognitionVerdict === "PLAY_RECOGNIZED" &&
    payload.accountDetails?.appLicensingVerdict === "LICENSED";
}

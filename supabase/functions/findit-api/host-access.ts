import { importPKCS8, SignJWT, jwtVerify } from "npm:jose@5.10.0";
import { validPlayVerdict } from "./play-verdict.mjs";

const packageName = "com.deskapps.findit";
const accessDenied = () => Object.assign(new Error("Open the latest Google Play app to verify hosting access."), {code:"HOST_APP_REQUIRED"});

function signingKey() {
  const key = Deno.env.get("FINDIT_HOST_SIGNING_KEY");
  if (!key || key.length < 32) throw accessDenied();
  return new TextEncoder().encode(key);
}

export async function requireHostPass(pass: string) {
  try {
    await jwtVerify(pass, signingKey(), {algorithms:["HS256"], issuer:packageName,
      audience:"findit-host", requiredClaims:["exp","iat"], maxTokenAge:"4h"});
  } catch { throw accessDenied(); }
}

export async function verifyInstall(token: string) {
  try {
    if (typeof token !== "string" || token.length < 100 || token.length > 32768) throw accessDenied();
    const key = signingKey();
    const account = JSON.parse(Deno.env.get("FINDIT_PLAY_SERVICE_ACCOUNT") || "{}");
    const oauth = "https://oauth2.googleapis.com/token";
    const assertion = await new SignJWT({scope:"https://www.googleapis.com/auth/playintegrity"})
      .setProtectedHeader({alg:"RS256"}).setIssuer(account.client_email).setAudience(oauth)
      .setIssuedAt().setExpirationTime("5m").sign(await importPKCS8(account.private_key,"RS256"));
    const auth = await fetch(oauth,{method:"POST",signal:AbortSignal.timeout(8000),
      body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
    if (!auth.ok) throw accessDenied();
    const {access_token} = await auth.json();
    const result = await fetch("https://playintegrity.googleapis.com/v1/"+packageName+":decodeIntegrityToken",{
      method:"POST",signal:AbortSignal.timeout(10000),
      headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json"},
      body:JSON.stringify({integrity_token:token})
    });
    if (!result.ok || !validPlayVerdict((await result.json()).tokenPayloadExternal)) throw accessDenied();
    const hostPass = await new SignJWT({}).setProtectedHeader({alg:"HS256"})
      .setIssuer(packageName).setAudience("findit-host").setIssuedAt().setExpirationTime("4h").sign(key);
    return {hostPass};
  } catch { throw accessDenied(); }
}

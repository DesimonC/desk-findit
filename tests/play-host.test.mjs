import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { validPlayVerdict } from '../supabase/functions/findit-api/play-verdict.mjs';

const pkg = 'com.deskapps.findit';
const now = Date.now();
const good = {
  requestDetails: {requestPackageName:pkg, timestampMillis:String(now),
    requestHash:createHash('sha256').update('findit-host-16-v1').digest('base64url')},
  appIntegrity: {packageName:pkg, versionCode:'2', appRecognitionVerdict:'PLAY_RECOGNIZED'},
  accountDetails: {appLicensingVerdict:'LICENSED'}
};
test('Play licence, app, action, version and freshness are all required',()=>{
  assert.equal(validPlayVerdict(good,now),true);
  for(const [part,key,value] of [
    ['requestDetails','timestampMillis',now-181000],['requestDetails','timestampMillis',now+60000],
    ['requestDetails','requestPackageName','other'],['requestDetails','requestHash','other'],
    ['appIntegrity','packageName','other'],['appIntegrity','appRecognitionVerdict','UNRECOGNIZED_VERSION'],
    ['appIntegrity','versionCode','1'],['accountDetails','appLicensingVerdict','UNLICENSED'],
    ['accountDetails','appLicensingVerdict','UNEVALUATED']
  ])assert.equal(validPlayVerdict({...good,[part]:{...good[part],[key]:value}},now),false);
  assert.equal(validPlayVerdict({},now),false);
});
function loadClient(hash,allowed=true) {
  const calls=[],window={FINDIT_CONFIG:{apiUrl:'https://api.invalid/',publishableKey:'public'}};
  const location={hash,pathname:'/',search:''};
  const history={replaceState(a,b,url){location.cleaned=url;}};
  const fetch=async(url,options)=>{
    calls.push({url,options});
    return {text:async()=>JSON.stringify(allowed?{ok:true,data:{hostPass:'verified'}}:
      {ok:false,error:{code:'HOST_APP_REQUIRED',message:'Denied'}})};
  };
  vm.runInNewContext(readFileSync(new URL('../js/api.js',import.meta.url),'utf8'),
    {window,location,history,fetch,URLSearchParams,URL});
  return {api:window.FindItAPI,calls,location};
}
test('guests can join without Play proof and never gain hosting access',async()=>{
  const {api,calls}=loadClient('#join=AB23');
  await api.checkInstall();
  assert.equal(calls.length,0);
  await api.post('joinGame',{gameCode:'AB23',playerName:'Fox'});
  assert.equal(api.canHost(),false);
  assert.equal(calls[0].options.headers['x-findit-host-pass'],undefined);
});
test('only a successful proof exchange adds a host header and removes the launch proof',async()=>{
  const {api,calls,location}=loadClient('#playHost=secret');
  assert.equal(location.cleaned,'/');
  assert.equal(api.canHost(),false);
  await api.checkInstall();
  await api.checkInstall();
  assert.equal(calls.length,1);
  assert.equal(JSON.parse(calls[0].options.body).token,'secret');
  await api.post('createGame',{hostName:'Fox',challengeCount:3});
  assert.equal(calls[1].options.headers['x-findit-host-pass'],'verified');
  assert.equal(api.canHost(),true);
  const bad=loadClient('#playHost=invalid',false);
  await assert.rejects(bad.api.checkInstall(),/Denied/);
  assert.equal(bad.api.canHost(),false);
});

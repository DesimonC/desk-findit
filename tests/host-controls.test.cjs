const assert=require('node:assert/strict');
const test=require('node:test');
let runner;
const games=new Map(), files=new Set(), winners=[];
let failDelete=false, pauseUpload=null;
const BUCKET='findit-game-photos';
globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'https://fake.local':k==='SUPABASE_SERVICE_ROLE_KEY'?'server-test-only':''},serve:h=>runner=h};
globalThis.fetch=async (source,options={})=>{
 const u=new URL(source),p=u.pathname,q=u.searchParams,m=options.method||'GET';
 assert.equal(u.host,'fake.local');
 const body=options.body&&typeof options.body==='string'?JSON.parse(options.body):null, code=q.get('game_code')?.slice(3);
 if(p.endsWith('/findit_games')){
  const g=games.get(code);
  if(m==='GET')return Response.json(g?[structuredClone(g)]:[]);
  if(m==='PATCH'){
   if(!g||g.version!==Number(q.get('version')?.slice(3))||g.status==='CLEANING'||Date.parse(g.last_activity_at)<=Date.parse(q.get('last_activity_at')?.slice(3)))return Response.json([]);
   Object.assign(g,structuredClone(body));return Response.json([structuredClone(g)]);
  }
  if(m==='DELETE'){games.delete(code);return Response.json([]);}
 }
 if(p.endsWith('/findit_winners')){
  if(m==='GET')return Response.json(winners.filter(w=>w.game_code===code));
  if(m==='POST'){winners.push(...body);return Response.json([]);}
  if(m==='DELETE'){for(let i=winners.length-1;i>=0;i--)if(winners[i].game_code===code)winners.splice(i,1);return Response.json([]);}
 }
 if(p.includes('/object/list/'+BUCKET)){
  const prefix=body.prefix+'/';const list=new Map();
  for(const ref of files)if(ref.startsWith(prefix)){
   const rest=ref.slice(prefix.length),name=rest.split('/')[0];list.set(name,{name,id:rest.includes('/')?null:'fake'});
  }
  return Response.json([...list.values()].slice(body.offset,body.offset+body.limit));
 }
 if(p.includes('/object/sign/'))return Response.json({signedURL:'/signed/fake'});
 if(p.endsWith('/object/'+BUCKET)&&m==='DELETE'){
  if(failDelete)return new Response('simulated error',{status:503});
  for(const ref of body.prefixes)files.delete(ref);
  return Response.json([]);
 }
 if(p.includes('/object/'+BUCKET+'/')&&m==='POST'){
  if(pauseUpload)await pauseUpload;
  files.add(p.split('/object/'+BUCKET+'/')[1]);return Response.json({});
 }
 throw Error('Unexpected mock request: '+p+' '+m);
};
const init=import('../supabase/functions/findit-api/index.ts');
const seed=(code,withPhotos=2)=>{
 const players=['host','guest','missing'].map((name,i)=>({playerId:'P'+i,name,isHost:i===0,gameCode:code,rejoinToken:'token'+i}));
 const challenges=['A','B'].map((challengeId,i)=>({challengeId,challengeNumber:i+1,name:challengeId}));
 const entries=[];
 for(let i=0;i<withPhotos;i++){
  const e={entryId:'E'+i,playerId:players[i%2].playerId,challengeId:i<2?'A':'B',status:'SUBMITTED',photoReference:code+'/P'+(i%2)+'/photo'+i+'.jpg'};
  if(i>=2)e.entryId='E'+i;
  entries.push(e);files.add(e.photoReference);
 }
 games.set(code,{game_code:code,status:'PLAYING',challenge_count:2,host_player_id:'P0',version:1,ended_early:false,last_activity_at:new Date().toISOString(),snapshot:{players,challenges,entries,votes:[],reports:[]}});
 return games.get(code);
};
async function req(code,a,i=0,payload={},method='POST',token='token'+i){
 await init;const u=new URL('https://api.local/');u.searchParams.set('action',a);
 const d={gameCode:code,playerId:'P'+i,...payload};
 if(method==='GET')for(const [k,v] of Object.entries(d))u.searchParams.set(k,v);
 const r=await runner(new Request(u,{method,headers:{'x-findit-rejoin-token':token},...(method==='POST'?{body:JSON.stringify(d)}:{})}));return r.json();
}
const ok=async(...args)=>{const r=await req(...args);assert(r.ok,JSON.stringify(r));return r.data};
const err=async(code,...args)=>{const r=await req(...args);assert.equal(r.error?.code,code,JSON.stringify(r));};
test('host can start early only after approving every photo, and partial votes finish fairly',async()=>{
 const g=seed('ABCD',4);
 await err('HOST_ONLY','ABCD','getPhotoReview',1,{allowIncomplete:true},'GET');
 await err('SESSION_INVALID','ABCD','getPhotoReview',0,{allowIncomplete:true},'GET','wrong-token');
 await err('REVIEW_NOT_READY','ABCD','getPhotoReview',0,{},'GET');
 const review=await ok('ABCD','getPhotoReview',0,{allowIncomplete:true},'GET');assert.equal(review.photos.length,4);assert.equal(g.status,'PLAYING');
 await err('PLAYERS_NOT_COMPLETE','ABCD','startVoting',0,{reviewConfirmed:true,reviewedEntryIds:review.photos.map(x=>x.entryId)});
 await err('HOST_ONLY','ABCD','startVoting',1,{allowIncomplete:true});
 await err('REVIEW_REQUIRED','ABCD','startVoting',0,{allowIncomplete:true,reviewConfirmed:true,reviewedEntryIds:['E0']});
 await ok('ABCD','rejectReviewPhoto',0,{allowIncomplete:true,entryId:'E0'});
 const refreshed=await ok('ABCD','getPhotoReview',0,{allowIncomplete:true},'GET');assert.equal(refreshed.photos.length,3);assert(!files.has('ABCD/P0/photo0.jpg'));
 await ok('ABCD','startVoting',0,{allowIncomplete:true,reviewConfirmed:true,reviewedEntryIds:refreshed.photos.map(x=>x.entryId)});
 assert.equal(g.status,'VOTING');assert.equal(g.ended_early,true);
 await err('INVALID_GAME_STATE','ABCD','passChallenge',2,{challengeId:'B'});
 await err('HOST_ONLY','ABCD','finishGame',1,{allowIncomplete:true});
 await err('VOTING_NOT_COMPLETE','ABCD','finishGame');
 await ok('ABCD','reportPhoto',1,{entryId:'E2',challengeId:'B',reason:'test report'});
 await err('REPORTS_PENDING','ABCD','finishGame',0,{allowIncomplete:true});
 let report=g.snapshot.reports[0];await ok('ABCD','resolvePhotoReport',0,{reportId:report.reportId,decision:'DISMISS'});
 // Leaving a contested category with zero votes must not hand both players an automatic win.
 await ok('ABCD','finishGame',0,{allowIncomplete:true});
 const results=await ok('ABCD','getResults',0,{},'GET');assert.equal(results.challengeResults[0].winners.length,1);assert.equal(results.challengeResults[1].winners.length,0);assert.equal(results.challengeResults[1].unvoted,true);
 await ok('ABCD','revealOverallWinner');assert.equal(g.status,'FINISHED');
});
test('early close is host-only, explicitly confirmed, rejects GET and removes only this game',async()=>{
 const g=seed('EFGH'), other=seed('JKLM');
 await err('HOST_ONLY','EFGH','closeGameEarly',1,{confirmed:true});
 await err('CONFIRM_REQUIRED','EFGH','closeGameEarly');
 await err('METHOD_NOT_ALLOWED','EFGH','closeGameEarly',0,{confirmed:'true'},'GET');
 assert.equal(g.status,'PLAYING');
 const result=await ok('EFGH','closeGameEarly',0,{confirmed:true});assert.equal(result.photosRemoved,2);assert(!games.has('EFGH'));assert(games.has('JKLM'));assert([...files].every(f=>!f.startsWith('EFGH/')));assert([...files].some(f=>f.startsWith('JKLM/')));
 await err('GAME_NOT_FOUND','EFGH','getGameState',1,{},'GET');assert.equal(other.status,'PLAYING');
});
test('early close stays closed and schedules deletion retry if photo cleanup fails',async()=>{
 const g=seed('QRST');failDelete=true;
 const result=await ok('QRST','closeGameEarly',0,{confirmed:true});failDelete=false;
 assert(result.cleanupPending);assert.equal(g.status,'CLEANING');assert(Date.parse(g.last_activity_at)<=Date.now()-86400000);
 await err('GAME_NOT_FOUND','QRST','getGameState',1,{},'GET');
});
test('normal host review and voting still waits for everyone unless explicitly overridden',async()=>{
 const g=seed('UVWX',0);for(let i=0;i<3;i++)for(const c of ['A','B'])await ok('UVWX','passChallenge',i,{challengeId:c});
 assert.equal((await ok('UVWX','getCompletionStatus',0,{},'GET')).everyoneComplete,true);
 const r=await ok('UVWX','startVoting',0,{reviewConfirmed:true,reviewedEntryIds:[]});assert.equal(r.status,'CHALLENGE_RESULTS');assert.equal(g.ended_early,false);
});
test('early tie-break uses actual votes and keeps repeat-tie rule',async()=>{
 const g=seed('YZAB');g.status='OVERALL_VOTING';g.snapshot.overallCandidates=['E0','E1'];g.snapshot.overallVoteRound=1;g.snapshot.overallVotes=[];
 await err('NO_VOTES','YZAB','finishGame',0,{allowIncomplete:true});
 await ok('YZAB','castVote',0,{challengeId:'OVERALL',entryId:'E0'});await ok('YZAB','castVote',1,{challengeId:'OVERALL',entryId:'E1'});
 const tied=await ok('YZAB','finishGame',0,{allowIncomplete:true});assert.equal(tied.round,2);assert.equal(g.status,'OVERALL_VOTING');
 await ok('YZAB','castVote',0,{challengeId:'OVERALL',entryId:'E1'});
 await ok('YZAB','finishGame',0,{allowIncomplete:true});assert.equal(g.status,'FINISHED');assert.equal(g.snapshot.overallWinnerEntryId,'E1');
});
test('in-flight upload cannot reopen a closed game or leave a committed photo',async()=>{
 const g=seed('BCDE',0);let release;pauseUpload=new Promise(r=>release=r);
 const posting=req('BCDE','submitPhoto',1,{challengeId:'A',photoData:'data:image/jpeg;base64,AA=='});
 await new Promise(r=>setTimeout(r,10));
 const closed=await ok('BCDE','closeGameEarly',0,{confirmed:true});assert(closed.closed);
 release();pauseUpload=null;const result=await posting;assert.equal(result.error?.code,'GAME_BUSY',JSON.stringify(result));
 assert(!games.has('BCDE'));assert([...files].every(f=>!f.startsWith('BCDE/')));
});

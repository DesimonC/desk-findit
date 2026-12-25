/* Find It! V2 - challenge cards, progress and completion UI */
(function(){
 let reviewIds=[],reviewBusy=false,earlyReview=false;
 let loading=false,hostProgressTimer=null,hostProgressLoading=false,startVotingBusy=false;

 async function loadChallenges(){
  const session=FindItApp.state.session;
  if(!session||loading)return;
  if(!FindItApp.state.game||FindItApp.state.game.status!=="PLAYING"){stopHostProgressRefresh();return;}
  loading=true;
  try{
   const data=await FindItAPI.get("getChallenges",{gameCode:session.gameCode,playerId:session.playerId,_t:Date.now()});
   render(data);
  }catch(error){
   console.warn("[FindIt Challenges] LOAD FAILED - existing cards preserved",error);
   FindItApp.showMessage("challengeMessage","Connection interrupted — challenges kept. Retrying…",false);
  }finally{loading=false;}
 }

 function openChallenge(challenge){
  console.log("[FindIt Challenges] CARD ACTIVATED",{challengeId:challenge&&challenge.challengeId,photoModule:!!window.FindItPhotos,session:!!FindItApp.state.session});
  if(!challenge)return;
  if(!window.FindItPhotos||typeof window.FindItPhotos.open!=="function"){
   console.error("[FindIt Challenges] PHOTO MODULE NOT READY",window.FindItPhotos);
   FindItApp.showMessage("challengeMessage","Photo activity did not load. Please reload the page.",true);
   return;
  }
  window.FindItPhotos.open(challenge);
 }

 function render(data){
  const total=Number(data.challengeCount||0),done=Number(data.completedCount||0);
  document.getElementById("progressText").textContent=done+" / "+total+" Complete";
  document.getElementById("progressBar").style.width=(total?Math.round(done/total*100):0)+"%";
  const cards=document.getElementById("challengeCards");
  const challenges=Array.isArray(data.challenges)?data.challenges:[];

  if(challenges.length){
   const fragment=document.createDocumentFragment();
   challenges.forEach(challenge=>{
    const complete=["SUBMITTED","PASSED","REMOVED"].includes(challenge.status);
    const button=document.createElement("button");
    button.type="button";
    button.className="challenge-card"+(complete?" complete":"");
    button.dataset.challengeId=String(challenge.challengeId||"");
    button.disabled=complete;
    button.setAttribute("aria-disabled",complete?"true":"false");
    button.innerHTML='<span class="challenge-number">Challenge '+challenge.challengeNumber+'</span><strong>'+escapeHtml(challenge.name)+'</strong><span class="challenge-description">'+escapeHtml(challenge.description)+'</span><span class="challenge-status">'+(challenge.status==="SUBMITTED"?"✓ Photo submitted":challenge.status==="PASSED"?"✓ Passed":challenge.status==="REMOVED"?"Rejected by host":"Tap to open →")+'</span>';
    if(!complete){
     button.onclick=function(event){
      event.preventDefault();
      event.stopPropagation();
      openChallenge(challenge);
     };
    }
    fragment.appendChild(button);
   });
   cards.replaceChildren(fragment);
   console.log("[FindIt Challenges] CARDS READY",{count:challenges.length,open:challenges.filter(c=>c.status!=="SUBMITTED"&&c.status!=="PASSED").length,photoModule:!!window.FindItPhotos});
  }else if(!cards.children.length){
   cards.innerHTML='<div class="empty-state">No challenges were returned for this game.</div>';
  }

  const panel=document.getElementById("completionPanel");
  panel.hidden=done!==total||total===0;
  if(done===total&&total>0){
   document.getElementById("completionTitle").textContent="All done!";
   document.getElementById("completionText").textContent=data.everyoneComplete?"Everyone has completed the challenges.":"You've completed all challenges. Waiting for the other players...";
  }
  if(FindItApp.state.session&&FindItApp.state.session.isHost&&FindItApp.state.game&&FindItApp.state.game.status==="PLAYING")startHostProgressRefresh();else{stopHostProgressRefresh();const box=document.getElementById("hostProgress");box.hidden=true;box.replaceChildren();}
  FindItApp.showMessage("challengeMessage","",false);
 }

 function markComplete(challengeId,status){
  const cards=document.getElementById("challengeCards");
  if(!cards)return;
  const card=Array.from(cards.querySelectorAll(".challenge-card")).find(el=>String(el.dataset.challengeId||"")===String(challengeId||""));
  if(!card||card.disabled)return;
  card.disabled=true;
  card.classList.add("complete");
  card.setAttribute("aria-disabled","true");
  card.onclick=null;
  const statusEl=card.querySelector(".challenge-status");
  if(statusEl)statusEl.textContent=status==="PASSED"?"✓ Passed":"✓ Photo submitted";
  const progress=document.getElementById("progressText");
  const match=String(progress&&progress.textContent||"").match(/(\d+)\s*\/\s*(\d+)/);
  if(match){
   const total=Number(match[2]||0),done=Math.min(total,Number(match[1]||0)+1);
   progress.textContent=done+" / "+total+" Complete";
   document.getElementById("progressBar").style.width=(total?Math.round(done/total*100):0)+"%";
   const panel=document.getElementById("completionPanel");
   if(panel&&done===total&&total>0){
    panel.hidden=false;
    document.getElementById("completionTitle").textContent="All done!";
    document.getElementById("completionText").textContent="You've completed all challenges. Waiting for the other players...";
   }
  }
  console.log("[FindIt Challenges] LOCAL PROGRESS UPDATED",{challengeId,status});
 }

 function startHostProgressRefresh(){if(hostProgressTimer||hostProgressLoading||!FindItApp.state.game||FindItApp.state.game.status!=="PLAYING"||!FindItApp.state.session||!FindItApp.state.session.isHost)return;scheduleNextHostProgress(0);}
 function scheduleNextHostProgress(delay){if(hostProgressTimer)clearTimeout(hostProgressTimer);if(!FindItApp.state.game||FindItApp.state.game.status!=="PLAYING"||!FindItApp.state.session||!FindItApp.state.session.isHost){stopHostProgressRefresh();return;}hostProgressTimer=setTimeout(async()=>{hostProgressTimer=null;await loadHostProgress();if(FindItApp.state.game&&FindItApp.state.game.status==="PLAYING"&&FindItApp.state.session&&FindItApp.state.session.isHost)scheduleNextHostProgress(1500);else stopHostProgressRefresh();},delay);}
 function stopHostProgressRefresh(){if(hostProgressTimer)clearTimeout(hostProgressTimer);hostProgressTimer=null;}
 async function loadHostProgress(){const session=FindItApp.state.session;if(!session||!session.isHost||!FindItApp.state.game||FindItApp.state.game.status!=="PLAYING"||hostProgressLoading)return;hostProgressLoading=true;try{const data=await FindItAPI.get("getCompletionStatus",{gameCode:session.gameCode,playerId:session.playerId,_t:Date.now()});if(!FindItApp.state.game||FindItApp.state.game.status!=="PLAYING"||FindItApp.state.session?.gameCode!==session.gameCode||!FindItApp.state.session?.isHost)return;const box=document.getElementById("hostProgress");box.hidden=false;box.innerHTML='<h3>Player progress</h3>'+data.players.map(p=>'<div class="player-progress"><span>'+escapeHtml(p.name)+(p.isHost?' (Host)':'')+'</span><strong>'+p.completedCount+'/'+p.challengeCount+(p.complete?' ✓':'')+'</strong></div>').join('')+ '<p class="ready-note">'+(data.everyoneComplete?'Everyone is complete. Review photos before voting.':'If anyone has dropped out, you can move on with the photos already submitted.')+'</p><button id="startVotingButton" type="button" class="button primary">Go to Voting</button><button id="endGameEarlyButton" type="button" class="button secondary">End Game</button>';const button=document.getElementById("startVotingButton");button.disabled=startVotingBusy;button.onclick=()=>openPhotoReview(!data.everyoneComplete);document.getElementById("endGameEarlyButton").onclick=()=>FindItApp.closeGameEarly("challengeMessage");}catch(error){console.warn("[FindIt Challenges] Completion poll failed; preserving progress.",error);}finally{hostProgressLoading=false;}}

 function withTimeout(promise,ms){return Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>{const e=new Error("Start Voting response timed out.");e.code="START_VOTING_TIMEOUT";reject(e);},ms))]);}
 async function verifyVotingState(){try{await FindItApp.pollNow();return !!(FindItApp.state.game&&["VOTING","CHALLENGE_RESULTS","OVERALL_VOTING","FINISHED"].includes(FindItApp.state.game.status));}catch(_){return false;}}
 async function startVoting(){
  if(startVotingBusy||reviewBusy)return;
  if(!document.getElementById("hostReviewConfirm").checked)return;
  const button=document.getElementById("startVotingButton"),s=FindItApp.state.session;
  if(!s)return;
  startVotingBusy=true;document.getElementById("confirmStartVoting").disabled=true;if(button)button.disabled=true;FindItApp.showMessage("challengeMessage","Starting voting…",false);
  try{await withTimeout(FindItAPI.post("startVoting",{gameCode:s.gameCode,playerId:s.playerId,reviewConfirmed:true,reviewedEntryIds:reviewIds,allowIncomplete:earlyReview}),12000);document.getElementById("hostPhotoReviewDialog").close();stopHostProgressRefresh();await FindItApp.pollNow();}
  catch(error){const nowVoting=await verifyVotingState();if(nowVoting){const dialog=document.getElementById("hostPhotoReviewDialog");if(dialog.open)dialog.close();stopHostProgressRefresh();return;}FindItApp.showMessage("hostReviewMessage",error.code==="REVIEW_REQUIRED"?"Photos changed while you were reviewing. Close and reopen the review to see all photos.":error.message||"Could not start voting. Please try again.",true);}
  finally{startVotingBusy=false;document.getElementById("confirmStartVoting").disabled=!document.getElementById("hostReviewConfirm").checked;const currentButton=document.getElementById("startVotingButton");if(currentButton&&(!FindItApp.state.game||FindItApp.state.game.status==="PLAYING"))currentButton.disabled=false;}
 }


 function reviewPayload(){const s=FindItApp.state.session;return {gameCode:s.gameCode,playerId:s.playerId,allowIncomplete:earlyReview};}
 async function openPhotoReview(incomplete){
  if(reviewBusy||startVotingBusy)return;
  if(incomplete&&!window.confirm("Move on without waiting for everyone? Only photos submitted before voting starts will count. Unfinished challenges will be skipped."))return;
  earlyReview=!!incomplete;
  const dialog=document.getElementById("hostPhotoReviewDialog");
  if(!dialog.open)dialog.showModal();
  reviewBusy=true;reviewIds=[];
  const box=document.getElementById("hostPhotoReviewList"),confirm=document.getElementById("hostReviewConfirm"),start=document.getElementById("confirmStartVoting");
  confirm.checked=false;confirm.disabled=true;start.disabled=true;box.textContent="Loading photos for host review…";
  try{
   const data=await FindItAPI.get("getPhotoReview",reviewPayload());
   box.replaceChildren();
   let failed=false;
   await Promise.all(data.photos.map(photo=>{
    reviewIds.push(photo.entryId);
    const card=document.createElement("article");card.className="panel";
    const title=document.createElement("h3");title.textContent=photo.challengeName;
    const img=document.createElement("img");img.alt="Photo awaiting host safety review";img.style.cssText="display:block;width:100%;max-height:420px;object-fit:contain";
    const reject=document.createElement("button");reject.type="button";reject.className="button secondary";reject.textContent="Reject photo";
    reject.onclick=async()=>{
     if(reviewBusy||startVotingBusy||!window.confirm("Reject this photo? It will not be shown to other players or included in voting."))return;
     reviewBusy=true;reject.disabled=true;start.disabled=true;confirm.checked=false;
     try{await FindItAPI.post("rejectReviewPhoto",{...reviewPayload(),entryId:photo.entryId});reviewIds=reviewIds.filter(id=>id!==photo.entryId);img.remove();reject.remove();const note=document.createElement("p");note.textContent="Photo rejected — excluded from voting.";card.append(note);}
     catch(error){FindItApp.showMessage("hostReviewMessage",error.message,true);reject.disabled=false;}
     finally{reviewBusy=false;}
    };
    card.append(title,img,reject);box.append(card);
    return new Promise(resolve=>{img.onload=resolve;img.onerror=()=>{failed=true;img.alt="Photo failed to load. Close and reopen review to retry.";resolve();};img.src=photo.photoUrl;});
   }));
   if(!data.photos.length)box.textContent="No submitted photos remain. Continue to results.";
   if(failed)throw new Error("Some photos could not load. Close and reopen review before continuing.");
   confirm.disabled=false;
   FindItApp.showMessage("hostReviewMessage","Review all photos and reject any that breach the Photo Safety Agreement.",false);
  }catch(error){FindItApp.showMessage("hostReviewMessage",error.message,true);}
  finally{reviewBusy=false;}
 }
 document.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("hostReviewConfirm").addEventListener("change",event=>{document.getElementById("confirmStartVoting").disabled=!event.target.checked||reviewBusy||startVotingBusy;});
  document.getElementById("confirmStartVoting").addEventListener("click",startVoting);
  document.getElementById("closeHostReview").addEventListener("click",()=>document.getElementById("hostPhotoReviewDialog").close());
 });

 function escapeHtml(value){return String(value||"").replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
 window.FindItChallenges={load:loadChallenges,stopHostProgressRefresh,openChallenge,markComplete};
})();

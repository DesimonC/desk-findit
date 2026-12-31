/* Find It! V2 - sole navigation controller + sole state poller */
(function(){
 let loadingRun=0;
 let lastNoticeId="";
 function showBrandLoading(){
  const run=++loadingRun,overlay=document.getElementById("brandLoading"),content=document.getElementById("appContent"),logo=document.getElementById("loadingLogo");
  overlay.hidden=false;content.hidden=true;
  function startTimer(){if(run!==loadingRun)return;setTimeout(()=>{if(run!==loadingRun)return;overlay.hidden=true;content.hidden=false;},2000);}
  if(logo.complete){startTimer();}else{logo.addEventListener("load",startTimer,{once:true});logo.addEventListener("error",startTimer,{once:true});}
 }
 const state={screen:"splashScreen",session:null,game:null,localActivity:null,pollTimer:null,polling:false,pollEnabled:false,packSaving:false,packRevision:0};
 function showMessage(id,message,isError){const el=document.getElementById(id);if(!el)return;el.textContent=message||"";el.classList.toggle("error",!!isError);}
 function showRetryIndicator(message){const el=document.getElementById("globalMessage");if(!el)return;el.textContent=message||"Reconnecting…";el.classList.remove("error");el.classList.add("retrying");}
 function clearRetryIndicator(){const el=document.getElementById("globalMessage");if(!el)return;if(el.classList.contains("retrying")){el.textContent="";el.classList.remove("retrying");}}
 function navigate(screenId,options){const target=document.getElementById(screenId);if(!target)throw new Error("Unknown screen: "+screenId);document.querySelectorAll(".screen").forEach(el=>{el.classList.remove("active");el.hidden=true;});target.hidden=false;target.classList.add("active");state.screen=screenId;state.localActivity=options&&options.activity?options.activity:null;window.scrollTo(0,0);}
 function syncSessionFromServer(data){if(!data||!data.player||!state.session)return;const p=data.player,next={gameCode:p.gameCode||data.game.gameCode,playerId:p.playerId,playerName:p.name,rejoinToken:state.session.rejoinToken||"",isHost:p.isHost===true};if(state.session.gameCode!==String(next.gameCode).toUpperCase()||state.session.playerId!==String(next.playerId)||state.session.playerName!==String(next.playerName)||state.session.isHost!==next.isHost||state.session.rejoinToken!==next.rejoinToken)state.session=FindItSession.set(next);}
 const packNames={CLASSIC:"Classic",HALLOWEEN:"Halloween",CHRISTMAS:"Christmas",AT_WORK:"At Work",OUTDOORS:"Outdoors"};
 function renderLobbyPack(game,isHost){
  const selector=document.getElementById("lobbyPackSelector"),chosen=document.getElementById("lobbyChosenPack"),start=document.getElementById("startGameButton");
  if(!selector||!chosen)return;
  const packId=game?.packId||"CLASSIC",name=packNames[packId]||packNames.CLASSIC,canChoose=isHost&&game?.status==="WAITING";
  const christmasOpen=game?.christmasPackAvailable===true,halloweenOpen=game?.halloweenPackAvailable===true;
  const lockedPack=(id)=>(id==="CHRISTMAS"&&!christmasOpen)||(id==="HALLOWEEN"&&!halloweenOpen);
  const halloweenNote=document.getElementById("halloweenPackAvailability");
  if(halloweenNote)halloweenNote.textContent=halloweenOpen?"Free during testing · 25–31 October":"Locked · available 25–31 October (UK time)";
  const christmasNote=document.getElementById("christmasPackAvailability");
  if(christmasNote)christmasNote.textContent=christmasOpen?"Free during testing · 1–29 December":"Locked · available 1–29 December (UK time)";
  selector.hidden=!canChoose;
  chosen.textContent=(isHost?"Selected pack: ":"The host selected: ")+name+(lockedPack(packId)&&game?.status==="WAITING"?" — "+name+" is out of season. Choose another pack.":"");
  selector.querySelectorAll('input[name="lobbyPack"]').forEach(input=>{
   if(!state.packSaving)input.checked=input.value===packId;
   input.disabled=!canChoose||state.packSaving||lockedPack(input.value);
  });
  start.disabled=!canChoose||state.packSaving||lockedPack(packId);
 }
 function renderLobby(data){syncSessionFromServer(data);document.getElementById("lobbyGameCode").textContent=data.game.gameCode;const list=document.getElementById("lobbyPlayers");list.innerHTML="";data.players.forEach(player=>{const li=document.createElement("li");li.textContent=player.name+(player.isHost?" (Host)":"");list.appendChild(li);});const start=document.getElementById("startGameButton"),serverIsHost=!!(data.player&&data.player.isHost===true),share=document.getElementById("shareGameButton"),rejoin=document.getElementById("shareRejoinButton"),hint=document.getElementById("lobbyInviteHint");start.hidden=!serverIsHost;renderLobbyPack(state.packSaving&&state.game?.gameCode===data.game.gameCode?state.game:data.game,serverIsHost);if(share)share.hidden=!serverIsHost;if(rejoin)rejoin.hidden=false;if(hint)hint.textContent=serverIsHost?"Share the game invitation with new players before the game starts. Keep your personal rejoin link private.":"Save your personal rejoin link somewhere private. It returns you to this player session and carries safety notices.";document.getElementById("lobbyMessage").textContent=serverIsHost?"When everyone has joined, start the game.":"Waiting for the host to start the game…";}
 function showSafetyNotice(notice){if(!notice||!notice.id||lastNoticeId===notice.id)return;lastNoticeId=notice.id;showMessage("globalMessage",notice.text||"The host has sent you a safety notice.",false);if(state.session)FindItAPI.post("acknowledgePlayerNotice",{gameCode:state.session.gameCode,playerId:state.session.playerId,noticeId:notice.id}).catch(()=>{lastNoticeId="";});}
 function routeServerState(data){syncSessionFromServer(data);const previousStatus=state.game&&state.game.status;state.game=data.game;if(data.player&&data.player.notice)showSafetyNotice(data.player.notice);if(data.game.status==="WAITING"){if(state.screen!=="lobbyScreen")navigate("lobbyScreen");renderLobby(data);return;}if(data.game.status==="PLAYING"){if(state.localActivity==="photo")return;const entering=state.screen!=="challengesScreen"||previousStatus!=="PLAYING";if(state.screen!=="challengesScreen")navigate("challengesScreen");document.getElementById("challengePlayerName").textContent=(data.player&&data.player.name)||state.session.playerName;document.getElementById("challengeGameCode").textContent=data.game.gameCode;if(window.FindItChallenges&&(entering||!document.getElementById("challengeCards").children.length))window.FindItChallenges.load();return;}if(data.game.status==="VOTING"||data.game.status==="OVERALL_VOTING"){const entering=state.screen!=="votingIntroScreen"||previousStatus!==data.game.status;if(state.screen!=="votingIntroScreen")navigate("votingIntroScreen");if(entering&&window.FindItVoting)window.FindItVoting.load();return;}if(data.game.status==="CHALLENGE_RESULTS"||data.game.status==="FINISHED"){const entering=state.screen!=="resultsScreen"||previousStatus!==data.game.status;if(state.screen!=="resultsScreen")navigate("resultsScreen");if(entering&&window.FindItResults)window.FindItResults.load();if(data.game.status==="FINISHED")stopPolling();else startPolling();}}
 function scheduleNextPoll(delay){if(!state.pollEnabled||!FindItSession.valid(state.session))return;if(state.pollTimer)clearTimeout(state.pollTimer);state.pollTimer=setTimeout(async()=>{state.pollTimer=null;await pollNow();if(state.pollEnabled&&FindItSession.valid(state.session))scheduleNextPoll(window.FINDIT_CONFIG.pollMs);},delay);}
 async function pollNow(){if(state.polling||state.packSaving||!FindItSession.valid(state.session))return;state.polling=true;const packRevision=state.packRevision,session=state.session;try{const data=await FindItAPI.get("getGameState",{gameCode:session.gameCode,playerId:session.playerId,_t:Date.now()});if(packRevision!==state.packRevision||state.session?.gameCode!==session.gameCode||state.session?.playerId!==session.playerId)return;if(data.blocked){stopPolling();FindItSession.clear();state.session=null;state.game=null;navigate("splashScreen");showMessage("joinMessage",data.notice||"You have been blocked from this game by the host.",true);return;}routeServerState(data);clearRetryIndicator();}catch(error){if(state.session?.gameCode!==session.gameCode||state.session?.playerId!==session.playerId)return;console.warn("[FindIt App] getGameState poll failed; preserving current screen and retrying on next poll.",error);if(error.code==="HOST_APP_REQUIRED"){stopPolling();clearRetryIndicator();state.session=null;state.game=null;document.querySelectorAll("dialog[open]").forEach(d=>d.close());applyInviteMode();navigate("splashScreen");showMessage("globalMessage",error.message,true);}else if(error.code==="SESSION_INVALID"||error.code==="GAME_NOT_FOUND"){stopPolling();clearRetryIndicator();FindItSession.clear();state.session=null;state.game=null;state.localActivity=null;const dialog=document.getElementById("hostPhotoReviewDialog");if(dialog?.open)dialog.close();navigate("splashScreen");if(error.code==="GAME_NOT_FOUND")showMessage("globalMessage","Game is no longer available. It may have been closed by the host.",false);}else{showRetryIndicator("Connection interrupted — retrying…");}}finally{state.polling=false;}}
 let closingGame=false;
 async function closeGameEarly(messageId){
  const session=state.session;
  if(closingGame||!session?.isHost)return;
  if(!window.confirm("End this game for everyone? All saved photos and game data will be deleted. This cannot be undone."))return;
  closingGame=true;showMessage(messageId,"Closing game…",false);
  try{
   const result=await FindItAPI.post("closeGameEarly",{gameCode:session.gameCode,playerId:session.playerId,confirmed:true});
   if(window.FindItChallenges)window.FindItChallenges.stopHostProgressRefresh();
   if(window.FindItVoting)window.FindItVoting.stopProgressPolling();
   const dialog=document.getElementById("hostPhotoReviewDialog");if(dialog?.open)dialog.close();
   FindItSession.clear();stopPolling();state.session=null;state.game=null;state.localActivity=null;navigate("splashScreen");
   showMessage("globalMessage",result.cleanupPending?"Game ended. Photo deletion is pending automatic retry.":"Game ended. All saved photos and game data deleted.",false);
  }catch(error){showMessage(messageId,error.message||"Could not end game. Please retry.",true);}
  finally{closingGame=false;}
 }
 function startPolling(){stopPolling();state.pollEnabled=true;scheduleNextPoll(0);}
 function ensurePolling(){if(!state.pollEnabled&&FindItSession.valid(state.session)){state.pollEnabled=true;scheduleNextPoll(0);}}
 function stopPolling(){state.pollEnabled=false;if(state.pollTimer)clearTimeout(state.pollTimer);state.pollTimer=null;}
 function applyInviteMode(){const invited=!!(window.FindItInvitations&&FindItInvitations.readJoinCode(window.location.href));const hostButton=document.getElementById("hostButton");if(hostButton)hostButton.hidden=invited||!FindItAPI.canHost();
 const hint=document.getElementById("hostAccessHint");
 if(hint)hint.hidden=invited||FindItAPI.canHost();}
 async function restore(){applyInviteMode();
 const agreement=requirePhotoAgreement();
 try { await FindItAPI.checkInstall(); }
 catch { showMessage("globalMessage","Hosting could not be verified. Reopen Find It! from Google Play or join as a guest.",true); }
 applyInviteMode();
 await agreement;stopPolling();state.polling=false;clearRetryIndicator();state.game=null;state.localActivity=null;showBrandLoading();const invitedCode=window.FindItInvitations?FindItInvitations.readJoinCode(window.location.href):"",inviteToken=window.FindItInvitations?FindItInvitations.readRejoinToken(window.location.href):"",saved=FindItSession.get();if(inviteToken&&invitedCode){state.session=null;navigate("splashScreen");try{const data=await FindItAPI.post("joinGame",{gameCode:invitedCode,rejoinToken:inviteToken});if(data.blocked){const message=document.getElementById("joinMessage");if(message)message.textContent=data.notice||"You have been blocked from this game by the host.";return;}const p=data.player;state.session=FindItSession.set({gameCode:data.game.gameCode,playerId:p.playerId,playerName:p.name,rejoinToken:p.rejoinToken,isHost:p.isHost===true});if(data.notice)showSafetyNotice(data.notice);await pollNow();if(FindItSession.valid(state.session))startPolling();return;}catch(error){const message=document.getElementById("joinMessage");if(message)message.textContent=error.message||"This rejoin link could not be used.";return;}}if(saved&&(!saved.isHost||FindItAPI.canHost())&&FindItSession.valid(saved)&&(!invitedCode||saved.gameCode===invitedCode)){state.session=saved;await pollNow();if(FindItSession.valid(state.session))startPolling();return;}state.session=null;navigate("splashScreen");if(invitedCode){const codeInput=document.getElementById("joinGameCodeInput");if(codeInput)codeInput.value=invitedCode;const message=document.getElementById("joinMessage");if(message)message.textContent="Game invite loaded. Enter a name to join if the game is still waiting, or open your personal rejoin link to return.";}}
 function requirePhotoAgreement(){const checkbox=document.getElementById("photoTermsAccepted");if(checkbox.checked)return Promise.resolve();return new Promise(resolve=>{checkbox.addEventListener("change",function accepted(){if(!checkbox.checked)return;checkbox.removeEventListener("change",accepted);resolve();});});}
 function setupPhotoAgreement(){
  const checkbox=document.getElementById("photoTermsAccepted");
  const hint=document.getElementById("termsMessage");
  const key="findit.photoAgreement";
  // Detect edits to the displayed rules without storing names, dates or game data.
  const rules=[document.getElementById("childPrivacy").parentElement,
    document.getElementById("photoTerms"),checkbox.parentElement]
    .map(el=>el.textContent.replace(/\s+/g," ").trim()).join("\n");
  let checksum=2166136261;
  for(let i=0;i<rules.length;i++)checksum=Math.imul(checksum^rules.charCodeAt(i),16777619);
  const version="v1-"+(checksum>>>0).toString(16);
  const initialHint=hint.textContent;
  function update(saved){
   document.getElementById("hostButton").disabled=!checkbox.checked;
   document.getElementById("joinButton").disabled=!checkbox.checked;
   hint.textContent=checkbox.checked
    ? (saved?"Agreement remembered in this browser. Untick to forget it.":"Agreed for this visit only. This browser could not save your choice.")
    : initialHint;
  }
  checkbox.checked=false;
  try { checkbox.checked=localStorage.getItem(key)===version; } catch {}
  update(checkbox.checked);
  checkbox.addEventListener("change",()=>{
   try {
    if(checkbox.checked)localStorage.setItem(key,version);
    else localStorage.removeItem(key);
    update(true);
   } catch {
    update(false);
    if(!checkbox.checked)hint.textContent="Could not remove the saved agreement. Clear site data to forget it.";
   }
  });
 }
 document.addEventListener("DOMContentLoaded",()=>{applyInviteMode();setupPhotoAgreement();showBrandLoading();});
 window.FindItApp={state,navigate,showMessage,renderLobbyPack,setSession(session){state.session=FindItSession.set(session);state.game=null;state.localActivity=null;clearRetryIndicator();startPolling();},clearSession(){stopPolling();state.polling=false;clearRetryIndicator();FindItSession.clear();state.session=null;state.game=null;state.localActivity=null;navigate("splashScreen");showBrandLoading();},pollNow,startPolling,ensurePolling,stopPolling,restore,closeGameEarly};
 document.addEventListener("DOMContentLoaded",restore);
})();

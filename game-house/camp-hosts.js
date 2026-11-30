"use strict";
(() => {
 const by=id=>document.getElementById(id);
 const senetLesson=[
 ["Meet your pieces","Seven cones and seven spools begin on the board. Your goal is to take all seven of your pieces off the far end."],
 ["Find the path","Follow houses 1–10 across the top row, 11–20 back across the middle, then 21–30 across the bottom."],
 ["Cast the sticks","Use the Throw four casting sticks button. Count the marked sides; four blank sides count as five."],
 ["Choose a move","Choose any legal move from the buttons, or select a highlighted destination. You can jump over pieces. The board shows your real options."],
 ["Meet a rival","Landing on an unguarded rival exchanges your pieces. Adjacent friendly pieces protect one another, and the last three houses are safe."],
 ["Another throw?","A successful move of one, four or five normally earns another throw. If every forward move is blocked, try a legal backward move; otherwise pass."],
 ["The last houses","Each piece must stop on house 26 before moving farther. Water (27) ends the turn. On a later turn, return to vacant 15 or cast exactly four to leave."],
 ["Leave the board","From house 28 cast three, from 29 cast two, and from 30 any throw. The first side to remove all seven pieces wins."],
 ["Play at your own pace","Keep playing. Open the rules for details and use the legal-move hint if needed. Ancient Senet rules are incomplete; this is the current digital teaching reconstruction."]
 ];
 const morrisLesson=[
 ["Meet the board","The three squares have 24 connected points. Each player begins with nine pieces."],
 ["Place your pieces","Take turns placing one piece on any empty point."],
 ["Make a mill","Three of your pieces on one straight connected line make a mill. Remove one rival piece, preferably outside a mill."],
 ["Move along the lines","After both reserves are empty, move one piece to an adjacent empty point. With exactly three pieces, you may jump to any empty point."],
 ["Win the game","Leave your rival with fewer than three pieces or no legal move after placement. The digital table also tracks draws."]
 ];
 const lead={senet:"cat",ur:"canary",morris:"cat",hounds:"canary",ludus:"cat",pachisi:"canary",chaupar:"cat",yut:"canary",slahal:"cat",astragaloi:"canary"};
 let lesson=senetLesson, step=0, activeGame=null, pending=false, history=[], lastRevision=null;
 const mount=by("senet-hosts");
 const art=by("host-scene-art");
 const poses={
   playing:["cat-and-canary.png","Cat and Canary studying the board together"],
   reading:["hosts-reading.png","Cat and Canary reading historical books"],
   conversation:["hosts-conversation.png","Cat and Canary in lively conversation"],
   finished:["hosts-handshake.png","Cat and Canary shaking hands"]
 };
 let currentPose="";
 const lessonMemory=new Map();
 const stageFor=s=>document.querySelector((s.game==="morris"?"#game":"#extra-game")+" .hosted-table");
 function setStage(s){
   const stage=stageFor(s);if(!stage)return;
   stage.dataset.tableTheme=s.game;
   stage.dataset.teacher=lead[s.game]||"cat";
   for(const guest of stage.querySelectorAll("[data-guest]")){
     const who=guest.dataset.guest;
     guest.querySelector(".guest-role").textContent=who===stage.dataset.teacher?"Teaching":"At your service";
     // The winner is a player/side, not necessarily either host. Do not assign a victory pose on a visitor's behalf.
   }
   const msg=atTable(s)||"";
   const whisper=stage.querySelector(".table-whisper");
   if(whisper.textContent!==msg)whisper.textContent=msg;
 }
 function saveLesson(){if(activeGame)lessonMemory.set(activeGame,step);}

 function showPose(name){
   if(name===currentPose)return;
   currentPose=name;art.src="assets/"+poses[name][0];art.alt=poses[name][1];
 }
 for(const [file] of Object.values(poses)){const i=new Image();i.src="assets/"+file;}
 function adapter(){return CampMorris.snapshot()?CampMorris:ExtraTables;}
 function atTable(s){
   if(s.winner!==null)return "The match is finished. Return to camp or begin another game when you are ready.";
   if(s.bot)return "Your opponent is taking a turn. Watch the board to see what changes.";
   if(s.game==="slahal")return ({hide:"Choose the locations privately. Keep the screen away from the guessing team.",handoff:"Pass the screen without revealing the bones.",guess:"Read the other team and choose the hands. Neither host knows the answer.",reveal:"Review the revealed bones and the tally before continuing."})[s.phase]||"Follow the instructions at the table.";
   if(s.phase==="cast")return s.legal.find(a=>a.type==="cast")?.label||"Cast to begin the turn.";
   if(s.phase==="placement")return "Choose an empty point to place a piece.";
   if(s.phase==="capture")return "You made a mill. Choose an opposing piece that the rules allow you to take.";
   if(s.legal.length===1&&s.legal[0].type==="pass")return "There is no legal move on this throw. Pass the turn.";
   return "Choose a legal action below the board. The hint can show one without playing it for you.";
 }
 function updatePose(s){showPose(s.winner!==null?"finished":/history/i.test(lesson[step]?.[0]||"")?"reading":s.bot?"conversation":"playing");}

 function lessonsFor(game){
   if(game==="senet")return senetLesson;
   if(game==="morris")return morrisLesson;
   const e=TableContent[game];
   if(!e)return [];
   return [["Your objective",e.goal],...e.quick.map((t,i)=>["First moves · "+(i+1),t]),...e.rules.map((t,i)=>["Details at the table · "+(i+1),t]),["A little history",e.history]];
 }
 const meta=document.querySelector('meta[name="camp-host-endpoint"]');
 let endpoint=null;
 try { if(meta?.content){const u=new URL(meta.content,location.href);if(u.protocol==="https:"||u.origin===location.origin)endpoint=u.href;} } catch {}
 function snapshot(){return CampMorris.snapshot() || ExtraTables.campSnapshot();}
 function hint(id){return CampMorris.snapshot()?CampMorris.hint(id):ExtraTables.campHint(id);}
 function renderLesson(){
   by("lesson-step").textContent=(step+1)+" of "+lesson.length+" · "+lesson[step][0];
   by("lesson-progress-fill").style.width=((step+1)/lesson.length*100)+"%";
   saveLesson();
   const teacher=lead[activeGame]||"cat";
   by("lesson-speaker").textContent=teacher==="cat"?"Cat":"Canary";
   by("lesson-text").textContent=lesson[step][1];
   by("lesson-back").disabled=step===0;
   by("lesson-next").disabled=step===lesson.length-1;
   const s=snapshot();if(s)updatePose(s);
 }
 function update(){
   const s=snapshot();
   if(!s){mount.hidden=true;activeGame=null;history=[];by("host-transcript").replaceChildren();step=0;return;}
   const destination=by(s.game==="morris"?"morris-host-mount":"extra-host-mount");
   if(mount.parentElement!==destination)destination.append(mount);
   mount.hidden=false;
   if(activeGame!==s.game){activeGame=s.game;lesson=lessonsFor(s.game);step=Math.min(lesson.length-1,lessonMemory.get(s.game)||0);history=[];by("host-transcript").replaceChildren();renderLesson();}
   if(lastRevision!==s.revision){lastRevision=s.revision;by("lesson-hint-text").textContent="";}
   by("lesson-hint").disabled=!s.legal.length||s.game==="slahal";
   by("lesson-hint").title=s.game==="slahal"?"The hosts cannot see hidden hands.":"Show a legal option without making the move.";
   by("lesson-at-table").textContent=atTable(s)||"";
   by("practice-toggle").textContent=s.practice?"Return to saved game":"Try a practice game";
   by("practice-fresh").hidden=!s.practice;
   by("practice-status").textContent=s.practice?"Practice only — your saved match will be restored when you leave.":"Practice uses a separate board and leaves your saved match untouched.";
   updatePose(s);setStage(s);
 }
 by("lesson-reset").addEventListener("click",()=>{step=0;renderLesson();});
 by("practice-toggle").addEventListener("click",()=>{const s=snapshot();if(!s)return;if(s.practice)adapter().endPractice();else adapter().practice();});
 by("practice-fresh").addEventListener("click",()=>{if(snapshot()?.practice)adapter().practice();});
 by("lesson-toggle").addEventListener("click",()=>{
   const p=by("lesson-content");p.hidden=!p.hidden;by("lesson-toggle").setAttribute("aria-expanded",String(!p.hidden));by("lesson-toggle").textContent=p.hidden?"Show lesson":"Hide lesson";
 });
 for(const [id,delta] of [["lesson-back",-1],["lesson-next",1]])by(id).addEventListener("click",()=>{step=Math.max(0,Math.min(lesson.length-1,step+delta));renderLesson();});
 by("lesson-hint").addEventListener("click",()=>{const h=hint();by("lesson-hint-text").textContent=h?"One available action: "+h.label+". You choose whether to use it.":"No move to highlight at present.";});
 function addLine(speaker,text){
   if(speaker!=="visitor")showPose("conversation");
   const p=document.createElement("p"), b=document.createElement("strong");
   b.textContent=({visitor:"You",cat:"Cat",canary:"Canary"})[speaker]+": ";
   p.append(b,document.createTextNode(text));by("host-transcript").append(p);
   by("host-transcript").scrollTop=by("host-transcript").scrollHeight;
 }
 function setPending(value){pending=value;by("host-send").disabled=value||!endpoint;by("host-question").disabled=value||!endpoint;}
 if(endpoint){by("host-chat-form").hidden=false;by("host-service-status").textContent="Questions are sent to the configured character service. Please do not include personal information.";setPending(false);}
 by("host-chat-form").addEventListener("submit",async event=>{
   event.preventDefault();
   const s=snapshot(), question=by("host-question").value.trim().slice(0,300);
   if(!endpoint||pending||!s||!question)return;
   setPending(true);by("host-question").value="";addLine("visitor",question);
   try{
     const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,speaker:by("host-speaker").value,board:s,lesson:step,history:history.slice(-6)}),signal:AbortSignal.timeout(18000),credentials:"omit"});
     if(!response.ok)throw Error("Service unavailable");
     const data=await response.json();
     if(!Array.isArray(data.turns)||data.turns.length<1||data.turns.length>2||data.turns.some(t=>!["cat","canary"].includes(t.speaker)||typeof t.text!=="string"||t.text.length>600))throw Error("Invalid reply");
     if(snapshot()?.revision!==s.revision||snapshot()?.game!==s.game){by("host-service-status").textContent="The board changed before the reply arrived. Ask again for current advice.";return;}
     history.push({speaker:"visitor",text:question});
     for(const t of data.turns){addLine(t.speaker,t.text);history.push({speaker:t.speaker,text:t.text});}
     history=history.slice(-6);
     if(typeof data.hintActionId==="string"&&s.legal.some(a=>a.id===data.hintActionId)){
       const h=hint(data.hintActionId);if(h)by("lesson-hint-text").textContent="Suggested action: "+h.label;
     }
     by("host-service-status").textContent="The hosts can discuss games and the faire.";
   }catch{by("host-service-status").textContent="The hosts cannot answer right now. Your game and guided lesson remain available.";}finally{setPending(false);}
 });
 for(const event of ["camp:state","camp:morris","camp:route"])document.addEventListener(event,update);update();
})();

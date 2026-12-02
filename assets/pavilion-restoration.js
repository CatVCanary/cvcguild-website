/* Presentation only. Existing game engines, moves, scores, saves and rules remain authoritative. */
(()=>{"use strict";
function setupStage(board,handTray){
 const stage=document.createElement("div");stage.className="cv-play-stage";const art=document.createElement("picture");art.setAttribute("aria-hidden","true");art.innerHTML='<img src="../Q-LOCKED/frames/desktop-web.png" alt="" draggable="false">';stage.append(art);
 const opening=document.createElement("div");opening.className="cv-play-opening";stage.append(opening);
 const controls=document.createElement("div");controls.className="cv-game-controls";const toggle=document.createElement("button");toggle.type="button";toggle.setAttribute("aria-expanded","false");toggle.textContent="Enlarge play area";controls.append(toggle);
 board.before(controls,stage);opening.append(board);if(handTray)opening.append(handTray);
 const phone=matchMedia("(max-width:720px),(max-aspect-ratio:3/4)");
 function fit(){
  const hand=Boolean(handTray&&!handTray.hidden),expanded=stage.classList.contains("cv-expanded");
  stage.classList.toggle("cv-hand-game",hand);
  toggle.textContent=phone.matches?(expanded?"Use full width":"Fit whole board"):(expanded?"Return to pavilion":"Enlarge play area");
  board.style.removeProperty("width");board.style.removeProperty("margin-inline");
  if(handTray){handTray.style.removeProperty("width");handTray.style.removeProperty("margin-inline");}
  const canvas=board.querySelector("canvas"),ratio=canvas&&canvas.width&&canvas.height?canvas.width/canvas.height:1;
  if(phone.matches){opening.style.removeProperty("--cv-board-width");
   if(expanded&&!hand&&opening.clientWidth){const w=Math.min(opening.clientWidth,Math.max(100,window.innerHeight-72)*ratio);board.style.width=Math.floor(w)+"px";board.style.marginInline="auto";}
   return;
  }
  if(expanded||!opening.clientWidth||!opening.clientHeight){opening.style.removeProperty("--cv-board-width");return;}
  const w=Math.max(1,Math.floor(Math.min(opening.clientWidth-6,(opening.clientHeight-6)*ratio)));opening.style.setProperty("--cv-board-width",w+"px");
 }
 toggle.addEventListener("click",()=>{const expanded=stage.classList.toggle("cv-expanded");toggle.setAttribute("aria-expanded",String(expanded));fit();});
 phone.addEventListener("change",fit);window.addEventListener("resize",fit);
 if("ResizeObserver"in window)new ResizeObserver(fit).observe(opening);if(handTray)new MutationObserver(fit).observe(handTray,{attributes:true,attributeFilter:["hidden"]});const canvas=board.querySelector("canvas");if(canvas)new MutationObserver(fit).observe(canvas,{attributes:true,attributeFilter:["width","height"]});requestAnimationFrame(fit);
}
function guide(parent,title,instruction){if(!parent||!title||!instruction)return;const box=document.createElement("p");box.className="cv-tutor";const label=document.createElement("strong");label.textContent="At the table · ";const copy=document.createElement("span");box.append(label,copy);parent.after(box);function refresh(){const t=title.textContent.trim(),i=instruction.textContent.trim();if(!t&&!i)return;const voice=/canary/i.test(t)?"Canary":/cat/i.test(t)?"Cat":"Cat & Canary";label.textContent=voice+" · ";copy.textContent=i||t;}new MutationObserver(refresh).observe(title,{childList:true,subtree:true,characterData:true});new MutationObserver(refresh).observe(instruction,{childList:true,subtree:true,characterData:true});refresh();}
const morris=document.querySelector("#game .board-frame");const extra=document.querySelector("#extra-board-frame");if(morris)setupStage(morris);if(extra)setupStage(extra,document.querySelector("#extra-hand-tray"));
guide(document.querySelector("#game .turn-banner"),document.querySelector("#turn-title"),document.querySelector("#turn-instruction"));
guide(document.querySelector("#extra-game .extra-console"),document.querySelector("#extra-turn"),document.querySelector("#extra-instruction"));
document.querySelectorAll('a[href$="#visit"],a[href="#visit"]').forEach(a=>a.addEventListener("click",()=>{if(a.hash==="#visit"){const details=document.querySelector(".cv-home-details");if(details)details.open=true;}}));
function deepLink(){if(location.hash){const target=document.getElementById(location.hash.slice(1));const details=target?.closest("details");if(details){details.open=true;requestAnimationFrame(()=>target.scrollIntoView());}}}window.addEventListener("hashchange",deepLink);deepLink();
})();
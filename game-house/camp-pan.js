"use strict";
(()=>{
 const rail=document.getElementById("camp-pan"),house=document.getElementById("house"),left=document.querySelector(".pan-left"),right=document.querySelector(".pan-right"),status=document.getElementById("camp-pan-status");
 if(!rail)return;
 let saved=0,lastHref="",fromDirectory=false,returning=false,raf=0;
 try{saved=Number(sessionStorage.getItem("cvc.camp.scroll"))||0;lastHref=sessionStorage.getItem("cvc.camp.table")||"";}catch{}
 const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 function update(){
   if(house.hidden||rail.clientWidth===0)return;
   const max=rail.scrollWidth-rail.clientWidth;
   left.disabled=rail.scrollLeft<3;right.disabled=rail.scrollLeft>=max-3;
   const gher=document.getElementById("gher-scene");
   const x=rail.scrollLeft+rail.clientWidth/2;
   const second=x>=gher.offsetLeft-rail.offsetLeft;
   status.textContent=second?"Moroccan seating pavilion":"Main pavilion";
   if(!returning){saved=rail.scrollLeft;try{sessionStorage.setItem("cvc.camp.scroll",String(saved));}catch{}}
 }
 function pan(dir){rail.scrollBy({left:dir*Math.max(180,rail.clientWidth*.84),behavior:reduce()?"instant":"smooth"});}
 left.addEventListener("click",()=>pan(-1));right.addEventListener("click",()=>pan(1));
 rail.addEventListener("keydown",e=>{if(e.target!==rail)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();pan(e.key==="ArrowLeft"?-1:1);}else if(e.key==="Home"||e.key==="End"){e.preventDefault();rail.scrollTo({left:e.key==="Home"?0:rail.scrollWidth,behavior:reduce()?"instant":"smooth"});}});
 rail.addEventListener("scroll",()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update);},{passive:true});
 document.addEventListener("click",e=>{
   const a=e.target.closest("a");if(!a||!a.closest("#house"))return;
   const h=a.getAttribute("href");if(!h||!(h==="#play"||h.startsWith("#play-")))return;
   lastHref=h;fromDirectory=!a.classList.contains("scene-table");saved=rail.scrollLeft;
   try{sessionStorage.setItem("cvc.camp.scroll",String(saved));sessionStorage.setItem("cvc.camp.table",lastHref);}catch{}
 },true);
 function restore(){
   if(house.hidden)return;
   returning=true;
   requestAnimationFrame(()=>{
     if(house.hidden){returning=false;return;}
     let target=[...rail.querySelectorAll(".scene-table")].find(a=>a.getAttribute("href")===lastHref);
     let x=saved;
     if(target&&fromDirectory){const a=target.getBoundingClientRect(),b=rail.getBoundingClientRect();x=rail.scrollLeft+a.left-b.left+a.width/2-b.width/2;}
     rail.scrollTo({left:Math.max(0,x),behavior:"instant"});
     if(location.hash==="#camp-tables"&&target){target.focus({preventScroll:true});}
     fromDirectory=false;returning=false;update();
   });
 }
 window.addEventListener("hashchange",restore);
 window.addEventListener("resize",update);
 restore();
})();

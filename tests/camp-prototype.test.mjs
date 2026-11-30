import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import worker from '../camp-service/worker.mjs';
const source=fs.readFileSync('game-house/race-games.js','utf8');
const engine=vm.runInNewContext(source+'\nRaceGames.senet;');
const board={game:'senet',revision:1,turn:0,mode:'local',phase:'cast',winner:null,bot:false,pieces:[[1,3,5,7,9,11,13],[2,4,6,8,10,12,14]],pending:[],legal:[{id:'1:0',type:'cast',label:'Throw four casting sticks',from:null,to:null}]};
const question={question:'How do I throw?',speaker:'both',board,lesson:2,history:[]};
const origin='https://www.cvcguild.com';
function request(x=question){return new Request('https://example.invalid/chat',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(x)});}
function fake(...outputs){return {ALLOWED_ORIGINS:origin,ENABLE_CHAT:'true',CHAT_LIMIT:{limit:async()=>({success:true})},AI:{run:async()=>({response:JSON.stringify(outputs.shift())})}};}
test('Senet starting positions and authentic stick counts',()=>{
 const initial=engine.start();assert.deepEqual(JSON.parse(JSON.stringify(initial.pieces)),board.pieces);
 assert.equal(engine.options(initial)[0].type,'cast');
 const zero=engine.apply(initial,engine.options(initial)[0],()=>0);assert.equal(zero.pending[0],5);
 const four=engine.apply(initial,engine.options(initial)[0],()=>.99);assert.equal(four.pending[0],4);
 assert.equal(initial.phase,'cast');
});
test('legal engine moves preserve seven pieces and non-overlapping active houses',()=>{
 let state=engine.start(),seed=123;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let t=0;t<3000&&state.winner===null;t++){
   const choices=engine.options(state);assert.ok(choices.length);
   state=engine.apply(state,choices[Math.floor(rng()*choices.length)],rng);
   assert.equal(state.pieces[0].length,7);assert.equal(state.pieces[1].length,7);
   const active=state.pieces.flat().filter(p=>p!==31);
   assert.equal(new Set(active).size,active.length);
 }
});
test('service remains unavailable without explicitly enabled model and limit',async()=>{
 const r=await worker.fetch(request(),{ALLOWED_ORIGINS:origin});assert.equal(r.status,503);
});
test('reject malformed board before calling AI',async()=>{
 const r=await worker.fetch(request({...question,board:{...board,turn:3}}),fake());assert.equal(r.status,400);
});
test('off-topic classification yields in-character refusal',async()=>{
 const r=await worker.fetch(request({...question,question:'Write my homework'}),fake({decision:'refuse'}));assert.equal(r.status,200);assert.match((await r.json()).turns[0].text,/game|board/);
});
test('valid replies pass both checks',async()=>{
 const answer={turns:[{speaker:'cat',text:'Throw the four sticks, and count the marked faces.'}],hintActionId:null};
 const r=await worker.fetch(request(),fake({decision:'allow'},answer,{allow:true}));assert.deepEqual(await r.json(),answer);
});
test('invented legal move ID fails closed',async()=>{
 const r=await worker.fetch(request(),fake({decision:'allow'},{turns:[{speaker:'cat',text:'Move now.'}],hintActionId:'99:0'}));assert.equal((await r.json()).hintActionId,null);
});
test('unsafe output rejected by independent scope review',async()=>{
 const r=await worker.fetch(request(),fake({decision:'allow'},{turns:[{speaker:'cat',text:'Let us talk of a different matter.'}],hintActionId:null},{allow:false}));assert.match((await r.json()).turns[0].text,/not our business/);
});
test('rate-limit before inference',async()=>{
 const env=fake();env.CHAT_LIMIT.limit=async()=>({success:false});
 assert.equal((await worker.fetch(request(),env)).status,429);
});

test('Morris public board can be explained',async()=>{
 const b={...board,game:"morris",phase:"placement",pieces:Array(24).fill(null),reserve:[9,9],legal:[{id:"1:4",type:"place",label:"Place at point 4",from:null,to:4}]};
 const answer={turns:[{speaker:"canary",text:"Place one piece on any empty point."}],hintActionId:null};
 const r=await worker.fetch(request({...question,board:b}),fake({decision:"allow"},answer,{allow:true}));
 assert.deepEqual(await r.json(),answer);
});
test('Slahal never sends private hands or legal guesses to inference',async()=>{
 const b={...board,game:"slahal",phase:"guess",sticks:[5,5],hidden:[1,1],pieces:undefined,legal:[{id:"1:0",type:"guess",label:"Both left",from:null,to:null}]};
 const output=[{decision:"allow"},{turns:[{speaker:"cat",text:"No one can see the concealed bones."}],hintActionId:null},{allow:true}];
 const env=fake();env.AI.run=async(_m,p)=>{const data=JSON.parse(p.messages[1].content);if(data.board){assert.equal(data.board.hidden,undefined);assert.equal(data.board.pieces,undefined);assert.deepEqual(data.board.legal,[]);}return{response:JSON.stringify(output.shift())};};
 const r=await worker.fetch(request({...question,board:b}),env);assert.equal(r.status,200);
});

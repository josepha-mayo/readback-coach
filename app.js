"use strict";
const labels={hold:"Hold",switch:"Switch",unknown:"Unknown"};
const starter=[
 {id:"s1",title:"Mid check A",map:"Glassworks",cue:"The five opponent agents match the lineup we studied. Your screen shows one early smoke near mid, but no second confirming cue before the cutoff.",call:"hold",why:"A familiar lineup and one smoke are not enough to change the plan. Keep the default until the second cue appears.",answer:"Keep your default positions and ask the mid player for a second read.",kind:"example",seconds:12},
 {id:"s2",title:"Mid check B",map:"Glassworks",cue:"Two teammates independently confirm both events named in your pre-round plan, and both call them before the decision deadline.",call:"switch",why:"This exercise gives you the two pieces of evidence specified by the coach before the rep. The call is warranted by the cues, not the lineup.",answer:"Read back the alternate plan in one sentence, then say who moves first.",kind:"example",seconds:15},
 {id:"s3",title:"Mid check C",map:"Glassworks",cue:"The recording cuts to a different viewpoint before the second cue. Your team has no confirmed call from that part of the map.",call:"unknown",why:"The footage does not prove the second cue happened or did not happen. Keep the evidence marked unknown instead of guessing.",answer:"Ask for confirmation; do not announce a tactic the team cannot verify.",kind:"example",seconds:9}
];
for(const item of starter){item.defaultPlan="Hold the rehearsed default and confirm the second cue.";item.alternatePlan="Call the alternate setup only after two players confirm their cues."; }
const real=[];
const historical=[{"id": "h4", "title": "Copper / round 4", "map": "Glassworks", "cue": "In this fictional timeline a defender goes down at 0:10. The clock is now at the 0:20 cutoff.", "call": "switch", "why": "The defender loss arrived before the cutoff. The exercise has enough information to use the fallback.", "answer": "Call the fallback and name the role that relays it.", "seconds": 20, "defaultPlan": "Hold the starting plan until the cue is confirmed.", "alternatePlan": "Use the prepared fallback if a defender goes down before 20 seconds.", "kind": "record", "source": "https://example.invalid/readback-original-fixture", "study": "Original fictional practice cue. No match footage or team call."}, {"id": "h5", "title": "Indigo / round 4", "map": "Glassworks", "cue": "Same setup as the other exercise. At the 0:20 cutoff, the complete feed shows no defender loss.", "call": "hold", "why": "No one was lost before the cutoff. The fictional feed shows a first loss at 0:27, after your decision.", "answer": "Keep the starting plan and wait for the confirmed cue.", "seconds": 20, "defaultPlan": "Hold the starting plan until the cue is confirmed.", "alternatePlan": "Use the prepared fallback if a defender goes down before 20 seconds.", "kind": "record", "source": "https://example.invalid/readback-original-fixture", "study": "Original fictional practice cue. No match footage or team call."}, {"id": "h1", "title": "Slate / round 4", "map": "Glassworks", "cue": "The practice feed stops early. At the 0:20 cutoff, no available information confirms what happened after the interruption.", "call": "unknown", "why": "There is no complete evidence for the decision. The missing part of the feed is not equivalent to no loss.", "answer": "Ask the covering role for confirmation. Do not guess.", "seconds": 20, "defaultPlan": "Hold the starting plan until the cue is confirmed.", "alternatePlan": "Use the prepared fallback if a defender goes down before 20 seconds.", "kind": "record", "source": "https://example.invalid/readback-original-fixture", "study": "Original fictional practice cue. No match footage or team call."}, {"id": "h2", "title": "Atrium / round 2", "map": "Depot", "cue": "The fictional feed shows two teammate losses at 0:07 and 0:08 with no reply. The cutoff is 0:10.", "call": "switch", "why": "Both events occurred before the deadline, so this prepared fallback is available.", "answer": "Repeat the fallback and identify the relay role.", "seconds": 10, "defaultPlan": "Hold after one loss.", "alternatePlan": "Switch after two losses without a reply.", "kind": "record", "source": "https://example.invalid/readback-original-fixture", "study": "Original fictional practice cue. No match footage or team call."}, {"id": "h3", "title": "Concourse / round 2", "map": "Depot", "cue": "The fictional feed shows one loss at 0:31. By 0:34 there is no second loss or reply.", "call": "hold", "why": "The complete feed shows only one loss before the cutoff. The second required cue is not present.", "answer": "Keep the first plan. Say what would change it.", "seconds": 34, "defaultPlan": "Hold after one loss.", "alternatePlan": "Switch after two losses without a reply.", "kind": "record", "source": "https://example.invalid/readback-original-fixture", "study": "Original fictional practice cue. No match footage or team call."}];
const key="readback-judge-fixture-v1";
let db={cases:[],results:[]}, storage=true;
try{const s=JSON.parse(localStorage.getItem(key)||"null");if(s&&Array.isArray(s.cases)&&Array.isArray(s.results))db=s;}catch{storage=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{storage=false;return false}}
function safe(x){return String(x??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]);}
function url(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}}
const panel=document.querySelector("#app");
let page="scout",index=0,current=starter[0].id,reveal=null,start=performance.now(),activeClip="";
let activePack="all", seat="IGL";
const seats=["IGL","Entry","Support","Anchor","Flex"];
const packs={
 newcomp:{name:"Same setup, three different cues",map:"Glassworks",status:"Original practice timing",question:"Compare what you can learn at load-in with what you know during the round.",ids:["h4","h5","h1"]},
 timing:{name:"First loss or second loss?",map:"Depot",status:"Original practice timing",question:"Did the second loss arrive in time to trigger the fallback?",ids:["h2","h3"]},
 sandbox:{name:"Practice examples",map:"Glassworks",status:"Authored, no match claims",question:"Try all three calls before adding your own cues.",ids:["s1","s2","s3"]},
 yours:{name:"Coach-authored matchups",map:"Your workspace",status:"Private, on this browser",question:"Rehearse the calls you wrote for your opponent.",ids:[]}
};
function activeCoachCases(){return db.cases.filter(c=>c.archived!==true);}
function availableCase(id){return [...starter,...historical,...activeCoachCases()].some(c=>c.id===id);}
function cases(){const own=activeCoachCases(),all=[...starter,...historical,...own];if(activePack==="all")return all;
const set=activePack==="yours"?own.map(c=>c.id):packs[activePack]?.ids||[];return set.map(id=>all.find(c=>c.id===id)).filter(Boolean);}
function recentBySeat(){const seen=new Map();for(const r of db.results)seen.set((r.seat||"IGL")+"|"+r.id,r);return [...seen.values()];}
const contextGate = ({patch, side, buy, first, second, seconds}) => {
 const validCounts = x => Number.isInteger(x) && x >= 0 && x <= 1000;
 if([patch,side,buy].some(x=>!x))
  return ["Confirm the context","Select a patch, side and buy comparison. Counts alone cannot make two samples comparable."];
 if (!validCounts(first)||!validCounts(second)||!Number.isInteger(seconds)||seconds<1||seconds>120)
  return ["Check the inputs","Use whole round counts and one shared checkpoint between 1 and 120 seconds."];
 if (patch!=="same" || side!=="same" || buy!=="same")
  return ["Drill only","Keep these rounds as practice examples. Do not use them to compare opponents: the patch, side or equipment match is not confirmed."];
 if (Math.min(first,second)<6)
  return ["Drill only","Fewer than six eligible rounds in one match. Use the contrast to rehearse the call, not to change your plan for an opponent."];
 return ["Review the evidence","Open both original round records. Six is a review floor, not a reliability claim; keep the plan unchanged unless the clips support your read."];
};
function bindContextGate() {
 const form = panel.querySelector("#context-gate");
 if(!form) return;
 let usingExample=false;
 const recalc = () => {
  const f=new FormData(form);
  const readCount = name => /^\d+$/.test(String(f.get(name)??"")) ? Number(f.get(name)) : NaN;
  let [heading,reason] = contextGate({patch:f.get("patch"),side:f.get("side"),buy:f.get("buy"),first:readCount("first"),second:readCount("second"),seconds:readCount("seconds")});
  if(usingExample&&heading==="Review the evidence"){heading="Example only";reason="For your own opponent review, clear the example and verify your inputs against each original round record.";}
  form.querySelector("output").replaceChildren();
  const b=document.createElement("b"), p=document.createElement("span"); b.textContent=heading; p.textContent=reason;
  form.querySelector("output").append(b,p);
 };
 form.addEventListener("submit",event=>{event.preventDefault();recalc()});
 const badge=form.querySelector("#context-source-mode");
 form.addEventListener("input",()=>{
  badge.textContent=usingExample?"Edited fictional example · not opponent evidence":"Manual inputs · original sources not verified";
  recalc();
 });
 form.querySelector("#clear-context-example").addEventListener("click",()=>{
  usingExample=false;form.reset();badge.textContent="Manual inputs · original sources not verified";
  recalc();form.elements.patch.focus();
 });
 form.querySelector("#load-context-example").addEventListener("click",()=>{
  usingExample=true;
  for(const name of ["patch","side","buy"])form.elements[name].value="same";
  form.elements.first.value=3;form.elements.second.value=8;form.elements.seconds.value=20;
  badge.textContent="Fictional example · not opponent evidence";
  recalc();
 });
 recalc();
}
const contextGatePanel = `<details class="clip context-gate"><summary>Coach check: are these rounds comparable?</summary>
<form id="context-gate"><p>Check a pair before you copy an opponent read into your brief. The decision stays with you.</p>
<button class="button" id="load-context-example" type="button">Load fictional example</button>
<button class="button" id="clear-context-example" type="button">Clear and enter my own</button>
<p class="soft" id="context-source-mode">Manual inputs · original sources not verified</p>
<div class="context-fields">
<label><span id="rg-patch">Patch</span><select name="patch" aria-labelledby="rg-patch"><option value="">Not selected</option><option value="same">Same patch</option><option value="unknown">Different or unverified</option></select></label>
<label><span id="rg-side">Side</span><select name="side" aria-labelledby="rg-side"><option value="">Not selected</option><option value="same">Same side</option><option value="unknown">Different or unverified</option></select></label>
<label><span id="rg-buy">Buy for both teams</span><select name="buy" aria-labelledby="rg-buy"><option value="">Not selected</option><option value="same">Same buy categories</option><option value="unknown">Different or unverified</option></select></label>
<label>Earlier eligible rounds<input name="first" inputmode="numeric"></label><label>Later eligible rounds<input name="second" inputmode="numeric"></label><label>Shared cutoff in seconds<input name="seconds" inputmode="numeric"></label>
</div><output aria-live="polite"></output></form>

<p class="soft">Work offline. No data is saved or sent by this check. Confirm the source and player-visible cue before rehearsing.</p></details>`;

function scout(){
 const latest=recentBySeat(),cards=Object.entries(packs);
 panel.innerHTML='<section class="panel"><div class="micro">MATCH PREPARATION</div><h2 tabindex="-1">Choose a scout brief</h2><p class="soft">Start with original fictional exercises or your own opponent prep. Pick an anonymous role before rehearsing.</p><div class="pills"><span class="pill">2 original exercise briefs</span><span class="pill">5 original fictional exercises</span><span class="pill">No live game access</span></div><div class="scout-grid">'+cards.map(([id,x])=>{const ids=id==="yours"?activeCoachCases().map(c=>c.id):x.ids;const done=new Set(latest.filter(r=>ids.includes(r.id)).map(r=>r.id)).size;return '<article class="brief ' + (ids.length&&id!=='sandbox'?'evidence-brief':'') + '"><span class="micro">'+safe(x.map)+' / '+safe(x.status)+'</span><h3>'+safe(x.name)+'</h3><p>'+safe(x.question)+'</p><p class="soft">'+(ids.length?done+' of '+ids.length+' cases attempted':'No local fixtures yet')+(id==="newcomp"?" · paired event clocks":"")+'</p><button class="button primary" data-pack="'+id+'">'+(ids.length?'Open brief':'Create a coach fixture')+'</button></article>'}).join("")+'</div></section>';
 panel.querySelector("section.panel").insertAdjacentHTML("beforeend",contextGatePanel);
 bindContextGate();
 panel.querySelectorAll("[data-pack]").forEach(b=>b.onclick=()=>{activePack=b.dataset.pack;const view=cases();if(view.length)openCase(view[0].id);else show("coach",true);});
}
function resetPracticeOnSeat(v){ if(!seats.includes(v))return;seat=v;reveal=null;start=performance.now();show("practice");panel.querySelector("#seat")?.focus();}

function chosen(){return cases().find(x=>x.id===current)||starter[0]}
function isDemoCase(c){try{return c.kind==="coach"&&demoCaseKeys.has(packKey(c));}catch{return false;}}
function where(c){return isDemoCase(c)?"Original fictional demo case":c.kind==="coach"?"Coach-supplied fixture":c.kind==="record"?"Original fictional exercise":"Authored practice example"}
function focusTitle(){panel.querySelector("h2")?.focus()}
function el(type,help,name,attrs="",val=""){return '<label class="field">'+help+'<'+type+' name="'+name+'" '+attrs+'>'+val+'</'+type+'></label>'}
function input(name,label,attrs=""){return '<label class="field">'+label+'<input name="'+name+'" '+attrs+'></label>'}
function show(newPage=page,focus=false){
 if(activeClip){const v=panel.querySelector("#cue-video");if(v){v.pause();v.removeAttribute("src");v.load();}URL.revokeObjectURL(activeClip);activeClip="";}
 page=newPage;
 for(const id of ["scout","practice","coach","results"])document.querySelector("#nav-"+id).setAttribute("aria-pressed",String(page===id));
 if(page==="scout")scout();
 if(page==="practice")practice();
 if(page==="coach")coach();
 if(page==="results")results();
 if(focus)focusTitle();
}
function practice(){
 const all=cases(),c=chosen();index=all.indexOf(c);
 const d=reveal;
 panel.innerHTML='<div class="layout"><section class="panel" aria-labelledby="case-title"><div class="micro">REHEARSAL '+String(index+1).padStart(2,"0")+' / '+String(all.length).padStart(2,"0")+'</div><div class="timeline" role="presentation"><b style="width:'+((index+1)/all.length*100)+'%"></b></div><h2 id="case-title" tabindex="-1">'+safe(c.title)+'</h2><div class="pills"><span class="pill">'+safe(c.map)+'</span><span class="pill">Decision at '+(c.seconds?safe(c.seconds)+"s":"load-in")+'</span></div><p class="notice">'+where(c)+(c.kind==="example"?" · Not pro-match footage":c.kind==="record"?" · No footage used":isDemoCase(c)?" · Practice rule, not a team call":"")+'</p><section class="note" aria-label="Player-visible information"><div class="micro">WHAT YOU KNOW AT THE CUTOFF</div><p>'+safe(c.cue)+'</p></section>'+(!d?'<details class="clip"><summary>Recall your two planned calls</summary><p><strong>Default:</strong> '+safe(c.defaultPlan||"Keep the prepared setup.")+'</p><p><strong>Alternate:</strong> '+safe(c.alternatePlan||"Use the coach’s alternate.")+'</p></details>':"")+(!d&&c.kind==="coach"?'<details class="clip"><summary>Open a locally trimmed cue clip</summary><p class="soft">Use only a clip the coach has checked. Enter where the clip begins on the round clock (seconds after round start). We check its declared end against '+safe(c.seconds)+'s, but cannot read its contents. Nothing uploads.</p><label class="field">Clip start after round start (seconds)<input id="clip-start" inputmode="decimal" autocomplete="off" placeholder="e.g. 0 or 13.5"></label><label class="field">Local cue clip<input type="file" id="clip-file" accept="video/mp4,video/webm,video/quicktime"></label><p role="status" id="clip-status"></p><video id="cue-video" preload="metadata" playsinline controls hidden></video></details>':"")+(!d?
  '<h3>What’s your call?</h3><div class="choices"><button class="choice" data-answer="hold">Hold<small>Keep the default</small></button><button class="choice" data-answer="switch">Switch<small>Use the alternate plan</small></button><button class="choice" data-answer="unknown">Unknown<small>Get another read</small></button></div><p class="hint">Your call locks before the suggested response and source are shown.</p>'
 :'<section aria-label="Debrief" aria-live="polite"><div class="micro">DEBRIEF / CALL LOCKED</div><h3 id="debrief" tabindex="-1">You called '+safe(labels[d.call])+' · Expected '+safe(labels[c.call])+'</h3><p>'+safe(c.why)+'</p><div class="note"><div class="micro">SAY THE CALL BACK</div>'+safe(c.answer)+'</div>'+(c.kind==="record"?'<p class="soft">'+safe(c.study)+'</p>':"" )+((url(c.source)&&c.source!=="https://example.invalid/readback-original-fixture")?'<p><a target="_blank" rel="noopener noreferrer" href="'+safe(url(c.source))+'">'+(c.kind==="coach"?"Open the coach’s source ↗":"Open the match record ↗")+'</a></p>':"")+'<div class="actions"><button id="next" class="button primary">'+(index+1<all.length?"Next case":"Review results")+'</button></div></section>')
 +'</section><aside class="panel"><h3>Rehearsal queue</h3><label class="field">Practice role<select id="seat">'+seats.map(x=>'<option '+(x===seat?'selected':'')+'>'+x+'</option>').join('')+'</select></label><p class="soft">Choose a case. Debriefs stay hidden until you call it.</p><ol class="case-list">'+all.map(x=>'<li><button data-case="'+safe(x.id)+'" aria-current="'+String(x.id===c.id)+'">'+safe(x.title)+'<small>'+where(x)+'</small></button></li>').join("")+'</ol><p class="micro">'+(storage?"SAVED ON THIS DEVICE":"TEMPORARY SESSION")+'</p></aside></div>';
 panel.querySelector("#seat").onchange=e=>resetPracticeOnSeat(e.target.value);
 panel.querySelectorAll("[data-case]").forEach(b=>b.onclick=()=>openCase(b.dataset.case));
 panel.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>pick(b.dataset.answer));
 const clip=document.querySelector("#clip-file"), clipStart=document.querySelector("#clip-start");
 if(clip&&clipStart){const recheck=()=>loadCueClip(clip.files?.[0],c.seconds,clipStart.value);
  clip.onchange=recheck;clipStart.oninput=recheck;
 }
 const next=document.querySelector("#next");if(next)next.onclick=()=>index+1<all.length?openCase(all[index+1].id):show("results",true);
}
function loadCueClip(file,limit,startText){
 const v=document.querySelector("#cue-video"), msg=document.querySelector("#clip-status");
 if(activeClip)URL.revokeObjectURL(activeClip);
 activeClip="";v.hidden=true;v.removeAttribute("src");v.load();
 if(!file){msg.textContent="";return;}
 const startInput=startText.trim(), clipStart=/^\d{1,3}(?:\.\d{1,3})?$/.test(startInput)?Number(startInput):NaN;
 if(!Number.isFinite(clipStart)){msg.textContent="Enter the clip start on the round clock before opening it.";return;}
 if(clipStart>=limit){msg.textContent="Clip rejected: it starts at or after the decision cutoff.";return;}
 const crossesCutoff=()=>!Number.isFinite(v.duration)||v.duration<=0||clipStart+v.duration>limit;

 if(!["video/mp4","video/webm","video/quicktime"].includes(file.type)||file.size>60*1024*1024){msg.textContent="Choose a local MP4, WebM, or MOV under 60 MB.";return;}
 let ref=URL.createObjectURL(file);activeClip=ref;msg.textContent="Checking the clip cutoff…";
 const reject=(reason)=>{if(activeClip!==ref)return;URL.revokeObjectURL(ref);activeClip="";v.hidden=true;v.removeAttribute("src");msg.textContent=reason;};
 v.onloadedmetadata=()=>{if(activeClip!==ref)return;
  if(crossesCutoff()){reject("Clip rejected: it continues beyond the decision cutoff. Trim it first.");return;}
  msg.textContent="Clip loaded locally. Its declared start and duration fit the cutoff; the footage itself was not checked.";v.hidden=false;
 };
 v.ondurationchange=()=>{if(activeClip===ref&&!v.hidden&&(crossesCutoff()))reject("Clip rejected: it continues beyond the decision cutoff. Trim it first.");};
 v.onerror=()=>reject("This clip could not be opened by the browser.");
 v.src=ref;
}
function openCase(id){if(!cases().some(c=>c.id===id))activePack="all";current=availableCase(id)?id:cases()[0].id;reveal=null;start=performance.now();show("practice",true);}
function pick(call){
 if(reveal||!Object.hasOwn(labels,call))return;
 const c=chosen();reveal={id:c.id,title:c.title,call,expected:c.call,seconds:Math.max(0,Math.round((performance.now()-start)/100)/10),kind:c.kind,seat};
 db.results.push(reveal);save();show("practice");document.querySelector("#debrief")?.focus();
}
const coachFields={title:70,map:35,defaultPlan:140,alternatePlan:140,cue:400,why:400,answer:260};
const coachPack={format:"readback-coach-brief",version:1,maxCases:32,maxBytes:128000,maxLocal:64};
function normalizedCoach(row){
 if(!row||typeof row!=="object"||Array.isArray(row))throw new Error("A case is not a valid Readback fixture.");
 const c={};
 for(const [k,max] of Object.entries(coachFields)){
  if(typeof row[k]!=="string"||!row[k].trim()||row[k].trim().length>max)throw new Error("A case has a missing or oversized text field.");
  c[k]=row[k].trim();
 }
 if(typeof row.call!=="string"||!Object.hasOwn(labels,row.call)||!Number.isInteger(row.seconds)||row.seconds<1||row.seconds>180)throw new Error("A case has an invalid call or cutoff.");
 if(typeof row.source!=="string"||row.source.length>500||!url(row.source)||url(row.source).length>500)throw new Error("Each case needs an HTTPS evidence link.");
 return {...c,seconds:row.seconds,call:row.call,source:url(row.source)};
}
function newCoachId(){
 const used=new Set(db.cases.map(c=>c.id));
 let id;do{id="c-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);}while(used.has(id));
 return id;
}
function packKey(c){return JSON.stringify(normalizedCoach(c));}
const demoCases=historical.filter(c=>c.id==="h4"||c.id==="h5").map(c=>normalizedCoach({...c,title:"Demo: "+c.title}));
const demoCaseKeys=new Set(demoCases.map(packKey));
const coachReturn={format:"readback-coach-return",version:2,maxBytes:64000,maxCalls:320,maxFiles:5};
const returnSourcePattern=/^[a-f0-9]{32}$/;
let returnSource="";
function anonymousReturnSource(){
 if(returnSource)return returnSource;
 const storageKey=key+"-return-source";
 try{const existing=localStorage.getItem(storageKey);if(returnSourcePattern.test(existing||""))return returnSource=existing;}catch{}
 returnSource=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
 try{localStorage.setItem(storageKey,returnSource);}catch{}
 return returnSource;
}
async function coachFingerprint(c){
 if(!crypto.subtle)throw new Error("Return files require a secure browser connection.");
 const data=new TextEncoder().encode(packKey(c));
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");
}
function downloadLocal(name,contents){
 const ref=URL.createObjectURL(new Blob([JSON.stringify(contents,null,2)],{type:"application/json"}));
 const a=document.createElement("a");a.href=ref;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(ref),3000);
}
async function exportCoachReturn(latest){
 const cases=new Map(db.cases.map(c=>[c.id,c]));
 const rows=latest.filter(r=>r.kind==="coach"&&cases.has(r.id));
 if(!rows.length)throw new Error("Record a coach case before exporting a return file.");
 if(rows.length>coachReturn.maxCalls)throw new Error("This return file would exceed 320 calls.");
 const fingerprints=new Map();
 const calls=new Map();
 for(const r of rows){
  if(!fingerprints.has(r.id))fingerprints.set(r.id,await coachFingerprint(cases.get(r.id)));
  const caseKey=fingerprints.get(r.id),role=r.seat||"IGL";calls.set(caseKey+"|"+role,{caseKey,role,call:r.call});
 }
 downloadLocal("readback-role-return.json",{format:coachReturn.format,version:coachReturn.version,sourceId:anonymousReturnSource(),calls:[...calls.values()]});
}
async function readCoachReturns(files){
 if(files.length>coachReturn.maxFiles)throw new Error("Choose up to five return files.");
 const local=new Map();
 for(const c of db.cases){try{const key=await coachFingerprint(c),old=local.get(key);if(!old||(old.archived===true&&c.archived!==true))local.set(key,c);}catch(err){if(!crypto.subtle)throw err;}}
 if(!local.size)throw new Error("Add the matching coach brief on this browser first.");
 const seen=new Map(),runs=[];
 for(const [position,f] of files.entries()){
  if(f.size>coachReturn.maxBytes)throw new Error("A return file exceeds 64 KB.");
  let raw;try{raw=JSON.parse(await f.text());}catch{throw new Error("A selected file is not readable JSON.");}
  if(!raw||raw.format!==coachReturn.format||![1,coachReturn.version].includes(raw.version)||!Array.isArray(raw.calls)||!raw.calls.length||raw.calls.length>coachReturn.maxCalls)throw new Error("Choose Readback version 1 or 2 return files.");
  if(raw.version===2&&(typeof raw.sourceId!=="string"||!returnSourcePattern.test(raw.sourceId)))throw new Error("A return file has an invalid anonymous browser ID.");
  const clean=[],unique=new Set();
  for(const line of raw.calls){
   if(!line||typeof line.caseKey!=="string"||!/^[a-f0-9]{64}$/.test(line.caseKey)||!seats.includes(line.role)||typeof line.call!=="string"||!Object.hasOwn(labels,line.call))throw new Error("A return file contains an invalid role, case, or call.");
   const k=line.caseKey+"|"+line.role;
   if(unique.has(k))throw new Error("A return file repeats a role on the same case.");
   unique.add(k);clean.push({caseKey:line.caseKey,role:line.role,call:line.call});
  }
  const norm=JSON.stringify(clean.sort((a,b)=>(a.caseKey+a.role).localeCompare(b.caseKey+b.role)));
  const source=raw.version===2?"browser:"+raw.sourceId:"old:"+norm;
  const nickname=(String(f.name||"").trim().slice(0,72)||"unnamed return");
  if(seen.has(source)){
   const prior=seen.get(source);
   if(prior.norm!==norm)throw new Error("Two returns came from the same browser with different calls: "+prior.name+" (file "+prior.position+") and "+nickname+" (file "+(position+1)+"). Choose one of those files.");
  }else{seen.set(source,{norm,name:nickname,position:position+1});runs.push(clean);}
 }
 const byCase=new Map();let unmatched=0;
 for(const run of runs)for(const line of run){
  const c=local.get(line.caseKey);if(!c){unmatched++;continue;}
  const key=c.id+"|"+line.role;
  const entry=byCase.get(key)||{id:c.id,title:c.title,role:line.role,done:0,match:0,falseSwitch:0,missed:0,received:{hold:0,switch:0,unknown:0},expected:c.call};
  entry.done++;entry.received[line.call]++;
  if(line.call===c.call)entry.match++;
  if(line.call==="switch"&&c.call!=="switch")entry.falseSwitch++;
  if(line.call==="hold"&&c.call==="switch")entry.missed++;
  byCase.set(key,entry);
 }
 return {runs:runs.length,duplicates:files.length-runs.length,unmatched,rows:[...byCase.values()].sort((a,b)=>(b.done-b.match)-(a.done-a.match))};
}
function coachBriefTools(){
 const download=document.querySelector("#export-brief"), picker=document.querySelector("#import-brief"), approve=document.querySelector("#add-brief"),status=document.querySelector("#brief-status"),demo=document.querySelector("#add-demo-brief");
 let staged=null;
 const choices=document.querySelector("#brief-case-list");
 function updateExport(){
  download.disabled=!choices.querySelector("input:checked");
 }
 function renderChoices(){
  const selected=new Set(Array.from(choices.querySelectorAll("input:checked"),v=>v.value));
  const active=activeCoachCases();
  choices.innerHTML=active.length?'<ul class="brief-case-list">'+active.map(c=>'<li><label><input type="checkbox" value="'+safe(c.id)+'"'+(selected.has(c.id)?' checked':'')+'> '+safe(c.title)+'</label></li>').join("")+'</ul>':'<p class="soft">No coach cases to export yet.</p>';
  updateExport();
 }
 choices.onchange=updateExport;renderChoices();
 const showStatus=(message)=>{status.textContent=message;};
 function clear(){staged=null;approve.disabled=true;}
 demo.onclick=()=>{
  try{
   const previous=db.cases.slice(), keys=new Set();
   for(const c of db.cases){try{keys.add(packKey(c));}catch{}}
   const fresh=demoCases.filter(c=>!keys.has(packKey(c)));
   if(db.cases.length+fresh.length>coachPack.maxLocal)throw new Error("There isn’t room for both demo cases on this browser.");
   for(const c of fresh)db.cases.push({...c,id:newCoachId(),kind:"coach"});
   if(fresh.length&&!save()){db.cases=previous;throw new Error("This browser couldn’t save the demo. Nothing was added.");}
   renderChoices();caseManagerTools();
   const ids=new Set();
   for(const c of activeCoachCases()){try{if(isDemoCase(c))ids.add(c.id);}catch{}}
   if(!ids.size){showStatus("Both demo cases are archived. Restore them in Manage coach cases.");return;}
   for(const input of choices.querySelectorAll("input"))input.checked=ids.has(input.value);
   updateExport();
   if(ids.size<2){showStatus("One demo case is archived. Restore it in Manage coach cases to include both.");return;}
   showStatus(fresh.length?"The two demo cases are ready and selected. Their calls are examples, not official team calls.":"Your demo cases are already here and are selected for export.");
  }catch(err){showStatus(err.message);}
 };
 download.onclick=()=>{
  try{
   const selected=new Set(Array.from(choices.querySelectorAll("input:checked"),v=>v.value));
   const rows=activeCoachCases().filter(c=>selected.has(c.id)).map(normalizedCoach);
   if(!rows.length||rows.length>coachPack.maxCases)throw new Error("Select 1 to 32 cases to include in this brief.");
   const json=JSON.stringify({format:coachPack.format,version:coachPack.version,cases:rows},null,2);
   const file=new Blob([json],{type:"application/json"});
   if(file.size>coachPack.maxBytes)throw new Error("This brief exceeds the 128 KB limit.");
   const ref=URL.createObjectURL(file),a=document.createElement("a");a.href=ref;a.download="readback-coach-brief.json";a.click();setTimeout(()=>URL.revokeObjectURL(ref),3000);
   showStatus("Brief saved. It contains the coach’s answers and sources, not player calls or clips.");
  }catch(err){showStatus(err.message);}
 };
 let revision=0;
 picker.onchange=async()=>{
  const r=++revision;
  clear();
  const f=picker.files?.[0];if(!f){showStatus("");return;}
  try{
   if(f.size>coachPack.maxBytes)throw new Error("This brief exceeds the 128 KB limit.");
   let raw;try{raw=JSON.parse(await f.text());}catch{throw new Error("This file is not a readable Readback brief.");}
   if(r!==revision||!status.isConnected)return;
   if(!raw||raw.format!==coachPack.format||raw.version!==coachPack.version||!Array.isArray(raw.cases)||!raw.cases.length||raw.cases.length>coachPack.maxCases)throw new Error("Choose a Readback version 1 brief with 1 to 32 cases.");
   const known=new Set();
   for(const c of db.cases){try{known.add(packKey(c));}catch{}}
   const clean=raw.cases.map(normalizedCoach), fresh=[];
   for(const c of clean){const k=packKey(c);if(!known.has(k)){known.add(k);fresh.push(c);}}
   const duplicates=clean.length-fresh.length;
   if(!fresh.length){showStatus("These cases are already on this browser. Nothing was added.");return;}
   if(fresh.length+db.cases.length>coachPack.maxLocal)throw new Error("This brief would exceed the local 64-case limit.");
   staged=fresh;approve.disabled=false;
   const names=clean[0].title+(clean.length>1?" and "+(clean.length-1)+" more":"");
   showStatus(fresh.length+" new case"+(fresh.length===1?"":"s")+" ready: "+names+". "+(duplicates?duplicates+" duplicate"+(duplicates===1?"":"s")+" will be skipped. ":"")+"Nothing is saved until you add the cases.");
  }catch(err){if(r===revision&&status.isConnected)showStatus(err.message);}
 };
 approve.onclick=()=>{
  if(!staged?.length)return;
  const rows=staged,old=db.cases.slice();
  for(const c of rows)db.cases.push({...c,id:newCoachId(),kind:"coach"});
  if(!save()){db.cases=old;showStatus("This browser couldn’t save the cases. Nothing was added.");return;}
  clear();picker.value="";renderChoices();caseManagerTools();
  showStatus(rows.length+" coach case"+(rows.length===1?"":"s")+" added. Open Coach-authored matchups on the Scout board to rehearse.");
 };
}
function caseManagerTools(){
 const manage=document.querySelector("#manage-cases");
 manage.innerHTML=db.cases.length?'<ul class="case-list">'+db.cases.map(c=>'<li><strong>'+safe(c.title)+'</strong><small>'+(c.archived===true?"Archived · prior calls kept":"Active in practice")+'</small><button class="button manage-case" type="button" data-case="'+safe(c.id)+'">'+(c.archived===true?"Restore ":"Archive ")+safe(c.title)+'</button></li>').join("")+'</ul>':'<p class="soft">No saved coach cases yet.</p>';
 manage.querySelectorAll("[data-case]").forEach(btn=>btn.onclick=()=>{
  const c=db.cases.find(row=>row.id===btn.dataset.case);if(!c)return;
  const before=c.archived;
  c.archived=before!==true;
  if(!save()){c.archived=before;document.querySelector("#manage-status").textContent="This browser couldn’t save the change.";return;}
  show("coach");
  const m=document.querySelector("#manage-cases");
  m.closest("details").open=true;
  m.querySelectorAll("[data-case]").forEach(b=>{if(b.dataset.case===c.id)b.focus();});
  document.querySelector("#manage-status").textContent=(c.archived?"Archived ":"Restored ")+c.title+". Prior calls were kept.";
 });
}
function coach(){
 panel.innerHTML='<div class="layout"><section class="panel"><span class="eyebrow">AUTHOR THE DECISION</span><h2 tabindex="-1">Coach desk</h2><p class="soft">Use your own call and a cue someone on the team could observe. The source and debrief stay hidden until they choose.</p><form id="coach-form"><div class="fields">'+input("title","Case title",'required maxlength="70" placeholder="e.g. Glassworks: wait for the second cue"')+input("map","Map",'required maxlength="35" placeholder="Glassworks"')+input("seconds","Cutoff, seconds into round",'type="number" min="1" max="180" step="1" required')+'<label class="field">Expected call<select name="call">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")+'</select></label></div>'+input("defaultPlan","Default plan for players",'required maxlength="140" placeholder="One sentence"')+input("alternatePlan","Alternate plan for players",'required maxlength="140" placeholder="One sentence"')+el("textarea","What can the player see or hear by the cutoff?","cue",'required maxlength="400" placeholder="Do not include what happens afterward."')+el("textarea","What makes the expected call right?","why",'required maxlength="400"')+el("textarea","What should the player say back?","answer",'required maxlength="260"')+input("source","Evidence link (HTTPS, preferably timed)",'type="url" required maxlength="500" placeholder="https://…"')+'<label class="field"><span><input style="width:auto;min-height:auto" type="checkbox" required name="verified"> I checked the cue against the source and it is player-visible.</span></label><p id="form-error" class="err" aria-live="polite"></p><button class="button primary" type="submit">Save and rehearse</button></form><details class="clip" id="case-manager"><summary>Manage coach cases</summary><p class="soft">Archive older plans without erasing previous calls. Restore them whenever you need them again.</p><div id="manage-cases"></div><p id="manage-status" role="status"></p></details></section><aside class="panel"><h3>Why this matters</h3><p class="soft">These examples are entirely fictional. Coaches may supply their own observation and cue; no live game inputs are used.</p><ul class="case-list">'+real.map(([n,d,u])=>'<li><a href="'+safe(u)+'" rel="noopener noreferrer" target="_blank">'+safe(n)+' ↗</a><small>'+safe(d)+'</small></li>').join("")+'</ul><p class="notice">Same lineup ≠ same play.</p><section class="transfer" aria-labelledby="transfer-title"><h3 id="transfer-title">Transfer a coach brief</h3><p class="soft">Move your case text, debriefs and source links to another browser. No player calls or video are included. Share only with people who may see the answers.</p><button class="button" type="button" id="add-demo-brief">Load the two demo cases</button><fieldset class="brief-cases"><legend>Cases to include</legend><div id="brief-case-list"></div></fieldset><button class="button" type="button" id="export-brief" disabled>Save brief file</button><label class="field" for="import-brief">Open a brief file</label><input id="import-brief" type="file" accept=".json,application/json"><button class="button" id="add-brief" type="button" disabled>Add imported cases</button><p id="brief-status" role="status" aria-live="polite"></p></section></aside></div>';
 coachBriefTools();
 caseManagerTools();
 document.querySelector("#coach-form").onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),get=(n)=>String(f.get(n)||"").trim();
  try{
   if(!get("verified"))throw new Error("Confirm that the cue is visible to the player.");
   if(db.cases.length>=coachPack.maxLocal)throw new Error("This browser already has 64 coach cases.");
   const c=normalizedCoach({...Object.fromEntries(Object.keys(coachFields).map(k=>[k,get(k)])),seconds:Number(get("seconds")),call:get("call"),source:get("source")});
   const id=newCoachId();db.cases.push({...c,id,kind:"coach"});
   if(!save()){db.cases.pop();throw new Error("This browser couldn’t save the case.");}
   openCase(id);
  }catch(err){document.querySelector("#form-error").textContent=err.message;}

 };
}
function roleSummary(rows){
 const used=seats.filter(s=>rows.some(x=>(x.seat||"IGL")===s));
 if(!used.length)return '<p class="soft">No role has recorded a call yet.</p>';
 return used.map(s=>{const sub=rows.filter(x=>(x.seat||"IGL")===s),falseSwitch=sub.filter(x=>x.call==="switch"&&x.expected!=="switch").length,missed=sub.filter(x=>x.call==="hold"&&x.expected==="switch").length,unsure=sub.filter(x=>x.call==="unknown"&&x.expected!=="unknown").length,needs=sub.filter(x=>x.call!==x.expected&&availableCase(x.id));
 return '<article class="brief"><h3>'+s+'</h3><p>'+sub.filter(x=>x.call===x.expected).length+' / '+sub.length+' expected calls</p><p class="soft">'+falseSwitch+' false switch'+(falseSwitch===1?'':'es')+' · '+missed+' missed switch'+(missed===1?'':'es')+' · '+unsure+' unsure</p>'+ (needs.length?'<div class="micro">PRACTICE NEXT</div><ul class="repeat-list">'+needs.map(x=>'<li><button data-repeat="'+safe(x.id)+'" data-seat="'+s+'" class="button repeat">'+safe(x.title)+'</button></li>').join("")+'</ul>':'<p class="soft">No mismatches on these reps.</p>')+'</article>';
 }).join("");
}
function contrastFollowup(row, allRows){
 const original=db.cases.find(c=>c.id===row.id);
 if(!original||row.done===row.match||!availableCase(original.id))return null;
 // An absence of returns is not proof that a player has never seen a case.
 return activeCoachCases().find(c=>c.id!==original.id&&c.map===original.map&&c.seconds===original.seconds
  &&c.defaultPlan===original.defaultPlan&&c.alternatePlan===original.alternatePlan
  &&c.cue!==original.cue&&c.call!==original.call
  &&!allRows.some(x=>x.id===c.id&&x.role===row.role))||null;
}
function reviewReturnTools(latest){
 const btn=document.querySelector("#download-return"), choose=document.querySelector("#receive-returns");
 const area=document.querySelector("#return-preview"),status=document.querySelector("#return-status");
 let revision=0;
 btn.onclick=async()=>{
  btn.disabled=true;
  try{await exportCoachReturn(latest);if(status.isConnected)status.textContent="Return saved. It includes roles, calls, case fingerprints and one random browser ID. It contains no names or case text.";}
  catch(err){if(status.isConnected)status.textContent=err.message;}
  finally{if(btn.isConnected)btn.disabled=false;}
 };
 choose.onchange=async()=>{
  const revisionNow=++revision, files=Array.from(choose.files||[]);
  area.replaceChildren();status.textContent="";
  if(!files.length)return;
  try {
   const aggregate=await readCoachReturns(files);
   if(!status.isConnected||revisionNow!==revision)return;
   const total=aggregate.rows.reduce((n,r)=>n+r.done,0);
   status.textContent=total+" linked call"+(total===1?"":"s")+" across "+aggregate.runs+" distinct file"+(aggregate.runs===1?"":"s")+"."+ (aggregate.unmatched?" "+aggregate.unmatched+" did not match a local coach case.":"")+(aggregate.duplicates?" "+aggregate.duplicates+" duplicate file"+(aggregate.duplicates===1?"":"s")+" skipped.":"");
   const nextCue=(row)=>{
   const c=contrastFollowup(row,aggregate.rows);
   if(!c)return "";
   return '<p class="soft">Another cue for the same plan. No return for this role in the selected files.</p>'
    +'<button class="button return-retry" type="button" data-return-case="'+safe(c.id)+'" data-return-role="'+safe(row.role)+'">Preview a different cue as '+safe(row.role)+'</button>';
  };
  area.innerHTML=aggregate.rows.length?'<ul class="case-list">'+aggregate.rows.map(r=>'<li><strong>'+safe(r.title)+' · '+safe(r.role)+'</strong><small>'+r.match+' of '+r.done+' matched the expected call · '+r.falseSwitch+' false switch'+(r.falseSwitch===1?'':'es')+' · '+r.missed+' missed switch'+(r.missed===1?'':'es')+'</small><small>Expected '+safe(labels[r.expected])+' · '+Object.entries(r.received).map(([call,count])=>safe(labels[call])+': '+count).join(' · ')+'</small>'+(r.done!==r.match&&availableCase(r.id)?'<button class="button return-retry" type="button" data-return-case="'+safe(r.id)+'" data-return-role="'+safe(r.role)+'">Rehearse as '+safe(r.role)+'</button>':'')+(r.received.unknown>0&&r.expected!=="unknown"?'<p class="soft">Ask which cue wasn’t clear before repeating the call.</p>':'')+(r.expected==="unknown" && r.done!==r.match?'<p class="soft">Check what evidence was missing before committing to Hold or Switch.</p>':((r.falseSwitch||r.missed)?'<p class="soft">Replay the decision and check what triggered the call.</p>':''))+nextCue(r)+'</li>').join("")+'</ul>':'';
   area.querySelectorAll("[data-return-case]").forEach(b=>b.onclick=()=>{seat=b.dataset.returnRole;activePack="yours";openCase(b.dataset.returnCase);});
  }catch(err){if(status.isConnected&&revisionNow===revision)status.textContent=err.message;}
 };
}
function matchupDebrief(latest){
 const pair=[{id:"h4",opponent:"Copper",event:"0:10",slot:"early",cue:"Loss before cutoff"},
             {id:"h5",opponent:"Indigo",event:"0:27",slot:"late",cue:"No loss by cutoff"}];
 const ready=seats.map(role=>({role,rows:pair.map(c=>latest.find(x=>(x.seat||"IGL")===role&&x.id===c.id))})).filter(x=>x.rows.every(Boolean));
 if(!ready.length)return "";
 return '<section class="comparison" aria-labelledby="comparison-title"><div class="micro">PAIRED FILM-ROOM REVIEW</div><h3 id="comparison-title">Same lineup, different information</h3><p class="soft">Glassworks · fictional timeline · same setup and round number. Both practice calls use the same 0:20 cutoff.</p>'+ready.map(({role,rows})=>
  '<details class="clip"><summary>'+safe(role)+' · Compare the two round logs</summary><figure class="clock-figure"><figcaption>When the first defender was lost</figcaption><div class="clock-scale" aria-hidden="true"><span>0:00</span><span class="deadline">0:20 cutoff</span><span>0:35</span></div><div class="clock-lanes" aria-hidden="true">'+pair.map(c=>'<div class="clock-row"><b>'+safe(c.opponent)+'</b><div class="clock-track"><span class="clock-event pos-'+c.slot+'">'+safe(c.event)+'</span></div></div>').join("")+'</div></figure><div class="pair-grid">'+pair.map((c,i)=>{
   const r=rows[i];return '<article class="brief"><span class="micro">'+safe(c.opponent)+'</span><h4>'+safe(c.cue)+'</h4><p>First defender lost: <strong>'+safe(c.event)+'</strong></p><p class="soft">Your call: '+safe(labels[r.call])+' · Practice rule: '+safe(labels[r.expected])+'</p></article>';
  }).join("")+'</div><p class="soft">These are invented practice event clocks and authored calls, not an actual match.</p></details>'
 ).join("")+'</section>';
}
function results(){
 const latest=recentBySeat();
 const samples=latest.filter(x=>x.kind==="example"),coached=latest.filter(x=>x.kind==="coach"),records=latest.filter(x=>x.kind==="record"),summary=(list)=>list.filter(r=>r.call===r.expected).length+" / "+list.length;
 panel.innerHTML='<section class="panel"><span class="eyebrow">COACHING REVIEW</span><h2 tabindex="-1">Team review</h2><p class="soft">Check returned calls separately from your own rehearsal on this device.</p>'
 +'<section class="transfer" aria-labelledby="return-title"><h3 id="return-title">Player returns from other browsers</h3><p class="soft">Open return files to see which roles need another cue. Only calls from coach cases are included when saving a return. A random browser ID distinguishes matching answers from separate players. Files are unverified, stay on this screen, and do not change local scores.</p><button class="button" id="download-return" '+(coached.length?"":"disabled")+'>Save coach return file</button><label for="receive-returns" class="field">Open coach return files</label><input id="receive-returns" type="file" accept=".json,application/json" multiple><p id="return-status" role="status"></p><div id="return-preview"></div></section>'
 +'<section aria-labelledby="local-review-title"><h3 id="local-review-title">Your rehearsals on this device</h3><p class="soft">Latest call per role and case. This measures rehearsal decisions, not match performance.</p><div class="review-grid">'+roleSummary(latest)+'</div><div class="pills"><span class="pill">Authored examples: '+summary(samples)+'</span><span class="pill">Original exercises: '+summary(records)+'</span><span class="pill">Coach fixtures: '+summary(coached)+'</span></div>'
 +matchupDebrief(latest)
 +(!db.results.length?'<p>You haven’t made any practice calls on this device.</p>':'<ol class="case-list">'+[...db.results].reverse().map(r=>'<li><strong>'+safe(r.title)+'</strong><br><span class="soft">'+safe(r.seat||'IGL')+' · '+safe(labels[r.call])+' · Expected '+safe(labels[r.expected])+' · '+safe(r.seconds)+'s in case</span></li>').join("")+"</ol>")
 +'</section>'
 +'<div class="actions"><button id="rehearse" class="button primary">Return to rehearsal</button><button id="download" class="button" '+(db.results.length?"":"disabled")+'>Export review JSON</button></div><p id="export-status" class="hint" aria-live="polite"></p></section>';
 reviewReturnTools(latest);
 panel.querySelectorAll("[data-repeat]").forEach(b=>b.onclick=()=>{seat=b.dataset.seat;openCase(b.dataset.repeat);});
 document.querySelector("#rehearse").onclick=()=>openCase(current);
 document.querySelector("#download").onclick=()=>{const blob=new Blob([JSON.stringify({scope:"private-coaching-review",results:db.results},null,2)],{type:"application/json"}),ref=URL.createObjectURL(blob),a=document.createElement("a");a.href=ref;a.download="readback-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(ref),3000);document.querySelector("#export-status").textContent="Review exported. Coach evidence links were not included.";};
}
for(const p of ["scout","practice","coach","results"])document.querySelector("#nav-"+p).onclick=()=>{if(p==="practice"&&page!=="practice")openCase(current);else show(p,true);};
show();

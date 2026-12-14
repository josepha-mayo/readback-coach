export const choices={stay:"Stay on B",rotate:"Rotate to A",check:"Ask for confirmation"};
export function customChoices(stay,rotate){
 if(typeof stay!=="string" || typeof rotate!=="string")return null;
 stay=stay.trim();rotate=rotate.trim();
 if(!stay||!rotate||stay.length>48||rotate.length>48||new Set([stay.toLowerCase(),rotate.toLowerCase(),choices.check.toLowerCase()]).size!==3)return null;
 return {stay,rotate,check:choices.check};
}
export const roles=["Anchor","IGL","Support","Entry","Flex"];
const anchorView="From B, you see no attackers. You hear fighting at A.";
const rule="Stay on B unless a teammate confirms the spike at A.";
export const rounds=[
 {id:"round-1",rule,anchorView,signal:"No spike call on comms.",marker:"No callout at A",label:"Do you leave B?",expected:"stay",teammateSawSpike:true,reportedBeforeCutoff:false},
 {id:"round-2",rule,anchorView,signal:"A teammate calls: “Spike seen at A.”",marker:"Spike called at A",label:"Do you leave B?",expected:"rotate",teammateSawSpike:true,reportedBeforeCutoff:true}
];
export function coachCue(round,call){
 if(round.teammateSawSpike===true&&round.reportedBeforeCutoff===false)
  return {title:"Rehearse the callout",detail:call===round.expected?"The anchor followed the plan with what they knew. Have the teammate call “Spike A” before the cutoff.":"The anchor didn’t get the callout. Rehearse sending it first, then check how the anchor responds."};
 if(round.reportedBeforeCutoff===true&&call!==round.expected)
  return {title:"Rehearse the rotation rule",detail:"The anchor got “Spike A” before the cutoff. Replay that cue and have the anchor practice making the rotation call."};
 if(round.reportedBeforeCutoff===true&&call===round.expected)
  return {title:"Keep this rep as the example",detail:"The spike call reached the anchor, and the anchor acted on it."};
 return {title:"Check what was heard",detail:"Without a confirmed callout, don’t assign a decision error."};
}
export function download(filename,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
const idPattern=/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const checkCase=(x)=>typeof x==="object"&&x&&idPattern.test(x.id??"")&&typeof x.label==="string"&&x.label.length>0&&x.label.length<=65&&typeof x.rule==="string"&&x.rule.length>0&&x.rule.length<=180&&typeof x.signal==="string"&&x.signal.length>0&&x.signal.length<=240;
export const isChoice=x=>typeof x==="string"&&Object.hasOwn(choices,x);
export async function importFile(f,type){
 if(!f||f.size>24000)throw Error("Choose a Readback file under 24 KB.");
 let x;try{x=JSON.parse(await f.text())}catch{throw Error("That file isn’t valid JSON.")}
 if(x?.type!==type||![1,2].includes(x.version)&&!(type==="readback-brief"&&x.version===3))throw Error(type==="readback-brief"?"Choose a player brief from Coach desk.":"Choose a player’s return file.");
 if(type==="readback-brief"){
  if(!checkCase(x))throw Error("This brief is missing a required field.");
  const calls=x.version>=2?customChoices(x.calls?.stay,x.calls?.rotate):null;
  if(x.version>=2&&!calls)throw Error("This brief needs two different call labels.");
  if(x.version===3&&(typeof x.report!=="string"||!x.report.trim()||x.report.length>180))
   throw Error("A paired brief needs the teammate’s callout.");
  return {id:x.id,label:x.label,rule:x.rule,signal:x.signal,calls,...(x.version===3?{report:x.report}:{})};
 }
 if(!idPattern.test(x.id??"")||!idPattern.test(x.returnId??"")||!roles.includes(x.role)||!isChoice(x.call))throw Error("This return is missing a valid brief ID, role or call.");
 if(x.version===2&&!isChoice(x.secondCall))throw Error("A paired return must contain both decisions.");
 return {id:x.id,returnId:x.returnId,role:x.role,call:x.call,...(x.version===2?{secondCall:x.secondCall}:{})};
}

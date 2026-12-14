export const choices={stay:"Stay on B",rotate:"Rotate to A",check:"Ask for confirmation"};
export const roles=["Anchor","IGL","Support","Entry","Flex"];
export const rounds=[
 {rule:"Stay on B until someone spots the spike at A.",signal:"You hear fighting at A. Nobody has seen the spike.",marker:"Fighting at A",label:"Do you leave B?",expected:"stay",why:"Fighting isn’t the signal to leave. The plan is to hold B until someone sees the spike."},
 {rule:"Stay on B until someone spots the spike at A.",signal:"A teammate sees the spike carrier enter A.",marker:"Spike seen at A",label:"Now do you leave B?",expected:"rotate",why:"This time the spike was seen at A. The rotation is on."}
];
export function download(filename,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
const idPattern=/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const checkCase=(x)=>typeof x==="object"&&x&&idPattern.test(x.id??"")&&typeof x.label==="string"&&x.label.length>0&&x.label.length<=65&&typeof x.rule==="string"&&x.rule.length>0&&x.rule.length<=180&&typeof x.signal==="string"&&x.signal.length>0&&x.signal.length<=240;
export const isChoice=x=>typeof x==="string"&&Object.hasOwn(choices,x);
export async function importFile(f,type){
 if(!f||f.size>24000)throw Error("Choose a Readback file under 24 KB.");
 let x;try{x=JSON.parse(await f.text())}catch{throw Error("That file isn’t valid JSON.")}
 if(x?.type!==type||x.version!==1)throw Error(type==="readback-brief"?"Choose a player brief from Coach desk.":"Choose a player’s return file.");
 if(type==="readback-brief"){
  if(!checkCase(x))throw Error("This brief is missing a required field.");
  return {id:x.id,label:x.label,rule:x.rule,signal:x.signal};
 }
 if(!idPattern.test(x.id??"")||!idPattern.test(x.returnId??"")||!roles.includes(x.role)||!isChoice(x.call))throw Error("This return is missing a valid brief ID, role or call.");
 return {id:x.id,returnId:x.returnId,role:x.role,call:x.call};
}

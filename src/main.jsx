import React,{useRef,useState,useEffect,useId} from "react";
import {createRoot} from "react-dom/client";
import {choices,roles,rounds,isChoice,download,importFile} from "./data.js";
import {scoutCues,coachSource} from "./evidence.js";
import "./style.css";
const cacheKey="readback-workspaces-v1";
function previous(){
 try{const raw=JSON.parse(localStorage.getItem(cacheKey));return raw?.brief&&Array.isArray(raw?.returns)?raw:{};}
 catch{return {}}
}
const initial={label:"Rotate from B?",rule:rounds[0].rule,signal:rounds[0].signal,expected:"stay"};
function Map({marker,round}){const gridId=useId();return <figure className="map"><figcaption><span>ROUND {round===0?"01":"02"} <span className="map-divider">/</span> PRACTICE</span><strong>0:20</strong></figcaption><svg viewBox="0 0 640 384" role="img" aria-label={marker+" — you are holding B."}>
 <defs><pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#77796e" opacity=".26"/></pattern></defs>
 <path d="M0 0h640v384H0z" fill={`url(#${gridId})`}/>
 <path d="M54 58H212V101H263V156H395V94H448V61H583V239H538V318H395V267H308V220H239V310H179V340H58V207H88V164H54Z" fill="#262622" stroke="#54534a" strokeWidth="2"/>
 <path d="M102 126H154V91H212M102 162H176V211H221M169 245H118V303H66M253 177H399M287 219V191M341 222V257H396M450 112V163H503V128H585M414 206H455V265H512V298M552 167V216H593" fill="none" stroke="#5a574c" strokeWidth="2"/>
 <path d="M479 236 479 193 378 193 311 193 221 193 175 193 175 139" fill="none" stroke="#968373" strokeWidth="1.8" strokeDasharray="5 8"/>
 {round===0?<path d="M175 147v-18m-9 9h18" stroke="#ff916c" strokeWidth="2"/>:<path d="M175 126l12 12-12 12-12-12z" fill="#ff916c"/>}<circle cx="175" cy="138" r="18" fill="none" stroke="#ff916c" strokeWidth="1.4"/><circle cx="175" cy="138" r="29" fill="none" stroke="#a65e48"/>
 <rect x="471" y="228" width="16" height="16" rx="2" fill="#f6ecda"/>
 <text x="112" y="119" fill="#ffaf93" className="site-label">A</text><text x="510" y="231" fill="#f6ecda" className="site-label">B</text>
 <text x="103" y="365" fill="#ffb19a">{marker}</text><text x="446" y="365" fill="#efe5d4">You · B anchor</text>
 </svg></figure>}
function Decisions({choose}){return <div className="options" aria-label="Choose your call">{Object.entries(choices).map(([k,v],i)=><button key={k} onClick={()=>choose(k)}><span aria-hidden="true">0{i+1}</span>{v}<b aria-hidden="true">↗</b></button>)}</div>}
function RoundReview({calls,onRestart,title}){return <main className="workspace round-review">
 <div className="review-heading"><div><span className="tag">REHEARSAL REVIEW</span>
 <h1 ref={title} tabIndex={-1}>Same plan. Different cues.</h1></div>
 <p>Hold B until you see the spike at A. Compare both calls before the next rep.</p></div>
 <div className="round-pair">{rounds.map((r,i)=><section aria-label={`Round ${i+1}`} key={r.marker}>
  <Map marker={r.marker} round={i}/>
  <div className="round-summary"><h2>{r.marker}</h2><p>{r.signal}</p>
   <dl><div><dt>Your call</dt><dd>{choices[calls[i]]}</dd></div><div><dt>Team plan</dt><dd>{choices[r.expected]}</dd></div></dl>
   <p className={calls[i]===r.expected?"matched":"difference"}>{calls[i]===r.expected?"Matched the plan":calls[i]==="check"?"Asked for confirmation":"Different from the plan"}</p>
  </div></section>)}</div>
 <button className="flat" onClick={onRestart}>Run the rehearsal again</button>
 </main>}
function File({children,onFile}){return <label className="file"><span>{children}</span><input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)onFile(f)}}/></label>}
function App(){
 const [mode,setMode]=useState("practice"),[round,setRound]=useState(0),[demo,setDemo]=useState(""),[demoCoach,setDemoCoach]=useState(false),[calls,setCalls]=useState({});
 const [picked,setPicked]=useState(null),[saved]=useState(previous),[fields,setFields]=useState(saved.brief??initial),[brief,setBrief]=useState(saved.brief??null),[player,setPlayer]=useState(null),[role,setRole]=useState("Anchor"),[locked,setLocked]=useState(null),[returns,setReturns]=useState(saved.returns??[]),[msg,setMsg]=useState("");
 useEffect(()=>{try{if(brief)localStorage.setItem(cacheKey,JSON.stringify({brief,returns}));else localStorage.removeItem(cacheKey)}catch{}},[brief,returns]);
 const inbox=useRef({brief,returns});
 const title=useRef(null), focusNext=useRef(false), mark=()=>{focusNext.current=true};
 useEffect(()=>{if(focusNext.current){title.current?.focus();focusNext.current=false;}},[mode,round,demo,demoCoach,locked,player]);
 const move=m=>{setMsg("");mark();setMode(m);window.scrollTo(0,0);};
 const restart=()=>{setCalls({});setRound(0);setDemo("");setDemoCoach(false);move("practice");};
 const change=(e)=>setFields({...fields,[e.target.name]:e.target.value});
 const useCue=(x)=>{setPicked(x);setFields({label:x.title,rule:x.rule,signal:x.signal,expected:x.expected,sourceUrl:"",sourceTime:""});setMsg("");};
 const make=e=>{e.preventDefault();const tidy={label:fields.label.trim(),rule:fields.rule.trim(),signal:fields.signal.trim(),expected:fields.expected};if(!tidy.label||!tidy.rule||!tidy.signal||!isChoice(tidy.expected)){setMsg("Fill all three fields and pick the expected call.");return}let source;try{source=coachSource(fields.sourceUrl?.trim()??"",fields.sourceTime?.trim()??"")??(picked?{kind:"fictional",id:picked.id,round:picked.round,time:picked.time}:null)}catch(error){setMsg(error.message);return}const next={id:crypto.randomUUID(),...tidy,source};inbox.current={brief:next,returns:[]};setBrief(next);setReturns([]);setMsg("Brief ready. The expected answer and source stay with the coach.")};
 const savedCall=(id,seat)=>{try{const v=JSON.parse(localStorage.getItem("rb:call:"+id+":"+seat));return v?.id===id&&v.role===seat&&typeof v.returnId==="string"&&isChoice(v.call)?v:null;}catch{return null;}};
 const readPlayer=async(f)=>{try{const x=await importFile(f,"readback-brief");mark();setPlayer(x);setLocked(savedCall(x.id,role));setMsg("");}catch(e){setMsg(e.message)}};
 const readReturn=async(f)=>{try{
  const x=await importFile(f,"readback-return");
  const active=inbox.current;
  if(!active.brief||x.id!==active.brief.id)throw Error("That return belongs to another brief.");
  const existing=active.returns.find(y=>y.returnId===x.returnId);
  if(existing&&(existing.role!==x.role||existing.call!==x.call))throw Error("That return ID has a different call or role. The original was kept.");
  if(!existing){const next=[...active.returns,x];inbox.current={brief:active.brief,returns:next};setReturns(next);}
  setMsg("Matching return read. Re-importing it won’t double count.");
 }catch(e){setMsg(e.message)}};
 const r=rounds[round];
 const fallbackNote=(call,expect)=>call===expect?"Their call matched the plan.":call==="check"?"Clarify which signal would make them rotate.":"Replay the moment and ask what made them move.";

 const n=(v)=>returns.filter(x=>x.call===v).length;
 return <><header><button className="logo" onClick={()=>move("practice")} aria-label="Readback practice"><svg viewBox="0 0 28 28" width="25" height="25" aria-hidden="true"><path d="M4 11h13l-5-5 3-3 10 10-10 10-3-3 5-5H4z" fill="currentColor"/></svg>readback</button><nav aria-label="Views"><button aria-current={mode==="player"?"page":undefined} onClick={()=>move("player")}>Open brief</button><button aria-current={mode==="coach"?"page":undefined} onClick={()=>move("coach")}>Coach desk <span aria-hidden="true">↗</span></button></nav></header>
 {mode==="practice"&&<main className="drill">
 <div className="copy"><div className="tag">TEAM REHEARSAL</div>
 <h1 ref={title} tabIndex={-1}>{demoCoach?"What the coach sees":demo?"Call locked.":r.label}</h1>
 {!demo?<><p>{r.signal}</p><p className="muted"><b>Team plan:</b> {r.rule}</p><Decisions choose={(k)=>{mark();setCalls(a=>({...a,[round]:k}));setDemo(k)}}/></>:
 <><div className="result"><small>{demoCoach?"Player chose":"You chose"}</small><strong>{choices[demo]}</strong><span>{demo===r.expected?"Matches the plan":demo==="check"?"Needs clarification":"Different from the plan"} · Expected: {choices[r.expected]}</span></div>
 <p className="muted">{demoCoach?fallbackNote(demo,r.expected):r.why}</p><div className="actionstack">
 {!demoCoach&&<button className="primary" onClick={()=>{mark();setDemoCoach(true)}}>See the coach’s view ↗</button>}
 {round===0?<button className="flat" onClick={()=>{mark();setRound(1);setDemo("");setDemoCoach(false);window.scrollTo(0,0)}}>Try the next round</button>:<button className="flat" onClick={()=>move("compare")}>Compare both calls</button>}</div></>}
 </div><Map marker={r.marker} round={round}/></main>}
 {mode==="compare"&&isChoice(calls[0])&&isChoice(calls[1])&&<RoundReview calls={calls} onRestart={restart} title={title}/>}
 {mode==="player"&&<main className="workspace narrow">
 <span className="tag">Player view</span><h1 ref={title} tabIndex={-1}>{locked?"Call locked.":player?player.label:"Open your brief"}</h1>
 {!player?<><p className="muted">Choose the file your coach sent. No sign-in needed.</p><File onFile={readPlayer}>Choose a player brief</File></>:
 locked?<><p className="result"><strong>{choices[locked.call]}</strong><span>Send this file back to your coach.</span></p><button className="primary" onClick={()=>download("readback-player-return.json",{type:"readback-return",version:1,...locked})}>Save my return</button><File onFile={readPlayer}>Open another brief</File></>:
 <><label className="role">Your role <select value={role} onChange={e=>{const seat=e.target.value;setRole(seat);const old=savedCall(player.id,seat);if(old){mark();setLocked(old)}}}>{roles.map(x=><option key={x}>{x}</option>)}</select></label><p><b>Your coach:</b> {player.rule}</p><p className="muted">{player.signal}</p><Decisions choose={(call)=>{if(locked)return;mark();const key="rb:call:"+player.id+":"+role;let result={id:player.id,returnId:crypto.randomUUID(),role,call};try{const old=JSON.parse(localStorage.getItem(key));if(old?.id===player.id&&old.role===role&&isChoice(old.call))result=old;else localStorage.setItem(key,JSON.stringify(result));}catch{}setLocked(result)}}/></>}
 <p className="feedback" role="status">{msg}</p></main>}
 {mode==="coach"&&<main className="workspace coach"><div><span className="tag">Coach desk</span><h1 ref={title} tabIndex={-1}>Rehearse a round.</h1>
 <details className="scout-cues"><summary>Load an example round</summary><p>Original fictional examples. Pick what the player knew at 0:20.</p>{scoutCues.map(x=><button type="button" className="flat" key={x.id} onClick={()=>useCue(x)} aria-pressed={picked?.id===x.id}>{x.title}<small>{x.round} · {x.time}</small></button>)}</details>
 <form onSubmit={make}>
  <label>Question for the player<input required name="label" maxLength={65} value={fields.label} onChange={change}/></label>
  <label>What’s the plan?<textarea required name="rule" maxLength={180} value={fields.rule} onChange={change}/></label>
  <label>What does the player know at the cutoff?<textarea required name="signal" maxLength={240} value={fields.signal} onChange={change}/></label>
  <label>Expected call <select name="expected" value={fields.expected} onChange={change}>{Object.entries(choices).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
  <details className="scout-cues"><summary>Add a VOD reference (coach only)</summary><label>Source link<input type="url" name="sourceUrl" placeholder="https://" value={fields.sourceUrl??""} onChange={change}/></label><label>Source timestamp<input name="sourceTime" placeholder="2:05" maxLength={6} value={fields.sourceTime??""} onChange={change}/></label></details>
  <button className="primary">{brief?"Replace player brief":"Create player brief"}</button>
 </form></div>
 <section className="review" aria-label="Returns"><h2>Player returns</h2>
 {brief?<><p className="muted">Brief: {brief.label} · Expected: {choices[brief.expected]}</p>
 {brief.source&&<p className="evidence">{brief.source.kind==="coach"?<><a href={brief.source.url} rel="noopener noreferrer" target="_blank">Open source footage ↗</a> <span>· cue at {brief.source.time}</span></>:<span>{brief.source.round} · {brief.source.time} · Practice reference</span>}</p>}
 <button className="flat" onClick={()=>download("readback-player-brief.json",{type:"readback-brief",version:1,id:brief.id,label:brief.label,rule:brief.rule,signal:brief.signal})}>Save player brief ↗</button>
 <File onFile={readReturn}>Open a player return</File><p className="softnote">This browser keeps the active brief and its returns. A replacement starts a new set of returns.</p>
 {returns.length>0&&<><p className="tally">{n(brief.expected)} of {returns.length} matched the plan.</p>
 <ul className="returnlist">{returns.map(x=><li key={x.returnId}><strong>{x.role} · {choices[x.call]}</strong><span>{fallbackNote(x.call,brief.expected)}</span></li>)}</ul>
 {brief.source?.kind==="fictional"&&<button className="flat" onClick={()=>useCue(scoutCues.find(x=>x.id!==brief.source.id))}>Prepare the contrasting cue ↗</button>}</>}</>:<p className="muted">Create a brief first. Then send the player file and open their return here.</p>}
 <p className="feedback" role="status">{msg}</p></section></main>}
 </>;
}
createRoot(document.getElementById("root")).render(<App/>);

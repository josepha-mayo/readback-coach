export const scoutCues=[
 {id:"scrim-a-04",round:"Fictional scrim · Round 4",time:"0:20",title:"Pressure at A, no spike call",rule:"Stay on B until someone spots the spike at A.",signal:"A teammate hears fighting at A. Nobody can confirm the spike.",expected:"stay"},
 {id:"scrim-a-11",round:"Fictional scrim · Round 11",time:"0:20",title:"Spike confirmed at A",rule:"Stay on B until someone spots the spike at A.",signal:"A teammate sees the spike carrier enter A.",expected:"rotate"}
];
export function coachSource(raw,time){
 if(!raw&&!time)return null;
 let u; try{u=new URL(raw)}catch{throw Error("Use a complete HTTPS link for the source.")}
 if(u.protocol!=="https:"||u.username||u.password||u.href.length>500)throw Error("Use an HTTPS source link without credentials.");
 if(!/^\d{1,3}:[0-5]\d$/.test(time))throw Error("Enter a source time in minutes and seconds, like 2:05.");
 return {kind:"coach",url:u.href,time};
}

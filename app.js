const instruments=[["HH","Hi-Hat"],["SN","Snare"],["BD","Bassdrum"],["T1","Tom 1"],["T2","Tom 2"],["CR","Crash"],["RD","Ride"]];
const stepsPerBar=16;let bars=1,tempo=100,selectedInst="HH",selectedStep=0,playing=false,timer=null,audio=null;
let data={title:"Neuer Groove",tempo:100,bars:1,tracks:{}};
const $=id=>document.getElementById(id);
function eventDefault(i){return {active:false,hand:i%2===0?"R":"L",dynamic:"normal",manualHand:false};}
function ensure(){for(const [id] of instruments){if(!data.tracks[id])data.tracks[id]=Array.from({length:bars*stepsPerBar},(_,i)=>eventDefault(i));while(data.tracks[id].length<bars*stepsPerBar)data.tracks[id].push(eventDefault(data.tracks[id].length));}}
function current(){return data.tracks[selectedInst][selectedStep];}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800);}
function autoHands(){for(const [id] of instruments){let prev="L";data.tracks[id].forEach(e=>{if(e.active&&!e.manualHand){e.hand=prev==="R"?"L":"R";prev=e.hand;}else if(e.active)prev=e.hand;});}}
let hatTapCount=0,hatTapStep=-1,hatTapTimer=null;
function registerHatTap(step,event){
 if(event.detail===0)return;
 if(hatTapStep!==step){hatTapCount=0;hatTapStep=step;}
 hatTapCount++;
 clearTimeout(hatTapTimer);
 if(hatTapCount>=3){
  const e=data.tracks.HH[step];
  e.articulation=e.articulation==="open"?"closed":"open";
  e.active=true;
  hatTapCount=0;
  toast(e.articulation==="open"?"Open Hi-Hat":"Closed Hi-Hat");
 }else{
  hatTapTimer=setTimeout(()=>{hatTapCount=0;hatTapStep=-1;},850);
 }
}
function render(){
 ensure();$("title").value=data.title;$("bpm").value=data.tempo;$("bpmValue").textContent=data.tempo;$("barCount").textContent=bars;
 document.querySelectorAll("[data-inst]").forEach(b=>b.classList.toggle("selected",b.dataset.inst===selectedInst));
 const grid=$("beatGrid");grid.innerHTML="";
 const total=bars*stepsPerBar,cols=`75px repeat(${total},minmax(28px,1fr))`;
 const head=document.createElement("div");head.className="matrix-row matrix-head";head.style.gridTemplateColumns=cols;
 const blank=document.createElement("div");blank.className="matrix-label";blank.textContent="";head.appendChild(blank);
 for(let i=0;i<total;i++){const tick=document.createElement("div");tick.className="matrix-tick"+(i%4===0?" beat-start":"");tick.textContent=i%4===0?String((Math.floor(i/4)%4)+1):i%4===1?"e":i%4===2?"&":"a";head.appendChild(tick);}
 grid.appendChild(head);
 instruments.forEach(([id,name])=>{
  const row=document.createElement("div");row.className="matrix-row";row.style.gridTemplateColumns=cols;
  const label=document.createElement("button");label.className="matrix-label"+(id===selectedInst?" selected-label":"");label.textContent=name;label.addEventListener("click",()=>{selectedInst=id;render();});row.appendChild(label);
  data.tracks[id].forEach((e,i)=>{const cell=document.createElement("button");cell.className="matrix-cell"+(e.active?" active":"")+(i===selectedStep&&id===selectedInst?" selected":"")+(i%4===0?" beat-start":"");cell.setAttribute("aria-label",name+", Schritt "+(i+1)+(e.active?", aktiv":", leer"));
   if(e.active){const mark=document.createElement("span");mark.className="matrix-note "+(id==="HH"||id==="CR"||id==="RD"?" cymbal":"")+(e.dynamic==="accent"?" accent":e.dynamic==="ghost"?" ghost":"");mark.textContent=id==="HH"&&e.articulation==="open"?"○":e.dynamic==="accent"?"◆":e.dynamic==="ghost"?"·":(id==="HH"||id==="CR"||id==="RD"?"◇":"◆");if(id==="HH"&&e.articulation==="open")mark.classList.add("open-hat");cell.appendChild(mark);const hand=document.createElement("small");hand.textContent=e.hand;cell.appendChild(hand);}
   cell.addEventListener("click",ev=>{selectedInst=id;selectedStep=i;e.active=!e.active;if(id==="HH"){if(!e.articulation)e.articulation="closed";registerHatTap(i,ev);}render();});row.appendChild(cell);
  });grid.appendChild(row);
 });
 $("selectedTitle").textContent=`Schritt ${selectedStep+1} · ${instruments.find(x=>x[0]===selectedInst)[1]}`;
 const e=current();$("activeToggle").checked=e.active;$("eventStatus").textContent=e.active?"Schlag aktiv":"Kein Schlag";$("eventStatus").classList.toggle("active",e.active);
 document.querySelectorAll("[data-hand]").forEach(b=>b.classList.toggle("chosen",b.dataset.hand===e.hand));
 document.querySelectorAll("[data-dyn]").forEach(b=>b.classList.toggle("chosen",b.dataset.dyn===e.dynamic));
 renderNotation();
}
function renderNotation(){
 const root=$("notation");root.innerHTML="";
 const total=bars*stepsPerBar;
 const count=document.createElement("div");count.className="preview-count";count.style.setProperty("--steps",total);
 for(let i=0;i<total;i++){
  const tick=document.createElement("div");tick.className="preview-count-cell"+(i%4===0?" beat":"")+(i%16===0?" bar-start":"");
  tick.textContent=i%4===0?String((Math.floor(i/4)%4)+1):i%4===1?"e":i%4===2?"&":"a";
  count.appendChild(tick);
 }
 root.appendChild(count);
 const staff=document.createElement("div");staff.className="preview-staff";staff.style.setProperty("--steps",total);
 const positions={CR:7,RD:17,HH:27,T2:47,SN:57,T1:67,BD:87};
 for(let i=0;i<total;i++){
  const cell=document.createElement("div");cell.className="preview-cell";
  for(const [id] of instruments){
   const e=data.tracks[id][i];if(!e||!e.active)continue;
   const note=document.createElement("span");
   note.className="preview-note "+(id==="HH"||id==="CR"||id==="RD"?"cymbal ":"")+e.dynamic+(id==="HH"&&e.articulation==="open"?" open-hat":"");
   note.style.top=positions[id]+"px";
   const stem=document.createElement("span");stem.className="preview-stem";note.appendChild(stem);cell.appendChild(note);
   const hand=document.createElement("span");hand.className="preview-hand";hand.textContent=e.hand+(e.dynamic==="accent"?"!":e.dynamic==="ghost"?"°":"");
   hand.style.top=(positions[id]+11)+"px";cell.appendChild(hand);
  }
  if(i%16===15){const line=document.createElement("span");line.className="preview-barline";cell.appendChild(line);}
  staff.appendChild(cell);
 }
 root.appendChild(staff);
 const legend=document.createElement("div");legend.className="preview-legend";
 legend.textContent="Crash · Ride · Hi-Hat (geschlossen / offen) · Snare · Tom 1 · Tom 2 · Bassdrum   |   › Akzent · ° Ghostnote · R/L Handsatz";
 root.appendChild(legend);
 const print=$("printNotation");print.innerHTML="";
 const heading=document.createElement("div");heading.className="print-heading";
 const title=document.createElement("strong");title.textContent=data.title||"GrooveNote";
 const meta=document.createElement("span");meta.textContent=`4/4 · ${data.tempo} BPM · ${bars} ${bars===1?"Takt":"Takte"}`;
 heading.append(title,meta);print.appendChild(heading);
 const printCount=document.createElement("div");printCount.className="print-count";printCount.style.setProperty("--steps",total);
 for(let i=0;i<total;i++){
  const tick=document.createElement("div");tick.className="print-count-cell"+(i%4===0?" beat":"")+(i%16===0?" bar-start":"");
  tick.textContent=i%4===0?String((Math.floor(i/4)%4)+1):i%4===1?"e":i%4===2?"&":"a";
  printCount.appendChild(tick);
 }
 print.appendChild(printCount);
 const printStaff=document.createElement("div");printStaff.className="print-staff";printStaff.style.setProperty("--steps",total);
 for(let i=0;i<total;i++){
  const cell=document.createElement("div");cell.className="print-cell";
  for(const [id] of instruments){
   const e=data.tracks[id][i];if(!e||!e.active)continue;
   const note=document.createElement("span");
   note.className="print-note "+(id==="HH"||id==="CR"||id==="RD"?"cymbal ":"")+e.dynamic+(id==="HH"&&e.articulation==="open"?" open-hat":"");
   note.style.top=positions[id]+"px";
   const stem=document.createElement("span");stem.className="print-stem";note.appendChild(stem);cell.appendChild(note);
   const hand=document.createElement("span");hand.className="print-hand";hand.textContent=e.hand;
   hand.style.top=(positions[id]+10)+"px";cell.appendChild(hand);
  }
  if(i%16===15){const line=document.createElement("span");line.className="print-barline";cell.appendChild(line);}
  printStaff.appendChild(cell);
 }
 print.appendChild(printStaff);
 const legendPrint=document.createElement("div");legendPrint.className="print-legend";
 legendPrint.innerHTML='<span><b>×</b> Crash</span><span><b>×</b> Ride</span><span><b>× / ○</b> Hi-Hat geschlossen / offen</span><span><b>●</b> Snare</span><span><b>●</b> Tom 1</span><span><b>●</b> Tom 2</span><span><b>●</b> Bassdrum</span><span><b>›</b> Akzent · <b>( )</b> Ghostnote · <b>R/L</b> Handsatz</span>';
 print.appendChild(legendPrint);
}
function changeActive(v){current().active=v;render();}
$("activeToggle").addEventListener("change",e=>changeActive(e.target.checked));
document.querySelectorAll("[data-hand]").forEach(b=>b.addEventListener("click",()=>{current().hand=b.dataset.hand;current().manualHand=true;render();}));
document.querySelectorAll("[data-dyn]").forEach(b=>b.addEventListener("click",()=>{current().dynamic=b.dataset.dyn;render();}));
$("instrumentTabs").addEventListener("click",e=>{const b=e.target.closest("[data-inst]");if(!b)return;selectedInst=b.dataset.inst;render();});
$("bpm").addEventListener("input",e=>{data.tempo=+e.target.value;$("bpmValue").textContent=data.tempo;});
$("title").addEventListener("input",e=>data.title=e.target.value);
$("addBarBtn").addEventListener("click",()=>{bars++;data.bars=bars;ensure();render();});
$("removeBarBtn").addEventListener("click",()=>{if(bars===1)return;bars--;data.bars=bars;Object.values(data.tracks).forEach(t=>t.length=bars*16);selectedStep=Math.min(selectedStep,bars*16-1);render();});
$("saveBtn").addEventListener("click",()=>{data.bars=bars;localStorage.setItem("groovenote-project",JSON.stringify(data));toast("Projekt auf diesem Gerät gespeichert.");});
$("newBtn").addEventListener("click",()=>{if(!confirm("Neues Projekt beginnen? Nicht gespeicherte Änderungen gehen verloren."))return;data={title:"Neuer Groove",tempo:100,bars:1,tracks:{}};bars=1;selectedStep=0;ensure();render();});
$("resetBtn").addEventListener("click",()=>{if(!confirm("Alle Schläge zurücksetzen?"))return;data.tracks={};ensure();render();});
$("exportBtn").addEventListener("click",()=>{data.bars=bars;const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});download(blob,(data.title||"groovenote").replace(/[^a-z0-9-_]/gi,"_")+".json");});
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{data=JSON.parse(await f.text());bars=Math.max(1,data.bars||1);data.tempo=data.tempo||100;ensure();selectedStep=0;render();toast("Projekt importiert.");}catch{toast("Datei konnte nicht gelesen werden.");}e.target.value="";});
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href);}
$("printBtn").addEventListener("click",()=>window.print());
async function getAudio(){
 if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state!=="running")await audio.resume();
 return audio;
}
function envelopeGain(ac,time,peak,attack,decay){
 const g=ac.createGain();g.gain.setValueAtTime(.0001,time);
 g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),time+attack);
 g.gain.exponentialRampToValueAtTime(.0001,time+attack+decay);g.connect(ac.destination);return g;
}
// Real acoustic samples: Pearl Master Studio Pack by enoe, CC BY 3.0.
const sampleBase="https://oramics.github.io/sampled/DRUMS/pearl-master-studio/samples/";
const sampleFiles={HH:"hihat-closed.wav",SN:"snare-01.wav",BD:"kick-01.wav",T1:"tom-01.wav",T2:"tom-02.wav",CR:"crash-01.wav",RD:"ride-01.wav"};
const sampleBuffers={};
async function loadSamples(ac){
 await Promise.all(Object.entries(sampleFiles).map(async([id,file])=>{
  if(sampleBuffers[id])return;
  try{const response=await fetch(sampleBase+file);if(!response.ok)throw new Error("HTTP "+response.status);sampleBuffers[id]=await ac.decodeAudioData(await response.arrayBuffer());}
  catch(err){console.warn("Sample nicht geladen:",file,err);}
 }));
}
function playSample(ac,id,dynamic){
 const buffer=sampleBuffers[id];if(!buffer){drumHit(ac,id,dynamic);return;}
 const source=ac.createBufferSource(),gain=ac.createGain();source.buffer=buffer;
 gain.gain.value=dynamic==="accent"?1:dynamic==="ghost"?.28:.72;
 source.connect(gain);gain.connect(ac.destination);source.start();
}
let noiseBuffer=null;
function noiseSource(ac,time,duration){
 if(!noiseBuffer){noiseBuffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
 const src=ac.createBufferSource();src.buffer=noiseBuffer;src.start(time);src.stop(time+duration);return src;
}
function drumHit(ac,id,dynamic="normal"){
 const t=ac.currentTime,level=dynamic==="accent"?1.35:dynamic==="ghost"?.32:.8;
 if(id==="BD"){
  const o=ac.createOscillator(),g=envelopeGain(ac,t,.9*level,.004,.22);o.type="sine";o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(43,t+.13);o.connect(g);o.start(t);o.stop(t+.24);
 }else if(id==="SN"){
  const src=noiseSource(ac,t,.16),filter=ac.createBiquadFilter(),g=envelopeGain(ac,t,.42*level,.002,.13);filter.type="highpass";filter.frequency.value=1200;src.connect(filter);filter.connect(g);
  const o=ac.createOscillator(),og=envelopeGain(ac,t,.16*level,.002,.09);o.type="triangle";o.frequency.value=185;o.connect(og);o.start(t);o.stop(t+.11);
 }else if(id==="HH"){
  const src=noiseSource(ac,t,.055),filter=ac.createBiquadFilter(),g=envelopeGain(ac,t,.22*level,.001,.045);filter.type="highpass";filter.frequency.value=7200;filter.Q.value=.7;src.connect(filter);filter.connect(g);
 }else if(id==="T1"||id==="T2"){
  const o=ac.createOscillator(),g=envelopeGain(ac,t,.48*level,.003,.25);o.type="sine";o.frequency.setValueAtTime(id==="T1"?210:145,t);o.frequency.exponentialRampToValueAtTime(id==="T1"?95:68,t+.18);o.connect(g);o.start(t);o.stop(t+.27);
 }else if(id==="CR"||id==="RD"){
  const duration=id==="CR"?.9:.42,src=noiseSource(ac,t,duration),filter=ac.createBiquadFilter(),g=envelopeGain(ac,t,(id==="CR"?.28:.2)*level,.002,duration);filter.type="highpass";filter.frequency.value=id==="CR"?4800:3600;src.connect(filter);filter.connect(g);
  [1,1.34,1.78,2.4].forEach((ratio,i)=>{const o=ac.createOscillator(),og=envelopeGain(ac,t,(id==="CR"?.035:.045)*level,.002,id==="CR"?.65:.28);o.type="square";o.frequency.value=230*ratio*(i+1);o.connect(og);o.start(t);o.stop(t+(id==="CR"?.7:.32));});
 }
}
function playOpenHat(ac,dynamic="normal"){
 const t=ac.currentTime,level=dynamic==="accent"?1.25:dynamic==="ghost"?.3:.78;
 const src=noiseSource(ac,t,.62),filter=ac.createBiquadFilter(),gain=envelopeGain(ac,t,.24*level,.002,.58);
 filter.type="highpass";filter.frequency.value=6200;filter.Q.value=.65;src.connect(filter);filter.connect(gain);
}
function playStep(index,ac){for(const [id] of instruments){const e=data.tracks[id][index];if(e&&e.active){if(id==="HH"&&e.articulation==="open")playOpenHat(ac,e.dynamic);else playSample(ac,id,e.dynamic);}}}
function stop(){playing=false;clearInterval(timer);timer=null;$("playBtn").textContent="▶ Wiedergabe";}
$("playBtn").addEventListener("click",async()=>{
 if(playing){stop();return;}
 const ac=await getAudio();playing=true;$("playBtn").textContent="Ⅱ Pause";
 let beat=0;const total=bars*stepsPerBar;playStep(beat,ac);beat=(beat+1)%total;
 timer=setInterval(()=>{playStep(beat,ac);beat=(beat+1)%total;},60000/data.tempo/4);
});
$("stopBtn").addEventListener("click",stop);
window.addEventListener("beforeunload",()=>{if(playing)stop();});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
try{const saved=localStorage.getItem("groovenote-project");if(saved){data=JSON.parse(saved);bars=data.bars||1;}}catch{}
ensure();render();
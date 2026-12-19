const instruments=[["HH","Hi-Hat"],["SN","Snare"],["BD","Bassdrum"],["T1","Tom 1"],["T2","Tom 2"],["CR","Crash"],["RD","Ride"]];
const stepsPerBar=16;let bars=1,tempo=100,selectedInst="HH",selectedStep=0,playing=false,timer=null,audio=null;
let data={title:"Neuer Groove",tempo:100,bars:1,tracks:{}};
const $=id=>document.getElementById(id);
function eventDefault(i){return {active:false,hand:i%2===0?"R":"L",dynamic:"normal",manualHand:false};}
function ensure(){for(const [id] of instruments){if(!data.tracks[id])data.tracks[id]=Array.from({length:bars*stepsPerBar},(_,i)=>eventDefault(i));while(data.tracks[id].length<bars*stepsPerBar)data.tracks[id].push(eventDefault(data.tracks[id].length));}}
function current(){return data.tracks[selectedInst][selectedStep];}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800);}
function autoHands(){for(const [id] of instruments){let prev="L";data.tracks[id].forEach(e=>{if(e.active&&!e.manualHand){e.hand=prev==="R"?"L":"R";prev=e.hand;}else if(e.active)prev=e.hand;});}}
function render(){
 ensure();$("title").value=data.title;$("bpm").value=data.tempo;$("bpmValue").textContent=data.tempo;$("barCount").textContent=bars;
 document.querySelectorAll("[data-inst]").forEach(b=>b.classList.toggle("selected",b.dataset.inst===selectedInst));
 const track=data.tracks[selectedInst];$("beatGrid").innerHTML="";
 track.forEach((e,i)=>{const b=document.createElement("button");b.className="step"+(e.active?" active":"")+(i===selectedStep?" selected":"");let sym=e.dynamic==="accent"?"›":e.dynamic==="ghost"?"·":e.active?"●":"–";b.innerHTML=`<span class="num">${i%16+1}</span><span class="symbol">${e.active?sym:""}</span><span class="hand">${e.active?e.hand:""}</span>`;b.addEventListener("click",()=>{if(selectedStep===i){e.active=!e.active;}else{selectedStep=i;}render();});b.addEventListener("contextmenu",ev=>{ev.preventDefault();selectedStep=i;render();});$("beatGrid").appendChild(b);});
 $("selectedTitle").textContent=`Schritt ${selectedStep+1} · ${instruments.find(x=>x[0]===selectedInst)[1]}`;
 const e=current();$("activeToggle").checked=e.active;$("eventStatus").textContent=e.active?"Schlag aktiv":"Kein Schlag";$("eventStatus").classList.toggle("active",e.active);
 document.querySelectorAll("[data-hand]").forEach(b=>b.classList.toggle("chosen",b.dataset.hand===e.hand));
 document.querySelectorAll("[data-dyn]").forEach(b=>b.classList.toggle("chosen",b.dataset.dyn===e.dynamic));
 renderNotation();
}
function renderNotation(){
 const root=$("notation");root.innerHTML="";
 instruments.forEach(([id,name])=>{const row=document.createElement("div");row.className="staff-row";const label=document.createElement("div");label.className="staff-label";label.textContent=name;row.appendChild(label);
 data.tracks[id].forEach((e,i)=>{const cell=document.createElement("div");cell.className="staff-cell";if(e.active){const n=document.createElement("span");n.className="notehead "+e.dynamic;n.style.setProperty("--pos",({HH:"11px",CR:"5px",RD:"5px",SN:"25px",T1:"19px",T2:"31px",BD:"43px"})[id]);cell.appendChild(n);const s=document.createElement("span");s.className="stick";s.textContent=e.hand+(e.dynamic==="accent"?"!":e.dynamic==="ghost"?"°":"");cell.appendChild(s);}if(i%16===15){const line=document.createElement("span");line.className="barline";cell.appendChild(line);}row.appendChild(cell);});root.appendChild(row);});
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
function tickSound(accent=false){if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();const osc=audio.createOscillator(),gain=audio.createGain();osc.type="sine";osc.frequency.value=accent?1300:900;gain.gain.setValueAtTime(.0001,audio.currentTime);gain.gain.exponentialRampToValueAtTime(accent?.18:.09,audio.currentTime+.004);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.045);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.05);}
function stop(){playing=false;clearInterval(timer);timer=null;$("playBtn").textContent="▶ Wiedergabe";}
$("playBtn").addEventListener("click",()=>{if(playing){stop();return;}playing=true;$("playBtn").textContent="Ⅱ Pause";let beat=0;const interval=60000/data.tempo/4;tickSound(true);timer=setInterval(()=>{tickSound(beat%4===0);beat=(beat+1)%16;},interval);});
$("stopBtn").addEventListener("click",stop);
window.addEventListener("beforeunload",()=>{if(playing)stop();});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
try{const saved=localStorage.getItem("groovenote-project");if(saved){data=JSON.parse(saved);bars=data.bars||1;}}catch{}
ensure();render();
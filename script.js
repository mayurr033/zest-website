// ZEST 2.0 – vanilla JavaScript; no animation framework or network dependencies.
"use strict";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const EMAIL = "fortimepass0323@gmail.com";
const products = {
  lime: {name:"Lime splash",description:"A bright lime-inspired blend with a crisp citrus finish.",note:"Fresh lime character with a bright tart edge.",meters:[.92,.35,.86],labels:["Bold","Light","Bright"]},
  orange:{name:"Orange twist",description:"A sunny orange-inspired blend with a tangy citrus finish.",note:"Round orange character with a pleasant sweet-tangy balance.",meters:[.78,.77,.59],labels:["Juicy","Rounded","Tangy"]}
};
let currentFlavour = "lime";
const packetHTML = name => `<div class="packet" role="img" aria-label="${name} sachet illustration"><div class="packet-top"></div><div class="packet-body"><span class="pack-small">POCKET REFRESH</span><div class="pack-logo">zest<b>✳</b></div><div class="slice"></div><div class="pack-name">${name}</div><span class="pack-net">DRINK MIX · 5 g</span></div><div class="packet-bottom"></div><div class="pack-foil"></div></div>`;

// Opening sequence: a single requestAnimationFrame loop runs only while playing.
// Four states are applied once at each boundary, rather than recreating objects on every frame.
const stage = $("#animation-stage"), play = $("#play"), pause = $("#pause");
const status = $("#reveal-status"), timeline = $("#timeline"), fill = $("#timeline-fill");
const duration = 4800;
let elapsed = 0, previous = 0, playing = false, animationFrame = 0, currentStage = -1;
const phaseTimes = [0, 950, 3450];
const descriptions = ["Tearing the top seal…","Pouring the citrus mix…","Swirling the drink…","Mixed and ready!"];
const grains = document.createDocumentFragment();
for (let i = 0; i < 20; i++) {
  const grain = document.createElement("i");
  grain.className = "grain";
  grain.style.setProperty("--x", (i % 7 * 8 - 24) + "px");
  grain.style.setProperty("--delay", ((i * 0.137) % .7).toFixed(2) + "s");
  grains.append(grain);
}
$(".particles").append(grains);

function setStage(index, force = false) {
  if (index === currentStage && !force) return;
  currentStage = index;
  stage.classList.toggle("torn", index >= 0);
  stage.classList.toggle("pouring", index === 1);
  stage.classList.toggle("mixing", index === 2);
  stage.classList.toggle("finished", index === 3);
  $$(".step").forEach((button,i) => {
    button.classList.toggle("active", i === Math.min(Math.max(index,0),2));
    button.setAttribute("aria-pressed", String(i === Math.min(Math.max(index,0),2)));
  });
  status.textContent = index < 0 ? "Ready to open." : descriptions[index];
}
function renderTime() {
  fill.style.transform = `scaleX(${elapsed/duration})`;
  const time = (elapsed / 1000).toFixed(1) + " s";
  if ($("#timeline-label").textContent !== time) $("#timeline-label").textContent = time;
  const percent = String(Math.round(elapsed / duration * 100));
  if (timeline.getAttribute("aria-valuenow") !== percent) timeline.setAttribute("aria-valuenow", percent);
}
function stopPlayback() {
  playing = false;
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
}
function resetReveal() {
  stopPlayback();
  elapsed = 0; previous = 0;
  stage.classList.remove("paused");
  setStage(-1,true);
  renderTime();
  play.textContent = "Play opening";
  play.disabled = false;
  pause.disabled = true;
  pause.textContent = "Pause";
}
function phaseForTime(time) { return time >= duration ? 3 : time >= phaseTimes[2] ? 2 : time >= phaseTimes[1] ? 1 : 0; }
function tick(now) {
  if (!playing) return;
  elapsed = Math.min(duration, elapsed + Math.max(0,now - previous));
  previous = now;
  setStage(phaseForTime(elapsed));
  renderTime();
  if (elapsed === duration) {
    stopPlayback(); play.disabled = false; play.textContent = "Replay opening";
    pause.disabled = true; pause.textContent = "Pause";
    return;
  }
  animationFrame = requestAnimationFrame(tick);
}
function begin(from = 0) {
  stopPlayback();
  elapsed = from;
  stage.classList.remove("paused");
  setStage(phaseForTime(from),true);
  renderTime();
  if (reducedMotion.matches) {
    elapsed = duration; setStage(3); renderTime();
    play.disabled = false; play.textContent = "Replay opening"; pause.disabled = true;
    return;
  }
  playing = true;
  play.disabled = true; play.textContent = "Playing…";
  pause.disabled = false; pause.textContent = "Pause";
  previous = performance.now();
  animationFrame = requestAnimationFrame(tick);
}
function pausePlayback() {
  if (!playing) return;
  stopPlayback();
  stage.classList.add("paused");
  play.disabled = true;
  pause.textContent = "Resume";
  status.textContent = "Paused — resume when ready.";
}
play.addEventListener("click", () => { resetReveal(); begin(); });
pause.addEventListener("click", () => {
  if (playing) pausePlayback();
  else if (elapsed < duration) {
    stage.classList.remove("paused");
    playing = true; pause.textContent = "Pause";
    status.textContent = descriptions[currentStage];
    previous = performance.now();
    animationFrame = requestAnimationFrame(tick);
  }
});
$("#reset").addEventListener("click",resetReveal);
$$("[data-step]").forEach(button => button.addEventListener("click", () => {
  resetReveal(); const step = Number(button.dataset.step);
  if (reducedMotion.matches) { elapsed = phaseTimes[step]; setStage(step); renderTime(); }
  else begin(phaseTimes[step]);
}));
document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pausePlayback(); });

// Flavour state: update dynamic elements without disturbing the two fixed range cards.
function selectFlavour(flavour, initial = false) {
  if (!products[flavour]) return;
  if (currentFlavour === flavour && !initial) return;
  currentFlavour = flavour;
  const product = products[flavour];
  $$("[data-flavour]").forEach(element => {
    if (!element.matches(".about-art,[data-static]")) element.dataset.flavour = flavour;
  });
  $$("[data-packet]").forEach(element => {
    if (!element.dataset.fixed || !element.firstElementChild) {
      element.innerHTML = packetHTML(products[element.dataset.fixed || flavour].name);
    }
  });
  $$("[data-name]").forEach(element => element.textContent = product.name);
  $("#flavour-description").textContent = product.description;
  $("#taste-note").textContent = product.note;
  ["citrus","sweet","tang"].forEach((key,i) => {
    $("#meter-"+key).style.transform = `scaleX(${product.meters[i]})`;
    $("#taste-"+key).textContent = product.labels[i];
  });
  $$("[data-choice]").forEach(button => {
    if (button.classList.contains("swatch")) {
      const active = button.dataset.choice === flavour;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    }
  });
  resetReveal();
}
$$("[data-choice]").forEach(button => button.addEventListener("click", () => {
  selectFlavour(button.dataset.choice);
  if (button.classList.contains("range-choice")) $("#experience").scrollIntoView({behavior:reducedMotion.matches?"instant":"smooth"});
}));

// CSS 3D pack viewer. Only one paint request per pointer frame.
let angle = 0, zoom = 1, pointer = null, lastX = 0, rotateFrame = 0;
const viewer = $(".viewer-stage"), rotatingPack = $(".viewer-rotate");
function updateViewer() {
  rotateFrame = 0;
  rotatingPack.style.transform = `rotateY(${angle}deg) scale(${zoom})`;
  $("#angle-readout").textContent = Math.round((angle%360+360)%360) + "°";
}
function rotateTo(value) {
  angle = value;
  if (!rotateFrame) rotateFrame = requestAnimationFrame(updateViewer);
}
$("#left").addEventListener("click",() => rotateTo(angle-45));
$("#right").addEventListener("click",() => rotateTo(angle+45));
$("#front").addEventListener("click",() => rotateTo(Math.round(angle/360)*360));
$("#back").addEventListener("click",() => rotateTo(Math.round((angle-180)/360)*360+180));
$("#zoom").addEventListener("input",event => {
  zoom = Number(event.target.value)/100;
  $("#zoom-label").textContent = event.target.value+"%";
  rotateTo(angle);
});
viewer.addEventListener("pointerdown",event => {
  if (pointer !== null || event.button !== 0) return;
  pointer = event.pointerId; lastX = event.clientX;
  viewer.setPointerCapture(pointer);
  rotatingPack.style.transition = "none";
});
viewer.addEventListener("pointermove",event => {
  if (pointer !== event.pointerId) return;
  rotateTo(angle+(event.clientX-lastX)*.7);
  lastX=event.clientX;
});
function endDrag(event) {
  if (pointer !== event.pointerId) return;
  pointer=null; rotatingPack.style.transition="";
}
["pointerup","pointercancel","lostpointercapture"].forEach(type => viewer.addEventListener(type,endDrag));
viewer.addEventListener("keydown",event => {
  if (["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
    event.preventDefault();
    if(event.key==="Home") rotateTo(0);
    else if(event.key==="End") rotateTo(180);
    else rotateTo(angle+(event.key==="ArrowLeft"?-45:45));
  }
});

// Scroll effects are event-driven; off-screen continuous animations are suspended.
if ("IntersectionObserver" in window) {
  document.body.classList.add("js");
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
    });
  },{threshold:.08});
  $$(".reveal").forEach(element => revealObserver.observe(element));
  const motionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {entry.target.style.animationPlayState=entry.isIntersecting?"running":"paused";});
  });
  $$(".hero-pack,.ticker span").forEach(element => motionObserver.observe(element));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) $$(".header nav a").forEach(link=>link.classList.toggle("current",link.hash==="#"+entry.target.id));
    });
  },{rootMargin:"-25% 0px -55% 0px"});
  $$("main section[id]").forEach(section => navObserver.observe(section));
}
let scrollFrame=0;
function updateProgress() {
  scrollFrame=0;
  const max = document.documentElement.scrollHeight-window.innerHeight;
  $("#reading-bar").style.transform=`scaleX(${max>0?Math.min(1,Math.max(0,window.scrollY/max)):0})`;
}
function scheduleProgress() { if(!scrollFrame) scrollFrame=requestAnimationFrame(updateProgress); }
window.addEventListener("scroll",scheduleProgress,{passive:true});
window.addEventListener("resize",scheduleProgress,{passive:true});
scheduleProgress();

// Mobile navigation and email contact.
const menu=$(".menu"),nav=$(".header nav");
function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
$("#copy-email").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(EMAIL);$("#copy-status").textContent="Email copied.";}
  catch{$("#copy-status").textContent="Copy the email address above manually.";}
});
$("#contact-form").addEventListener("submit",event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(event.target));
  const subject=encodeURIComponent("ZEST enquiry – "+data.interest);
  const body=encodeURIComponent("Hello Mayuresh,\n\n"+data.message+"\n\nFrom: "+data.name+"\nEmail: "+data.email);
  $("#form-status").textContent="Opening your email app. Review the message and press Send. If it doesn't open, email "+EMAIL+" directly.";
  window.location.href="mailto:"+EMAIL+"?subject="+subject+"&body="+body;
});
selectFlavour("lime",true);

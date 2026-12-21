// ZEST: all interaction is plain, beginner-friendly JavaScript.
// 1. Create the reusable product illustration.
const products = {
  lime: {name: "Lime splash", description: "A bright lime-inspired blend with a crisp citrus finish."},
  orange: {name: "Orange twist", description: "A sunny orange-inspired blend with a tangy citrus finish."}
};
let currentFlavour = "lime";
const packetHTML = name => `<div class="packet" aria-label="${name} sachet illustration" role="img"><div class="packet-top"></div><div class="packet-body"><span class="pack-small">POCKET REFRESH</span><div class="pack-logo">zest<b>✳</b></div><div class="slice"></div><div class="pack-name">${name}</div><span class="pack-net">DRINK MIX · 5 g</span></div><div class="packet-bottom"></div><div class="pack-foil"></div></div>`;

function selectFlavour(flavour) {
  currentFlavour = flavour;
  document.querySelectorAll("[data-flavour]").forEach(element => {
    if (!element.classList.contains("about-art")) element.dataset.flavour = flavour;
  });
  document.querySelectorAll("[data-packet]").forEach(element => {
    const product = products[element.dataset.fixed || flavour];
    element.innerHTML = packetHTML(product.name);
  });
  document.querySelectorAll("[data-name]").forEach(element => element.textContent = products[flavour].name);
  document.querySelector("#flavour-description").textContent = products[flavour].description;
  document.querySelectorAll("[data-choice]").forEach(button => {
    const selected = button.dataset.choice === flavour;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", selected);
  });
  resetReveal();
}
document.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => selectFlavour(button.dataset.choice)));

// 2. Sachet reveal sequence with CSS transitions and timed stages.
const stage = document.querySelector("#animation-stage");
const play = document.querySelector("#play");
const status = document.querySelector("#reveal-status");
const steps = [...document.querySelectorAll(".step")];
const particles = document.querySelector(".particles");
let timers = [];
for (let index = 0; index < 32; index++) {
  const grain = document.createElement("i");
  grain.className = "grain";
  grain.style.setProperty("--x", (Math.random() * 65 - 32) + "px");
  grain.style.setProperty("--delay", (Math.random() * .55) + "s");
  particles.append(grain);
}
function setStep(index, message) {
  steps.forEach((step, i) => step.classList.toggle("active", i === index));
  status.textContent = message;
}
function resetReveal() {
  timers.forEach(clearTimeout);
  timers = [];
  stage.classList.remove("torn", "pouring", "finished");
  setStep(0, "Ready to open.");
  play.textContent = "Play opening";
  play.disabled = false;
}
function later(action, ms) { timers.push(setTimeout(action, ms)); }
function playReveal() {
  resetReveal();
  play.disabled = true;
  play.textContent = "Playing…";
  stage.classList.add("torn");
  setStep(0, "Tearing the top seal…");
  later(() => {
    stage.classList.add("pouring");
    setStep(1, "Pouring the citrus mix…");
  }, 900);
  later(() => {
    stage.classList.remove("pouring");
    stage.classList.add("finished");
    setStep(2, "Mixed and ready!");
    play.textContent = "Replay opening";
    play.disabled = false;
  }, 3600);
}
play.addEventListener("click", playReveal);
document.querySelector("#reset").addEventListener("click", resetReveal);

// 3. A CSS 3D front/back viewer, controlled by mouse, touch or keyboard.
let angle = 0;
let dragging = false;
let previousX = 0;
const viewer = document.querySelector(".viewer-stage");
const rotatingPack = document.querySelector(".viewer-rotate");
function rotateTo(value) {
  angle = value;
  rotatingPack.style.transform = `rotateY(${angle}deg)`;
}
document.querySelector("#left").addEventListener("click", () => rotateTo(angle - 45));
document.querySelector("#right").addEventListener("click", () => rotateTo(angle + 45));
document.querySelector("#front").addEventListener("click", () => rotateTo(0));
document.querySelector("#back").addEventListener("click", () => rotateTo(180));
viewer.addEventListener("pointerdown", event => {
  dragging = true;
  previousX = event.clientX;
  viewer.setPointerCapture(event.pointerId);
  rotatingPack.style.transition = "none";
});
viewer.addEventListener("pointermove", event => {
  if (!dragging) return;
  rotateTo(angle + (event.clientX - previousX) * .7);
  previousX = event.clientX;
});
function stopDrag() {
  dragging = false;
  rotatingPack.style.transition = "";
}
viewer.addEventListener("pointerup", stopDrag);
viewer.addEventListener("pointercancel", stopDrag);
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    rotateTo(angle + (event.key === "ArrowLeft" ? -45 : 45));
  }
});

// 4. Reveal sections on scroll using the built-in IntersectionObserver API.
if ("IntersectionObserver" in window) {
  document.body.classList.add("js");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .12});
  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}

// 5. Responsive navigation and a demo-only enquiry saved locally.
const menu = document.querySelector(".menu");
const nav = document.querySelector(".header nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}));
document.querySelector("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const feedback = document.querySelector("#form-status");
  try {
    localStorage.setItem("zest-demo-enquiry", JSON.stringify(data));
    feedback.textContent = "Demo enquiry saved in this browser. Nothing was sent.";
    event.target.reset();
  } catch {
    feedback.textContent = "Browser storage is unavailable. Nothing was sent.";
  }
});
selectFlavour("lime");

"use strict";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const view = $("view");
const room = $("room");
const portrait = matchMedia("(max-aspect-ratio: 6/5)");
const reduced = () => document.body.classList.contains("reduce");
const icon = (id, name) =>
  $(id)
    .querySelector("use")
    .setAttribute("href", "#" + name);
const label = (id, text) => $(id).setAttribute("aria-label", text);

function setMotion(reduce) {
  document.body.classList.toggle("reduce", reduce);
  if (reduce)
    room
      .getAnimations({ subtree: true })
      .filter((a) => !a.animationName)
      .forEach((a) => a.finish());
  $("motion").setAttribute("aria-pressed", reduce);
  if (reduce) document.querySelectorAll(".petal").forEach((p) => p.remove());
}
setMotion(matchMedia("(prefers-reduced-motion: reduce)").matches);
$("motion").onclick = () => setMotion(!reduced());

// Keep the desk centered on smaller screens, with the rest of the room a swipe away.
let center = 0.55;
function viewOffset() {
  return portrait.matches ? room.clientWidth * center - view.clientWidth / 2 : 0;
}
function positionView(smooth = false) {
  view.scrollTo({ left: viewOffset(), behavior: smooth && !reduced() ? "smooth" : "instant" });
}
positionView();
window.addEventListener("resize", () => positionView());
view.addEventListener("scroll", () => {
  if (Math.abs(view.scrollLeft - viewOffset()) > 30) document.querySelector(".swipe").hidden = true;
});
view.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.deltaX || view.scrollWidth <= view.clientWidth) return;
  view.scrollLeft += event.deltaY;
});

// Paper labels live above the scrollable room, so they can be kept on screen.
const hint = $("hint");
let hintTarget;
function hideHint() {
  hint.hidden = true;
  hintTarget = null;
}
function showHint(target) {
  if (dialog.open) return;
  hintTarget = target;
  hint.firstElementChild.textContent = target.dataset.hint || target.getAttribute("aria-label");
  hint.hidden = false;
  const rect = target.getBoundingClientRect();
  const x = rect.left + (rect.width - hint.offsetWidth) / 2;
  const y = rect.top - hint.offsetHeight - 10;
  hint.style.left = Math.max(10, Math.min(x, innerWidth - hint.offsetWidth - 10)) + "px";
  hint.style.top = (y < 8 ? rect.bottom + 10 : y) + "px";
}
for (const target of document.querySelectorAll(
  "main .object, main [data-hint], #random, #controls button, #player button",
)) {
  target.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") showHint(target);
  });
  target.addEventListener("focus", () => {
    if (target.matches(":focus-visible")) showHint(target);
  });
  for (const event of ["pointerleave", "blur", "click"]) target.addEventListener(event, hideHint);
}
view.addEventListener("scroll", hideHint);
window.addEventListener("resize", () => {
  if (hintTarget) showHint(hintTarget);
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideHint();
});

let active;
function openPanel(id) {
  hideHint();
  active = id;
  dialog.dataset.page = id;
  const section = $(id);
  for (const page of dialog.querySelectorAll("section")) page.hidden = page !== section;
  $("panelTitle").textContent = section.dataset.heading;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("closePanel").focus({ preventScroll: true });
  if (id === "photos") showPhoto(0);
  if (id === "rally") resetVolley();
  if (id === "race") $("result").textContent = "";
}
for (const button of document.querySelectorAll("[data-open]")) {
  button.onclick = () => openPanel(button.dataset.open);
}
$("closePanel").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onclose = () => {
  active = null;
  resetRace();
  cancelAnimationFrame(frame);
};

// Photo album. Load the current photo and its neighbors on demand.
let photo = 0,
  touchX;
const photos = [...$("film").children];
function showPhoto(delta) {
  photo = (photo + delta + photos.length) % photos.length;
  photos.forEach((img, i) => {
    img.hidden = i !== photo;
    const dist = Math.abs(i - photo);
    if (!img.src && (dist <= 1 || dist === photos.length - 1)) img.src = img.dataset.src;
  });
  document.querySelector("#paging span").textContent =
    photo + 1 + " / " + photos.length + " · " + photos[photo].alt;
}
$("back").onclick = () => showPhoto(-1);
$("forward").onclick = () => showPhoto(1);
$("film").ontouchstart = (e) => {
  touchX = e.touches[0].clientX;
};
$("film").ontouchend = (e) => {
  const delta = e.changedTouches[0].clientX - touchX;
  if (Math.abs(delta) > 42) showPhoto(delta < 0 ? 1 : -1);
};
document.addEventListener("keydown", (e) => {
  if (active === "doodle" && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    $("undo").click();
    return;
  }
  if (active === "photos" && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
    e.preventDefault();
    showPhoto(e.key === "ArrowRight" ? 1 : -1);
  } else if (active === "rally" && e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) hit();
  } else if (!active && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
    e.preventDefault();
    view.scrollBy({
      left: (e.key === "ArrowRight" ? 1 : -1) * innerWidth * 0.55,
      behavior: reduced() ? "auto" : "smooth",
    });
  }
});

// Sounds are opt-in. The cassette deck and the player's play button share one audio element.
const songs = [
  ["Tokyo Dusk", "dusk"],
  ["Last Train", "train"],
  ["Paper Moon", "paper"],
];
const audio = $("audio");
audio.volume = 0.55;
let track = 0;
function musicState(playing) {
  document.body.classList.toggle("playing", playing);
  icon("music", playing ? "pause" : "play");
  label("music", playing ? "Pause music" : "Play music");
  label("headphones", playing ? "Pause music" : "Play music");
  label("radio", playing ? "Pause music" : "Play music");
}
function play() {
  audio.play().catch((error) => {
    if (error.name !== "AbortError") {
      musicState(false);
      $("title").textContent = "Try again";
    }
  });
}
function skip(delta) {
  track = (track + songs.length + delta) % songs.length;
  $("title").textContent = songs[track][0];
  audio.src = "room/" + songs[track][1] + ".mp3";
  play();
}
audio.onplaying = () => {
  $("title").textContent = songs[track][0];
  musicState(true);
};
audio.onpause = () => musicState(false);
audio.onended = $("next").onclick = () => skip(1);
$("prev").onclick = () => skip(-1);
$("music").onclick =
  $("headphones").onclick =
  $("radio").onclick =
    () => (audio.paused ? play() : audio.pause());

let context, noise;
function soundContext() {
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  return context;
}
function rainSound(on) {
  if (!on) {
    noise?.stop();
    return;
  }
  if (!window.AudioContext) return;
  const ctx = soundContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = 0.94 * last + 0.06 * (Math.random() * 2 - 1);
    data[i] = 0.29 * last + 0.006 * (Math.random() * 2 - 1);
  }
  noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  noise.connect(ctx.destination);
  noise.start();
}
$("shower").onclick = () => {
  const on = document.body.classList.toggle("rainy");
  $("shower").setAttribute("aria-pressed", on);
  $("weather").replaceChildren();
  if (on)
    for (let i = 0; i < 115; i++) {
      const drop = document.createElement("i");
      drop.style.cssText =
        "left:" +
        Math.random() * 115 +
        "%;top:" +
        Math.random() * 100 +
        "%;animation-delay:-" +
        Math.random() +
        "s;animation-duration:" +
        (0.42 + Math.random() * 0.34) +
        "s";
      $("weather").append(drop);
    }
  rainSound(on);
};
$("lamp").onclick =
  $("light").onclick =
  $("lantern").onclick =
    () => {
      const day = document.body.classList.toggle("day");
      icon("light", day ? "moon" : "sun");
      label("light", day ? "Switch to dusk" : "Switch to morning");
    };

let timeout;
function say(source, text) {
  const bubble = $("speech");
  const rect = $(source).getBoundingClientRect();
  const bounds = room.getBoundingClientRect();
  bubble.textContent = text;
  const side = bubble.offsetWidth / 2 + 10;
  bubble.style.left =
    Math.max(side, Math.min(innerWidth - side, rect.x + rect.width / 2)) - bounds.x + "px";
  bubble.style.top = Math.max(bubble.offsetHeight + 16, rect.y - 8) - bounds.y + "px";
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    bubble.textContent = "";
  }, 3000);
}
let petCount = 0;
$("cat").onclick = () => {
  const faces = ["=^･ω･^=", "にゃん ♡", "purrrrr…", "(－ω－) zzZ"];
  const face = document.body.classList.contains("rainy")
    ? "雨だね ☂"
    : !audio.paused
      ? "ฅ^•ﻌ•^ฅ  ♫"
      : faces[petCount++ % faces.length];
  say("cat", face);
  if (!reduced()) scheduleCat(3200);
};
$("daruma").onclick = () => say("daruma", "願いが叶いますように ✧");
$("chime").onclick = () => {
  say("chime", "♪ ♫");
  if (!window.AudioContext) return;
  const ctx = soundContext();
  [880, 1318.51, 1760].forEach((freq, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    const start = ctx.currentTime + i * 0.12;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.035, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 2);
  });
};
function petal(x, y, drift, fall, time) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.left = x + "%";
  p.style.top = y + "%";
  room.append(p);
  // Flutter sideways while a petal turns edge-on and opens again.
  const sway = room.clientWidth * (Math.random() * 0.014 + 0.009);
  const frames = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;
    const angle = t * Math.PI * 3;
    const dx = drift * t + sway * Math.sin(angle);
    const dy = fall * (t * 0.7 + t * t * 0.3);
    return {
      transform: `translate(${dx}px, ${dy}px) rotate(${t * 310 + 50 * Math.sin(angle)}deg) scaleY(${0.62 + 0.38 * Math.cos(2 * angle)})`,
      opacity: Math.min(1, t * 9, (1 - t) * 5),
    };
  });
  const move = p.animate(frames, time);
  move.onfinish = () => p.remove();
}
$("bonsai").onclick = () => {
  if (reduced()) return say("bonsai", "✿  ✿  ✿");
  if (document.querySelectorAll(".petal").length > 45) return;
  for (let i = 0; i < 30; i++)
    petal(
      36 + Math.random() * 5,
      53 + Math.random() * 6,
      (Math.random() - 0.25) * room.clientWidth * 0.42,
      room.clientHeight * (0.22 + Math.random() * 0.3),
      1600 + Math.random() * 2200,
    );
};
// Blossom positions on the painted branches and the open window.
const breezes = [
  [14.6, 5.8, 22, 61],
  [81.6, 47.5, -12, 38],
  [41, 5.5, 19, 43],
];
let breeze = 0;
setInterval(() => {
  if (document.hidden || reduced() || active || document.body.classList.contains("rainy")) return;
  const [x, y, dx, dy] = breezes[breeze++ % breezes.length];
  petal(
    x,
    y,
    (room.clientWidth * (dx + Math.random() * 6 - 3)) / 100,
    (room.clientHeight * dy) / 100,
    5200 + Math.random() * 3100,
  );
}, 2100);

// Five-light reaction timer.
const lights = [...$("lights").children];
let phase = "idle",
  signal,
  startTime,
  best = Infinity;
function resetRace() {
  clearTimeout(signal);
  phase = "idle";
  $("start").textContent = "Start";
  lights.forEach((l) => l.classList.remove("lit"));
}
function sequence(n) {
  if (n < lights.length) {
    lights[n].classList.add("lit");
    signal = setTimeout(() => sequence(n + 1), n === 4 ? 650 + Math.random() * 2100 : 490);
  } else {
    lights.forEach((l) => l.classList.remove("lit"));
    phase = "go";
    $("start").textContent = "Go!";
    startTime = performance.now();
  }
}
$("start").onclick = () => {
  if (phase === "idle") {
    phase = "waiting";
    $("result").textContent = "";
    $("start").textContent = "Wait…";
    sequence(0);
  } else {
    const ms = Math.round(performance.now() - startTime);
    if (phase === "go") best = Math.min(ms, best);
    $("result").textContent =
      phase === "go" ? ms + " ms · Best " + best + " ms" : "Jump start! Wait for lights out.";
    resetRace();
  }
};

// Positions are relative to the court so a resize doesn't change the game speed.
let x,
  y,
  vx,
  vy,
  score,
  lastTime,
  frame,
  playing,
  record = 0;
function drawBall() {
  const ball = $("volley"),
    court = $("court");
  ball.style.left = x * (court.clientWidth - ball.offsetWidth) + "px";
  ball.style.top = y * (0.93 * court.clientHeight - ball.offsetHeight) + "px";
  ball.style.rotate = (reduced() ? 0 : x * 270) + "deg";
}
function resetVolley() {
  cancelAnimationFrame(frame);
  playing = false;
  score = 0;
  x = 0.5;
  y = 0.8;
  drawBall();
  $("score").textContent = "Tap to serve";
}
function step(time) {
  const dt = Math.min(0.04, Math.max(0, (time - lastTime) / 1000));
  lastTime = time;
  x += dt * vx;
  if (x < 0 || x > 1) {
    vx *= -1;
    x = Math.max(0, Math.min(x, 1));
  }
  vy += dt * 3.15;
  y += dt * vy;
  if (y < 0) {
    y = 0;
    vy = Math.abs(vy) * 0.48;
  }
  if (y >= 1) {
    y = 1;
    playing = false;
    record = Math.max(record, score);
    $("score").textContent = score + " hits · Best " + record + " · Tap to retry";
  } else frame = requestAnimationFrame(step);
  drawBall();
}
function hit() {
  if (!playing) {
    playing = true;
    score = 0;
    lastTime = performance.now();
    frame = requestAnimationFrame(step);
  }
  vy = -2.14;
  vx = (x > 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.34);
  $("score").textContent = ++score + (score === 1 ? " hit" : " hits");
}
$("volley").onpointerdown = (e) => {
  if (e.button === 0) hit();
};
$("volley").onclick = (e) => {
  if (e.detail === 0) hit();
};
window.addEventListener("resize", () => {
  if (active === "rally") drawBall();
});

// Each 3x3 sheet is ordered from left to right. A small inset avoids seams.
const places = [
  "Shanghai",
  "Beijing",
  "Seoul",
  "Osaka",
  "Kyoto",
  "Tokyo",
  "Shenzhen",
  "Chongqing",
  "Chengdu",
  "Iceland",
  "Paris",
  "London",
  "Brussels",
  "Amsterdam",
  "Madrid",
  "Barcelona",
  "Valencia",
  "Seville",
  "Montréal",
  "Nashville",
  "Rancho Cucamonga",
  "New York City",
  "Grand Canyon",
  "The Smokies",
  "Yellowstone",
  "Yosemite",
  "Starry night",
];
function scene(el, index) {
  el.classList.remove("east", "europe", "west");
  el.classList.add(["east", "europe", "west"][Math.floor(index / 9)]);
  const positions = [0.4, 50, 99.6];
  el.style.backgroundPosition = positions[index % 3] + "% " + positions[Math.floor(index / 3) % 3] + "%";
}
let currentPlace = 5,
  timer,
  bag = [];
// Horizontal focal points within each pane. Leave the full window visible
// on wide screens and bring off-center landmarks into the crop on phones.
const focalPoints = {
  Beijing: 0.68,
  Seoul: 0.76,
  Osaka: 0.78,
  Kyoto: 0.81,
  Tokyo: 0.33,
  Shenzhen: 0.73,
  Chongqing: 0.4,
  Iceland: 0.36,
  Paris: 0.85,
  London: 0.72,
  Brussels: 0.72,
  Madrid: 0.7,
  Barcelona: 0.7,
  Valencia: 0.7,
  Seville: 0.69,
  "New York City": 0.62,
  Yosemite: 0.61,
};
function frameWindow(fold) {
  const focus = focalPoints[places[currentPlace]] ?? 0.5;
  center = fold ? Math.max(0.51, Math.min(0.66, 0.3656 + 0.4267 * focus)) : 0.55;
  room.style.setProperty("--center", center * 100 + "%");
  positionView(true);
}
function foldProfile(fold) {
  $("intro").classList.toggle("folded", fold);
  $("fold").setAttribute("aria-expanded", !fold);
  label("fold", fold ? "Show profile" : "Fold profile");
  frameWindow(fold);
}
$("fold").onclick = () => foldProfile(!$("intro").classList.contains("folded"));
function showPlace(index) {
  currentPlace = index;
  const next = $("landscape").cloneNode(false);
  scene(next, index);
  const previous = $("landscape");
  previous.removeAttribute("id");
  previous.classList.add("departing");
  previous.after(next);
  if (reduced()) previous.remove();
  else next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620 }).onfinish = () => previous.remove();
  $("place").textContent = places[index];
  label("window", "View from " + places[index] + ". Choose window view");
  [...$("places").children].forEach((button, i) => button.setAttribute("aria-pressed", index === i));
}
function randomView() {
  if (!bag.length) bag = places.map((_, i) => i).filter((i) => i !== currentPlace);
  showPlace(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
}
function revealScene() {
  if (!portrait.matches) return;
  foldProfile(true);
}
function shuffle(on) {
  clearInterval(timer);
  timer = null;
  if (on) {
    randomView();
    revealScene();
    timer = setInterval(() => {
      if (document.hidden || active) return;
      randomView();
      // Avoid pulling someone back to the window if they've gone exploring.
      if (
        portrait.matches &&
        $("intro").classList.contains("folded") &&
        Math.abs(view.scrollLeft - viewOffset()) < 4
      )
        frameWindow(true);
    }, 30000);
  }
  for (const id of ["shuffle", "random"]) $(id).setAttribute("aria-pressed", on);
  $("shuffle").textContent = on ? "Stop shuffle" : "Shuffle every 30s";
  label("random", $("shuffle").textContent);
}
places.forEach((place, i) => {
  const b = document.createElement("button");
  b.innerHTML = '<span class="preview"><span class="thumb"></span></span>';
  b.append(place);
  scene(b.querySelector(".thumb"), i);
  b.setAttribute("aria-pressed", i === currentPlace);
  b.onclick = () => {
    shuffle(false);
    bag = [];
    showPlace(i);
    dialog.close();
    revealScene();
  };
  $("places").append(b);
});
$("random").onclick = () => shuffle(!timer);
$("shuffle").onclick = () => {
  shuffle(!timer);
  dialog.close();
};
$("surprise").onclick = () => {
  shuffle(false);
  randomView();
  dialog.close();
  revealScene();
};

// The first three books are painted into the stack under the camera.
const books = [
  ["Project Hail Mary", "Andy Weir", "#344563"],
  ["The Martian", "Andy Weir", "#8e3823"],
  ["The Three-Body Problem", "Liu Cixin", "#104c4c"],
  ["Ready Player One", "Ernest Cline", "#313d48"],
  ["The Defining Decade", "Meg Jay", "#475231"],
  ["Antifragile", "Nassim Nicholas Taleb", "#7e332d"],
  ["Principles", "Ray Dalio", "#a33826"],
  ["The Art of War", "Sun Tzu", "#353357"],
  ["Future Shock", "Alvin Toffler", "#784c22"],
  ["Rich Dad Poor Dad", "Robert T. Kiyosaki", "#453054"],
  ["Timefulness", "Marcia Bjornerud", "#1a4962"],
];
books.forEach(([name, author, color], i) => {
  const row = document.createElement("div");
  row.style.setProperty("--binding", color);
  row.innerHTML = "<strong>" + name + "</strong><small>" + author + "</small>";
  $("books").append(row);
});

// Use the same coordinates as the underlying illustration. Center the lettering
// on each curved spine and reserve space for the gold rules at either end.
const bindings = books.slice(3).map(([name, , color], i) => {
  const height = [73, 79, 76, 78, 81, 79, 81, 83][i];
  const length = Math.min(height - 17, name.length * 4.4);
  return `<g transform="translate(${17 * i} ${83 - height})">
    <rect width="17" height="${height}" rx="1.6" fill="${color}" stroke="#160f15" stroke-width="1.6"/>
    <rect width="17" height="${height}" rx="1.6" fill="url(#bindingLight)"/>
    <path d="M2 4h13M2 6h13M2 ${height - 5}h13" stroke="#e2ad62" stroke-width=".8"/>
    <text x="0" y="0" transform="translate(8.5 ${height / 2}) rotate(90)" textLength="${length}" lengthAdjust="spacingAndGlyphs">${name}</text>
    </g>`;
});
$("shelf").innerHTML = `<svg viewBox="-1 -1 138 85" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="bindingLight">
<stop stop-color="#140c10" stop-opacity=".65"/><stop offset=".16" stop-color="#ffce83" stop-opacity=".28"/>
<stop offset=".33" stop-color="#ffce83" stop-opacity=".05"/><stop offset=".82" stop-color="#130b1c" stop-opacity=".28"/>
<stop offset="1" stop-color="#130b1c" stop-opacity=".7"/>
</linearGradient></defs>${bindings.join("")}</svg>`;

// Ambient details
const inkLines = [];
for (let i = 0; i < 18; i++) {
  const indent = (i % 5) * 6 + 6;
  const shade = ["#f99380", "#80e3da", "#89a4f2", "#dbafec", "#fbc981"][i % 5];
  inkLines.push(
    `<i style="margin-left:${indent}%;width:${18 + Math.random() * 44}%;background:linear-gradient(90deg,${shade} 28%,transparent 28% 34%,#e6e0fb 34% 60%,transparent 60% 65%,${shade} 65%)"></i>`,
  );
}
$("code").innerHTML = inkLines.join("").repeat(2);
for (const [left, top, width, angle] of [
  [39, 3, 2, 20],
  [39, 11, 1.7, 42],
  [41, 2, 1.9, 5],
  [51, 1, 1.8, -16],
  [57, 1, 2, 32],
  [83.1, 44.6, 1.45, 14],
  [82.2, 49, 2, -8],
  [83.6, 54, 2.2, -15],
  [83, 59, 1.8, 14],
  [84.3, 62.5, 2.2, -23],
  [8.6, 8.7, 1.9, 19],
  [8.2, 22, 2.4, 19],
  [9.5, 35, 1.6, -10],
  [85.1, 1.5, 2.2, -28],
]) {
  const leaf = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  leaf.innerHTML = '<use href="#leaf"/>';
  leaf.style.cssText =
    "left:" +
    left +
    "%;top:" +
    top +
    "%;width:" +
    width +
    "%;height:" +
    width * 2.5 +
    "%;rotate:" +
    angle +
    "deg;animation-delay:-" +
    Math.random() * 8 +
    "s;animation-duration:" +
    (2 + Math.random() * 2.5) +
    "s";
  $("foliage").append(leaf);
}
$("mug").onclick = () => say("mug", "<(• )___  quack!");
let catTimer,
  perch = 0;
const perches = [
  [65, 36],
  [7.2, 72],
  [39.1, 36],
  [81.4, 56.4],
  [69.8, 36],
];
function scheduleCat(ms) {
  clearTimeout(catTimer);
  catTimer = setTimeout(() => {
    if (active || document.hidden || reduced() || $("cat").matches(":focus-visible"))
      return scheduleCat(4500);
    const cat = $("cat");
    const i = (perch + 1 + Math.floor(Math.random() * (perches.length - 1))) % perches.length;
    function move() {
      perch = i;
      cat.style.left = perches[i][0] + "%";
      cat.style.top = perches[i][1] + "%";
      if (!reduced())
        cat.animate(
          [
            { transform: "translateY(24%) scale(.3)", opacity: 0 },
            { transform: "translateY(-8%) scale(1.03)", opacity: 1 },
            { transform: "none" },
          ],
          { duration: 420 },
        );
      scheduleCat(15000 + Math.random() * 18000);
    }
    cat.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(-7%)", opacity: 1 },
        { transform: "translateY(25%) scale(.4)", opacity: 0 },
      ],
      { duration: 320 },
    ).onfinish = move;
  }, ms);
}
scheduleCat(22000);

// Stroke history is saved locally, including eraser strokes. Mirror it on the desk.
const pad = $("drawing"),
  paper = document.querySelector("#notebook canvas");
const ctx = pad.getContext("2d"),
  mini = paper.getContext("2d");
const storageKey = "austin.sketch.v1";
let strokes = [],
  pen,
  stroke,
  pointer;
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) strokes = stored;
} catch {}
function renderSegment(line, from, to) {
  ctx.globalCompositeOperation = line.color ? "source-over" : "destination-out";
  ctx.lineWidth = line.color ? 5 : 38;
  ctx.lineCap = "round";
  ctx.strokeStyle = line.color || "#000";
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.lineTo(to[0] + 0.01, to[1]);
  ctx.stroke();
}
function mirror() {
  mini.clearRect(0, 0, paper.width, paper.height);
  mini.drawImage(pad, 0, 0);
}
function redraw() {
  ctx.clearRect(0, 0, pad.width, pad.height);
  for (const line of strokes)
    line.points.forEach((p, i) => renderSegment(line, line.points[i - 1] || p, p));
  mirror();
}
function persist() {
  mirror();
  try {
    localStorage.setItem(storageKey, JSON.stringify(strokes));
    $("saved").textContent = "Saved on this device.";
  } catch {
    $("saved").textContent = "Sketch available until this page closes.";
  }
}
const tools = [...document.querySelectorAll("[data-ink],#erase")];
for (const tool of tools) {
  if (tool.dataset.ink) tool.style.background = tool.dataset.ink;
  tool.onclick = () => {
    pen = tool.dataset.ink || null;
    tools.forEach((t) => t.setAttribute("aria-pressed", t === tool));
  };
}
tools[0].click();
redraw();
let cleared;
$("clear").onclick = () => {
  if (strokes.length) {
    cleared = strokes;
    strokes = [];
    redraw();
    persist();
  }
};
$("undo").onclick = () => {
  if (strokes.length) strokes.pop();
  else if (cleared) {
    strokes = cleared;
    cleared = null;
  }
  redraw();
  persist();
};
function point(e) {
  const r = pad.getBoundingClientRect();
  return [
    Math.round(((e.clientX - r.left) * pad.width) / r.width),
    Math.round(((e.clientY - r.top) * pad.height) / r.height),
  ];
}
pad.onpointerdown = (e) => {
  if (e.button !== 0 || stroke) return;
  pad.setPointerCapture(e.pointerId);
  pointer = e.pointerId;
  const p = point(e);
  stroke = { points: [p], color: pen };
  strokes.push(stroke);
  renderSegment(stroke, p, p);
};
pad.onpointermove = (e) => {
  if (!stroke || e.pointerId !== pointer) return;
  const p = point(e);
  renderSegment(stroke, stroke.points.at(-1), p);
  stroke.points.push(p);
};
pad.onlostpointercapture = (e) => {
  if (e.pointerId === pointer) {
    stroke = null;
    persist();
  }
};

// Cube stickers have an integer position and outward normal. A move rotates one layer.
const faces = {
  F: [[0, 0, 1], [1, 0, 0], [0, -1, 0], "rotateY(0deg)", "#368f59", "Front"],
  R: [[1, 0, 0], [0, 0, -1], [0, -1, 0], "rotateY(90deg)", "#e14228", "Right"],
  U: [[0, 1, 0], [1, 0, 0], [0, 0, 1], "rotateX(90deg)", "#fff2cb", "Up"],
  B: [[0, 0, -1], [-1, 0, 0], [0, -1, 0], "rotateY(180deg)", "#2864ac", "Back"],
  L: [[-1, 0, 0], [0, 0, 1], [0, -1, 0], "rotateY(-90deg)", "#ed822b", "Left"],
  D: [[0, -1, 0], [1, 0, 0], [0, 0, -1], "rotateX(-90deg)", "#ffce32", "Down"],
};
const dot = (v, w) => v.reduce((n, k, i) => n + k * w[i], 0);
function rotate(v, axis, dir) {
  return axis.map(
    (a, i) =>
      a * dot(v, axis) + dir * (axis[(i + 1) % 3] * v[(i + 2) % 3] - axis[(i + 2) % 3] * v[(i + 1) % 3]),
  );
}
const models = [...document.querySelectorAll(".model")];
let stickers = [],
  historyMoves = [];
function makeCube() {
  stickers = [];
  historyMoves = [];
  for (const model of models) model.replaceChildren();
  for (const [name, [normal, right, down, transform, color]] of Object.entries(faces)) {
    for (const model of models) {
      const side = document.createElement("div");
      side.className = "side";
      side.dataset.face = name;
      side.style.transform = transform + " translateZ(var(--depth))";
      side.innerHTML = "<i></i>".repeat(9);
      model.append(side);
    }
    for (let j = 0; j < 9; j++)
      stickers.push({
        normal,
        pos: normal.map((a, i) => a + ((j % 3) - 1) * right[i] + (Math.floor(j / 3) - 1) * down[i]),
        color,
      });
  }
}
function twist(name, dir, save = true) {
  const axis = faces[name][0];
  for (const s of stickers)
    if (dot(s.pos, axis) === 1) {
      s.pos = rotate(s.pos, axis, dir);
      s.normal = rotate(s.normal, axis, dir);
    }
  if (save) historyMoves.push([name, dir]);
}
function paintCube() {
  let solved = true;
  for (const [name, [axis, right, down]] of Object.entries(faces)) {
    const group = stickers.filter((s) => dot(s.normal, axis) === 1);
    if (!group.every((s) => s.color === group[0].color)) solved = false;
    for (const model of models) {
      const side = model.querySelector('[data-face="' + name + '"]');
      for (const s of group)
        side.children[4 + dot(s.pos, right) + 3 * dot(s.pos, down)].style.backgroundColor = s.color;
    }
  }
  $("count").textContent = solved
    ? "Solved!"
    : historyMoves.length + (historyMoves.length === 1 ? " move" : " moves");
  $("unturn").disabled = !historyMoves.length;
}
function playMove(name, dir) {
  twist(name, dir);
  paintCube();
  if (!reduced()) {
    const side = models[1].querySelector('[data-face="' + name + '"]');
    const turn = side.style.transform;
    side.animate(
      [{ transform: turn + " rotateZ(" + 90 * dir + "deg)" }, { transform: turn + " rotateZ(0deg)" }],
      { duration: 180 },
    );
  }
}
function scramble() {
  makeCube();
  for (let i = 0; i < 20; i++)
    twist(Object.keys(faces)[Math.floor(Math.random() * 6)], Math.random() < 0.5 ? -1 : 1, false);
  paintCube();
}
$("scramble").onclick = scramble;
$("solve").onclick = () => {
  makeCube();
  paintCube();
};
$("unturn").onclick = () => {
  const move = historyMoves.pop();
  if (move) {
    twist(move[0], -move[1], false);
    paintCube();
  }
};
for (const dir of [-1, 1])
  for (const name of Object.keys(faces)) {
    const button = document.createElement("button");
    button.textContent = name + (dir === 1 ? "′" : "");
    button.title = faces[name][5] + (dir === 1 ? " counterclockwise" : " clockwise");
    button.setAttribute("aria-label", button.title);
    button.onclick = () => playMove(name, dir);
    $("moves").append(button);
  }
let yaw = -34,
  pitch = -24,
  drag;
const table = document.querySelector(".turntable");
table.onpointerdown = (e) => {
  if (drag) return;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    yaw,
    pitch,
    face: e.target.closest(".side")?.dataset.face,
  };
  table.setPointerCapture(e.pointerId);
};
table.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 5) drag.face = null;
  yaw = drag.yaw + dx * 0.7;
  pitch = drag.pitch - dy * 0.7;
  models[1].style.transform = "rotateX(" + pitch + "deg) rotateY(" + yaw + "deg)";
};
table.onpointerup = (e) => {
  if (drag?.id === e.pointerId && drag.face) playMove(drag.face, -1);
  drag = null;
};
table.onpointercancel = () => (drag = null);
scramble();

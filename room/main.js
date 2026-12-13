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
  $("motion").setAttribute("aria-pressed", reduce);
  if (reduce) document.querySelectorAll(".petal").forEach((p) => p.remove());
}
setMotion(matchMedia("(prefers-reduced-motion: reduce)").matches);
$("motion").onclick = () => setMotion(!reduced());

// Keep the desk centered on smaller screens, with the rest of the room a swipe away.
function positionView() {
  view.scrollLeft = portrait.matches ? room.clientWidth * 0.55 - view.clientWidth / 2 : 0;
}
positionView();
window.addEventListener("resize", positionView);
view.addEventListener("scroll", () => {
  if (
    Math.abs(view.scrollLeft - (portrait.matches ? room.clientWidth * 0.55 - view.clientWidth / 2 : 0)) > 30
  ) {
    document.querySelector(".swipe").hidden = true;
  }
});
view.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.deltaX || view.scrollWidth <= view.clientWidth) return;
  view.scrollLeft += event.deltaY;
});

let active;
function openPanel(id) {
  active = id;
  const section = $(id);
  for (const page of dialog.querySelectorAll("section")) page.hidden = page !== section;
  $("panelTitle").textContent = section.dataset.heading;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("closePanel").focus({ preventScroll: true });
  if (id === "photos") showPhoto(0);
  if (id === "rally") resetVolley();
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
$("print").onclick = () => window.print();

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
$("music").onclick = $("radio").onclick = () => (audio.paused ? play() : audio.pause());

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
function pet(source) {
  const faces = ["=^･ω･^=", "にゃん ♡", "purrrrr…", "(－ω－) zzZ"];
  const face = document.body.classList.contains("rainy")
    ? "雨だね ☂"
    : !audio.paused
      ? "ฅ^•ﻌ•^ฅ  ♫"
      : faces[petCount++ % faces.length];
  say(source, face);
  const cat = document.querySelector("#kitty pre");
  cat.textContent = cat.textContent.replace("•ᴗ•", "^ᴗ^");
  setTimeout(() => {
    cat.textContent = cat.textContent.replace("^ᴗ^", "•ᴗ•");
  }, 1700);
}
$("cat").onclick = () => pet("cat");
$("kitty").onclick = () => pet("kitty");
let order = 0;
$("bowl").onclick = () => {
  const phrases = [
    "ラーメンを一つ  ·  One ramen",
    "味玉も  ·  An egg, too",
    "いただきます！  ·  Time to eat!",
    "ごちそうさま  ·  Thanks for the meal",
  ];
  say("bowl", phrases[order++ % phrases.length]);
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
  const move = p.animate(
    [
      { transform: "rotate(0deg)", opacity: 0 },
      {
        transform: "translate(" + drift * 0.5 + "px," + fall * 0.22 + "px) rotate(140deg)",
        opacity: 0.95,
        offset: 0.38,
      },
      { transform: "translate(" + drift + "px," + fall + "px) rotate(490deg)", opacity: 0 },
    ],
    time,
  );
  move.onfinish = () => p.remove();
}
$("flowers").onclick = () => {
  if (reduced()) return say("flowers", "✿  ✿  ✿");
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
setInterval(() => {
  if (document.hidden || reduced() || active || document.body.classList.contains("rainy")) return;
  petal(
    42 + Math.random() * 3,
    10 + Math.random() * 11,
    room.clientWidth * (0.05 + Math.random() * 0.15),
    room.clientHeight * 0.33,
    5200 + Math.random() * 3100,
  );
}, 1900);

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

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
// Tiny drawings for the open pages. Only the marked details blink.
const sketches = {
  work: [
    String.raw`    /\_/\
   (`,
    "o.o",
    String.raw`)
 ___/   \___
   "     "`,
  ],
  projects: [
    String.raw`  _________
 | > `,
    "_",
    String.raw`     |
 |_________|
   _|___|_`,
  ],
  photos: [
    String.raw`   ___     `,
    "*",
    String.raw`
 _/___\___
|   (O)  o|
|_________|`,
  ],
  library: [
    String.raw`  ___    `,
    "z",
    String.raw`
 /__/|__
|==|/__/|
|__|__|/`,
  ],
};
const byId = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Chicago",
});
function localTime() {
  document.querySelector("time").textContent = clock.format(new Date());
}
localTime();
setInterval(localTime, 15000);
for (const [name, author] of books) {
  const item = document.createElement("li");
  item.innerHTML =
    '<div class="top"><span class="org">' + name + '</span><span class="when">' + author + "</span></div>";
  byId("books").append(item);
}
const slides = [...byId("film").children];
let slide = 0;
function showPhoto(step) {
  slide = (slide + step + slides.length) % slides.length;
  slides.forEach((img, i) => {
    img.hidden = slide !== i;
    if (!img.hidden && !img.src) img.src = img.dataset.src;
  });
  document.querySelector("#paging span").textContent =
    slide + 1 + " / " + slides.length + " · " + slides[slide].alt;
}
byId("back").onclick = () => showPhoto(-1);
byId("forward").onclick = () => showPhoto(1);
let startX;
byId("film").ontouchstart = (e) => (startX = e.touches[0].clientX);
byId("film").ontouchend = (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 40) showPhoto(-Math.sign(dx));
};
document.querySelectorAll("[data-open]").forEach(
  (b) =>
    (b.onclick = () => {
      const section = byId(b.dataset.open);
      dialog.querySelectorAll("section").forEach((s) => (s.hidden = s !== section));
      byId("panelTitle").textContent = section.dataset.heading;
      const [start, detail, end] = sketches[section.id];
      const spark = document.createElement("span");
      spark.textContent = detail;
      byId("sketch").replaceChildren(start, spark, end);
      if (section.id === "photos") showPhoto(0);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      byId("closePanel").focus();
    }),
);
byId("closePanel").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
const track = document.querySelector("audio");
track.volume = 0.45;
byId("sound").onclick = async () => {
  if (track.paused) await track.play();
  else track.pause();
  byId("sound").setAttribute("aria-pressed", !track.paused);
  byId("sound").querySelector("span").textContent = track.paused ? "Sound off" : "Sound on";
};

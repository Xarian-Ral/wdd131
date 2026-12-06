const MUSIC_TRACKS = ["sfx/Shadowlord's Castle.mp3", "sfx/Emil-Sacrifice.mp3", "sfx/Song of The Ancients.mp3"];
const TOGGLE_SFX = "sfx/toggle.mp3";
const MUSIC_VOLUME = 0.4;

const book = document.querySelector("#book");
const leaves = [...book.querySelectorAll(".leaf")];
const prevBtn = document.querySelector("#prev");
const nextBtn = document.querySelector("#next");
const indicator = document.querySelector("#indicator");
const musicBtn = document.querySelector("#music-toggle");
const skipBtn = document.querySelector("#track-skip");

let current = 0;

leaves.forEach((leaf, i) => {
  leaf.style.zIndex = leaves.length - i;
});

function render() {
  leaves.forEach((leaf, i) => {
    leaf.classList.toggle("flipped", i < current);
    leaf.setAttribute("aria-hidden", i === current ? "false" : "true");
  });
  indicator.textContent = `Entry ${current + 1} of ${leaves.length}`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === leaves.length - 1;
}

function goTo(index) {
  current = Math.max(0, Math.min(leaves.length - 1, index));
  render();
}

const next = () => goTo(current + 1);
const prev = () => goTo(current - 1);

nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") next();
  if (event.key === "ArrowLeft") prev();
});

let touchStartX = null;
book.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
book.addEventListener("touchend", (e) => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  touchStartX = null;
});

const firstImg = leaves[0].querySelector("img");
function setRatio() {
  if (firstImg.naturalWidth) {
    const ratio = firstImg.naturalWidth / firstImg.naturalHeight;
    document.documentElement.style.setProperty("--ratio", ratio.toFixed(4));
  }
}
if (firstImg.complete) setRatio();
else firstImg.addEventListener("load", setRatio);

const sfx = new Audio(TOGGLE_SFX);
const music = new Audio();
music.volume = MUSIC_VOLUME;

let trackIndex = 0;
let wantsMusic = true;

function loadTrack(index) {
  trackIndex = (index + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
  music.src = MUSIC_TRACKS[trackIndex];
  const name = MUSIC_TRACKS[trackIndex].split("/").pop().replace(/\.[^.]+$/, "");
  skipBtn.title = `Next track (now: ${name})`;
}
loadTrack(0);

music.addEventListener("ended", () => {
  loadTrack(trackIndex + 1);
  if (wantsMusic) music.play().catch(() => {});
});

function syncMusicButton() {
  musicBtn.setAttribute("aria-pressed", String(!music.paused));
}
music.addEventListener("play", syncMusicButton);
music.addEventListener("pause", syncMusicButton);

function startMusic() {
  if (wantsMusic) music.play().catch(() => {});
}

function playSfx() {
  sfx.currentTime = 0;
  sfx.play().catch(() => {});
}

musicBtn.addEventListener("click", () => {
  playSfx();
  if (music.paused) {
    wantsMusic = true;
    music.play().catch(() => {});
  } else {
    wantsMusic = false;
    music.pause();
  }
});

skipBtn.addEventListener("click", () => {
  playSfx();
  wantsMusic = true;
  loadTrack(trackIndex + 1);
  music.play().catch(() => {});
});

startMusic();
function firstInteraction(event) {
  if (event.target.closest && event.target.closest(".music-controls")) return;
  startMusic();
}
document.addEventListener("click", firstInteraction, { once: true });
document.addEventListener("keydown", firstInteraction, { once: true });

render();
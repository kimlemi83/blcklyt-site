// 1. Dark / Light Mode Toggle
const themeToggle = document.getElementById("theme-toggle");
const rootEl = document.documentElement;

function applyTheme(theme) {
  rootEl.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  localStorage.setItem("blcklyt-theme", theme);
}

const savedTheme = localStorage.getItem("blcklyt-theme") || "dark";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// 2. Linktree URL (update once in one place)
const LINKTREE_URL = "https://linktr.ee/yourblcklytlink";
["hero-linktree", "listen-more-btn", "footer-linktree"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.href = LINKTREE_URL;
});

// 3. Apple-Style 30-Second Preview Music Player
const PREVIEW_LIMIT = 30;
const tracks = [
  { title: "Track 1", artist: "BLCKLYT", file: "audio/track1.mp3", cover: "logo/blcklyt-logo.png" },
  { title: "Track 2", artist: "BLCKLYT", file: "audio/track2.mp3", cover: "logo/blcklyt-logo.png" }
];

const audio = new Audio();
audio.preload = "metadata";
let currentIndex = -1;

const trackListEl = document.getElementById("track-list");
const npTitle = document.getElementById("np-title");
const npArtist = document.getElementById("np-artist");
const npCover = document.getElementById("np-cover");
const npCurrent = document.getElementById("np-current");
const progressFill = document.getElementById("progress-fill");
const playPauseBtn = document.getElementById("play-pause-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

function formatSec(sec) {
  const s = Math.floor(sec);
  return `0:${s < 10 ? "0" : ""}${s}`;
}

function renderTrackList() {
  trackListEl.innerHTML = "";
  tracks.forEach((track, idx) => {
    const li = document.createElement("li");
    li.className = "track-row" + (idx === currentIndex ? " active" : "");
    li.innerHTML = `<span>${idx + 1}. ${track.title}</span><span>0:30</span>`;
    li.addEventListener("click", () => loadAndPlay(idx));
    trackListEl.appendChild(li);
  });
}

function loadAndPlay(idx) {
  if (idx < 0 || idx >= tracks.length) return;
  currentIndex = idx;
  const track = tracks[idx];
  audio.src = track.file;
  audio.currentTime = 0;
  npTitle.textContent = track.title;
  npArtist.textContent = track.artist;
  npCover.src = track.cover;
  playPauseBtn.disabled = false;
  audio.play().catch(() => {});
  playPauseBtn.textContent = "Pause";
  renderTrackList();
}

playPauseBtn.addEventListener("click", () => {
  if (currentIndex === -1 && tracks.length > 0) {
    loadAndPlay(0);
    return;
  }
  if (audio.paused) {
    if (audio.currentTime >= PREVIEW_LIMIT) audio.currentTime = 0;
    audio.play().catch(() => {});
    playPauseBtn.textContent = "Pause";
  } else {
    audio.pause();
    playPauseBtn.textContent = "Play";
  }
});

prevBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  const prevIdx = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
  loadAndPlay(prevIdx);
});

nextBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  const nextIdx = (currentIndex + 1) % tracks.length;
  loadAndPlay(nextIdx);
});

audio.addEventListener("timeupdate", () => {
  const clamped = Math.min(audio.currentTime, PREVIEW_LIMIT);
  npCurrent.textContent = formatSec(clamped);
  progressFill.style.width = `${(clamped / PREVIEW_LIMIT) * 100}%`;

  if (audio.currentTime >= PREVIEW_LIMIT) {
    audio.pause();
    audio.currentTime = 0;
    playPauseBtn.textContent = "Play";
  }
});

renderTrackList();

// 4. Gallery Tab Switcher
const tabBtns = document.querySelectorAll(".tab-btn");
const photosGrid = document.getElementById("photos-grid");
const videosGrid = document.getElementById("videos-grid");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const isPhotos = btn.dataset.tab === "photos";
    photosGrid.classList.toggle("hidden", !isPhotos);
    videosGrid.classList.toggle("hidden", isPhotos);
  });
});

// 5. Media Download Deterrence (context menu & drag block on media/page)
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest(".protected-media, .media-card, .apple-player")) {
    e.preventDefault();
  }
});

// 6. Formspree Async Feedback
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const actionUrl = contactForm.getAttribute("action");
  if (!actionUrl || actionUrl.includes("YOUR_FORM_ID")) {
    formStatus.textContent = "Add your Formspree form ID in index.html so messages send to your email.";
    return;
  }
  formStatus.textContent = "Sending...";
  try {
    const res = await fetch(actionUrl, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });
    if (res.ok) {
      formStatus.textContent = "Sent! Your message has been delivered.";
      contactForm.reset();
    } else {
      formStatus.textContent = "Could not send right now. Please try again.";
    }
  } catch {
    formStatus.textContent = "Network error. Please try again.";
  }
});
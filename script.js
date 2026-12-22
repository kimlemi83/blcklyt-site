// 1. Linktree URL (update once in one place)
const LINKTREE_URL = "https://linktr.ee/BLCKLYT";
["hero-linktree", "listen-more-btn", "footer-linktree"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.href = LINKTREE_URL;
});

// 2. Preview Music Player (Per-Track Play Buttons + Auto-Advance & Loop)
const PREVIEW_LIMIT = 60;
const tracks = [
  {
    title: "Emiliana (Rah's Al Ghul & BLCKLYT)",
    artist: "Rah's Al Ghul & BLCKLYT",
    file: "audio/Emiliana%20-%20Rah%27s%20Al%20Ghul%20%26%20BLCKLYT.mp3",
    cover: "logo/BLCKLYT%20LOGO.png"
  },
  {
    title: "Lost Soul (Rah's Al Ghul & BLCKLYT)",
    artist: "Rah's Al Ghul & BLCKLYT",
    file: "audio/Lost%20Soul%20-%20Rah%27s%20Al%20Ghul%20%26%20BLCKLYT.mp3",
    cover: "logo/BLCKLYT%20LOGO.png"
  },
  {
    title: "How Many (Rah's Al Ghul & BLCKLYT)",
    artist: "Rah's Al Ghul & BLCKLYT",
    file: "audio/How%20Many%20-%20Rah%27s%20Al%20Ghul%20%26%20BLCKLYT.mpeg",
    cover: "images/HOW%20MANY%20-%20COVER%20ART.jpg"
  },
  {
    title: "Trajectory (Rah's Al Ghul, BLCKLYT, Kavali King)",
    artist: "Rah's Al Ghul, BLCKLYT, Kavali King",
    file: "audio/TRAJECTORY%20-%20Rah%27s%20Al%20Ghul%2C%20BLCKLYT%20%26%20Kavali%20King.mp3",
    cover: "images/TRAJECTORY%20-%20COVER%20ART%203.png"
  }
];

const audio = new Audio();
audio.preload = "metadata";
let currentIndex = 0;

const trackListEl = document.getElementById("track-list");
const npTitle = document.getElementById("np-title");
const npArtist = document.getElementById("np-artist");
const npCover = document.getElementById("np-cover");
const npCurrent = document.getElementById("np-current");
const progressFill = document.getElementById("progress-fill");
const playPauseBtn = document.getElementById("play-pause-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

function pauseAllVideos(exceptVideo = null) {
  document.querySelectorAll("video").forEach((video) => {
    if (video !== exceptVideo && !video.paused) {
      video.pause();
    }
  });
}

function pauseAudioPreview() {
  if (!audio.paused) {
    audio.pause();
    syncPlayerUI();
  }
}

function formatSec(sec) {
  const s = Math.min(Math.floor(sec), PREVIEW_LIMIT);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
}

function syncPlayerUI() {
  const track = tracks[currentIndex] || tracks[0];
  if (track) {
    if (npTitle) npTitle.textContent = track.title;
    if (npArtist) npArtist.textContent = track.artist;
    if (npCover) npCover.src = track.cover;
  }
  const isPlaying = !audio.paused;
  if (playPauseBtn) {
    playPauseBtn.disabled = tracks.length === 0;
    playPauseBtn.textContent = isPlaying ? "❚❚" : "▶";
    playPauseBtn.setAttribute("aria-label", isPlaying ? "Pause preview" : "Play preview");
  }

  if (trackListEl) {
    trackListEl.querySelectorAll(".track-row").forEach((row, idx) => {
      const isCurrent = idx === currentIndex;
      row.classList.toggle("active", isCurrent);
      const btn = row.querySelector(".row-play-btn");
      if (btn) {
        const rowPlaying = isCurrent && isPlaying;
        btn.textContent = rowPlaying ? "❚❚" : "▶";
        btn.setAttribute("aria-label", `${rowPlaying ? "Pause" : "Play"} ${tracks[idx].title}`);
      }
    });
  }
}

function renderTrackList() {
  if (!trackListEl) return;
  trackListEl.innerHTML = "";
  tracks.forEach((track, idx) => {
    const li = document.createElement("li");
    li.className = "track-row" + (idx === currentIndex ? " active" : "");

    const info = document.createElement("div");
    info.className = "track-info";
    info.innerHTML = `<span class="track-title">${idx + 1}. ${track.title}</span>`;

    const actions = document.createElement("div");
    actions.className = "track-actions";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "row-play-btn";
    playBtn.textContent = "▶";
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (currentIndex === idx && !audio.paused) {
        audio.pause();
        syncPlayerUI();
      } else {
        loadAndPlay(idx, currentIndex === idx ? audio.currentTime : 0);
      }
    });

    actions.appendChild(playBtn);
    li.appendChild(info);
    li.appendChild(actions);
    li.addEventListener("click", () => loadAndPlay(idx, 0));
    trackListEl.appendChild(li);
  });
  syncPlayerUI();
}

function loadAndPlay(idx, startAt = 0) {
  if (idx < 0 || idx >= tracks.length) return;
  pauseAllVideos();
  const track = tracks[idx];
  const isSameTrack = currentIndex === idx && audio.src.endsWith(track.file);
  currentIndex = idx;

  if (!isSameTrack) {
    audio.src = track.file;
  }
  audio.currentTime = Math.min(startAt, PREVIEW_LIMIT - 0.25);
  if (npCurrent) npCurrent.textContent = formatSec(audio.currentTime);
  if (progressFill) progressFill.style.width = `${(Math.min(audio.currentTime, PREVIEW_LIMIT) / PREVIEW_LIMIT) * 100}%`;
  syncPlayerUI();

  audio.play().then(() => {
    syncPlayerUI();
  }).catch(() => {
    syncPlayerUI();
  });
}

function advanceToNextTrack(autoplay = true) {
  if (!tracks.length) return;
  const nextIdx = (currentIndex + 1) % tracks.length;
  if (autoplay) {
    loadAndPlay(nextIdx, 0);
  } else {
    currentIndex = nextIdx;
    audio.src = tracks[nextIdx].file;
    audio.currentTime = 0;
    if (npCurrent) npCurrent.textContent = "0:00";
    if (progressFill) progressFill.style.width = "0%";
    syncPlayerUI();
  }
}

playPauseBtn?.addEventListener("click", () => {
  if (!tracks.length) return;
  if (audio.paused) {
    const resumeTime = audio.currentTime >= PREVIEW_LIMIT ? 0 : audio.currentTime;
    loadAndPlay(currentIndex, resumeTime);
  } else {
    audio.pause();
    syncPlayerUI();
  }
});

prevBtn?.addEventListener("click", () => {
  if (!tracks.length) return;
  const prevIdx = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
  loadAndPlay(prevIdx, 0);
});

nextBtn?.addEventListener("click", () => {
  advanceToNextTrack(true);
});

audio.addEventListener("play", syncPlayerUI);
audio.addEventListener("pause", syncPlayerUI);
audio.addEventListener("ended", () => advanceToNextTrack(true));

audio.addEventListener("timeupdate", () => {
  const clamped = Math.min(audio.currentTime, PREVIEW_LIMIT);
  if (npCurrent) npCurrent.textContent = formatSec(clamped);
  if (progressFill) progressFill.style.width = `${(clamped / PREVIEW_LIMIT) * 100}%`;

  if (audio.currentTime >= PREVIEW_LIMIT) {
    audio.pause();
    advanceToNextTrack(true);
  }
});

renderTrackList();

// 3. Gallery Section Media (Photos from gallery/photos, Videos with 1-minute preview cap)
const VIDEO_MAX_SECONDS = 60;
const GALLERY_MEDIA = {
  photos: [
    { file: "VERT 2.png", caption: "VERT 2" },
    { file: "Sun'Smokk - Budo League (2026).jpeg", caption: "Sun'Smokk - Budo League (2026)" },
    { file: "Zynti - Budo League (2026).jpeg", caption: "Zynti - Budo League (2026)" },
    { file: "OUTSIDE INTERFERENCE - COVER ART 3 (TRACKLIST).png", caption: "OUTSIDE INTERFERENCE - COVER ART 3 (TRACKLIST)" },
    { file: "OUTSIDE-INTERFERENCE---TSHIRT-DESSIGN.png", caption: "OUTSIDE INTERFERENCE - TSHIRT DESIGN" }
  ],
  videos: [
    {
      src: "videos/Hiphop%20Awards%20recap.mp4",
      caption: "Hiphop Awards recap"
    },
    {
      src: "gallery/videos/OUTSIDE%20INTERFERENCE%20-%20STUDIO%20SESSION%20(1)_.mp4",
      caption: "OUTSIDE INTERFERENCE - STUDIO SESSION"
    },
    {
      src: "gallery/videos/TO%20THE%20GRAVE%20TO%20THE%20GRAVE%20-%20STUDIO%20SESSION.mp4",
      caption: "TO THE GRAVE - STUDIO SESSION"
    },
    {
      src: "gallery/videos/TRAJECTORY%20-%20VISUALIZER.mp4.mp4",
      caption: "TRAJECTORY - VISUALIZER"
    }
  ]
};

const photosTrackEl = document.getElementById("gallery-photos-track");
const videosTrackEl = document.getElementById("gallery-videos-track");

function enforceOneMinuteLimit(videoEl) {
  videoEl.addEventListener("play", () => {
    pauseAudioPreview();
    pauseAllVideos(videoEl);
  });
  videoEl.addEventListener("timeupdate", () => {
    if (videoEl.currentTime >= VIDEO_MAX_SECONDS) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  });
  videoEl.addEventListener("seeking", () => {
    if (videoEl.currentTime > VIDEO_MAX_SECONDS) {
      videoEl.currentTime = VIDEO_MAX_SECONDS;
    }
  });
}

function buildGalleryTracks() {
  if (photosTrackEl) {
    photosTrackEl.innerHTML = GALLERY_MEDIA.photos
      .map((item) => {
        const src = `gallery/photos/${encodeURIComponent(item.file)}`;
        return `
          <div class="media-card">
            <img
              src="${src}"
              alt="${item.caption}"
              class="protected-media"
              draggable="false"
            />
          </div>
        `;
      })
      .join("");
  }

  if (videosTrackEl) {
    videosTrackEl.innerHTML = GALLERY_MEDIA.videos
      .map((item) => `
        <div class="media-card">
          <video
            controls
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            playsinline
            preload="metadata"
            class="protected-media"
          >
            <source src="${item.src}" type="video/mp4" />
          </video>
        </div>
      `)
      .join("");

    videosTrackEl.querySelectorAll("video").forEach(enforceOneMinuteLimit);
  }
}

buildGalleryTracks();

// 4. Infinite Smooth Auto-Scroll Carousels (Gallery Only; Pause on Hover / Focus)
const carouselControllers = [];

function initGalleryCarousels() {
  document.querySelectorAll("#gallery [data-carousel]").forEach((viewport) => {
    const track = viewport.querySelector(".carousel-track");
    if (!track) return;

    const originals = Array.from(track.children);
    if (originals.length < 2) return;

    originals.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("video").forEach((v) => {
        v.muted = true;
        enforceOneMinuteLimit(v);
      });
      track.appendChild(clone);
    });

    const state = {
      viewport,
      track,
      offset: 0,
      paused: false,
      speed: 28
    };

    viewport.addEventListener("pointerenter", () => { state.paused = true; });
    viewport.addEventListener("pointerleave", () => { state.paused = false; });
    viewport.addEventListener("focusin", () => { state.paused = true; });
    viewport.addEventListener("focusout", () => { state.paused = false; });

    carouselControllers.push(state);
  });

  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    carouselControllers.forEach((state) => {
      if (state.paused || state.viewport.classList.contains("hidden")) return;
      const halfWidth = state.track.scrollWidth / 2;
      if (halfWidth <= 0) return;

      state.offset += state.speed * dt;
      if (state.offset >= halfWidth) {
        state.offset -= halfWidth;
      }
      state.track.style.transform = `translate3d(-${state.offset}px, 0, 0)`;
    });

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

initGalleryCarousels();

// 5. Gallery Tab Switcher
const tabBtns = document.querySelectorAll(".tab-btn");
const photosGrid = document.getElementById("photos-grid");
const videosGrid = document.getElementById("videos-grid");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const isPhotos = btn.dataset.tab === "photos";
    photosGrid?.classList.toggle("hidden", !isPhotos);
    videosGrid?.classList.toggle("hidden", isPhotos);
  });
});

// 6. Media Download Deterrence
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest(".protected-media, .media-card, .apple-player")) {
    e.preventDefault();
  }
});

// 7. Footer Phone Links (Open Dialer on Mobile, Copy on Desktop/Tablet)
const phoneStatusEl = document.getElementById("phone-copy-status");
const isMobileDevice = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

document.querySelectorAll(".phone-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    const phoneText = link.dataset.phone || link.textContent.trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(phoneText).catch(() => {});
    }
    if (!isMobileDevice) {
      e.preventDefault();
      if (phoneStatusEl) phoneStatusEl.textContent = `Copied ${phoneText}`;
    } else if (phoneStatusEl) {
      phoneStatusEl.textContent = `Opening dialer for ${phoneText}`;
    }
  });
});

// 8. Live Google Sheets Tracking (Every Click + Inbox Form) + Formspree Email
const SHEETS_WEBHOOK_URL = "PASTE_YOUR_APPS_SCRIPT_EXEC_URL_HERE";

function logToSheet(payload) {
  if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.includes("PASTE_YOUR_APPS_SCRIPT")) return;
  const body = JSON.stringify({
    ...payload,
    pageUrl: window.location.href,
    userAgent: navigator.userAgent
  });

  if (navigator.sendBeacon) {
    navigator.sendBeacon(SHEETS_WEBHOOK_URL, new Blob([body], { type: "text/plain;charset=utf-8" }));
  } else {
    fetch(SHEETS_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body
    }).catch(() => {});
  }
}

logToSheet({
  recordType: "event",
  eventType: "page_view",
  target: document.title,
  section: "page",
  details: "Site opened"
});

document.addEventListener("click", (e) => {
  const el = e.target.closest("a, button, .track-row, .media-card");
  if (!el) return;

  const section =
    el.closest("section, header, footer")?.id ||
    el.closest("section, header, footer")?.tagName?.toLowerCase() ||
    "page";
  const target =
    el.dataset?.caption ||
    el.getAttribute("aria-label") ||
    el.textContent?.trim()?.slice(0, 60) ||
    el.tagName;
  const details = el.href || el.dataset?.src || el.dataset?.tab || "";

  logToSheet({
    recordType: "event",
    eventType: el.tagName === "A" ? "link_click" : "interaction",
    target,
    section,
    details
  });
});

audio.addEventListener("play", () => {
  const t = tracks[currentIndex];
  logToSheet({
    recordType: "event",
    eventType: "audio_play",
    target: t ? t.title : "Unknown Track",
    section: "music",
    details: `Started at ${Math.floor(audio.currentTime)}s`
  });
});

const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const actionUrl = contactForm.getAttribute("action");
  const fd = new FormData(contactForm);

  const subjectVal = fd.get("subject") || "General Inquiry";
  const emailVal = fd.get("email") || "";
  const countryVal = fd.get("country") || "";
  const messageVal = fd.get("message") || "";

  fd.set("_subject", `[BLCKLYT] ${subjectVal} — ${countryVal || emailVal}`);

  logToSheet({
    recordType: "contact",
    subject: subjectVal,
    email: emailVal,
    country: countryVal,
    message: messageVal
  });

  if (!actionUrl || actionUrl.includes("YOUR_FORM_ID")) {
    if (formStatus) formStatus.textContent = "Add your Formspree form ID in index.html.";
    return;
  }
  if (formStatus) formStatus.textContent = "Sending...";
  try {
    const res = await fetch(actionUrl, {
      method: "POST",
      body: fd,
      headers: { Accept: "application/json" }
    });
    if (res.ok) {
      if (formStatus) formStatus.textContent = "Sent! Your message has been delivered.";
      contactForm.reset();
    } else {
      if (formStatus) formStatus.textContent = "Could not send right now. Please try again.";
    }
  } catch {
    if (formStatus) formStatus.textContent = "Network error. Please try again.";
  }
});

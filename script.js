// 1. Linktree URL (update once in one place)
const LINKTREE_URL = "https://linktr.ee/BLCKLYT";
["hero-linktree", "listen-more-btn", "footer-linktree"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.href = LINKTREE_URL;
});

// 2. 1-Minute Preview Music Player (Per-Track Play Buttons + Auto-Advance & Loop)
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
    npTitle.textContent = track.title;
    npArtist.textContent = track.artist;
    npCover.src = track.cover;
  }
  const isPlaying = !audio.paused;
  playPauseBtn.disabled = tracks.length === 0;
  playPauseBtn.textContent = isPlaying ? "❚❚" : "▶";
  playPauseBtn.setAttribute("aria-label", isPlaying ? "Pause preview" : "Play preview");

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

function renderTrackList() {
  trackListEl.innerHTML = "";
  tracks.forEach((track, idx) => {
    const li = document.createElement("li");
    li.className = "track-row" + (idx === currentIndex ? " active" : "");

    const info = document.createElement("div");
    info.className = "track-info";
    info.innerHTML = `
      <span class="track-title">${idx + 1}. ${track.title}</span>
      <span class="track-duration">1:00 preview</span>
    `;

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
  npCurrent.textContent = formatSec(audio.currentTime);
  progressFill.style.width = `${(Math.min(audio.currentTime, PREVIEW_LIMIT) / PREVIEW_LIMIT) * 100}%`;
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
    npCurrent.textContent = "0:00";
    progressFill.style.width = "0%";
    syncPlayerUI();
  }
}

playPauseBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  if (audio.paused) {
    const resumeTime = audio.currentTime >= PREVIEW_LIMIT ? 0 : audio.currentTime;
    loadAndPlay(currentIndex, resumeTime);
  } else {
    audio.pause();
    syncPlayerUI();
  }
});

prevBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  const prevIdx = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
  loadAndPlay(prevIdx, 0);
});

nextBtn.addEventListener("click", () => {
  advanceToNextTrack(true);
});

audio.addEventListener("play", syncPlayerUI);
audio.addEventListener("pause", syncPlayerUI);
audio.addEventListener("ended", () => advanceToNextTrack(true));

audio.addEventListener("timeupdate", () => {
  const clamped = Math.min(audio.currentTime, PREVIEW_LIMIT);
  npCurrent.textContent = formatSec(clamped);
  progressFill.style.width = `${(clamped / PREVIEW_LIMIT) * 100}%`;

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
      caption: "Hiphop Awards recap (1:00 Preview)"
    },
    {
      src: "gallery/videos/OUTSIDE%20INTERFERENCE%20-%20STUDIO%20SESSION%20(1)_.mp4",
      caption: "OUTSIDE INTERFERENCE - STUDIO SESSION (1:00 Preview)"
    },
    {
      src: "gallery/videos/TO%20THE%20GRAVE%20TO%20THE%20GRAVE%20-%20STUDIO%20SESSION.mp4",
      caption: "TO THE GRAVE - STUDIO SESSION (1:00 Preview)"
    },
    {
      src: "gallery/videos/TRAJECTORY%20-%20VISUALIZER.mp4.mp4",
      caption: "TRAJECTORY - VISUALIZER (1:00 Preview)"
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
  photosTrackEl.innerHTML = GALLERY_MEDIA.photos
    .map((item) => {
      const src = `gallery/photos/${encodeURIComponent(item.file)}`;
      return `
        <div class="media-card">
          <img
            src="${src}"
            alt="${item.caption}"
            class="protected-media lightbox-trigger"
            data-type="image"
            data-src="${src}"
            data-caption="${item.caption}"
            draggable="false"
          />
        </div>
      `;
    })
    .join("");

  videosTrackEl.innerHTML = GALLERY_MEDIA.videos
    .map((item) => `
      <div class="media-card">
        <video
          controls
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          playsinline
          preload="metadata"
          class="protected-media lightbox-trigger"
          data-type="video"
          data-src="${item.src}"
          data-caption="${item.caption}"
        >
          <source src="${item.src}" type="video/mp4" />
        </video>
      </div>
    `)
    .join("");

  videosTrackEl.querySelectorAll("video").forEach(enforceOneMinuteLimit);
}

buildGalleryTracks();

// 4. Infinite Smooth Auto-Scroll Carousels (Gallery Only; Pause on Hover / Focus / Lightbox)
let lightboxOpen = false;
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

    viewport.addEventListener("pointerenter", () => {
      state.paused = true;
    });
    viewport.addEventListener("pointerleave", () => {
      state.paused = false;
    });
    viewport.addEventListener("focusin", () => {
      state.paused = true;
    });
    viewport.addEventListener("focusout", () => {
      state.paused = false;
    });

    carouselControllers.push(state);
  });

  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    carouselControllers.forEach((state) => {
      if (lightboxOpen || state.paused || state.viewport.classList.contains("hidden")) return;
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
    photosGrid.classList.toggle("hidden", !isPhotos);
    videosGrid.classList.toggle("hidden", isPhotos);
  });
});

// 6. Expanded Lightbox (Gallery Only: Arrows, Keyboard, Swipe, Outside Click, Green X)
const lightbox = document.getElementById("lightbox");
const lightboxStage = document.getElementById("lightbox-stage");
const lightboxWrap = document.getElementById("lightbox-media-wrap");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");

function getUniqueMediaItems() {
  const seen = new Set();
  const items = [];
  document.querySelectorAll("#gallery .lightbox-trigger").forEach((el) => {
    if (el.closest('[aria-hidden="true"]')) return;
    const src = el.dataset.src || el.getAttribute("src");
    const type = el.dataset.type || (el.tagName === "VIDEO" ? "video" : "image");
    const caption = el.dataset.caption || el.getAttribute("alt") || "BLCKLYT Media";
    const key = `${type}:${src}`;
    if (!src || seen.has(key)) return;
    seen.add(key);
    items.push({ type, src, caption });
  });
  return items;
}

let mediaItems = getUniqueMediaItems();
let activeMediaIndex = 0;

function renderLightboxItem() {
  mediaItems = getUniqueMediaItems();
  if (!mediaItems.length) return;
  activeMediaIndex = ((activeMediaIndex % mediaItems.length) + mediaItems.length) % mediaItems.length;
  const item = mediaItems[activeMediaIndex];

  lightboxWrap.innerHTML = "";
  if (item.type === "video") {
    const video = document.createElement("video");
    video.src = item.src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("controlsList", "nodownload noplaybackrate");
    video.disablePictureInPicture = true;
    enforceOneMinuteLimit(video);
    lightboxWrap.appendChild(video);
  } else {
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption;
    img.draggable = false;
    lightboxWrap.appendChild(img);
  }

  lightboxCaption.textContent = `${item.caption} (${activeMediaIndex + 1} / ${mediaItems.length})`;
}

function openLightboxBySrc(src, type) {
  mediaItems = getUniqueMediaItems();
  const found = mediaItems.findIndex((m) => m.src === src && (!type || m.type === type));
  activeMediaIndex = found >= 0 ? found : 0;
  lightboxOpen = true;
  document.body.classList.add("lightbox-open");
  lightbox.classList.remove("hidden");
  renderLightboxItem();
}

function closeLightbox() {
  const activeVideo = lightboxWrap.querySelector("video");
  if (activeVideo) activeVideo.pause();
  lightboxOpen = false;
  document.body.classList.remove("lightbox-open");
  lightbox.classList.add("hidden");
  lightboxWrap.innerHTML = "";
}

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("#gallery .lightbox-trigger");
  if (!trigger) return;
  if (trigger.tagName === "VIDEO") {
    e.preventDefault();
  }
  const src = trigger.dataset.src || trigger.getAttribute("src");
  const type = trigger.dataset.type || (trigger.tagName === "VIDEO" ? "video" : "image");
  openLightboxBySrc(src, type);
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

lightboxPrev.addEventListener("click", (e) => {
  e.stopPropagation();
  activeMediaIndex -= 1;
  renderLightboxItem();
});

lightboxNext.addEventListener("click", (e) => {
  e.stopPropagation();
  activeMediaIndex += 1;
  renderLightboxItem();
});

document.addEventListener("keydown", (e) => {
  if (!lightboxOpen) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") {
    activeMediaIndex -= 1;
    renderLightboxItem();
  }
  if (e.key === "ArrowRight") {
    activeMediaIndex += 1;
    renderLightboxItem();
  }
});

// Touch Swipe Support on Smart Devices
let touchStartX = 0;
let touchStartY = 0;

lightboxStage.addEventListener("touchstart", (e) => {
  if (!e.touches.length) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

lightboxStage.addEventListener("touchend", (e) => {
  if (!e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) activeMediaIndex += 1;
    else activeMediaIndex -= 1;
    renderLightboxItem();
  }
}, { passive: true });

// 7. Media Download Deterrence
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest(".protected-media, .media-card, .apple-player, .lightbox")) {
    e.preventDefault();
  }
});

// 8. Footer Phone Links (Open Dialer on Mobile, Copy on Desktop/Tablet)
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
      if (phoneStatusEl) {
        phoneStatusEl.textContent = `Copied ${phoneText}`;
      }
    } else if (phoneStatusEl) {
      phoneStatusEl.textContent = `Opening dialer for ${phoneText}`;
    }
  });
});

// 9. Formspree Async Feedback
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const actionUrl = contactForm.getAttribute("action");
  if (!actionUrl || actionUrl.includes("YOUR_FORM_ID")) {
    formStatus.textContent = "Add your Formspree form ID in index.html so messages send to blcklyt.music@gmail.com.";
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
      formStatus.textContent = "Sent! Your message has been delivered to blcklyt.music@gmail.com.";
      contactForm.reset();
    } else {
      formStatus.textContent = "Could not send right now. Please try again.";
    }
  } catch {
    formStatus.textContent = "Network error. Please try again.";
  }
});
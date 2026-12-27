/* RotNot Public Static Frontend — 100% credential-free, YouTube-streamed, localStorage mastery */

const STORAGE_KEY = "rotnot.mastery.v1";

const ICONS = {
  soundOn: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
  check: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  checkSm: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  help: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  arrowUp: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
  arrowDown: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  arrowRight: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  external: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  expand: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  compress: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  play: `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
};

const IS_TOUCH_DEVICE =
  typeof window !== "undefined" &&
  (window.matchMedia?.("(pointer: coarse)")?.matches || navigator.maxTouchPoints > 0);

const state = {
  catalog: null,
  mastery: loadMastery(),
  activeDomainId: "all",
  activePaperId: null,
  activeReels: [],
  activeIndex: 0,
  includePrereqs: true,
  // Mobile browsers block unmuted autoplay on first scroll; start muted on touch devices
  muted: IS_TOUCH_DEVICE,
  fullscreen: false,
  pendingNoteReel: null,
  observer: null,
  ytPlayers: new Map(),
};

let ytApiPromise = null;
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

const els = {
  directoryView: document.getElementById("directory-view"),
  playerView: document.getElementById("player-view"),
  domainTabs: document.getElementById("domain-tabs"),
  directoryTitle: document.getElementById("directory-title"),
  directorySub: document.getElementById("directory-sub"),
  papersGrid: document.getElementById("papers-grid"),
  globalStats: document.getElementById("global-stats"),
  playlistLinkBtn: document.getElementById("playlist-link-btn"),
  backBtn: document.getElementById("back-btn"),
  playerPaperTitle: document.getElementById("player-paper-title"),
  playerPaperSub: document.getElementById("player-paper-sub"),
  prereqToggle: document.getElementById("prereq-toggle"),
  fullscreenBtn: document.getElementById("fullscreen-btn"),
  muteBtn: document.getElementById("mute-btn"),
  reelsFeed: document.getElementById("reels-feed"),
  stepperRail: document.getElementById("stepper-rail"),
  graphModal: document.getElementById("graph-modal"),
  graphList: document.getElementById("graph-list"),
  openGraphBtn: document.getElementById("open-graph-btn"),
  closeGraphBtn: document.getElementById("close-graph-btn"),
  graphModalBackdrop: document.getElementById("graph-modal-backdrop"),
  noteModal: document.getElementById("note-modal"),
  noteInput: document.getElementById("note-input"),
  closeNoteBtn: document.getElementById("close-note-btn"),
  cancelNoteBtn: document.getElementById("cancel-note-btn"),
  submitNoteBtn: document.getElementById("submit-note-btn"),
  noteModalBackdrop: document.getElementById("note-modal-backdrop"),
  toast: document.getElementById("toast"),
};

function loadMastery() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveMastery() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.mastery));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function conceptStatus(conceptId) {
  return state.mastery[conceptId]?.status || "unseen";
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2400);
}

function tierLabel(tier) {
  return { L1: "L1 • Intuition", L2: "L2 • Mechanics", L3: "L3 • Research" }[tier] || tier;
}

function sourceLinkLabel(paper) {
  try {
    const host = new URL(paper.url).hostname.replace(/^www\./, "");
    const noun = paper.type === "paper" ? "Read paper" : "Read source";
    return `${noun} · ${host}`;
  } catch {
    return "Open source";
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function ensureCatalog() {
  if (state.catalog) return state.catalog;
  const res = await fetch("./data/catalog.json");
  if (!res.ok) throw new Error(`Failed to load catalog.json (HTTP ${res.status})`);
  state.catalog = await res.json();
  return state.catalog;
}

/* ---------- View 1: Research Paper Directory ---------- */
async function renderDirectory() {
  const catalog = await ensureCatalog();
  const allPapers = catalog.papers || [];
  const domains = catalog.domains || [];
  const nodes = catalog.graph?.nodes || [];
  const playlist = catalog.playlist || {};

  // Render dynamic domain tabs driven strictly by data/domains/*.json
  if (els.domainTabs) {
    const activeDomains = domains.filter((d) =>
      allPapers.some((p) => (p.domain_ids || []).includes(d.id))
    );
    if (activeDomains.length > 1) {
      els.domainTabs.classList.remove("hidden");
      const tabs = [
        { id: "all", name: "All Tracks", count: allPapers.length },
        ...activeDomains.map((d) => ({
          id: d.id,
          name: d.name,
          count: allPapers.filter((p) => (p.domain_ids || []).includes(d.id)).length,
        })),
      ];
      els.domainTabs.innerHTML = tabs
        .map(
          (t) => `
          <button class="domain-tab ${state.activeDomainId === t.id ? "active" : ""}" data-domain-id="${escapeHtml(t.id)}" type="button">
            <span>${escapeHtml(t.name)}</span>
            <span class="domain-tab-count">${t.count}</span>
          </button>`
        )
        .join("");
      els.domainTabs.querySelectorAll(".domain-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.activeDomainId = btn.getAttribute("data-domain-id") || "all";
          renderDirectory();
        });
      });
    } else {
      els.domainTabs.classList.add("hidden");
      state.activeDomainId = "all";
    }
  }

  const activeDomain = domains.find((d) => d.id === state.activeDomainId);
  if (els.directoryTitle && els.directorySub) {
    if (activeDomain) {
      els.directoryTitle.textContent = activeDomain.name;
      els.directorySub.textContent = activeDomain.description;
    } else {
      els.directoryTitle.textContent = "Learning Library";
      els.directorySub.textContent =
        "Pick any research paper or interview track below to launch its vertical reels ramp—from intuition to mechanics and code.";
    }
  }

  const papers =
    state.activeDomainId === "all"
      ? allPapers
      : allPapers.filter((p) => (p.domain_ids || []).includes(state.activeDomainId));

  if (playlist.youtube_playlist_url) {
    els.playlistLinkBtn.href = playlist.youtube_playlist_url;
    els.playlistLinkBtn.innerHTML = `<span>${escapeHtml(playlist.youtube_playlist_name || "YouTube Playlist")}</span>${ICONS.external}`;
    els.playlistLinkBtn.classList.remove("hidden");
  }

  const understoodNodes = nodes.filter((n) => {
    const st = conceptStatus(n.id);
    return st === "understood" || st === "mastered";
  }).length;
  els.globalStats.textContent = `${understoodNodes} / ${nodes.length} Concepts Understood`;

  if (papers.length === 0) {
    els.papersGrid.innerHTML = `<p style="color: var(--muted)">No published papers yet.</p>`;
    return;
  }

  els.papersGrid.innerHTML = papers
    .map((paper) => {
      const reels = paper.reels_with_prereqs || [];
      const seenConcepts = [];
      const conceptSet = new Set();
      for (const r of reels) {
        if (!conceptSet.has(r.concept_id)) {
          conceptSet.add(r.concept_id);
          seenConcepts.push({ id: r.concept_id, title: r.concept_title });
        }
      }
      const understoodCount = seenConcepts.filter((c) => {
        const st = conceptStatus(c.id);
        return st === "understood" || st === "mastered";
      }).length;
      const pct = seenConcepts.length > 0 ? Math.round((understoodCount / seenConcepts.length) * 100) : 0;

      const authorsShort =
        paper.authors.length > 3
          ? `${paper.authors.slice(0, 3).join(", ")} et al.`
          : paper.authors.join(", ");

      const pillsHtml = seenConcepts
        .map((c, idx) => {
          const st = conceptStatus(c.id);
          const arrow = idx < seenConcepts.length - 1 ? `<span class="ramp-arrow">→</span>` : "";
          return `<span class="ramp-pill ${escapeHtml(st)}">${escapeHtml(c.title)}</span>${arrow}`;
        })
        .join("");

      return `
        <article class="paper-card" data-paper-id="${escapeHtml(paper.id)}">
          <div class="paper-card-top">
            <span class="paper-badge">${escapeHtml(paper.citation_short)}</span>
            <a class="paper-link" href="${escapeHtml(paper.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="display:inline-flex;align-items:center;gap:4px;">
              <span>${escapeHtml(sourceLinkLabel(paper))}</span>${ICONS.external}
            </a>
          </div>
          <h3 class="paper-title">${escapeHtml(paper.title)}</h3>
          <div class="paper-authors">${escapeHtml(authorsShort)}</div>
          <p class="paper-abstract">${escapeHtml(paper.abstract)}</p>
          <div class="ramp-pills">${pillsHtml}</div>
          <div class="progress-row">
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%"></div>
            </div>
            <span class="progress-label">${understoodCount}/${seenConcepts.length} understood</span>
          </div>
          <div class="paper-card-footer">
            <span style="font-size: 13px; color: var(--muted)">${reels.length} sequential reels</span>
            <span class="btn btn-primary btn-sm"><span>Watch Reels</span>${ICONS.arrowRight}</span>
          </div>
        </article>
      `;
    })
    .join("");

  els.papersGrid.querySelectorAll(".paper-card").forEach((card) => {
    card.addEventListener("click", () => {
      const pid = card.getAttribute("data-paper-id");
      if (pid) openPaper(pid);
    });
  });
}

/* ---------- View 2: Vertical Scrollable YouTube Reels Player ---------- */
function destroyYtPlayers() {
  for (const entry of state.ytPlayers.values()) {
    try {
      entry.player?.destroy?.();
    } catch {
      // Ignore destroy errors
    }
  }
  state.ytPlayers.clear();
}

function pauseAllVideos() {
  for (const entry of state.ytPlayers.values()) {
    if (entry.ready) {
      try {
        entry.player.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }
}

function syncUnmutePills() {
  els.reelsFeed.querySelectorAll(".unmute-pill").forEach((pill) => {
    pill.classList.toggle("hidden", !state.muted);
  });
  els.reelsFeed.querySelectorAll('[data-action="fs-mute"]').forEach((btn) => {
    btn.innerHTML = state.muted ? ICONS.soundOff : ICONS.soundOn;
    btn.setAttribute("aria-label", state.muted ? "Unmute" : "Mute");
  });
}

function setFullscreen(enabled) {
  state.fullscreen = Boolean(enabled);
  els.playerView.classList.toggle("is-fullscreen", state.fullscreen);
  if (els.fullscreenBtn) {
    els.fullscreenBtn.innerHTML = state.fullscreen
      ? `${ICONS.compress}<span>Exit</span>`
      : `${ICONS.expand}<span>Full</span>`;
  }
  if (state.fullscreen) {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      els.playerView.requestFullscreen?.().catch(() => {
        // iOS Safari falls back gracefully to CSS fixed 100dvh fullscreen
      });
    }
  } else if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {});
  }
  // Keep current reel aligned cleanly after layout viewport changes
  requestAnimationFrame(() => {
    const slide = els.reelsFeed.querySelector(`.reel-slide[data-index="${state.activeIndex}"]`);
    if (slide) slide.scrollIntoView({ behavior: "instant", block: "start" });
  });
}

function updateMuteButton() {
  els.muteBtn.innerHTML = state.muted
    ? `${ICONS.soundOff}<span>Muted</span>`
    : `${ICONS.soundOn}<span>Sound On</span>`;
  syncUnmutePills();
  const activeEntry = state.ytPlayers.get(state.activeIndex);
  if (activeEntry && activeEntry.ready) {
    try {
      if (state.muted) {
        activeEntry.player.mute();
      } else {
        activeEntry.player.unMute();
        activeEntry.player.playVideo();
      }
    } catch {
      // Ignore
    }
  }
}

function renderStepper() {
  const header = `<div class="stepper-title">Learning Arc</div>`;
  const rows = state.activeReels
    .map((r, idx) => {
      const st = conceptStatus(r.concept_id);
      const isActive = idx === state.activeIndex;
      const dotSymbol =
        st === "understood" || st === "mastered"
          ? ICONS.checkSm
          : st === "need_more"
          ? "!"
          : String(idx + 1);
      return `
        <button class="stepper-item ${isActive ? "active" : ""}" data-step-idx="${idx}" type="button">
          <span class="step-dot ${escapeHtml(st)}">${dotSymbol}</span>
          <div class="step-info">
            <div class="step-name">${escapeHtml(r.concept_title)}</div>
            <div class="step-tier">${escapeHtml(tierLabel(r.tier))}</div>
          </div>
        </button>
      `;
    })
    .join("");
  els.stepperRail.innerHTML = header + rows;
  els.stepperRail.querySelectorAll(".stepper-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      scrollToReel(Number(btn.getAttribute("data-step-idx")));
    });
  });
}

function scrollToReel(idx) {
  const clamped = Math.max(0, Math.min(state.activeReels.length - 1, idx));
  const slide = els.reelsFeed.querySelector(`.reel-slide[data-index="${clamped}"]`);
  if (slide) slide.scrollIntoView({ behavior: "smooth", block: "start" });
}

function playEntry(entry) {
  if (!entry || !entry.ready) return;
  try {
    // Always start muted first so mobile Safari/Chrome never block first-scroll autoplay
    entry.player.mute();
    entry.player.playVideo();
    if (!state.muted) {
      entry.player.unMute();
    }
  } catch {
    // Ignore
  }
}

function mountYouTubePlayer(idx, videoId) {
  if (state.ytPlayers.has(idx)) return;
  const targetId = `yt-player-${idx}`;
  if (!document.getElementById(targetId)) return;

  const entry = { player: null, ready: false };
  state.ytPlayers.set(idx, entry);

  loadYouTubeApi().then((YT) => {
    if (state.ytPlayers.get(idx) !== entry) return;
    entry.player = new YT.Player(targetId, {
      videoId,
      width: "100%",
      height: "100%",
      playerVars: {
        autoplay: idx === state.activeIndex ? 1 : 0,
        mute: 1,
        playsinline: 1,
        fs: 0,
        rel: 0,
        modestbranding: 1,
        cc_load_policy: 0,
        iv_load_policy: 3,
        loop: 1,
        playlist: videoId,
      },
      events: {
        onReady: () => {
          entry.ready = true;
          const iframe = entry.player.getIframe?.();
          if (iframe) iframe.classList.add("reel-iframe");
          if (idx === state.activeIndex) {
            playEntry(entry);
          } else {
            entry.player.pauseVideo();
          }
        },
      },
    });
  });
}

function activateReel(idx) {
  state.activeIndex = idx;
  renderStepper();
  els.reelsFeed.querySelectorAll('[data-role="pause-badge"]').forEach((b) => b.classList.remove("visible"));

  // Mount active reel + prefetch the next reel so scrolling feels instantaneous
  const activeReel = state.activeReels[idx];
  if (activeReel?.youtube_id) mountYouTubePlayer(idx, activeReel.youtube_id);
  const nextReel = state.activeReels[idx + 1];
  if (nextReel?.youtube_id) mountYouTubePlayer(idx + 1, nextReel.youtube_id);

  for (const [i, entry] of state.ytPlayers.entries()) {
    if (!entry.ready) continue;
    if (i === idx) {
      playEntry(entry);
    } else {
      try {
        entry.player.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }
}

function recordLocalFeedback(reel, action, note = null) {
  const prev = state.mastery[reel.concept_id] || { notes: [] };
  const notes = Array.isArray(prev.notes) ? [...prev.notes] : [];
  if (note) notes.push(note);
  state.mastery[reel.concept_id] = {
    status: action,
    reel_id: reel.reel_id,
    notes,
    updated_at: new Date().toISOString(),
  };
  saveMastery();

  const slide = els.reelsFeed.querySelector(`.reel-slide[data-reel-id="${reel.reel_id}"]`);
  if (slide) {
    slide.querySelector('[data-action="understood"]')?.classList.toggle("active", action === "understood");
    slide.querySelector('[data-action="need_more"]')?.classList.toggle("active", action === "need_more");
    slide.querySelector('[data-action="fs-understood"]')?.classList.toggle("active-green", action === "understood");
    slide.querySelector('[data-action="fs-need_more"]')?.classList.toggle("active-amber", action === "need_more");
  }
  renderStepper();
  showToast(
    action === "understood"
      ? "Marked Understood — saved in your browser"
      : "Flagged as Need More — saved locally"
  );
}

async function openPaper(sourceId, pushHash = true) {
  const catalog = await ensureCatalog();
  const paper = (catalog.papers || []).find((p) => p.id === sourceId);
  if (!paper) {
    showDirectory(true);
    return;
  }

  state.activePaperId = sourceId;
  if (pushHash) window.location.hash = `#/paper/${encodeURIComponent(sourceId)}`;

  els.directoryView.classList.add("hidden");
  els.playerView.classList.remove("hidden");

  const rawReels = state.includePrereqs ? paper.reels_with_prereqs : paper.reels_paper_only;
  state.activeReels = (rawReels || []).filter((r) => Boolean(r.youtube_id));
  state.activeIndex = 0;

  els.playerPaperTitle.textContent = paper.title;
  els.playerPaperSub.textContent = `${paper.citation_short} · ${state.activeReels.length} reels`;

  if (state.activeReels.length === 0) {
    els.reelsFeed.innerHTML = `<div class="reel-slide"><p style="color: var(--muted)">No published YouTube Shorts for this paper yet.</p></div>`;
    renderStepper();
    return;
  }

  destroyYtPlayers();
  updateMuteButton();

  const total = state.activeReels.length;
  els.reelsFeed.innerHTML = state.activeReels
    .map((r, idx) => {
      const st = conceptStatus(r.concept_id);
      const isUnderstood = st === "understood" || st === "mastered";
      const isNeedMore = st === "need_more";
      const creditsHtml = (r.credits || [])
        .map(
          (c) =>
            `<a class="credit-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;"><span>${escapeHtml(c.display_text)}</span>${ICONS.external}</a>`
        )
        .join("");

      return `
        <section class="reel-slide" data-index="${idx}" data-reel-id="${escapeHtml(r.reel_id)}">
          <div class="reel-video-frame">
            <div id="yt-player-${idx}" class="reel-iframe"></div>
            <div class="reel-touch-shield" data-action="touch-shield" aria-label="Swipe to scroll reels or tap to play/pause"></div>
            <div class="video-pause-badge" data-role="pause-badge">
              <div class="video-pause-circle">${ICONS.play}</div>
            </div>
            <button class="fs-corner-btn" data-action="enter-fs" type="button" aria-label="Full screen">
              ${ICONS.expand}
            </button>
            <button class="unmute-pill ${state.muted ? "" : "hidden"}" data-action="unmute" type="button">
              ${ICONS.soundOff}<span>Tap for sound</span>
            </button>
          </div>

          <div class="fs-overlay">
            <div class="fs-top-bar">
              <button class="fs-exit-btn" data-action="exit-fs" type="button" aria-label="Exit full screen">
                ${ICONS.compress}<span>Exit</span>
              </button>
              <span class="fs-part-pill">Part ${idx + 1} / ${total}</span>
            </div>
            <div class="fs-right-rail">
              <button class="fs-fab" data-action="fs-mute" type="button" aria-label="Toggle sound">
                ${state.muted ? ICONS.soundOff : ICONS.soundOn}
              </button>
              <button class="fs-fab ${isUnderstood ? "active-green" : ""}" data-action="fs-understood" type="button" aria-label="Mark understood">
                ${ICONS.check}
              </button>
              <button class="fs-fab ${isNeedMore ? "active-amber" : ""}" data-action="fs-need_more" type="button" aria-label="Flag need more">
                ${ICONS.help}
              </button>
              <div class="fs-fab-divider"></div>
              <button class="fs-fab" data-nav="fs-prev" type="button" aria-label="Previous reel" ${idx === 0 ? "disabled" : ""}>
                ${ICONS.arrowUp}
              </button>
              <button class="fs-fab" data-nav="fs-next" type="button" aria-label="Next reel" ${idx === total - 1 ? "disabled" : ""}>
                ${ICONS.arrowDown}
              </button>
            </div>
            <div class="fs-bottom-meta">
              <div class="fs-bottom-title">${escapeHtml(r.concept_title)}</div>
            </div>
          </div>

          <div class="reel-side-panel">
            <div class="reel-part-row">
              <span class="part-counter">Part ${idx + 1} / ${total}</span>
              <span class="tier-badge">${escapeHtml(tierLabel(r.tier))}</span>
            </div>
            <h2 class="reel-title">${escapeHtml(r.concept_title)}</h2>
            <p class="reel-desc">${escapeHtml(r.one_liner)}</p>

            <div class="feedback-actions">
              <button
                class="btn btn-green ${isUnderstood ? "active" : ""}"
                data-action="understood"
                type="button"
              >
                ${ICONS.check}<span>Understood</span>
              </button>
              <button
                class="btn btn-amber ${isNeedMore ? "active" : ""}"
                data-action="need_more"
                type="button"
              >
                ${ICONS.help}<span>Need More</span>
              </button>
            </div>

            <div class="credit-box">
              <span class="credit-label">Source Credit</span>
              ${creditsHtml}
              <a class="credit-link" href="${escapeHtml(r.youtube_url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;">
                <span>Open on YouTube</span>${ICONS.external}
              </a>
            </div>

            <div class="mobile-credit-row">
              <a class="credit-link" href="${escapeHtml(paper.url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:4px;">
                <span>${escapeHtml(paper.citation_short)}</span>${ICONS.external}
              </a>
              <a class="credit-link" href="${escapeHtml(r.youtube_url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
                <span>YouTube</span>${ICONS.external}
              </a>
            </div>
          </div>

          <div class="reel-rail-nav" aria-label="Reel navigation">
            <button class="icon-nav-btn" data-nav="prev" type="button" aria-label="Previous reel" ${idx === 0 ? "disabled" : ""}>
              ${ICONS.arrowUp}
            </button>
            <button class="icon-nav-btn" data-nav="next" type="button" aria-label="Next reel" ${idx === total - 1 ? "disabled" : ""}>
              ${ICONS.arrowDown}
            </button>
          </div>
        </section>
      `;
    })
    .join("");

  els.reelsFeed.querySelectorAll(".reel-slide").forEach((slide, idx) => {
    const reel = state.activeReels[idx];
    const pauseBadge = slide.querySelector('[data-role="pause-badge"]');
    const togglePlayOrUnmute = () => {
      const entry = state.ytPlayers.get(idx);
      if (state.muted && IS_TOUCH_DEVICE) {
        state.muted = false;
        updateMuteButton();
        pauseBadge?.classList.remove("visible");
        return;
      }
      if (!entry || !entry.ready) return;
      try {
        const playerState = entry.player.getPlayerState?.();
        if (playerState === 1) {
          entry.player.pauseVideo();
          pauseBadge?.classList.add("visible");
        } else {
          entry.player.playVideo();
          pauseBadge?.classList.remove("visible");
        }
      } catch {
        // Ignore
      }
    };

    // Transparent gesture shield over the YouTube iframe:
    // - Vertical swipe passes straight through (touch-action: pan-y) so scrolling works in normal & full-screen!
    // - Clean tap toggles play/pause (or unmutes on first touch).
    const shield = slide.querySelector('[data-action="touch-shield"]');
    if (shield) {
      let touchStartY = 0;
      let touchStartX = 0;
      let touchMoved = false;
      shield.addEventListener(
        "touchstart",
        (e) => {
          const t = e.touches[0];
          if (!t) return;
          touchStartY = t.clientY;
          touchStartX = t.clientX;
          touchMoved = false;
        },
        { passive: true }
      );
      shield.addEventListener(
        "touchmove",
        (e) => {
          const t = e.touches[0];
          if (!t) return;
          if (Math.abs(t.clientY - touchStartY) > 10 || Math.abs(t.clientX - touchStartX) > 10) {
            touchMoved = true;
          }
        },
        { passive: true }
      );
      shield.addEventListener(
        "touchend",
        (e) => {
          if (touchMoved) {
            const t = e.changedTouches[0];
            if (t) {
              const dy = touchStartY - t.clientY;
              if (Math.abs(dy) > 48) {
                scrollToReel(dy > 0 ? idx + 1 : idx - 1);
              }
            }
            return;
          }
          e.preventDefault();
          togglePlayOrUnmute();
        },
        { passive: false }
      );
      shield.addEventListener("click", () => {
        if (!IS_TOUCH_DEVICE) togglePlayOrUnmute();
      });
    }

    slide.querySelector('[data-action="unmute"]')?.addEventListener("click", () => {
      state.muted = false;
      updateMuteButton();
    });
    slide.querySelector('[data-action="enter-fs"]')?.addEventListener("click", () => setFullscreen(true));
    slide.querySelector('[data-action="exit-fs"]')?.addEventListener("click", () => setFullscreen(false));
    slide.querySelector('[data-action="fs-mute"]')?.addEventListener("click", () => {
      state.muted = !state.muted;
      updateMuteButton();
    });
    const markUnderstood = () => recordLocalFeedback(reel, "understood");
    const openNeedMore = () => {
      if (state.fullscreen) setFullscreen(false);
      state.pendingNoteReel = reel;
      els.noteInput.value = "";
      els.noteModal.classList.remove("hidden");
      els.noteInput.focus();
    };
    slide.querySelector('[data-action="understood"]').addEventListener("click", markUnderstood);
    slide.querySelector('[data-action="need_more"]').addEventListener("click", openNeedMore);
    slide.querySelector('[data-action="fs-understood"]')?.addEventListener("click", markUnderstood);
    slide.querySelector('[data-action="fs-need_more"]')?.addEventListener("click", openNeedMore);
    slide.querySelector('[data-nav="prev"]').addEventListener("click", () => scrollToReel(state.activeIndex - 1));
    slide.querySelector('[data-nav="next"]').addEventListener("click", () => scrollToReel(state.activeIndex + 1));
    slide.querySelector('[data-nav="fs-prev"]')?.addEventListener("click", () => scrollToReel(state.activeIndex - 1));
    slide.querySelector('[data-nav="fs-next"]')?.addEventListener("click", () => scrollToReel(state.activeIndex + 1));
  });

  if (state.observer) state.observer.disconnect();
  state.observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          activateReel(Number(entry.target.getAttribute("data-index")));
        }
      }
    },
    { root: els.reelsFeed, threshold: 0.6 }
  );
  els.reelsFeed.querySelectorAll(".reel-slide").forEach((s) => state.observer.observe(s));

  renderStepper();
  activateReel(0);
  els.reelsFeed.focus();
}

function showDirectory(pushHash = true) {
  if (state.fullscreen) setFullscreen(false);
  pauseAllVideos();
  destroyYtPlayers();
  if (state.observer) state.observer.disconnect();
  state.activePaperId = null;
  if (pushHash) window.location.hash = "#/";
  els.playerView.classList.add("hidden");
  els.directoryView.classList.remove("hidden");
  renderDirectory().catch((err) => showToast(err.message));
}

async function openGraphModal() {
  const catalog = await ensureCatalog();
  els.graphModal.classList.remove("hidden");
  const g = catalog.graph || { nodes: [], edges: [] };
  const prereqMap = {};
  for (const e of g.edges || []) {
    (prereqMap[e.to] ||= []).push(e.from);
  }
  els.graphList.innerHTML = (g.nodes || [])
    .map((n) => {
      const reqs = (prereqMap[n.id] || []).join(", ") || "Foundation (no prerequisites)";
      const tiers = Object.keys(n.tiers || {}).join(", ") || "No reels";
      const st = conceptStatus(n.id);
      return `
        <div class="graph-node-row">
          <div>
            <div class="graph-node-title">${escapeHtml(n.title)}</div>
            <div class="graph-node-sub">Prereqs: ${escapeHtml(reqs)} · Tiers: ${escapeHtml(tiers)}</div>
          </div>
          <span class="ramp-pill ${escapeHtml(st)}">${escapeHtml(st)}</span>
        </div>
      `;
    })
    .join("");
}

els.backBtn.addEventListener("click", () => showDirectory(true));
els.fullscreenBtn?.addEventListener("click", () => setFullscreen(!state.fullscreen));
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && state.fullscreen) {
    setFullscreen(false);
  }
});
els.muteBtn.addEventListener("click", () => {
  state.muted = !state.muted;
  updateMuteButton();
});
els.prereqToggle.addEventListener("change", () => {
  state.includePrereqs = els.prereqToggle.checked;
  if (state.activePaperId) openPaper(state.activePaperId, false);
});

els.openGraphBtn.addEventListener("click", () => openGraphModal());
els.closeGraphBtn.addEventListener("click", () => els.graphModal.classList.add("hidden"));
els.graphModalBackdrop.addEventListener("click", () => els.graphModal.classList.add("hidden"));

function closeNoteModal() {
  els.noteModal.classList.add("hidden");
  state.pendingNoteReel = null;
}
els.closeNoteBtn.addEventListener("click", closeNoteModal);
els.cancelNoteBtn.addEventListener("click", closeNoteModal);
els.noteModalBackdrop.addEventListener("click", closeNoteModal);
els.submitNoteBtn.addEventListener("click", () => {
  const reel = state.pendingNoteReel;
  const note = els.noteInput.value.trim() || null;
  closeNoteModal();
  if (reel) recordLocalFeedback(reel, "need_more", note);
});

window.addEventListener("keydown", (e) => {
  if (!els.noteModal.classList.contains("hidden")) return;
  if (els.playerView.classList.contains("hidden")) return;
  if (e.key === "ArrowDown" || e.key === "j") {
    e.preventDefault();
    scrollToReel(state.activeIndex + 1);
  } else if (e.key === "ArrowUp" || e.key === "k") {
    e.preventDefault();
    scrollToReel(state.activeIndex - 1);
  } else if (e.key === "m" || e.key === "M") {
    state.muted = !state.muted;
    updateMuteButton();
  } else if (e.key === "u" || e.key === "U") {
    const r = state.activeReels[state.activeIndex];
    if (r) recordLocalFeedback(r, "understood");
  } else if (e.key === "f" || e.key === "F") {
    setFullscreen(!state.fullscreen);
  } else if (e.key === "Escape") {
    if (state.fullscreen) {
      setFullscreen(false);
    } else {
      showDirectory(true);
    }
  }
});

function handleRoute() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/paper\/(.+)$/);
  if (match) {
    openPaper(decodeURIComponent(match[1]), false);
  } else {
    showDirectory(false);
  }
}

window.addEventListener("hashchange", handleRoute);
handleRoute();

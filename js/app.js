import { DISCIPLINES, ABOUT_PORTAL_CARD } from './data.js?v=3.3';
import { WorkshopScene } from './scene.js?v=3.3';
import { PROFILE_CONFIG } from '../src/config/profileConfig.js?v=3.1';
import { hologramAudio } from '../src/utils/hologramAudio.js?v=3.2';
import { TRANSLATIONS, SUPPORTED_LANGS } from '../src/i18n/translations.js?v=3.1';

// DOM Elements
const canvas = document.getElementById('webgl-stage');
const preloader = document.getElementById('preloader');
const preloaderLoader = document.getElementById('preloader-loader');
const preloaderBar = document.getElementById('preloader-bar');
const preloaderFill = document.getElementById('preloader-fill');
const preloaderLabel = document.getElementById('preloader-label');
const bootActions = document.getElementById('boot-actions');
const bootSilentToggle = document.getElementById('boot-silent-toggle');

const cursorReticle = document.getElementById('cursor-reticle');
const hudCoords = document.getElementById('hud-coords');
const brandHomeBtn = document.getElementById('brand-home-btn');
const hudDateTime = document.getElementById('hud-datetime');

// Audio HUD Elements
const audioHud = document.getElementById('audio-hud');
const audioMasterBtn = document.getElementById('audio-master-btn');
const audioMasterLabel = document.getElementById('audio-master-label');
const audioMusicBtn = document.getElementById('audio-music-btn');
const audioSfxBtn = document.getElementById('audio-sfx-btn');

// Hover Pill
const hoverPill = document.getElementById('frame-hover-pill');
const hoverPillCode = document.getElementById('hover-pill-code');
const hoverPillTitle = document.getElementById('hover-pill-title');
const hoverPillHint = document.getElementById('hover-pill-hint');

// Decoupled Workbench Station & Wall-Projected Monitor
const inspector = document.getElementById('inspector-drawer');
const inspectorClose = document.getElementById('inspector-close');
const inspectorCloseMobile = document.getElementById('inspector-close-mobile');
const inspectorCode = document.getElementById('inspector-code');
const inspectorTitle = document.getElementById('inspector-title');
const inspectorSubtitle = document.getElementById('inspector-subtitle');
const inspectorSummary = document.getElementById('inspector-summary');
const inspectorTags = document.getElementById('inspector-tags');
const inspectorSpecs = document.getElementById('inspector-specs');
const inspectorList = document.getElementById('inspector-list');
const inspectorReferences = document.getElementById('inspector-references');
const inspectorPrev = document.getElementById('inspector-prev');
const inspectorNext = document.getElementById('inspector-next');
const wbMediaImg = document.getElementById('wb-media-img');
const wbStatusBadge = document.getElementById('wb-status-badge');
const wbPills = document.querySelectorAll('.wb-pill[data-wb-target]');
const wbDots = document.querySelectorAll('.wb-dot[data-wb-dot]');

// 2-Click Video Modal (iframe created dynamically on click)
const videoModal = document.getElementById('video-modal');
const videoModalBackdrop = document.getElementById('video-modal-backdrop');
const videoModalClose = document.getElementById('video-modal-close');
const videoModalTag = document.getElementById('video-modal-tag');
const videoModalFrame = document.getElementById('video-modal-frame');

// System Deck & V2 Carousel Console Bar
const enterBtn = document.getElementById('cta-enter');
const scrollCue = document.getElementById('scroll-cue');
const systemDeck = document.getElementById('system-deck');
const deckGrid = document.getElementById('deck-grid');
const deckBackBtn = document.getElementById('deck-back-btn');
const deckUplinkBtn = document.getElementById('deck-uplink-btn');

const carouselBar = document.getElementById('carousel-console-bar');
const carouselPrevBtn = document.getElementById('carousel-prev-btn');
const carouselNextBtn = document.getElementById('carousel-next-btn');
const carouselCounter = document.getElementById('carousel-counter');
const carouselArcFill = document.getElementById('carousel-arc-fill');
const carouselActiveNum = document.getElementById('carousel-active-num');
const carouselSpecsBtn = document.getElementById('carousel-specs-btn');
const carouselUplinkBtn = document.getElementById('carousel-uplink-btn');
const carouselCloseBtn = document.getElementById('carousel-close-btn');

// MOD-05 // ABOUT ME
const uplinkStage = document.getElementById('uplink-stage');
const uplinkLinkedin = document.getElementById('uplink-linkedin');
const uplinkXing = document.getElementById('uplink-xing');
const uplinkHitLinkedin = document.getElementById('uplink-hit-linkedin');
const uplinkHitXing = document.getElementById('uplink-hit-xing');
const uplinkPrevBtn = document.getElementById('uplink-prev-btn');
const uplinkHomeBtn = document.getElementById('uplink-home-btn');

// Invisible native touch hitboxes projected over the 3D Boot Flags (iOS Safari bulletproof!)
const bootHitboxes = {
  de: document.getElementById('boot-hit-de'),
  en: document.getElementById('boot-hit-en'),
  pt: document.getElementById('boot-hit-pt')
};
const uplinkHitboxes = {
  linkedin: uplinkHitLinkedin,
  xing: uplinkHitXing
};

// Menu Overlay
const menuBtn = document.getElementById('menu-btn');
const menuOverlay = document.getElementById('menu-overlay');
const menuClose = document.getElementById('menu-close');

// Legal Modal (Impressum & Datenschutz)
const legalModal = document.getElementById('legal-modal');
const legalModalBackdrop = document.getElementById('legal-modal-backdrop');
const legalModalClose = document.getElementById('legal-modal-close');
const legalModalTag = document.getElementById('legal-modal-tag');
const legalModalTitle = document.getElementById('legal-modal-title');
const legalModalBody = document.getElementById('legal-modal-body');

let currentDisciplineIndex = -1;
let isInspectorDrawerOpen = false;
let activeLegalType = null;
let isDeckOpen = false;
let isUplinkOpen = false;
let isBootReady = false;
let hasLaunched = false;
let bootWithAudio = true;
let wheelLock = false;
let activeScrambleCancels = [];
let hudSyncTimer = null;

// ============================================================================
// SECURITY HELPERS (XSS ESCAPING & STRICT URL ALLOWLISTING)
// ============================================================================
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeExternalUrl(url) {
  try {
    const parsed = new URL(String(url));
    return parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

const SAFE_YOUTUBE_EMBED_RE =
  /^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{6,32}(\?[A-Za-z0-9_=&%-]*)?$/;

function getSafeProfileConfig() {
  return {
    ...PROFILE_CONFIG,
    FULL_NAME: escapeHtml(PROFILE_CONFIG.FULL_NAME),
    STREET_ADDRESS: escapeHtml(PROFILE_CONFIG.STREET_ADDRESS),
    CITY_ZIP_COUNTRY: escapeHtml(PROFILE_CONFIG.CITY_ZIP_COUNTRY),
    LINKEDIN_URL: isSafeExternalUrl(PROFILE_CONFIG.LINKEDIN_URL)
      ? escapeHtml(PROFILE_CONFIG.LINKEDIN_URL)
      : '#',
    XING_URL: isSafeExternalUrl(PROFILE_CONFIG.XING_URL)
      ? escapeHtml(PROFILE_CONFIG.XING_URL)
      : '#'
  };
}

// ============================================================================
// MULTILINGUAL ENGINE (DE / EN / PT) — LIVE SWITCHABLE ANYTIME
// ============================================================================
function loadInitialLang() {
  try {
    const saved = localStorage.getItem('lab_lang');
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // ignore storage restriction
  }
  return 'de';
}

let currentLang = loadInitialLang();

function t() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.de;
}

function getLocalizedDiscipline(baseDisc) {
  const dict = t().disciplines[baseDisc.id] || {};
  return {
    ...baseDisc,
    code: dict.code || baseDisc.code,
    title: dict.title || baseDisc.title,
    subtitle: dict.subtitle || baseDisc.subtitle,
    summary: dict.summary || baseDisc.summary,
    specs: dict.specs || baseDisc.specs,
    tags: dict.tags || [],
    capabilities: dict.capabilities || baseDisc.capabilities,
    videoLabel: dict.videoLabel || (baseDisc.references?.video?.label ?? '')
  };
}

function applyLanguage(lang, playSound = false) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  currentLang = lang;
  try {
    localStorage.setItem('lab_lang', lang);
  } catch {
    // ignore
  }

  if (playSound) hologramAudio.playClick();

  const dict = t();
  document.documentElement.lang = lang;
  document.title = dict.pageTitle;

  // Sync all language buttons (top HUD + fullscreen Menu)
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Update all static [data-i18n] elements
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  // Update menu discipline labels
  document.querySelectorAll('[data-i18n-disc]').forEach((el) => {
    const discId = el.dataset.i18nDisc;
    if (dict.disciplines[discId]) {
      el.textContent = dict.disciplines[discId].title;
    }
  });

  // Sync dynamic UI pieces
  syncAudioHudUI();
  updateLiveClock();
  renderSystemDeck();

  if (currentDisciplineIndex !== -1) {
    populateInspectorContent(DISCIPLINES[currentDisciplineIndex], false);
    syncCarouselBarUI(currentDisciplineIndex);
  }

  if (typeof scene !== 'undefined' && scene.frames && scene.frames.length) {
    scene.updatePanelLanguage(dict.disciplines, {
      code: 'MOD-04 // PROFILE',
      title: dict.aboutPortalTitle || 'About Me',
      subtitle: dict.aboutPortalSub || 'Mário Carneiro e Silva · LinkedIn & XING'
    });
  }

  if (activeLegalType && !legalModal.hidden) {
    renderLegalModalContent(activeLegalType);
  }
}

document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.langBtn, true);
  });
});

// ============================================================================
// 100 % LOCAL LIVE CLOCK & DATE (ZERO EXTERNAL API CALLS)
// ============================================================================
function updateLiveClock() {
  if (!hudDateTime || document.hidden) return;
  const localeMap = { de: 'de-DE', en: 'en-GB', pt: 'pt-PT' };
  const locale = localeMap[currentLang] || 'de-DE';
  const now = new Date();
  const dateStr = now.toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  hudDateTime.textContent = `${dateStr} · ${timeStr}`;
}

// ============================================================================
// 3D FLAG LANGUAGE BOOT HANDLER (DE / EN / PT + SYSTEM VOICE & SOUND)
// ============================================================================
function launchExperience(lang = currentLang) {
  if (hasLaunched) return;
  hasLaunched = true;

  applyLanguage(lang, false);
  hoverPill.classList.remove('is-visible');
  canvas.classList.remove('is-pointer');
  cursorReticle.classList.remove('is-hovering');

  if (bootWithAudio) {
    hologramAudio.playSystemBootSequence(lang);
    syncAudioHudUI();
  }

  document.body.classList.remove('is-boot-selecting');
  preloader.classList.add('is-done');
  resetHitboxesOffscreen();
  scene.playIntro();
}

document.querySelectorAll('[data-boot-lang]').forEach((btn) => {
  btn.addEventListener('click', () => launchExperience(btn.dataset.bootLang));
});

bootSilentToggle.addEventListener('click', () => {
  bootWithAudio = !bootWithAudio;
  bootSilentToggle.setAttribute('aria-pressed', String(!bootWithAudio));
  bootSilentToggle.textContent = bootWithAudio
    ? '🔊 SYSTEM AUDIO: ON (KLICK ZUM STUMMSCHALTEN)'
    : '🔇 SYSTEM AUDIO: OFF (STUMMER START)';
});

// ============================================================================
// SYNC PROFILE_CONFIG INTO UPLINK
// ============================================================================
function initProfileConfigBindings() {
  const safeLi = isSafeExternalUrl(PROFILE_CONFIG.LINKEDIN_URL)
    ? PROFILE_CONFIG.LINKEDIN_URL
    : '#';
  const safeXi = isSafeExternalUrl(PROFILE_CONFIG.XING_URL)
    ? PROFILE_CONFIG.XING_URL
    : '#';

  uplinkLinkedin.href = safeLi;
  uplinkXing.href = safeXi;
  if (uplinkHitLinkedin) uplinkHitLinkedin.href = safeLi;
  if (uplinkHitXing) uplinkHitXing.href = safeXi;

  document.querySelectorAll('.uplink-holo-label').forEach((el) => {
    el.addEventListener('pointerenter', () => hologramAudio.playHover());
    el.addEventListener('click', () => hologramAudio.playClick());
  });

  // Sync hover glow, sound & particle excitation for invisible native 3D logo hitboxes
  Object.entries(uplinkHitboxes).forEach(([id, el]) => {
    if (!el) return;
    el.addEventListener('pointerenter', (e) => {
      scene.setHoveredUplink(id);
      if (e.pointerType !== 'touch') {
        hologramAudio.playHover();
        cursorReticle.classList.add('is-hovering');
      }
    });
    el.addEventListener('pointerleave', () => {
      scene.setHoveredUplink(null);
      cursorReticle.classList.remove('is-hovering');
    });
    el.addEventListener('click', () => {
      hologramAudio.playClick();
    });
  });

  // Sync hover glow & zoom for invisible native 3D boot flag hitboxes
  Object.entries(bootHitboxes).forEach(([lang, el]) => {
    if (!el) return;
    el.addEventListener('pointerenter', (e) => {
      scene.setHoveredBootFlag(lang);
      if (e.pointerType !== 'touch') {
        cursorReticle.classList.add('is-hovering');
      }
    });
    el.addEventListener('pointerleave', () => {
      scene.setHoveredBootFlag(null);
      cursorReticle.classList.remove('is-hovering');
    });
  });
}

// ============================================================================
// AUDIO HUD STATE SYNC
// ============================================================================
function syncAudioHudUI() {
  const { masterEnabled, musicEnabled, sfxEnabled } = hologramAudio.getState();
  const dict = t();
  audioMasterBtn.classList.toggle('is-active', masterEnabled);
  audioMasterBtn.setAttribute('aria-pressed', String(masterEnabled));
  audioMasterLabel.textContent = masterEnabled ? dict.audioOn : dict.audioOff;
  audioHud.classList.toggle('is-expanded', masterEnabled);
  audioMusicBtn.classList.toggle('is-on', musicEnabled);
  audioSfxBtn.classList.toggle('is-on', sfxEnabled);
}

audioMasterBtn.addEventListener('click', () => {
  hologramAudio.toggleMaster();
  syncAudioHudUI();
});

audioMusicBtn.addEventListener('click', () => {
  const { musicEnabled } = hologramAudio.getState();
  hologramAudio.setMusicEnabled(!musicEnabled);
  syncAudioHudUI();
});

audioSfxBtn.addEventListener('click', () => {
  const { sfxEnabled } = hologramAudio.getState();
  hologramAudio.setSfxEnabled(!sfxEnabled);
  syncAudioHudUI();
});

document.addEventListener(
  'pointerenter',
  (e) => {
    if (e.target instanceof Element && e.target.matches('button, .ref-hud-link, .deck-card')) {
      hologramAudio.playHover();
    }
  },
  true
);

// ============================================================================
// BEAT 4: TELEMETRY SCRAMBLE ANIMATION
// ============================================================================
function scrambleText(el, finalText, durationMs = 440, numericHeavy = false) {
  const glyphs = numericHeavy
    ? '0123456789·/:.%#0123456789'
    : '0123456789ABCDEF//·-019482';
  const start = performance.now();
  let rafId = 0;
  let cancelled = false;

  el.classList.add('is-scrambling');

  const tick = (now) => {
    if (cancelled) return;
    const progress = Math.min((now - start) / durationMs, 1);
    const lockedCount = Math.floor(progress * finalText.length);

    let out = '';
    for (let i = 0; i < finalText.length; i++) {
      const ch = finalText[i];
      if (i < lockedCount || ch === ' ') {
        out += ch;
      } else {
        out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
    }
    el.textContent = out;

    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      el.textContent = finalText;
      el.classList.remove('is-scrambling');
    }
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
    el.textContent = finalText;
    el.classList.remove('is-scrambling');
  };
}

function cancelActiveScrambles() {
  if (hudSyncTimer) {
    clearTimeout(hudSyncTimer);
    hudSyncTimer = null;
  }
  activeScrambleCancels.forEach((fn) => fn());
  activeScrambleCancels = [];
}

// ============================================================================
// POPULATE COMPETENCY OVERVIEW DECK CARDS
// ============================================================================
function renderSystemDeck() {
  deckGrid.innerHTML = DISCIPLINES.map((base) => {
    const d = getLocalizedDiscipline(base);
    return `
      <article class="deck-card" data-discipline="${escapeHtml(d.id)}">
        <div class="deck-card__media">
          <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.title)}" loading="lazy" />
          <span class="deck-card__badge">${escapeHtml(d.code)}</span>
        </div>
        <div class="deck-card__body">
          <h3 class="deck-card__title">${escapeHtml(d.title)}</h3>
          <p class="deck-card__sub">${escapeHtml(d.subtitle)}</p>
          <p class="deck-card__text">${escapeHtml(d.summary)}</p>
        </div>
      </article>
    `;
  }).join('');

  deckGrid.querySelectorAll('.deck-card').forEach((card) => {
    card.addEventListener('click', () => {
      hologramAudio.playClick();
      const id = card.dataset.discipline;
      closeSystemDeck(false);
      openDisciplineInspector(id);
    });
  });
}

// ============================================================================
// INITIALIZE 3D WEBGL SCENE (WITH WEB AUDIO & LOCALIZED HOVER CALLBACKS)
// ============================================================================
const scene = new WorkshopScene(canvas, {
  onSwipeThrow: (dir) => hologramAudio.playWhoosh(dir),
  onLaserScan: () => hologramAudio.playScan(),
  onProjectedHitboxes: ({ bootFlags, uplink }) => {
    if (bootFlags) {
      bootFlags.forEach((b) => {
        const el = bootHitboxes[b.lang];
        if (!el) return;
        el.style.width = `${b.w.toFixed(1)}px`;
        el.style.height = `${b.h.toFixed(1)}px`;
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    }
    if (uplink) {
      uplink.forEach((u) => {
        const el = uplinkHitboxes[u.id];
        if (!el) return;
        el.style.width = `${u.w.toFixed(1)}px`;
        el.style.height = `${u.h.toFixed(1)}px`;
        el.style.transform = `translate3d(${u.x.toFixed(1)}px, ${u.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    }
  },
  onBootFlagHover: (lang, x, y) => {
    if (lang) {
      const map = {
        de: { code: 'LANG-01 // DE', title: 'DEUTSCH', hint: 'KLICK ZUM STARTEN ▶' },
        en: { code: 'LANG-02 // EN', title: 'ENGLISH', hint: 'CLICK TO INITIALIZE ▶' },
        pt: { code: 'LANG-03 // PT', title: 'PORTUGUÊS', hint: 'CLIQUE PARA INICIAR ▶' }
      };
      const item = map[lang];
      canvas.classList.add('is-pointer');
      cursorReticle.classList.add('is-hovering');
      hoverPillCode.textContent = item.code;
      hoverPillTitle.textContent = item.title;
      hoverPillHint.textContent = item.hint;
      hoverPill.style.left = `${x}px`;
      hoverPill.style.top = `${y}px`;
      hoverPill.classList.add('is-visible');
    } else {
      canvas.classList.remove('is-pointer');
      cursorReticle.classList.remove('is-hovering');
      hoverPill.classList.remove('is-visible');
    }
  },
  onUplinkHover: (id, x, y) => {
    if (id) {
      const dict = t();
      hologramAudio.playHover();
      canvas.classList.add('is-pointer');
      cursorReticle.classList.add('is-hovering');
      hoverPillCode.textContent = id === 'linkedin' ? 'NODE-01 // NETWORK' : 'NODE-02 // DACH';
      hoverPillTitle.textContent =
        id === 'linkedin' ? dict.uplinkLinkedinHover : dict.uplinkXingHover;
      hoverPillHint.textContent = dict.hoverOpenProfileHint;
      hoverPill.style.left = `${x}px`;
      hoverPill.style.top = `${y}px`;
      hoverPill.classList.add('is-visible');
    } else {
      canvas.classList.remove('is-pointer');
      cursorReticle.classList.remove('is-hovering');
      hoverPill.classList.remove('is-visible');
    }
  },
  onFrameHover: (baseDisc, x, y) => {
    if (baseDisc) {
      const dict = t();
      hologramAudio.playHover();
      canvas.classList.add('is-pointer');
      cursorReticle.classList.add('is-hovering');
      if (baseDisc.id === ABOUT_PORTAL_CARD.id) {
        hoverPillCode.textContent = 'MOD-04 // PROFILE';
        hoverPillTitle.textContent = dict.aboutPortalTitle || baseDisc.title;
        hoverPillHint.textContent = dict.hoverOpenProfileHint || dict.hoverInspectHint;
      } else {
        const disc = getLocalizedDiscipline(baseDisc);
        hoverPillCode.textContent = disc.code;
        hoverPillTitle.textContent = disc.title;
        hoverPillHint.textContent = dict.hoverInspectHint;
      }
      hoverPill.style.left = `${x}px`;
      hoverPill.style.top = `${y}px`;
      hoverPill.classList.add('is-visible');
    } else {
      canvas.classList.remove('is-pointer');
      cursorReticle.classList.remove('is-hovering');
      hoverPill.classList.remove('is-visible');
    }
  },
  onFrameHoverMove: (x, y) => {
    hoverPill.style.left = `${x}px`;
    hoverPill.style.top = `${y}px`;
  }
});

// ============================================================================
// DECOUPLED WORKBENCH MONITOR LOGIC (MOD-01 .. MOD-03)
// ============================================================================
function populateInspectorContent(baseDisc, runScramble = true) {
  const dict = t();
  const disc = getLocalizedDiscipline(baseDisc);
  const idx = DISCIPLINES.findIndex((d) => d.id === baseDisc.id);

  inspector.style.setProperty('--wb-accent', baseDisc.workbenchAccent || baseDisc.accent || '#38bdf8');

  if (wbMediaImg) {
    wbMediaImg.src = disc.image;
    wbMediaImg.alt = disc.title;
  }
  if (wbStatusBadge) {
    wbStatusBadge.textContent = disc.statusLabel || 'ONLINE';
    const sc = disc.statusColor || '#10b981';
    wbStatusBadge.style.color = sc;
    wbStatusBadge.style.borderColor = sc;
  }

  wbPills.forEach((pill) => {
    const active = pill.dataset.wbTarget === baseDisc.id;
    pill.classList.toggle('is-active', active);
    pill.setAttribute('aria-selected', String(active));
  });
  wbDots.forEach((dot) => {
    dot.classList.toggle('is-active', Number(dot.dataset.wbDot) === idx);
  });

  inspectorPrev.textContent = dict.wbPrevBtn || dict.prevBtn;
  inspectorNext.textContent =
    idx === DISCIPLINES.length - 1 ? dict.nextUplinkBtn : (dict.wbNextBtn || dict.nextBtn);

  inspectorCode.textContent = disc.code;
  inspectorTitle.textContent = disc.title;
  inspectorSubtitle.textContent = disc.subtitle;
  inspectorSummary.textContent = disc.summary;

  if (inspectorTags) {
    inspectorTags.innerHTML = (disc.tags || [])
      .map(
        (tag, tIdx) =>
          `<span class="hud-tag ${tIdx % 3 === 1 ? 'hud-tag--amber' : ''}">${escapeHtml(tag)}</span>`
      )
      .join('');
  }

  inspectorSpecs.innerHTML = disc.specs
    .map(
      (s) => `
        <div class="spec-card">
          <div class="spec-card__label">${escapeHtml(s.label)}</div>
          <div class="spec-card__value">${escapeHtml(s.value)}</div>
        </div>
      `
    )
    .join('');

  inspectorList.innerHTML = disc.capabilities.map((c) => `<li>${escapeHtml(c)}</li>`).join('');

  if (disc.references) {
    const linksHtml = (disc.references.links || [])
      .filter((link) => isSafeExternalUrl(link.url))
      .map(
        (link) => `
          <a
            class="ref-hud-link ${link.variant === 'amber' ? 'ref-hud-link--amber' : ''}"
            href="${escapeHtml(link.url)}"
            target="_blank"
            rel="noopener noreferrer"
          >${escapeHtml(link.label)} ↗</a>
        `
      )
      .join('');

    const videoHtml = disc.references.video
      ? `
        <button type="button" class="ref-video-btn" id="open-project-video">${escapeHtml(disc.videoLabel)}</button>
        <div class="ref-video-note">${escapeHtml(dict.videoPrivacyShort)}</div>
      `
      : '';

    inspectorReferences.innerHTML = `
      <div class="ref-links-row">${linksHtml}</div>
      ${videoHtml}
    `;
    inspectorReferences.hidden = false;

    const videoBtn = document.getElementById('open-project-video');
    if (videoBtn && disc.references.video) {
      videoBtn.addEventListener('click', () => {
        hologramAudio.playClick();
        openVideoModal(disc.references.video);
      });
    }
  } else {
    inspectorReferences.innerHTML = '';
    inspectorReferences.hidden = true;
  }

  if (runScramble) {
    activeScrambleCancels.push(scrambleText(inspectorCode, disc.code, 340, true));
    activeScrambleCancels.push(scrambleText(inspectorTitle, disc.title, 410, false));

    const specEls = inspectorSpecs.querySelectorAll('.spec-card__value');
    specEls.forEach((el, sIdx) => {
      activeScrambleCancels.push(
        scrambleText(el, disc.specs[sIdx].value, 430 + sIdx * 75, true)
      );
    });
  }
}

// ============================================================================
// WORKBENCH NAVIGATION STATE SYNC (Startseite Console Bar stays hidden in Workbench Mode)
// ============================================================================
function syncCarouselBarUI(idx) {
  if (carouselBar) carouselBar.hidden = true;
  document.body.classList.remove('is-carousel-active');
  document.body.classList.toggle('is-workbench-open', idx >= 0 && isInspectorDrawerOpen);
  document.body.classList.toggle('is-drawer-open', isInspectorDrawerOpen);
}

function hideCarouselBarUI() {
  isInspectorDrawerOpen = false;
  if (carouselBar) carouselBar.hidden = true;
  document.body.classList.remove('is-carousel-active', 'is-drawer-open', 'is-workbench-open');
  if (carouselSpecsBtn) carouselSpecsBtn.classList.remove('is-active');
}

function setInspectorDrawerOpen(open, baseDisc = null, isSwitching = false) {
  cancelActiveScrambles();
  isInspectorDrawerOpen = Boolean(open);
  document.body.classList.toggle('is-drawer-open', isInspectorDrawerOpen);
  document.body.classList.toggle(
    'is-workbench-open',
    isInspectorDrawerOpen && currentDisciplineIndex !== -1
  );
  if (carouselSpecsBtn) {
    carouselSpecsBtn.classList.toggle('is-active', isInspectorDrawerOpen);
  }

  if (!isInspectorDrawerOpen) {
    inspector.classList.remove('is-open', 'is-hud-wiping');
    return;
  }

  const targetDisc =
    baseDisc || (currentDisciplineIndex !== -1 ? DISCIPLINES[currentDisciplineIndex] : null);
  if (!targetDisc) return;

  const revealDelay = isSwitching ? 220 : 140;
  if (isSwitching) {
    inspector.classList.remove('is-hud-wiping');
  }

  hudSyncTimer = setTimeout(() => {
    populateInspectorContent(targetDisc, true);
    const bodyEl = inspector.querySelector('.wb-monitor__body');
    if (bodyEl) bodyEl.scrollTop = 0;
    inspector.classList.remove('is-hud-wiping');
    void inspector.offsetWidth;
    inspector.classList.add('is-open', 'is-hud-wiping');
  }, revealDelay);
}

function openDisciplineInspector(id, options = {}) {
  const idx = DISCIPLINES.findIndex((d) => d.id === id);
  if (idx === -1) return;

  if (isUplinkOpen) closeUplinkSection(false);
  if (isDeckOpen) closeSystemDeck(false);

  const wasInWorkbench = currentDisciplineIndex !== -1;
  const isSwitching = wasInWorkbench && currentDisciplineIndex !== idx;
  let direction = options.direction;
  if (typeof direction !== 'number' && isSwitching) {
    direction = idx > currentDisciplineIndex ? 1 : -1;
  }

  currentDisciplineIndex = idx;
  const baseDisc = DISCIPLINES[idx];

  cancelActiveScrambles();
  hoverPill.classList.remove('is-visible');

  scene.focusDiscipline(id, { direction });

  isInspectorDrawerOpen = true;
  syncCarouselBarUI(idx);
  setInspectorDrawerOpen(true, baseDisc, isSwitching);
}

function closeDisciplineInspector(resetCamera = true) {
  cancelActiveScrambles();
  currentDisciplineIndex = -1;
  inspector.classList.remove('is-open', 'is-hud-wiping');
  hideCarouselBarUI();
  if (resetCamera) {
    scene.resetFocus();
  }
}

// ============================================================================
// 2-CLICK PRIVACY YOUTUBE MODAL (ZERO REQUESTS UNTIL ACTIVE CLICK!)
// ============================================================================
function openVideoModal(video) {
  if (!video || !SAFE_YOUTUBE_EMBED_RE.test(String(video.embedUrl || ''))) {
    return;
  }
  videoModalTag.textContent = video.tag || 'HOLO.FEED // PROJEKT-VIDEO';

  videoModalFrame.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.src = video.embedUrl;
  iframe.title = 'Assembly Friend Video';
  iframe.allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allowFullscreen = true;
  videoModalFrame.appendChild(iframe);

  videoModal.hidden = false;
  requestAnimationFrame(() => {
    videoModal.classList.add('is-open');
  });
}

function closeVideoModal() {
  videoModal.classList.remove('is-open');
  setTimeout(() => {
    if (!videoModal.classList.contains('is-open')) {
      videoModalFrame.innerHTML = '';
      videoModal.hidden = true;
    }
  }, 320);
}

// ============================================================================
// COMPETENCY DECK ("MORE" / SCROLL TRANSITION)
// ============================================================================
function openSystemDeck() {
  if (isDeckOpen) return;
  if (isUplinkOpen) closeUplinkSection(false);
  isDeckOpen = true;
  currentDisciplineIndex = -1;
  inspector.classList.remove('is-open', 'is-hud-wiping');
  hideCarouselBarUI();
  hoverPill.classList.remove('is-visible');
  scene.enterSystemView();
  setTimeout(() => {
    if (isDeckOpen) systemDeck.classList.add('is-open');
  }, 300);
}

function closeSystemDeck(resetCamera = true) {
  isDeckOpen = false;
  systemDeck.classList.remove('is-open');
  if (resetCamera) {
    scene.resetFocus();
  }
}

// ============================================================================
// MOD-05 // UPLINK CONTACT SECTION
// ============================================================================
function openUplinkSection() {
  if (isUplinkOpen) return;
  if (isDeckOpen) closeSystemDeck(false);
  cancelActiveScrambles();
  currentDisciplineIndex = -1;
  inspector.classList.remove('is-open', 'is-hud-wiping');
  hideCarouselBarUI();
  hoverPill.classList.remove('is-visible');

  isUplinkOpen = true;
  document.body.classList.add('is-uplink-open');
  scene.enterUplinkView();
  setTimeout(() => {
    if (isUplinkOpen) uplinkStage.classList.add('is-open');
  }, 240);
}

function resetHitboxesOffscreen() {
  Object.values(bootHitboxes).forEach((el) => {
    if (el) el.style.transform = 'translate3d(-9999px, -9999px, 0) translate(-50%, -50%)';
  });
  Object.values(uplinkHitboxes).forEach((el) => {
    if (el) el.style.transform = 'translate3d(-9999px, -9999px, 0) translate(-50%, -50%)';
  });
}

function closeUplinkSection(resetCamera = true) {
  isUplinkOpen = false;
  document.body.classList.remove('is-uplink-open');
  uplinkStage.classList.remove('is-open');
  resetHitboxesOffscreen();
  hoverPill.classList.remove('is-visible');
  canvas.classList.remove('is-pointer');
  cursorReticle.classList.remove('is-hovering');
  if (resetCamera) {
    scene.resetFocus();
  }
}

// ============================================================================
// IMPRESSUM & DATENSCHUTZ HOLOGRAM MODAL (LOCALIZED IN DE / EN / PT)
// ============================================================================
function renderLegalModalContent(type) {
  const dict = t();
  const safeCfg = getSafeProfileConfig();
  if (type === 'impressum') {
    legalModalTag.textContent = dict.legalImpressumTag;
    legalModalTitle.textContent = dict.legalImpressum;
    legalModalBody.innerHTML = dict.buildImpressum(safeCfg);
  } else {
    legalModalTag.textContent = dict.legalDatenschutzTag;
    legalModalTitle.textContent = dict.legalDatenschutzTitle;
    legalModalBody.innerHTML = dict.buildDatenschutz(safeCfg);
  }
}

function openLegalModal(type) {
  hologramAudio.playClick();
  setMenuOpen(false);
  activeLegalType = type;
  renderLegalModalContent(type);
  legalModalBody.scrollTop = 0;
  legalModal.hidden = false;
  requestAnimationFrame(() => {
    legalModal.classList.add('is-open');
  });
}

function closeLegalModal() {
  activeLegalType = null;
  legalModal.classList.remove('is-open');
  setTimeout(() => {
    if (!legalModal.classList.contains('is-open')) {
      legalModal.hidden = true;
    }
  }, 280);
}

document.querySelectorAll('[data-legal-open]').forEach((btn) => {
  btn.addEventListener('click', () => openLegalModal(btn.dataset.legalOpen));
});

legalModalClose.addEventListener('click', () => {
  hologramAudio.playClick();
  closeLegalModal();
});
legalModalBackdrop.addEventListener('click', closeLegalModal);

// ============================================================================
// GLOBAL INTERACTION LISTENERS (MOUSE + TOUCH RESPONSIVE)
// ============================================================================
let lastCoordsWriteAt = 0;
window.addEventListener('pointermove', (e) => {
  const modalBlocking =
    isDeckOpen ||
    menuOverlay.classList.contains('is-open') ||
    videoModal.classList.contains('is-open') ||
    legalModal.classList.contains('is-open');

  if (!modalBlocking) {
    scene.setPointer(e.clientX, e.clientY);
  }

  if (e.pointerType !== 'touch') {
    cursorReticle.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  }

  // Throttle cosmetic HUD coordinate readout to ~25 Hz (zero visual difference, less DOM churn)
  const now = performance.now();
  if (now - lastCoordsWriteAt > 40) {
    lastCoordsWriteAt = now;
    const nx = ((e.clientX / window.innerWidth) * 2 - 1).toFixed(2);
    const ny = (-(e.clientY / window.innerHeight) * 2 + 1).toFixed(2);
    hudCoords.textContent = `VEC // X:${nx} Y:${ny}`;
  }
});

window.addEventListener('pointerleave', () => scene.clearPointer());
window.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') {
    setTimeout(() => scene.clearPointer(), 280);
  }
});
document.addEventListener('mouseleave', () => scene.clearPointer());

// Pause WebGL render loop cleanly when browser tab is hidden (0% background CPU/GPU drain!)
document.addEventListener('visibilitychange', () => {
  scene.setPaused(document.hidden);
  if (!document.hidden) updateLiveClock();
});

brandHomeBtn.addEventListener('click', (e) => {
  e.preventDefault();
  hologramAudio.playClick();
  closeSystemDeck(false);
  closeUplinkSection(false);
  closeDisciplineInspector(true);
});

let lastCanvasTapAt = 0;
let touchDownPos = null;

function handleCanvasActivate(clientX, clientY) {
  const hit = scene.handleClick(clientX, clientY);
  if (hit && hit.type === 'boot-flag') {
    launchExperience(hit.lang);
    return;
  }
  if (hit && hit.type === 'uplink') {
    hologramAudio.playClick();
    const url = hit.id === 'linkedin' ? PROFILE_CONFIG.LINKEDIN_URL : PROFILE_CONFIG.XING_URL;
    if (isSafeExternalUrl(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    return;
  }
  if (hit && hit.type === 'about-portal') {
    hologramAudio.playClick();
    openUplinkSection();
    return;
  }
  if (hit && hit.type === 'discipline') {
    hologramAudio.playClick();
    openDisciplineInspector(hit.id, { direction: 1, openDrawer: true });
  }
}

// Direct touch tap detection on <canvas> so iOS Safari reacts instantaneously without hover prerequisite
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    touchDownPos = { x: e.clientX, y: e.clientY, t: performance.now() };
    scene.setPointer(e.clientX, e.clientY);
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch' && touchDownPos) {
    const dist = Math.hypot(e.clientX - touchDownPos.x, e.clientY - touchDownPos.y);
    const dt = performance.now() - touchDownPos.t;
    touchDownPos = null;
    if (dist < 16 && dt < 500) {
      lastCanvasTapAt = performance.now();
      handleCanvasActivate(e.clientX, e.clientY);
    }
  }
});

canvas.addEventListener('click', (e) => {
  // Deduplicate if our touch pointerup handler just handled this exact tap
  if (performance.now() - lastCanvasTapAt < 380) return;
  handleCanvasActivate(e.clientX, e.clientY);
});

inspectorClose.addEventListener('click', () => {
  hologramAudio.playClick();
  closeDisciplineInspector(true);
});
if (inspectorCloseMobile) {
  inspectorCloseMobile.addEventListener('click', () => {
    hologramAudio.playClick();
    closeDisciplineInspector(true);
  });
}

wbPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const target = pill.dataset.wbTarget;
    if (!target) return;
    hologramAudio.playClick();
    if (target === 'uplink') {
      openUplinkSection();
    } else {
      const targetIdx = DISCIPLINES.findIndex((d) => d.id === target);
      const dir =
        currentDisciplineIndex !== -1 && targetIdx !== -1
          ? targetIdx >= currentDisciplineIndex
            ? 1
            : -1
          : 1;
      openDisciplineInspector(target, { direction: dir, openDrawer: true });
    }
  });
});
videoModalClose.addEventListener('click', () => {
  hologramAudio.playClick();
  closeVideoModal();
});
videoModalBackdrop.addEventListener('click', closeVideoModal);

inspectorPrev.addEventListener('click', () => {
  hologramAudio.playClick();
  const nextIdx = (currentDisciplineIndex - 1 + DISCIPLINES.length) % DISCIPLINES.length;
  openDisciplineInspector(DISCIPLINES[nextIdx].id, { direction: -1, openDrawer: true });
});

inspectorNext.addEventListener('click', () => {
  hologramAudio.playClick();
  if (currentDisciplineIndex === DISCIPLINES.length - 1) {
    openUplinkSection();
  } else {
    const nextIdx = currentDisciplineIndex + 1;
    openDisciplineInspector(DISCIPLINES[nextIdx].id, { direction: 1, openDrawer: true });
  }
});

// V2 Carousel Console Bar Controls
if (carouselPrevBtn) {
  carouselPrevBtn.addEventListener('click', () => {
    hologramAudio.playClick();
    const baseIdx = currentDisciplineIndex === -1 ? 0 : currentDisciplineIndex;
    const prevIdx = (baseIdx - 1 + DISCIPLINES.length) % DISCIPLINES.length;
    openDisciplineInspector(DISCIPLINES[prevIdx].id, { direction: -1 });
  });
}

if (carouselNextBtn) {
  carouselNextBtn.addEventListener('click', () => {
    hologramAudio.playClick();
    const baseIdx = currentDisciplineIndex === -1 ? 0 : currentDisciplineIndex;
    const nextIdx = (baseIdx + 1) % DISCIPLINES.length;
    openDisciplineInspector(DISCIPLINES[nextIdx].id, { direction: 1 });
  });
}

if (carouselSpecsBtn) {
  carouselSpecsBtn.addEventListener('click', () => {
    hologramAudio.playClick();
    if (currentDisciplineIndex !== -1) {
      setInspectorDrawerOpen(!isInspectorDrawerOpen, DISCIPLINES[currentDisciplineIndex], false);
    }
  });
}

if (carouselUplinkBtn) {
  carouselUplinkBtn.addEventListener('click', () => {
    hologramAudio.playClick();
    openUplinkSection();
  });
}

if (carouselCloseBtn) {
  carouselCloseBtn.addEventListener('click', () => {
    hologramAudio.playClick();
    closeDisciplineInspector(true);
  });
}

enterBtn.addEventListener('click', () => {
  hologramAudio.enableOnSystemEntry();
  syncAudioHudUI();
  hologramAudio.playClick();
  // Travel straight from the Central Lab to Workbench 01 (MOD-01 // MECH)!
  openDisciplineInspector(DISCIPLINES[0].id, { direction: 1, openDrawer: true });
});

scrollCue.addEventListener('click', () => {
  hologramAudio.playClick();
  openDisciplineInspector(DISCIPLINES[0].id, { direction: 1, openDrawer: true });
});

deckBackBtn.addEventListener('click', () => {
  hologramAudio.playClick();
  closeSystemDeck(true);
});

deckUplinkBtn.addEventListener('click', () => {
  hologramAudio.playClick();
  openUplinkSection();
});

uplinkPrevBtn.addEventListener('click', () => {
  hologramAudio.playClick();
  openDisciplineInspector(DISCIPLINES[DISCIPLINES.length - 1].id, { direction: -1 });
});

uplinkHomeBtn.addEventListener('click', () => {
  hologramAudio.playClick();
  closeUplinkSection(true);
});

window.addEventListener(
  'wheel',
  (e) => {
    if (
      !hasLaunched ||
      wheelLock ||
      menuOverlay.classList.contains('is-open') ||
      videoModal.classList.contains('is-open') ||
      legalModal.classList.contains('is-open') ||
      isUplinkOpen
    ) {
      return;
    }
    // Inside decoupled Workbench Mode, keep scrolling dedicated to reading the monitor dossier!
    if (currentDisciplineIndex !== -1) {
      return;
    }

    if (!isDeckOpen && currentDisciplineIndex === -1 && e.deltaY > 36) {
      wheelLock = true;
      openDisciplineInspector(DISCIPLINES[0].id, { direction: 1, openDrawer: true });
      setTimeout(() => (wheelLock = false), 850);
    } else if (isDeckOpen && systemDeck.scrollTop <= 0 && e.deltaY < -40) {
      wheelLock = true;
      closeSystemDeck(true);
      setTimeout(() => (wheelLock = false), 900);
    }
  },
  { passive: true }
);

function setMenuOpen(open) {
  const isOpen = Boolean(open);
  menuOverlay.classList.toggle('is-open', isOpen);
  menuOverlay.setAttribute('aria-hidden', String(!isOpen));
  menuBtn.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) {
    hologramAudio.playScan();
  }
}

menuBtn.addEventListener('click', () => {
  hologramAudio.playClick();
  setMenuOpen(true);
});
menuClose.addEventListener('click', () => {
  hologramAudio.playClick();
  setMenuOpen(false);
});
// Close holographic command menu when clicking outside the floating projection shell
menuOverlay.addEventListener('click', (e) => {
  if (e.target === menuOverlay || e.target.classList.contains('menu-holo-backdrop')) {
    hologramAudio.playClick();
    setMenuOpen(false);
  }
});

document.querySelectorAll('[data-menu-target]').forEach((btn) => {
  btn.addEventListener('click', () => {
    hologramAudio.playClick();
    const target = btn.dataset.menuTarget;
    setMenuOpen(false);
    if (target === 'home') {
      closeSystemDeck(false);
      closeUplinkSection(false);
      closeDisciplineInspector(true);
    } else if (target === 'system') {
      openSystemDeck();
    } else if (target === 'uplink') {
      openUplinkSection();
    } else {
      openDisciplineInspector(target);
    }
  });
});

window.addEventListener('keydown', (e) => {
  if (!hasLaunched && isBootReady && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    launchExperience(currentLang);
    return;
  }

  if (e.key === 'Escape') {
    if (legalModal.classList.contains('is-open')) {
      closeLegalModal();
    } else if (videoModal.classList.contains('is-open')) {
      closeVideoModal();
    } else if (menuOverlay.classList.contains('is-open')) {
      setMenuOpen(false);
    } else if (isUplinkOpen) {
      closeUplinkSection(true);
    } else if (isDeckOpen) {
      closeSystemDeck(true);
    } else if (currentDisciplineIndex !== -1) {
      closeDisciplineInspector(true);
    }
    return;
  }

  const modalBlocking =
    menuOverlay.classList.contains('is-open') ||
    videoModal.classList.contains('is-open') ||
    legalModal.classList.contains('is-open');
  if (modalBlocking) return;

  if (isUplinkOpen && e.key === 'ArrowLeft') {
    openDisciplineInspector(DISCIPLINES[DISCIPLINES.length - 1].id, { direction: -1, openDrawer: true });
  } else if (currentDisciplineIndex !== -1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    if (e.key === 'ArrowRight' && currentDisciplineIndex === DISCIPLINES.length - 1) {
      openUplinkSection();
    } else {
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (currentDisciplineIndex + dir + DISCIPLINES.length) % DISCIPLINES.length;
      openDisciplineInspector(DISCIPLINES[nextIdx].id, { direction: dir, openDrawer: true });
    }
  } else if (['1', '2', '3'].includes(e.key)) {
    const disc = DISCIPLINES[Number(e.key) - 1];
    if (disc) openDisciplineInspector(disc.id, { direction: 1, openDrawer: true });
  } else if (e.key === '4') {
    openUplinkSection();
  }
});

window.addEventListener('resize', () => scene.resize());

// ============================================================================
// BOOT SEQUENCE (SHOWS 3 FREESTANDING 3D HOLOGRAM FLAGS: DE / EN / PT)
// ============================================================================
document.body.classList.add('is-boot-selecting');
initProfileConfigBindings();
applyLanguage(currentLang, false);
setInterval(updateLiveClock, 1000);

scene
  .init((progress) => {
    const pct = Math.round(progress * 100);
    preloaderFill.style.width = `${pct}%`;
    preloaderLabel.textContent = `${t().preloaderInit} // ${pct}%`;
  })
  .then(() => {
    isBootReady = true;
    scene.updatePanelLanguage(t().disciplines, {
      code: 'MOD-04 // PROFILE',
      title: t().aboutPortalTitle || 'About Me',
      subtitle: t().aboutPortalSub || 'Mário Carneiro e Silva · LinkedIn & XING'
    });
    preloaderLoader.hidden = true;
    preloader.classList.add('is-flag-ready');
    bootActions.hidden = false;
    scene.showBootFlags();
  })
  .catch((err) => {
    console.error('Scene init error:', err);
    preloaderLabel.textContent = 'WEBGL INITIALIZATION ERROR — CHECK CONSOLE';
  });

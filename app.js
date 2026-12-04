(() => {
  "use strict";

  /* ================================================================
     Small helpers
     ================================================================ */
  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
    },
  };

  const fmtTime = (ms) => {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Reverse an algorithm: "R U R' U2" -> "U2 R U' R'"
  function invertAlg(alg) {
    const tokens = alg
      .replace(/[’‘`]/g, "'")
      .replace(/[()\[\],]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return tokens.reverse().map((t) => {
      if (t.endsWith("2'")) return t.slice(0, -1);
      if (t.endsWith("2")) return t;
      if (t.endsWith("'")) return t.slice(0, -1);
      return t + "'";
    }).join(" ");
  }

  /* ================================================================
     Data + settings
     ================================================================ */
  if (typeof ALGS === "undefined" || !Object.keys(ALGS).length) {
    document.body.innerHTML =
      '<p style="padding:20px">Could not load <b>algs.js</b>. Check that the file is uploaded next to index.html and has no typos.</p>';
    return;
  }

  const KEY_SETTINGS = "cubetrainer.settings";
  let settings = Object.assign(
    { puzzle: null, set: null, seconds: 3, rounds: 0, order: "shuffle", sound: false, showName: false },
    store.get(KEY_SETTINGS, {})
  );
  if (!ALGS[settings.puzzle]) settings.puzzle = Object.keys(ALGS)[0];
  if (!ALGS[settings.puzzle][settings.set]) settings.set = Object.keys(ALGS[settings.puzzle])[0];
  settings.seconds = clamp(Number(settings.seconds) || 3, 0.5, 30);
  settings.rounds = clamp(Math.round(Number(settings.rounds) || 0), 0, 999);
  const saveSettings = () => store.set(KEY_SETTINGS, settings);

  const casesIn = (puzzle, set) => Object.keys(((ALGS[puzzle] || {})[set]) || {});
  const casesOf = () => casesIn(settings.puzzle, settings.set);

  // setup + algorithm text for one case ("solution"/"scramble" still work as old names)
  function caseTexts(puzzle, set, name) {
    const e = (((ALGS[puzzle] || {})[set]) || {})[name] || {};
    const alg = String(e.algorithm || e.solution || "").trim();
    let setup = String(e.setup || e.scramble || "").trim();
    let auto = false;
    if (!setup && alg) { setup = invertAlg(alg); auto = true; }
    return { alg, setup, auto };
  }

  /* ================================================================
     Screens + tabs
     ================================================================ */
  const screens = {
    setup: $("setupScreen"),
    session: $("sessionScreen"),
    summary: $("summaryScreen"),
    review: $("reviewScreen"),
  };
  function showScreen(name) {
    for (const k of Object.keys(screens)) screens[k].hidden = k !== name;
    $("tabs").hidden = name === "session";
    $("tabTrain").classList.toggle("on", name !== "review");
    $("tabReview").classList.toggle("on", name === "review");
    window.scrollTo(0, 0);
  }
  $("tabTrain").addEventListener("click", () => showScreen("setup"));
  $("tabReview").addEventListener("click", () => showScreen("review"));

  /* ================================================================
     Setup screen
     ================================================================ */
  const puzzleSelect = $("puzzleSelect");
  const setSelect = $("setSelect");
  const reviewPuzzle = $("reviewPuzzle");
  const reviewSet = $("reviewSet");
  const secondsRange = $("secondsRange");
  const secondsNumber = $("secondsNumber");
  const secondsLabel = $("secondsLabel");
  const roundsNumber = $("roundsNumber");
  const roundsInfo = $("roundsInfo");
  const caseGrid = $("caseGrid");
  const selCount = $("selCount");
  const startBtn = $("startBtn");
  const presetSelect = $("presetSelect");

  function fillSelect(sel, keys, value) {
    sel.textContent = "";
    for (const k of keys) {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = k;
      sel.appendChild(o);
    }
    if (keys.includes(value)) sel.value = value;
  }

  // ----- selection (kept in click order, saved per cube + set) -----
  let selected = [];
  const selKey = () => `cubetrainer.selection.${settings.puzzle}.${settings.set}`;
  function loadSelection() {
    const all = casesOf();
    selected = store.get(selKey(), []).filter((n) => all.includes(n));
  }
  const saveSelection = () => store.set(selKey(), selected);

  function renderGrid() {
    caseGrid.textContent = "";
    for (const name of casesOf()) {
      const label = document.createElement("label");
      label.className = "chip";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = name;
      const span = document.createElement("span");
      span.textContent = name;
      label.append(cb, span);
      cb.addEventListener("change", () => {
        if (cb.checked) {
          if (!selected.includes(name)) selected.push(name);
        } else {
          selected = selected.filter((n) => n !== name);
        }
        saveSelection();
        refreshSelectionUI();
      });
      caseGrid.appendChild(label);
    }
    refreshSelectionUI();
  }

  function refreshSelectionUI() {
    for (const label of caseGrid.children) {
      const cb = label.firstChild;
      const on = selected.includes(cb.value);
      cb.checked = on;
      label.classList.toggle("on", on);
    }
    selCount.textContent = `(${selected.length} of ${casesOf().length} selected)`;
    startBtn.disabled = selected.length === 0;
    updateRoundsInfo();
  }

  $("selectAllBtn").addEventListener("click", () => {
    selected = casesOf();
    saveSelection();
    refreshSelectionUI();
  });
  $("selectNoneBtn").addEventListener("click", () => {
    selected = [];
    saveSelection();
    refreshSelectionUI();
  });

  // ----- saved lists (presets) -----
  const presetKey = () => `cubetrainer.presets.${settings.puzzle}.${settings.set}`;
  function renderPresets(chosen) {
    const presets = store.get(presetKey(), {});
    presetSelect.textContent = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Saved lists...";
    presetSelect.appendChild(first);
    for (const name of Object.keys(presets)) {
      const o = document.createElement("option");
      o.value = name;
      o.textContent = `${name} (${presets[name].length})`;
      presetSelect.appendChild(o);
    }
    presetSelect.value = chosen && presets[chosen] ? chosen : "";
  }
  presetSelect.addEventListener("change", () => {
    const presets = store.get(presetKey(), {});
    const list = presets[presetSelect.value];
    if (!list) return;
    const all = casesOf();
    selected = list.filter((n) => all.includes(n));
    saveSelection();
    refreshSelectionUI();
  });
  $("savePresetBtn").addEventListener("click", () => {
    if (!selected.length) { alert("Select some cases first."); return; }
    const name = (prompt("Name this list (e.g. Currently learning):") || "").trim();
    if (!name) return;
    const presets = store.get(presetKey(), {});
    presets[name] = selected.slice();
    store.set(presetKey(), presets);
    renderPresets(name);
  });
  $("deletePresetBtn").addEventListener("click", () => {
    const name = presetSelect.value;
    if (!name) { alert("Pick a saved list from the dropdown first."); return; }
    if (!confirm(`Delete the list "${name}"?`)) return;
    const presets = store.get(presetKey(), {});
    delete presets[name];
    store.set(presetKey(), presets);
    renderPresets();
  });

  // ----- cube / set dropdowns (the Train and Review tabs share them) -----
  function refreshSets() {
    const sets = Object.keys(ALGS[settings.puzzle]);
    fillSelect(setSelect, sets, settings.set);
    fillSelect(reviewSet, sets, settings.set);
    settings.set = setSelect.value;
    puzzleSelect.value = settings.puzzle;
    reviewPuzzle.value = settings.puzzle;
    saveSettings();
    loadSelection();
    renderPresets();
    renderGrid();
    renderReviewGrid();
    clearReview();
  }
  function changePuzzle(p) {
    settings.puzzle = p;
    settings.set = Object.keys(ALGS[p])[0];
    refreshSets();
  }
  function changeSet(s) {
    settings.set = s;
    setSelect.value = s;
    reviewSet.value = s;
    saveSettings();
    loadSelection();
    renderPresets();
    renderGrid();
    renderReviewGrid();
    clearReview();
  }
  puzzleSelect.addEventListener("change", () => changePuzzle(puzzleSelect.value));
  reviewPuzzle.addEventListener("change", () => changePuzzle(reviewPuzzle.value));
  setSelect.addEventListener("change", () => changeSet(setSelect.value));
  reviewSet.addEventListener("change", () => changeSet(reviewSet.value));

  // ----- timer slider + number box (0.5 to 30 sec) -----
  function setSeconds(v) {
    v = clamp(Math.round((Number(v) || 3) * 2) / 2, 0.5, 30);
    settings.seconds = v;
    secondsRange.value = v;
    secondsNumber.value = v;
    secondsLabel.textContent = v.toFixed(1) + " s";
    saveSettings();
  }
  secondsRange.addEventListener("input", () => setSeconds(secondsRange.value));
  secondsNumber.addEventListener("change", () => setSeconds(secondsNumber.value));

  // ----- rounds (0 = unlimited) -----
  function updateRoundsInfo() {
    const n = selected.length;
    const r = settings.rounds;
    if (r === 0) {
      roundsInfo.textContent = "Unlimited - runs until you stop it";
    } else {
      roundsInfo.textContent = `${n} case${n === 1 ? "" : "s"} x ${r} round${r === 1 ? "" : "s"} = ${n * r} reps`;
    }
  }
  function setRounds(v) {
    v = clamp(Math.round(Number(v) || 0), 0, 999);
    settings.rounds = v;
    roundsNumber.value = v;
    saveSettings();
    updateRoundsInfo();
  }
  roundsNumber.addEventListener("input", () => setRounds(roundsNumber.value));
  roundsNumber.addEventListener("change", () => setRounds(roundsNumber.value));

  // ----- order + options -----
  document.querySelectorAll('input[name="order"]').forEach((r) => {
    r.checked = r.value === settings.order;
    r.addEventListener("change", () => {
      if (r.checked) { settings.order = r.value; saveSettings(); }
    });
  });
  $("soundChk").checked = settings.sound;
  $("soundChk").addEventListener("change", (e) => { settings.sound = e.target.checked; saveSettings(); });
  $("showNameChk").checked = settings.showName;
  $("showNameChk").addEventListener("change", (e) => { settings.showName = e.target.checked; saveSettings(); });

  /* ================================================================
     Sound
     ================================================================ */
  let audioCtx = null;
  function ensureAudio() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) { /* ignore */ }
  }
  function beep(freq, ms) {
    if (!settings.sound || !audioCtx) return;
    try {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = freq;
      g.gain.value = 0.06;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + ms / 1000);
    } catch (e) { /* ignore */ }
  }

  /* ================================================================
     Screen wake lock (keeps phone awake during a session)
     ================================================================ */
  let wakeLock = null;
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      }
    } catch (e) { /* ignore */ }
  }
  function releaseWakeLock() {
    try { if (wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) { /* ignore */ }
  }

  /* ================================================================
     Images: find the file (any common extension), cache, preload
     ================================================================ */
  const IMG_EXTS = ["jpg", "jpeg", "png", "webp", "gif", "JPG", "JPEG", "PNG", "WEBP", "avif"];
  const imageCache = new Map();
  let extPref = null; // remember the extension that worked last, try it first

  function candidateUrls(puzzle, set, name) {
    const entry = (((ALGS[puzzle] || {})[set]) || {})[name] || {};
    if (entry.image) return [entry.image];
    const exts = extPref ? [extPref, ...IMG_EXTS.filter((e) => e !== extPref)] : IMG_EXTS;
    // "Case 1" also tries "Case1" in case the file has no space
    const names = [name];
    const noSpace = name.replace(/\s+/g, "");
    if (noSpace !== name) names.push(noSpace);
    const urls = [];
    for (const n of names) {
      const base = `images/${encodeURIComponent(puzzle)}/${encodeURIComponent(set)}/${encodeURIComponent(n)}`;
      for (const e of exts) urls.push(`${base}.${e}`);
    }
    return urls;
  }

  function canLoad(url) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(true);
      im.onerror = () => resolve(false);
      im.src = url;
    });
  }

  function resolveImage(name, puzzle, set) {
    const key = `${puzzle}/${set}/${name}`;
    if (!imageCache.has(key)) {
      imageCache.set(key, (async () => {
        const entry = (((ALGS[puzzle] || {})[set]) || {})[name] || {};
        for (const url of candidateUrls(puzzle, set, name)) {
          if (await canLoad(url)) {
            if (!entry.image) extPref = url.split(".").pop();
            return url;
          }
        }
        return null;
      })());
    }
    return imageCache.get(key);
  }

  /* ================================================================
     Review tab
     ================================================================ */
  const reviewGrid = $("reviewGrid");
  const reviewDetail = $("reviewDetail");
  const reviewImg = $("reviewImg");
  const reviewNoImg = $("reviewNoImg");
  const review = { name: null, token: 0 };

  function renderReviewGrid() {
    reviewGrid.textContent = "";
    for (const name of casesOf()) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = name;
      b.dataset.name = name;
      b.addEventListener("click", () => showReviewCase(name));
      reviewGrid.appendChild(b);
    }
  }

  function clearReview() {
    review.name = null;
    review.token++;
    reviewDetail.hidden = true;
    for (const b of reviewGrid.children) b.classList.remove("on");
  }

  async function showReviewCase(name) {
    const puzzle = settings.puzzle;
    const set = settings.set;
    review.name = name;
    const token = ++review.token;
    for (const b of reviewGrid.children) b.classList.toggle("on", b.dataset.name === name);

    const t = caseTexts(puzzle, set, name);
    $("reviewName").textContent = `${set} - ${name}`;
    $("reviewSetup").textContent = t.setup || "Not added yet";
    $("reviewSetupNote").textContent = t.auto ? "(auto-made by reversing the algorithm)" : "";
    $("reviewAlgorithm").textContent = t.alg || "Not added yet (add it in algs.js)";
    reviewImg.hidden = true;
    reviewNoImg.hidden = true;
    reviewDetail.hidden = false;
    reviewDetail.scrollIntoView({ block: "nearest", behavior: "smooth" });

    const url = await resolveImage(name, puzzle, set);
    if (token !== review.token) return;
    if (url) {
      reviewImg.src = url;
      reviewImg.hidden = false;
    } else {
      reviewNoImg.hidden = false;
      reviewNoImg.textContent = `Image not found. Looked for images/${puzzle}/${set}/${name}.jpg (or .png etc.)`;
    }
  }

  function stepReview(delta) {
    const all = casesOf();
    if (!all.length) return;
    const i = review.name ? all.indexOf(review.name) : (delta > 0 ? -1 : 0);
    showReviewCase(all[(((i + delta) % all.length) + all.length) % all.length]);
  }
  $("reviewPrev").addEventListener("click", () => stepReview(-1));
  $("reviewNext").addEventListener("click", () => stepReview(1));

  /* ================================================================
     Session
     ================================================================ */
  const stage = $("stage");
  const caseImg = $("caseImg");
  const placeholder = $("placeholder");
  const placeholderText = $("placeholderText");
  const overlay = $("overlay");
  const overlayBig = $("overlayBig");
  const overlaySmall = $("overlaySmall");
  const barFill = $("barFill");
  const caseNameEl = $("caseName");
  const repLabel = $("repLabel");
  const timeLabel = $("timeLabel");
  const leftLabel = $("leftLabel");
  const missBtn = $("missBtn");
  const lastBtn = $("lastBtn");
  const revealPanel = $("revealPanel");

  const S = {
    phase: "idle", // idle | countdown | running | paused | revealed
    puzzle: null, set: null, list: [], order: "shuffle", showName: false,
    total: 0, // total reps for this session, 0 = unlimited
    bag: [], bagIdx: 0, lastPulled: null, queue: [],
    current: null, shown: false, curMissed: false,
    prevName: null, prevMissed: false, // the case before the current one
    caseStart: null, duration: 3000, sessionMs: 0, lastFrame: 0, reps: 0,
    stats: {}, missedList: [],
    showToken: 0, cdTimer: null, raf: null,
  };

  // ----- picking the next case -----
  function pullNext() {
    if (S.order === "selected") {
      const n = S.list[S.bagIdx % S.list.length];
      S.bagIdx++;
      return n;
    }
    // shuffle: go through every case once before any repeats
    if (S.bagIdx >= S.bag.length) {
      S.bag = shuffle(S.list.slice());
      if (S.bag.length > 1 && S.bag[0] === S.lastPulled) {
        const j = 1 + Math.floor(Math.random() * (S.bag.length - 1));
        [S.bag[0], S.bag[j]] = [S.bag[j], S.bag[0]];
      }
      S.bagIdx = 0;
    }
    const n = S.bag[S.bagIdx++];
    S.lastPulled = n;
    return n;
  }

  // keep a few cases queued up and preloaded so there is never a flicker
  function fillQueue() {
    while (S.queue.length < 4) {
      const n = pullNext();
      S.queue.push(n);
      resolveImage(n, S.puzzle, S.set);
    }
  }

  // ----- overlay / reveal helpers -----
  function showOverlay(big, small, isWord) {
    overlayBig.textContent = big;
    overlayBig.classList.toggle("word", !!isWord);
    overlaySmall.textContent = small || "";
    overlay.hidden = false;
  }
  const hideOverlay = () => { overlay.hidden = true; };
  const hideReveal = () => { revealPanel.hidden = true; };

  function updateLabels() {
    repLabel.textContent = S.total ? `Rep ${S.reps} / ${S.total}` : "Rep " + S.reps;
    timeLabel.textContent = fmtTime(S.sessionMs);
  }

  function updateMissBtn() {
    missBtn.classList.toggle("on", S.curMissed);
    missBtn.textContent = S.curMissed ? "Marked missed (M)" : "Missed it (M)";
  }

  function updateLastBtn() {
    lastBtn.disabled = !S.prevName;
    lastBtn.classList.toggle("on", S.prevMissed);
    lastBtn.textContent = S.prevMissed ? "Last marked missed (L)" : "Last was missed (L)";
  }

  function fillReveal() {
    const t = caseTexts(S.puzzle, S.set, S.current);
    $("revealName").textContent = `${S.set} - ${S.current}`;
    $("revealSetup").textContent = t.setup || "Not added yet";
    $("setupNote").textContent = t.auto ? "(auto-made by reversing the algorithm)" : "";
    $("revealAlgorithm").textContent = t.alg || "Not added yet (add it in algs.js)";
  }

  // ----- showing a case -----
  function nextCase() {
    fillQueue();
    const name = S.queue.shift();
    fillQueue();
    showCase(name);
  }

  async function showCase(name) {
    const token = ++S.showToken;
    // the case we are leaving becomes "the last one" (only if it was actually shown)
    if (S.current && S.shown) {
      S.prevName = S.current;
      S.prevMissed = S.curMissed;
    }
    S.caseStart = null;
    S.shown = false;
    S.current = name;
    S.curMissed = false;
    updateMissBtn();
    updateLastBtn();

    const url = await resolveImage(name, S.puzzle, S.set);
    if (token !== S.showToken || S.phase === "idle") return;

    if (url) {
      caseImg.src = url;
      caseImg.hidden = false;
      placeholder.hidden = true;
      try { await caseImg.decode(); } catch (e) { /* ignore */ }
    } else {
      caseImg.hidden = true;
      placeholder.hidden = false;
      placeholderText.textContent = `Looked for images/${S.puzzle}/${S.set}/${name}.jpg (or .png etc.)`;
    }
    if (token !== S.showToken || S.phase === "idle") return;

    caseNameEl.textContent = S.showName ? name : "";
    S.stats[name].shown++;
    S.reps++;
    S.shown = true;
    barFill.style.width = "100%";
    beep(880, 40);
    updateLabels();
    if (S.phase === "running") S.caseStart = performance.now();
  }

  // ----- the clock (runs every frame) -----
  function tick() {
    S.raf = requestAnimationFrame(tick);
    const now = performance.now();
    const dt = now - S.lastFrame;
    S.lastFrame = now;
    if (S.phase !== "running") return;

    S.sessionMs += Math.min(dt, 250);
    timeLabel.textContent = fmtTime(S.sessionMs);
    if (S.caseStart === null) return;

    const elapsed = Math.max(0, now - S.caseStart);
    const frac = clamp(elapsed / S.duration, 0, 1);
    barFill.style.width = (100 * (1 - frac)) + "%";
    leftLabel.textContent = (Math.max(0, S.duration - elapsed) / 1000).toFixed(1);
    if (elapsed >= S.duration) {
      if (S.total && S.reps >= S.total) {
        beep(1100, 200);
        stopSession(); // all rounds done
      } else {
        nextCase();
      }
    }
  }

  // ----- start / countdown / stop -----
  function startSession(list) {
    S.puzzle = settings.puzzle;
    S.set = settings.set;
    S.list = list;
    S.order = settings.order;
    S.showName = settings.showName;
    S.duration = settings.seconds * 1000;
    S.total = settings.rounds * list.length;
    S.bag = []; S.bagIdx = 0; S.lastPulled = null; S.queue = [];
    S.current = null; S.shown = false; S.caseStart = null; S.curMissed = false;
    S.prevName = null; S.prevMissed = false;
    S.sessionMs = 0; S.reps = 0;
    S.stats = {};
    for (const n of list) S.stats[n] = { shown: 0, missed: 0 };

    if (settings.sound) ensureAudio();
    showScreen("session");
    hideReveal();
    hideOverlay();
    caseImg.hidden = true;
    placeholder.hidden = true;
    caseNameEl.textContent = "";
    barFill.style.width = "100%";
    leftLabel.textContent = "-";
    updateMissBtn();
    updateLastBtn();
    updateLabels();
    requestWakeLock();

    cancelAnimationFrame(S.raf);
    S.lastFrame = performance.now();
    S.raf = requestAnimationFrame(tick);

    fillQueue(); // starts loading images while the countdown runs
    runCountdown();
  }

  function runCountdown() {
    S.phase = "countdown";
    let n = 3;
    const step = () => {
      if (S.phase !== "countdown") return;
      if (n === 0) {
        hideOverlay();
        S.phase = "running";
        beep(1100, 120);
        nextCase();
        return;
      }
      showOverlay(String(n), "Get ready - Esc to cancel");
      beep(520, 80);
      n--;
      S.cdTimer = setTimeout(step, 1000);
    };
    step();
  }

  function stopSession() {
    if (S.phase === "idle") return;
    clearTimeout(S.cdTimer);
    S.showToken++;
    cancelAnimationFrame(S.raf);
    S.phase = "idle";
    releaseWakeLock();
    hideOverlay();
    hideReveal();
    if (S.reps === 0) { showScreen("setup"); return; }
    renderSummary();
    showScreen("summary");
  }

  // ----- pause / resume / reveal / skip / missed -----
  function resumeCurrent() {
    hideOverlay();
    hideReveal();
    S.phase = "running";
    S.caseStart = S.shown ? performance.now() : null; // timer restarts on the same case
  }

  function togglePause() {
    if (S.phase === "running") {
      S.phase = "paused";
      showOverlay("Paused", "Space to resume - the timer restarts on this case", true);
    } else if (S.phase === "paused" || S.phase === "revealed") {
      resumeCurrent();
    }
  }

  function reveal() {
    if (S.phase === "revealed") { resumeCurrent(); return; }
    if ((S.phase !== "running" && S.phase !== "paused") || !S.current) return;
    S.phase = "revealed";
    hideOverlay();
    fillReveal();
    revealPanel.hidden = false;
    revealPanel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function skip() {
    if (S.phase === "idle" || S.phase === "countdown") return;
    if (S.total && S.reps >= S.total) { stopSession(); return; }
    hideOverlay();
    hideReveal();
    S.phase = "running";
    nextCase();
  }

  // mark the case on screen as missed (press again to undo)
  function toggleMissed() {
    if (S.phase === "idle" || S.phase === "countdown" || !S.shown || !S.current) return;
    S.curMissed = !S.curMissed;
    S.stats[S.current].missed += S.curMissed ? 1 : -1;
    updateMissBtn();
  }

  // mark the case BEFORE the one on screen as missed (press again to undo)
  function toggleLastMissed() {
    if (S.phase === "idle" || S.phase === "countdown" || !S.prevName) return;
    S.prevMissed = !S.prevMissed;
    S.stats[S.prevName].missed += S.prevMissed ? 1 : -1;
    updateLastBtn();
  }

  $("pauseBtn").addEventListener("click", togglePause);
  $("revealBtn").addEventListener("click", reveal);
  $("missBtn").addEventListener("click", toggleMissed);
  $("lastBtn").addEventListener("click", toggleLastMissed);
  $("skipBtn").addEventListener("click", skip);
  $("stopBtn").addEventListener("click", stopSession);
  $("resumeBtn").addEventListener("click", resumeCurrent);
  stage.addEventListener("click", () => {
    if (S.phase === "running" || S.phase === "paused") togglePause();
  });
  // so Space never "presses" a button that was just clicked
  $("sessionScreen").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) b.blur();
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;

    // Review tab: left/right arrows move between cases
    if (S.phase === "idle") {
      const tag = (e.target && e.target.tagName) || "";
      if (!screens.review.hidden && tag !== "INPUT" && tag !== "SELECT" && tag !== "TEXTAREA") {
        if (k === "ArrowRight") stepReview(1);
        else if (k === "ArrowLeft") stepReview(-1);
      }
      return;
    }

    if (k === " " || k === "Spacebar") {
      e.preventDefault();
      if (e.repeat) return;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      togglePause();
    } else if (k === "r" || k === "R") {
      if (!e.repeat) reveal();
    } else if (k === "m" || k === "M") {
      if (!e.repeat) toggleMissed();
    } else if (k === "l" || k === "L") {
      if (!e.repeat) toggleLastMissed();
    } else if (k === "ArrowRight") {
      skip();
    } else if (k === "Escape") {
      stopSession();
    }
  });
  document.addEventListener("keyup", (e) => {
    if (S.phase !== "idle" && e.key === " ") e.preventDefault();
  });

  // pause automatically if you switch tabs, wake lock comes back when you return
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (S.phase === "running") togglePause();
    } else if (S.phase !== "idle") {
      requestWakeLock();
    }
  });

  /* ================================================================
     Summary screen
     ================================================================ */
  function renderSummary() {
    $("sumReps").textContent = S.reps;
    $("sumTime").textContent = fmtTime(S.sessionMs);
    const body = $("sumBody");
    body.textContent = "";
    const rows = Object.entries(S.stats)
      .filter(([, v]) => v.shown > 0)
      .sort((a, b) => b[1].missed - a[1].missed || b[1].shown - a[1].shown);
    for (const [name, v] of rows) {
      const tr = document.createElement("tr");
      for (const text of [name, v.shown, v.missed]) {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      }
      body.appendChild(tr);
    }
    S.missedList = rows.filter(([, v]) => v.missed > 0).map(([n]) => n);
    $("drillMissedBtn").disabled = S.missedList.length === 0;
  }

  $("againBtn").addEventListener("click", () => startSession(S.list.slice()));
  $("backBtn").addEventListener("click", () => { showScreen("setup"); });
  $("drillMissedBtn").addEventListener("click", () => {
    selected = S.missedList.slice();
    refreshSelectionUI();
    showScreen("setup");
  });

  startBtn.addEventListener("click", () => {
    if (!selected.length) return;
    startSession(selected.slice());
  });

  /* ================================================================
     Go
     ================================================================ */
  fillSelect(puzzleSelect, Object.keys(ALGS), settings.puzzle);
  fillSelect(reviewPuzzle, Object.keys(ALGS), settings.puzzle);
  setSeconds(settings.seconds);
  setRounds(settings.rounds);
  refreshSets();
  showScreen("setup");
})();

// 🎶 꼬룡이 도레미 실로폰 & 클래식 DDR 리듬 댄스 스튜디오 (v28)
// 100% Offline Web Audio Marimba/Xylophone + Beat-Locked Classic 4-Lane DDR Rhythm Game + 4 Brothers Original PNG Dance Stage!
(function () {
  function getApi() { return window.KKORYONG_API || null; }
  function isVi() {
    const api = getApi();
    return Boolean(api && api.getState().langMode === "vi");
  }
  function getLang() {
    const api = getApi();
    return (api && api.getState().langMode) || "both";
  }

  // ==================== 1. STUDIO WEB AUDIO MARIMBA & DRUM ENGINE ====================
  let audioCtx = null;
  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Warm wooden xylophone / marimba synthesis (fundamental + wooden 4th overtone + crisp mallet pop)
  function playMarimba(midi, when = 0, duration = 0.45, volume = 0.42, bright = true) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = when > 0 ? when : ctx.currentTime;
    const freq = midiToFreq(midi);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.linearRampToValueAtTime(volume, t0 + 0.008);
    master.gain.exponentialRampToValueAtTime(0.001, t0 + Math.max(0.18, duration));
    master.connect(ctx.destination);

    // Body fundamental (warm sine)
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, t0);
    osc1.connect(master);
    osc1.start(t0);
    osc1.stop(t0 + Math.max(0.22, duration + 0.05));

    // Wooden resonance harmonic (~3.98x for authentic marimba/xylophone bell character)
    if (bright) {
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2.0, t0);
      g2.gain.setValueAtTime(volume * 0.24, t0);
      g2.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.min(0.18, duration * 0.55));
      osc2.connect(g2);
      g2.connect(ctx.destination);
      osc2.start(t0);
      osc2.stop(t0 + 0.2);

      // Cute wooden mallet click transient
      const osc3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 3.98, t0);
      g3.gain.setValueAtTime(volume * 0.14, t0);
      g3.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.045);
      osc3.connect(g3);
      g3.connect(ctx.destination);
      osc3.start(t0);
      osc3.stop(t0 + 0.055);
    }
  }

  function playKick(when = 0, vol = 0.34) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = when > 0 ? when : ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(138, t0);
    osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.11);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.15);
  }

  function playWoodTick(when = 0, accent = false) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = when > 0 ? when : ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(accent ? 1040 : 760, t0);
    osc.frequency.exponentialRampToValueAtTime(accent ? 620 : 480, t0 + 0.04);
    g.gain.setValueAtTime(accent ? 0.16 : 0.09, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.06);
  }

  function playBassPulse(midi, when = 0, vol = 0.18) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = when > 0 ? when : ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(midiToFreq(midi), t0);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.30);
  }

  function playHitSparkle(tier) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const freqs = tier === "PERFECT" ? [1046.5, 1318.5, 1568] : tier === "GOOD" ? [880, 1174.6] : [784];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t0 + idx * 0.03);
      g.gain.setValueAtTime(0.09, t0 + idx * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + idx * 0.03 + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0 + idx * 0.03);
      osc.stop(t0 + idx * 0.03 + 0.16);
    });
  }

  // ==================== 2. XYLOPHONE KEYS & 5 BELOVED SONGS ====================
  // MIDI: C4=60, D4=62, E4=64, F4=65, G4=67, A4=69, B4=71, C5=72
  const XYLO_KEYS = [
    { midi: 60, ko: "도",  vi: "Đô",  en: "C",  color: "#EF4444", dark: "#B91C1C", light: "#FCA5A5", hPct: 100 },
    { midi: 62, ko: "레",  vi: "Rê",  en: "D",  color: "#F97316", dark: "#C2410C", light: "#FDBA74", hPct: 95 },
    { midi: 64, ko: "미",  vi: "Mi",  en: "E",  color: "#FACC15", dark: "#B45309", light: "#FEF08A", hPct: 90 },
    { midi: 65, ko: "파",  vi: "Pha", en: "F",  color: "#22C55E", dark: "#15803D", light: "#86EFAC", hPct: 85 },
    { midi: 67, ko: "솔",  vi: "Son", en: "G",  color: "#06B6D4", dark: "#0E7490", light: "#67E8F9", hPct: 80 },
    { midi: 69, ko: "라",  vi: "La",  en: "A",  color: "#3B82F6", dark: "#1D4ED8", light: "#93C5FD", hPct: 75 },
    { midi: 71, ko: "시",  vi: "Si",  en: "B",  color: "#8B5CF6", dark: "#6D28D9", light: "#C4B5FD", hPct: 70 },
    { midi: 72, ko: "도↑", vi: "Đô↑", en: "C5", color: "#EC4899", dark: "#BE185D", light: "#F9A8D4", hPct: 65 },
  ];

  // Helper: map MIDI pitch organically onto 4 DDR lanes (0=Left/Kkoryong, 1=Down/Gwiryeong, 2=Up/Ttungryong, 3=Right/Naryong)
  function pitchToLane(midi) {
    if (midi <= 62) return 0; // C4, D4
    if (midi <= 65) return 1; // E4, F4
    if (midi <= 69) return 2; // G4, A4
    return 3;                 // B4, C5+
  }

  function buildTrack(seq, bassCycle) {
    // seq items: [midi, durBeats, optionalLane]
    let beat = 2.0; // 2-beat lead-in countdown!
    const notes = [];
    seq.forEach((item) => {
      const midi = item[0];
      const dur = item[1] || 1;
      if (midi > 0) {
        const lane = item[2] !== undefined ? item[2] : pitchToLane(midi);
        notes.push({
          beat,
          midi,
          lane,
          dur,
          hit: false,
          missed: false,
          ghostPlayed: false,
        });
      }
      beat += dur;
    });
    return { notes, totalBeats: beat + 2.0, bassCycle: bassCycle || [48, 53, 55, 48] };
  }

  const SONGS = [
    {
      id: "twinkle",
      emoji: "⭐",
      ko: "작은별",
      vi: "Ngôi Sao Nhỏ",
      fullKo: "⭐ 반짝반짝 작은별",
      fullVi: "⭐ Ngôi Sao Lấp Lánh",
      bpmEasy: 92,
      bpmFun: 118,
      xyloSeq: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60],
      build: () => buildTrack([
        [60, 1, 0], [60, 1, 0], [67, 1, 2], [67, 1, 2], [69, 1, 3], [69, 1, 3], [67, 2, 2],
        [65, 1, 1], [65, 1, 1], [64, 1, 1], [64, 1, 1], [62, 1, 0], [62, 1, 0], [60, 2, 0],
        [67, 1, 2], [67, 1, 2], [65, 1, 1], [65, 1, 1], [64, 1, 1], [64, 1, 1], [62, 2, 0],
        [67, 1, 2], [67, 1, 2], [65, 1, 1], [65, 1, 1], [64, 1, 1], [64, 1, 1], [62, 2, 0],
        [60, 1, 0], [60, 1, 0], [67, 1, 2], [67, 1, 2], [69, 1, 3], [69, 1, 3], [67, 2, 2],
        [65, 1, 1], [65, 1, 1], [64, 1, 1], [64, 1, 1], [62, 1, 0], [62, 1, 0], [60, 2, 0],
      ], [48, 53, 55, 48]),
    },
    {
      id: "butterfly",
      emoji: "🦋",
      ko: "나비야",
      vi: "Con Bướm",
      fullKo: "🦋 나비야 나비야",
      fullVi: "🦋 Con Bướm Xinh",
      bpmEasy: 96,
      bpmFun: 122,
      xyloSeq: [67, 64, 64, 65, 62, 62, 60, 62, 64, 65, 67, 67, 67],
      build: () => buildTrack([
        [67, 1, 2], [64, 1, 1], [64, 2, 1], [65, 1, 2], [62, 1, 0], [62, 2, 0],
        [60, 1, 0], [62, 1, 1], [64, 1, 2], [65, 1, 2], [67, 1, 3], [67, 1, 3], [67, 2, 3],
        [67, 1, 2], [64, 1, 1], [64, 2, 1], [65, 1, 2], [62, 1, 0], [62, 2, 0],
        [60, 1, 0], [64, 1, 1], [67, 1, 2], [67, 1, 3], [64, 2, 1], [0, 2],
        [62, 1, 0], [62, 1, 0], [62, 1, 0], [62, 1, 0], [62, 1, 1], [64, 1, 2], [65, 2, 2],
        [64, 1, 1], [64, 1, 1], [64, 1, 1], [64, 1, 1], [64, 1, 2], [65, 1, 2], [67, 2, 3],
        [67, 1, 2], [64, 1, 1], [64, 2, 1], [65, 1, 2], [62, 1, 0], [62, 2, 0],
        [60, 1, 0], [64, 1, 1], [67, 1, 2], [67, 1, 3], [60, 2, 0],
      ], [48, 55, 48, 55]),
    },
    {
      id: "three_bears",
      emoji: "🐻",
      ko: "곰세마리",
      vi: "Ba Chú Gấu",
      fullKo: "🐻 곰 세 마리",
      fullVi: "🐻 Ba Chú Gấu Dễ Thương",
      bpmEasy: 100,
      bpmFun: 126,
      xyloSeq: [60, 60, 60, 60, 60, 64, 67, 67, 64, 60, 67, 67, 64, 67, 67, 64, 60, 60, 60],
      build: () => buildTrack([
        [60, 1, 0], [60, 0.5, 0], [60, 0.5, 0], [60, 1, 0], [60, 1, 0],
        [64, 1, 1], [67, 1, 2], [67, 0.5, 2], [64, 0.5, 1], [60, 2, 0],
        [67, 1, 2], [67, 1, 2], [64, 1, 1], [67, 1, 2], [67, 1, 2], [64, 1, 1],
        [60, 1, 0], [60, 1, 0], [60, 2, 0],
        [67, 1, 2], [67, 1, 2], [64, 1, 1], [60, 1, 0], [67, 1, 2], [67, 1, 2], [67, 2, 3],
        [67, 1, 2], [67, 1, 2], [64, 1, 1], [60, 1, 0], [67, 1, 2], [67, 1, 2], [67, 2, 3],
        [67, 1, 2], [67, 1, 2], [64, 1, 1], [60, 1, 0], [67, 1, 2], [67, 0.5, 2], [69, 0.5, 3], [67, 2, 2],
        [72, 1, 3], [67, 1, 2], [72, 1, 3], [67, 1, 2], [64, 1, 1], [62, 1, 0], [60, 2, 0],
      ], [48, 48, 55, 48]),
    },
    {
      id: "birthday",
      emoji: "🎂",
      ko: "생일축하",
      vi: "Sinh Nhật",
      fullKo: "🎂 생일 축하해요",
      fullVi: "🎂 Chúc Mừng Sinh Nhật",
      bpmEasy: 92,
      bpmFun: 116,
      xyloSeq: [60, 60, 62, 60, 65, 64, 60, 60, 62, 60, 67, 65],
      build: () => buildTrack([
        [60, 1, 0], [60, 1, 0], [62, 1.5, 1], [60, 1.5, 0], [65, 1.5, 2], [64, 2.5, 1],
        [60, 1, 0], [60, 1, 0], [62, 1.5, 1], [60, 1.5, 0], [67, 1.5, 3], [65, 2.5, 2],
        [60, 1, 0], [60, 1, 0], [72, 1.5, 3], [69, 1.5, 2], [65, 1.5, 1], [64, 1.5, 1], [62, 2, 0],
        [71, 1, 3], [71, 1, 3], [69, 1.5, 2], [65, 1.5, 1], [67, 1.5, 2], [65, 2.5, 1],
      ], [48, 53, 55, 53]),
    },
    {
      id: "kkoryong_disco",
      emoji: "🦖",
      ko: "꼬룡댄스",
      vi: "Nhảy Kkoryong",
      fullKo: "🦖 꼬룡이 댄스 파티!",
      fullVi: "🦖 Tiệc Nhảy Kkoryong!",
      bpmEasy: 108,
      bpmFun: 132,
      xyloSeq: [60, 64, 67, 72, 69, 67, 64, 67, 72, 72],
      build: () => buildTrack([
        [60, 1, 0], [64, 1, 1], [67, 1, 2], [72, 1, 3],
        [67, 1, 2], [64, 1, 1], [60, 1, 0], [67, 1, 2],
        [69, 1, 3], [67, 1, 2], [64, 1, 1], [62, 1, 0],
        [60, 1, 0], [64, 1, 1], [67, 2, 2],
        [72, 1, 3], [72, 1, 3], [69, 1, 2], [67, 1, 2],
        [65, 1, 1], [65, 1, 1], [64, 1, 1], [62, 1, 0],
        [60, 0.5, 0], [64, 0.5, 1], [67, 1, 2], [64, 0.5, 1], [67, 0.5, 2], [72, 1, 3],
        [69, 1, 2], [67, 1, 1], [72, 1, 3], [72, 2, 3],
        [60, 1, 0], [62, 1, 1], [64, 1, 2], [67, 1, 3],
        [72, 1, 3], [67, 1, 2], [64, 1, 1], [60, 2, 0],
      ], [48, 53, 55, 57]),
    },
  ];

  // ==================== 3. LANE CONFIG & 4 BROTHERS ASSETS (Rule 17 Original PNGs!) ====================
  const LANES = [
    { arrow: "⬅", color: "#22C55E", glow: "rgba(34, 197, 94, 0.45)",  dark: "#15803D", charId: "kkoryong",   src: "./assets/kkoryong.png?v=19",   ko: "도",  vi: "Đô",  midi: 60 },
    { arrow: "⬇", color: "#38BDF8", glow: "rgba(56, 189, 248, 0.45)", dark: "#0369A1", charId: "gwiryeong",  src: "./assets/gwiryeong.png?v=19",  ko: "미",  vi: "Mi",  midi: 64 },
    { arrow: "⬆", color: "#F472B6", glow: "rgba(244, 114, 182, 0.45)",dark: "#BE185D", charId: "ttungryong", src: "./assets/ttungryong.png?v=19", ko: "솔",  vi: "Son", midi: 67 },
    { arrow: "➡", color: "#FACC15", glow: "rgba(250, 204, 21, 0.50)", dark: "#B45309", charId: "naryong",    src: "./assets/naryong.png?v=19",    ko: "도↑", vi: "Đô↑", midi: 72 },
  ];

  const charImgs = {};
  LANES.forEach((l) => {
    const img = new Image();
    img.src = l.src;
    charImgs[l.charId] = img;
  });

  // ==================== 4. MODULE STATE ====================
  let activeTab = "ddr"; // "ddr" | "xylo"
  let selectedSongIdx = 0;
  let speedMode = "baby"; // "baby" (wait-for-me super slow!) | "easy" (slow) | "fun" (brisk)
  let ddrRaf = null;

  const ddr = {
    playing: false,
    finished: false,
    startTime: 0,      // performance.now() ms
    curBeat: 0,        // Smooth frame-driven beat clock (supports Wait-for-Baby pause!)
    waitingNote: null, // Active note gently waiting on target ring in Baby Mode
    bpm: 58,
    notes: [],
    totalBeats: 30,
    bassCycle: [48, 53, 55, 48],
    lastDrumBeat: -1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfects: 0,
    goods: 0,
    nices: 0,
    totalNotes: 0,
    laneFlash: [0, 0, 0, 0],
    broJump: [0, 0, 0, 0],
    broSpin: [0, 0, 0, 0],
    judgeText: "",
    judgeColor: "#FACC15",
    judgeTimer: 0,
    particles: [],
    t: 0,
    lastFrameTs: 0,
  };

  let xyloGuideSongIdx = -1; // -1 = free play, 0..4 = follow-me song
  let xyloGuidePos = 0;
  let xyloSwipeDown = false;
  let xyloLastMidi = -1;

  // ==================== 5. DDR GAME ENGINE (60fps Toddler-Friendly Canvas!) ====================
  function clearPadHints() {
    document.querySelectorAll("#ddrPadsRow [data-ddrlane]").forEach((pad) => {
      pad.classList.remove("hint-now");
    });
  }

  function resetDdrState() {
    const song = SONGS[selectedSongIdx] || SONGS[0];
    const built = song.build();
    ddr.playing = false;
    ddr.finished = false;
    ddr.curBeat = 0;
    ddr.waitingNote = null;

    // Toddler-calibrated tempo: Baby (~57-66 BPM), Easy (~66-78 BPM), Fun (~92-108 BPM)
    if (speedMode === "baby") {
      ddr.bpm = Math.round(song.bpmEasy * 0.62);
    } else if (speedMode === "easy") {
      ddr.bpm = Math.round(song.bpmEasy * 0.72);
    } else {
      ddr.bpm = song.bpmEasy;
    }

    // In Baby & Easy modes, gently smooth out rapid 0.5-beat double-notes so toddlers never feel rushed!
    let notes = built.notes;
    if (speedMode === "baby" || speedMode === "easy") {
      const minGap = speedMode === "baby" ? 1.55 : 1.05;
      let cursor = 2.0;
      notes = built.notes.map((n, idx) => {
        if (idx === 0) {
          cursor = 2.0;
        } else {
          const origGap = Math.max(0.5, built.notes[idx].beat - built.notes[idx - 1].beat);
          cursor += Math.max(minGap, origGap * (speedMode === "baby" ? 1.25 : 1.05));
        }
        return Object.assign({}, n, { beat: cursor });
      });
    }

    ddr.notes = notes;
    ddr.totalBeats = notes.length ? notes[notes.length - 1].beat + 2.4 : built.totalBeats;
    ddr.bassCycle = built.bassCycle;
    ddr.lastDrumBeat = -1;
    ddr.score = 0;
    ddr.combo = 0;
    ddr.maxCombo = 0;
    ddr.perfects = 0;
    ddr.goods = 0;
    ddr.nices = 0;
    ddr.totalNotes = notes.length;
    ddr.laneFlash = [0, 0, 0, 0];
    ddr.broJump = [0, 0, 0, 0];
    ddr.broSpin = [0, 0, 0, 0];
    ddr.judgeText = "";
    ddr.judgeTimer = 0;
    ddr.particles = [];
    clearPadHints();
    hideDdrResultCard();
    updateDdrHeaderStats();
  }

  function startDdrSong() {
    ensureAudioCtx();
    const api = getApi();
    if (api && api.pauseBgm) api.pauseBgm();
    resetDdrState();
    ddr.playing = true;
    ddr.curBeat = 0;
    ddr.waitingNote = null;
    ddr.startTime = performance.now();
    ddr.lastDrumBeat = -1;
    playWoodTick(0, true);
    updatePlayBtnLabel();
  }

  function stopDdrLoop() {
    if (ddrRaf) cancelAnimationFrame(ddrRaf);
    ddrRaf = null;
    ddr.playing = false;
    ddr.waitingNote = null;
    clearPadHints();
    const api = getApi();
    if (api && api.resumeBgm) api.resumeBgm();
  }

  function startDdrLoop() {
    if (ddrRaf) cancelAnimationFrame(ddrRaf);
    ddr.lastFrameTs = performance.now();
    ddrRaf = requestAnimationFrame(ddrTick);
  }

  function getCurrentBeat() {
    return ddr.playing ? ddr.curBeat : 0;
  }

  function spawnDdrParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 90 + Math.random() * 190;
      ddr.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 5 + Math.random() * 6,
        color: i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? "#FACC15" : color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.85,
        shape: i % 2 === 0 ? "star" : "heart",
      });
    }
  }

  function pressDdrLane(laneIdx) {
    ensureAudioCtx();
    if (laneIdx < 0 || laneIdx > 3) return;
    ddr.laneFlash[laneIdx] = 1.0;

    const padEl = document.querySelector(`#ddrPadsRow [data-ddrlane="${laneIdx}"]`);
    if (padEl) {
      padEl.classList.add("pressed");
      setTimeout(() => padEl.classList.remove("pressed"), 120);
    }

    const cv = document.getElementById("ddrCanvas");
    const W = cv ? cv.clientWidth || 360 : 360;
    const H = cv ? cv.clientHeight || 360 : 360;
    const laneX = (laneIdx + 0.5) * (W / 4);
    const hitY = H * 0.86;

    // Idle free-tap preview before pressing Start!
    if (!ddr.playing) {
      const l = LANES[laneIdx];
      playMarimba(l.midi, 0, 0.42, 0.42, true);
      ddr.broJump[laneIdx] = 1.0;
      spawnDdrParticles(laneX, hitY, l.color, 12);
      return;
    }

    const curBeat = getCurrentBeat();
    // Super kid-friendly generous hit windows (in beats)
    const maxWin  = speedMode === "baby" ? 1.35 : speedMode === "easy" ? 0.95 : 0.58;
    const perfWin = speedMode === "baby" ? 0.65 : speedMode === "easy" ? 0.36 : 0.22;
    const goodWin = speedMode === "baby" ? 1.05 : speedMode === "easy" ? 0.65 : 0.40;

    let bestNote = null;
    let bestDiff = 999;
    if (ddr.waitingNote && !ddr.waitingNote.hit && ddr.waitingNote.lane === laneIdx) {
      bestNote = ddr.waitingNote;
      bestDiff = 0;
    } else {
      for (let i = 0; i < ddr.notes.length; i++) {
        const n = ddr.notes[i];
        if (n.hit || n.missed || n.lane !== laneIdx) continue;
        const diff = Math.abs(n.beat - curBeat);
        if (diff <= maxWin && diff < bestDiff) {
          bestDiff = diff;
          bestNote = n;
        }
      }
    }

    if (bestNote) {
      bestNote.hit = true;
      bestNote.ghostPlayed = true;
      if (ddr.waitingNote === bestNote) ddr.waitingNote = null;
      playMarimba(bestNote.midi, 0, Math.max(0.35, bestNote.dur * (60 / ddr.bpm)), 0.48, true);

      let tier = "NICE";
      let pts = 60;
      let col = "#38BDF8";
      let msg = isVi() ? "TUYỆT! 🌟" : "좋아요! 🌟";
      if (bestDiff <= perfWin) {
        tier = "PERFECT";
        pts = 100;
        col = "#FACC15";
        msg = "PERFECT! ✨";
        ddr.perfects += 1;
        ddr.broSpin[laneIdx] = 1.0;
      } else if (bestDiff <= goodWin) {
        tier = "GOOD";
        pts = 80;
        col = "#F472B6";
        msg = "GOOD! 💖";
        ddr.goods += 1;
      } else {
        ddr.nices += 1;
      }

      playHitSparkle(tier);
      ddr.combo += 1;
      if (ddr.combo > ddr.maxCombo) ddr.maxCombo = ddr.combo;
      const feverMult = ddr.combo >= 8 ? 2 : 1;
      ddr.score += pts * feverMult;
      ddr.broJump[laneIdx] = 1.0;
      if (ddr.combo >= 8) {
        // Fever: all 4 brothers bounce together!
        for (let b = 0; b < 4; b++) ddr.broJump[b] = Math.max(ddr.broJump[b], 0.72);
      }
      ddr.judgeText = ddr.combo >= 5 ? `${msg}  ${ddr.combo}🔥` : msg;
      ddr.judgeColor = col;
      ddr.judgeTimer = 0.72;
      spawnDdrParticles(laneX, hitY, LANES[laneIdx].color, tier === "PERFECT" ? 24 : 14);
      updateDdrHeaderStats();
    } else {
      // Gentle playful bounce even on empty lane tap (never harsh!)
      playMarimba(LANES[laneIdx].midi, 0, 0.20, 0.18, false);
      ddr.broJump[laneIdx] = Math.max(ddr.broJump[laneIdx], 0.45);
    }
  }

  function finishDdrSong() {
    ddr.playing = false;
    ddr.finished = true;
    updatePlayBtnLabel();

    const hits = ddr.perfects + ddr.goods + ddr.nices;
    const pct = ddr.totalNotes ? Math.round((hits / ddr.totalNotes) * 100) : 100;
    const stars = pct >= 75 ? 3 : pct >= 40 ? 2 : 1;
    const paintGain = stars === 3 ? 5 : stars === 2 ? 3 : 2;

    const api = getApi();
    if (api) {
      const st = api.getState();
      st.paint = (st.paint || 0) + paintGain;
      st.ddrWins = (st.ddrWins || 0) + 1;
      api.saveState();
      api.refreshHUD();
      api.playSfx("fanfare", 0.78);
      if (stars >= 2) api.awardRandomSticker();
      if (window.KKORYONG_ADVENTURE && window.KKORYONG_ADVENTURE.markStepDone) {
        window.KKORYONG_ADVENTURE.markStepDone("focus");
      }
    }

    // Celebrate!
    const cv = document.getElementById("ddrCanvas");
    if (cv) {
      const W = cv.clientWidth || 360;
      const H = cv.clientHeight || 360;
      for (let i = 0; i < 4; i++) {
        ddr.broJump[i] = 1.0;
        ddr.broSpin[i] = 1.0;
        spawnDdrParticles((i + 0.5) * (W / 4), H * 0.35, LANES[i].color, 18);
      }
    }

    showDdrResultCard(stars, pct, paintGain);
  }

  function showDdrResultCard(stars, pct, paintGain) {
    const card = document.getElementById("ddrResultOverlay");
    if (!card) return;
    const vi = isVi();
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    card.innerHTML = `
      <div class="ddr-result-box">
        <div class="ddr-res-stars">${starStr}</div>
        <div class="ddr-res-title">${vi ? "Nhảy siêu đỉnh luôn! 🎉" : "최고의 리듬 댄서! 🎉"}</div>
        <div class="ddr-res-stats">
          <span>🏆 ${ddr.score}</span>
          <span>🔥 ${ddr.maxCombo} COMBO</span>
          <span>🎯 ${pct}%</span>
        </div>
        <div class="ddr-res-reward">🎁 ${vi ? `Tặng màu phép 🎨 +${paintGain}!` : `마법 물감 🎨 +${paintGain}개 선물!`}</div>
        <div class="ddr-res-actions">
          <button class="candy-btn candy-green" id="btnDdrReplay">${vi ? "🔄 Nhảy lại" : "🔄 다시 추기"}</button>
          <button class="candy-btn candy-pink" id="btnDdrNextSong">${vi ? "🎵 Bài tiếp" : "🎵 다음 곡"}</button>
        </div>
      </div>
    `;
    card.style.display = "flex";
    const rBtn = document.getElementById("btnDdrReplay");
    if (rBtn) rBtn.onclick = () => startDdrSong();
    const nBtn = document.getElementById("btnDdrNextSong");
    if (nBtn) nBtn.onclick = () => {
      selectedSongIdx = (selectedSongIdx + 1) % SONGS.length;
      renderSongChips();
      startDdrSong();
    };
  }

  function hideDdrResultCard() {
    const card = document.getElementById("ddrResultOverlay");
    if (card) card.style.display = "none";
  }

  function ddrTick(now) {
    ddrRaf = requestAnimationFrame(ddrTick);
    const dt = Math.min(0.05, Math.max(0.001, (now - ddr.lastFrameTs) / 1000));
    ddr.lastFrameTs = now;
    ddr.t += dt;

    // Decay animations
    for (let i = 0; i < 4; i++) {
      ddr.laneFlash[i] = Math.max(0, ddr.laneFlash[i] - dt * 4.5);
      ddr.broJump[i] = Math.max(0, ddr.broJump[i] - dt * 2.8);
      ddr.broSpin[i] = Math.max(0, ddr.broSpin[i] - dt * 2.4);
    }
    ddr.judgeTimer = Math.max(0, ddr.judgeTimer - dt);

    // Update particles
    for (let i = ddr.particles.length - 1; i >= 0; i--) {
      const pt = ddr.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      if (pt.life <= 0) ddr.particles.splice(i, 1);
    }

    // Audio Beat & Toddler Wait-For-Me Engine!
    let curBeat = 0;
    const hintLanes = [false, false, false, false];
    if (ddr.playing) {
      const nextBeat = ddr.curBeat + dt * (ddr.bpm / 60);
      if (speedMode === "baby") {
        // Baby Mode: Hold gently right at target ring until baby taps the glowing button! (0% miss frustration!)
        let blocker = null;
        for (let i = 0; i < ddr.notes.length; i++) {
          const n = ddr.notes[i];
          if (!n.hit && !n.missed && n.beat <= nextBeat) {
            blocker = n;
            break;
          }
        }
        if (blocker) {
          ddr.curBeat = blocker.beat;
          ddr.waitingNote = blocker;
        } else {
          ddr.curBeat = nextBeat;
          ddr.waitingNote = null;
        }
      } else {
        ddr.curBeat = nextBeat;
        ddr.waitingNote = null;
      }

      curBeat = ddr.curBeat;
      const beatInt = Math.floor(curBeat);
      if (!ddr.waitingNote && beatInt >= 0 && beatInt > ddr.lastDrumBeat && curBeat < ddr.totalBeats - 0.5) {
        ddr.lastDrumBeat = beatInt;
        if (beatInt % 2 === 0) {
          playKick(0, 0.26);
          const bassMidi = ddr.bassCycle[Math.floor(beatInt / 2) % ddr.bassCycle.length];
          playBassPulse(bassMidi, 0, 0.14);
        } else {
          playWoodTick(0, beatInt % 4 === 3);
        }
      }

      // Highlight upcoming pad button(s) + gentle ghost assist in Easy/Fun modes
      const missLimit = speedMode === "easy" ? 0.90 : 0.55;
      const hintWin = speedMode === "baby" ? 1.15 : 0.78;
      for (let i = 0; i < ddr.notes.length; i++) {
        const n = ddr.notes[i];
        if (!n.hit && !n.missed) {
          const dB = n.beat - curBeat;
          if (dB <= hintWin && dB >= -0.35) {
            hintLanes[n.lane] = true;
          }
          if (speedMode !== "baby") {
            if (!n.ghostPlayed && curBeat >= n.beat + 0.26) {
              n.ghostPlayed = true;
              playMarimba(n.midi, 0, 0.28, 0.16, false);
            }
            if (curBeat > n.beat + missLimit) {
              n.missed = true;
              ddr.combo = 0;
            }
          }
        }
      }

      if (curBeat >= ddr.totalBeats) {
        clearPadHints();
        finishDdrSong();
      }
    }

    // Sync golden pulsing guide highlight onto the 4 bottom pads!
    document.querySelectorAll("#ddrPadsRow [data-ddrlane]").forEach((pad) => {
      const li = Number(pad.getAttribute("data-ddrlane"));
      pad.classList.toggle("hint-now", !!(ddr.playing && hintLanes[li]));
    });

    drawDdrCanvas(curBeat);
  }

  function drawStar(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDdrArrowShape(ctx, x, y, r, laneIdx, fill, stroke, pulse = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    // 3D Candy Orb Backing
    const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.28, r * 0.1, 0, 0, r);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.28, fill);
    grad.addColorStop(1, stroke);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    // Rotate arrow vector cleanly (0=Left, 1=Down, 2=Up, 3=Right)
    const rotMap = [Math.PI, Math.PI / 2, -Math.PI / 2, 0];
    ctx.rotate(rotMap[laneIdx] || 0);

    // Crisp Chunky White Arrow Icon inside Orb
    const s = r * 0.56;
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(0, -s * 0.85);
    ctx.lineTo(0, -s * 0.34);
    ctx.lineTo(-s * 0.9, -s * 0.34);
    ctx.lineTo(-s * 0.9, s * 0.34);
    ctx.lineTo(0, s * 0.34);
    ctx.lineTo(0, s * 0.85);
    ctx.closePath();
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 4;
    ctx.fill();
    ctx.restore();
  }

  function drawDdrCanvas(curBeat) {
    const cv = document.getElementById("ddrCanvas");
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (cv.width !== targetW || cv.height !== targetH) {
      cv.width = targetW;
      cv.height = targetH;
    }

    const ctx = cv.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const stageH = Math.round(H * 0.33);
    const hitY = Math.round(H * 0.86);
    const laneW = W / 4;
    const fever = ddr.combo >= 8;

    // 1. Top Disco Stage Backdrop (Deep Fairy Night Rainbow!)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, fever ? "#4C1D95" : "#1E1B4B");
    bgGrad.addColorStop(0.35, fever ? "#7E22CE" : "#312E81");
    bgGrad.addColorStop(1, "#0F172A");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Disco Spotlight Beams pulsing to beat
    const beatPulse = ddr.playing ? Math.pow(1 - (curBeat % 1), 2) : (0.5 + 0.5 * Math.sin(ddr.t * 3.5));
    for (let i = 0; i < 4; i++) {
      const lx = (i + 0.5) * laneW;
      const beamAlpha = 0.08 + ddr.laneFlash[i] * 0.28 + (fever ? 0.08 * beatPulse : 0);
      const beamGrad = ctx.createLinearGradient(lx, 0, lx, stageH + 30);
      beamGrad.addColorStop(0, LANES[i].color);
      beamGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = beamAlpha;
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(lx - 10, 0);
      ctx.lineTo(lx + 10, 0);
      ctx.lineTo(lx + laneW * 0.58, stageH + 20);
      ctx.lineTo(lx - laneW * 0.58, stageH + 20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Rainbow Disco Stage Floor Band
    const floorGrad = ctx.createLinearGradient(0, stageH - 12, W, stageH + 8);
    floorGrad.addColorStop(0, "#22C55E");
    floorGrad.addColorStop(0.33, "#38BDF8");
    floorGrad.addColorStop(0.66, "#F472B6");
    floorGrad.addColorStop(1, "#FACC15");
    ctx.fillStyle = floorGrad;
    ctx.globalAlpha = fever ? 0.55 + 0.3 * beatPulse : 0.35;
    ctx.fillRect(0, stageH - 6, W, 8);
    ctx.globalAlpha = 1;

    // 2. Draw ALL 4 Original Brothers Dancing Live on Stage!
    const broBaseSize = Math.min(laneW * 0.86, stageH * 0.86);
    for (let i = 0; i < 4; i++) {
      const lane = LANES[i];
      const img = charImgs[lane.charId];
      const cx = (i + 0.5) * laneW;
      const idleBob = Math.sin(ddr.t * (ddr.playing ? (ddr.bpm / 15) : 4.2) + i * 1.4) * (ddr.playing ? 5 : 3);
      const jumpLift = Math.sin(ddr.broJump[i] * Math.PI) * 26;
      const spinAngle = ddr.broSpin[i] > 0 ? Math.sin(ddr.broSpin[i] * Math.PI * 2) * 0.25 : Math.sin(ddr.t * 3 + i) * 0.05;
      const sx = 1 + ddr.broJump[i] * 0.14;
      const sy = 1 + Math.sin(ddr.broJump[i] * Math.PI) * 0.18;

      // Ground shadow
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.ellipse(cx, stageH - 4, broBaseSize * 0.30, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw LIVE 3D Animated Sprite (0-clipping BRIA RMBG-1.4) with automatic fallback to original PNG!
      const s3d = window.KkoryongSprites3D;
      const animState =
        ddr.broJump[i] > 0.05 || ddr.broSpin[i] > 0.05 || fever
          ? "dance"
          : ddr.playing
          ? "walk"
          : "idle";
      const animSpeed = ddr.playing ? Math.max(0.85, ddr.bpm / 105) : 0.9;
      const drawn3d =
        s3d &&
        s3d.draw(ctx, lane.charId, animState, ddr.t + i * 0.37, cx, stageH - 4 - jumpLift + idleBob * 0.5, broBaseSize, {
          rotation: spinAngle * 0.55,
          scaleX: sx,
          scaleY: sy,
          speedMult: animSpeed,
          sizeBoost: 1.15,
          shadowColor: ddr.laneFlash[i] > 0.15 ? lane.color : null,
          shadowBlur: ddr.laneFlash[i] > 0.15 ? 18 : 0,
        });

      if (!drawn3d && img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.translate(cx, stageH - 6 - jumpLift + idleBob);
        ctx.rotate(spinAngle);
        ctx.scale(sx, sy);
        if (ddr.laneFlash[i] > 0.15) {
          ctx.shadowColor = lane.color;
          ctx.shadowBlur = 18;
        }
        ctx.drawImage(img, -broBaseSize / 2, -broBaseSize * 0.94, broBaseSize, broBaseSize);
        ctx.restore();
      }
    }

    // 3. DDR 4-Lane Highway Grid
    for (let i = 0; i < 4; i++) {
      const x0 = i * laneW;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.075)";
      ctx.fillRect(x0, stageH + 2, laneW, H - stageH - 2);

      // Lane flash column on pad press!
      if (ddr.laneFlash[i] > 0.01) {
        const fg = ctx.createLinearGradient(0, hitY, 0, stageH);
        fg.addColorStop(0, LANES[i].glow);
        fg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.globalAlpha = ddr.laneFlash[i] * 0.85;
        ctx.fillStyle = fg;
        ctx.fillRect(x0 + 2, stageH + 2, laneW - 4, hitY - stageH);
        ctx.restore();
      }

      if (i > 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x0, stageH + 2);
        ctx.lineTo(x0, H);
        ctx.stroke();
      }
    }

    // Scrolling Beat Lines (super gentle slow glide for toddlers!)
    const visibleBeats = speedMode === "baby" ? 5.2 : speedMode === "easy" ? 4.6 : 3.4;
    const travelPx = hitY - (stageH + 14);
    const pxPerBeat = travelPx / visibleBeats;

    if (ddr.playing) {
      const firstBeatLine = Math.ceil(curBeat - 0.5);
      for (let b = firstBeatLine; b <= curBeat + visibleBeats + 1; b++) {
        const y = hitY - (b - curBeat) * pxPerBeat;
        if (y < stageH + 4 || y > H - 4) continue;
        ctx.strokeStyle = b % 4 === 0 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.10)";
        ctx.lineWidth = b % 4 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    // 4. Glowing DDR Receptor Target Bar at hitY
    ctx.save();
    ctx.fillStyle = fever ? "rgba(250, 204, 21, 0.22)" : "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(0, hitY - 26, W, 52);
    ctx.strokeStyle = fever ? "#FDE047" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, hitY - 26); ctx.lineTo(W, hitY - 26);
    ctx.moveTo(0, hitY + 26); ctx.lineTo(W, hitY + 26);
    ctx.stroke();
    ctx.restore();

    const noteRadius = Math.min(24, laneW * 0.31);
    for (let i = 0; i < 4; i++) {
      const cx = (i + 0.5) * laneW;
      const scale = 1 + ddr.laneFlash[i] * 0.18 + beatPulse * 0.05;
      ctx.save();
      ctx.translate(cx, hitY);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.arc(0, 0, noteRadius + 3, 0, Math.PI * 2);
      ctx.fillStyle = ddr.laneFlash[i] > 0.1 ? LANES[i].glow : "rgba(15, 23, 42, 0.55)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = LANES[i].color;
      ctx.stroke();

      // Ghost receptor arrow
      const rotMap = [Math.PI, Math.PI / 2, -Math.PI / 2, 0];
      ctx.rotate(rotMap[i]);
      const s = noteRadius * 0.50;
      ctx.beginPath();
      ctx.moveTo(s, 0);
      ctx.lineTo(0, -s * 0.8);
      ctx.lineTo(0, -s * 0.3);
      ctx.lineTo(-s * 0.82, -s * 0.3);
      ctx.lineTo(-s * 0.82, s * 0.3);
      ctx.lineTo(0, s * 0.3);
      ctx.lineTo(0, s * 0.8);
      ctx.closePath();
      ctx.fillStyle = ddr.laneFlash[i] > 0.1 ? "#FFFFFF" : "rgba(255,255,255,0.42)";
      ctx.fill();
      ctx.restore();
    }

    // 5. Falling DDR Candy Arrow Notes!
    if (ddr.playing) {
      for (let i = 0; i < ddr.notes.length; i++) {
        const n = ddr.notes[i];
        if (n.hit) continue;
        const deltaBeat = n.beat - curBeat;
        if (deltaBeat > visibleBeats + 0.5 || deltaBeat < -0.75) continue;
        const y = hitY - deltaBeat * pxPerBeat;
        if (y < stageH - 12 || y > H + 30) continue;

        const cx = (n.lane + 0.5) * laneW;
        const lane = LANES[n.lane];
        const isWaiting = ddr.waitingNote === n;
        const nearHit = isWaiting || Math.abs(deltaBeat) < (speedMode === "baby" ? 0.55 : 0.34);
        const waitPulse = isWaiting ? 1.14 + 0.12 * Math.sin(ddr.t * 9) : nearHit ? 1.1 : 1.0;

        // Golden "TAP NOW!" halo ring when approaching or waiting on receptor!
        if (nearHit) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, y, noteRadius + (isWaiting ? 12 : 9), 0, Math.PI * 2);
          ctx.strokeStyle = "#FDE047";
          ctx.lineWidth = isWaiting ? 4.5 : 3.5;
          ctx.shadowColor = "#FDE047";
          ctx.shadowBlur = isWaiting ? 18 : 12;
          ctx.stroke();
          ctx.restore();
        }

        drawDdrArrowShape(ctx, cx, y, noteRadius, n.lane, lane.color, lane.dark, waitPulse);

        // Friendly bouncing "👇 톡!" cue above a waiting note in Baby Mode!
        if (isWaiting) {
          const bounceY = y - noteRadius - 22 + Math.sin(ddr.t * 8) * 5;
          ctx.save();
          ctx.font = "900 17px 'Nunito', 'Jua', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineWidth = 5;
          ctx.strokeStyle = "#1E1B4B";
          const cue = isVi() ? "👇 BẤM!" : "👇 톡!";
          ctx.strokeText(cue, cx, bounceY);
          ctx.fillStyle = "#FDE047";
          ctx.fillText(cue, cx, bounceY);
          ctx.restore();
        }
      }

      // Countdown Banner ("3! 2! 1! GO!") during lead-in beats (0..2)
      if (curBeat < 2.0) {
        const label = curBeat < 0.65 ? "3!" : curBeat < 1.3 ? "2!" : "GO!! 🎶";
        ctx.save();
        ctx.font = "900 44px 'Nunito', 'Jua', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#1E1B4B";
        ctx.strokeText(label, W / 2, stageH + (hitY - stageH) * 0.44);
        ctx.fillStyle = "#FDE047";
        ctx.fillText(label, W / 2, stageH + (hitY - stageH) * 0.44);
        ctx.restore();
      }
    } else if (!ddr.finished) {
      // Friendly Idle Invitation Banner
      ctx.save();
      const boxW = Math.min(W - 36, 300);
      const boxH = 62;
      const bx = (W - boxW) / 2;
      const by = stageH + (hitY - stageH) * 0.42 - boxH / 2;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.font = "900 16px 'Nunito', sans-serif";
      ctx.fillStyle = "#FEF08A";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const line1 = isVi() ? "▶ Bấm Bắt Đầu để nhảy DDR!" : "▶ 출발 버튼을 눌러 DDR 시작!";
      const line2 = isVi() ? "Chạm 4 nút mũi tên theo nhịp nhạc 🎶" : "화살표가 내려오면 아래 버튼을 톡! 🎶";
      ctx.fillText(line1, W / 2, by + 22);
      ctx.font = "800 12.5px 'Nunito', sans-serif";
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText(line2, W / 2, by + 44);
      ctx.restore();
    }

    // 6. Floating Judgement Text ("PERFECT! ✨ 12🔥")
    if (ddr.judgeTimer > 0 && ddr.judgeText) {
      ctx.save();
      const pop = 1 + Math.min(0.22, ddr.judgeTimer * 0.35);
      ctx.translate(W / 2, stageH + 34);
      ctx.scale(pop, pop);
      ctx.font = "900 24px 'Nunito', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#1E1B4B";
      ctx.strokeText(ddr.judgeText, 0, 0);
      ctx.fillStyle = ddr.judgeColor;
      ctx.fillText(ddr.judgeText, 0, 0);
      ctx.restore();
    }

    // Fever Badge top-right of stage
    if (fever && ddr.playing) {
      ctx.save();
      ctx.font = "900 13px 'Nunito', sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle = "#FDE047";
      ctx.fillText(`🌈 FEVER x2! (${ddr.combo}🔥)`, W - 10, 18);
      ctx.restore();
    }

    // 7. Particles
    for (let i = 0; i < ddr.particles.length; i++) {
      const pt = ddr.particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      drawStar(ctx, pt.x, pt.y, pt.size, pt.color);
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== 6. DO-RE-MI RAINBOW WOODEN XYLOPHONE ====================
  function renderXyloKeys() {
    const rack = document.getElementById("xyloKeysRack");
    if (!rack) return;
    const lang = getLang();
    const targetMidi = xyloGuideSongIdx >= 0 ? SONGS[xyloGuideSongIdx].xyloSeq[xyloGuidePos] : -1;

    rack.innerHTML = "";
    XYLO_KEYS.forEach((k, idx) => {
      const isGuide = targetMidi === k.midi;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `xylo-bar ${isGuide ? "guide-next" : ""}`;
      btn.setAttribute("data-midi", String(k.midi));
      btn.style.setProperty("--xylo-bg", k.color);
      btn.style.setProperty("--xylo-dark", k.dark);
      btn.style.setProperty("--xylo-light", k.light);
      btn.style.height = `${k.hPct}%`;

      const mainLbl = lang === "vi" ? k.vi : k.ko;
      const subLbl = lang === "both" ? k.vi : k.en;

      btn.innerHTML = `
        <span class="xylo-screw"></span>
        ${isGuide ? '<span class="xylo-star-cue">⭐</span>' : ""}
        <span class="xylo-main-lbl">${mainLbl}</span>
        <span class="xylo-sub-lbl">${subLbl}</span>
        <span class="xylo-screw"></span>
      `;

      const strike = () => strikeXyloKey(k, idx, btn);
      btn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        xyloSwipeDown = true;
        xyloLastMidi = k.midi;
        strike();
      });
      rack.appendChild(btn);
    });
  }

  function strikeXyloKey(keyObj, idx, el) {
    ensureAudioCtx();
    const api = getApi();
    if (api && api.pauseBgm) api.pauseBgm();
    playMarimba(keyObj.midi, 0, 0.65, 0.50, true);

    if (el) {
      el.classList.remove("struck");
      void el.offsetWidth;
      el.classList.add("struck");
      setTimeout(() => el.classList.remove("struck"), 190);
    }

    // Bounce corresponding brother in the xylophone mini-stage!
    const broIdx = Math.min(3, Math.floor(idx / 2));
    const broImg = document.querySelectorAll("#xyloBrosStage img")[broIdx];
    if (broImg) {
      broImg.classList.remove("xylo-hop");
      void broImg.offsetWidth;
      broImg.classList.add("xylo-hop");
    }

    // Floating note emoji above rack!
    const stage = document.getElementById("xyloBrosStage");
    if (stage) {
      const note = document.createElement("span");
      note.className = "xylo-float-note";
      note.textContent = ["🎵", "🎶", "✨", "💖"][idx % 4];
      note.style.left = `${10 + idx * 11}%`;
      note.style.color = keyObj.color;
      stage.appendChild(note);
      setTimeout(() => note.remove(), 800);
    }

    // Advance Follow-Me Guide Song if matching!
    if (xyloGuideSongIdx >= 0) {
      const seq = SONGS[xyloGuideSongIdx].xyloSeq;
      if (seq[xyloGuidePos] === keyObj.midi) {
        xyloGuidePos += 1;
        if (xyloGuidePos >= seq.length) {
          xyloGuidePos = 0;
          if (api) {
            const st = api.getState();
            st.paint = (st.paint || 0) + 2;
            api.saveState();
            api.refreshHUD();
            api.playSfx("fanfare", 0.72);
            api.showToast(isVi()
              ? "🎉 Đánh đàn siêu hay! Tặng 🎨 +2 màu phép!"
              : "🎉 동요 연주 대성공! 마법 물감 🎨 +2개 선물!");
          }
        }
        renderXyloKeys();
        updateXyloBanner();
      }
    }
  }

  function renderXyloSongChips() {
    const strip = document.getElementById("xyloSongStrip");
    if (!strip) return;
    const vi = isVi();
    strip.innerHTML = "";

    const freeBtn = document.createElement("button");
    freeBtn.className = `music-chip ${xyloGuideSongIdx === -1 ? "active" : ""}`;
    freeBtn.textContent = vi ? "🎵 Tự do" : "🎵 자유연주";
    freeBtn.onclick = () => {
      xyloGuideSongIdx = -1;
      xyloGuidePos = 0;
      renderXyloSongChips();
      renderXyloKeys();
      updateXyloBanner();
    };
    strip.appendChild(freeBtn);

    SONGS.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = `music-chip ${xyloGuideSongIdx === i ? "active" : ""}`;
      b.textContent = `${s.emoji} ${vi ? s.vi : s.ko}`;
      b.onclick = () => {
        xyloGuideSongIdx = i;
        xyloGuidePos = 0;
        renderXyloSongChips();
        renderXyloKeys();
        updateXyloBanner();
      };
      strip.appendChild(b);
    });
  }

  function updateXyloBanner() {
    const el = document.getElementById("xyloBanner");
    if (!el) return;
    const vi = isVi();
    if (xyloGuideSongIdx < 0) {
      el.textContent = vi
        ? "🌈 Chạm hoặc trượt tay lên phím gỗ để chơi đàn nhé!"
        : "🌈 무지개 실로폰을 톡톡 치거나 쓱~ 문질러 연주해요!";
    } else {
      const s = SONGS[xyloGuideSongIdx];
      const total = s.xyloSeq.length;
      el.textContent = vi
        ? `⭐ Bấm phím phát sáng để chơi ${s.vi}! (${xyloGuidePos}/${total})`
        : `⭐ 반짝이는 별 건반을 눌러 [${s.ko}] 연주! (${xyloGuidePos}/${total})`;
    }
  }

  // ==================== 7. UI RENDERERS & EVENT BINDING ====================
  function renderSongChips() {
    const strip = document.getElementById("ddrSongStrip");
    if (!strip) return;
    const vi = isVi();
    strip.innerHTML = "";
    SONGS.forEach((s, idx) => {
      const b = document.createElement("button");
      b.className = `music-chip ${idx === selectedSongIdx ? "active" : ""}`;
      b.textContent = `${s.emoji} ${vi ? s.vi : s.ko}`;
      b.onclick = () => {
        selectedSongIdx = idx;
        renderSongChips();
        resetDdrState();
        updatePlayBtnLabel();
      };
      strip.appendChild(b);
    });
  }

  function updatePlayBtnLabel() {
    const btn = document.getElementById("btnDdrStart");
    if (!btn) return;
    const vi = isVi();
    btn.textContent = ddr.playing
      ? (vi ? "🔄 Chơi lại" : "🔄 다시 시작")
      : (vi ? "▶️ Bắt đầu!" : "▶️ 출발!");

    const spd = document.getElementById("btnDdrSpeed");
    if (spd) {
      if (speedMode === "baby") {
        spd.textContent = vi ? "👶 Bé (Chờ)" : "👶 아기";
      } else if (speedMode === "easy") {
        spd.textContent = vi ? "🐢 Chậm" : "🐢 쉬움";
      } else {
        spd.textContent = vi ? "🐇 Vui" : "🐇 신남";
      }
    }
  }

  function updateDdrHeaderStats() {
    const pill = document.getElementById("musicScorePill");
    if (pill) {
      pill.textContent = ddr.combo >= 3 ? `🔥 ${ddr.combo} · ⭐ ${ddr.score}` : `⭐ ${ddr.score}`;
    }
  }

  function renderDdrPadsLabels() {
    const vi = isVi();
    document.querySelectorAll("#ddrPadsRow [data-ddrlane]").forEach((pad) => {
      const idx = Number(pad.getAttribute("data-ddrlane"));
      const sub = pad.querySelector(".ddr-pad-note");
      if (sub && LANES[idx]) {
        sub.textContent = vi ? LANES[idx].vi : LANES[idx].ko;
      }
    });
  }

  function switchMusicTab(tab) {
    activeTab = tab;
    document.querySelectorAll('#musicModeTabs [data-musictab]').forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-musictab") === tab);
    });
    const ddrPanel = document.getElementById("musicDdrPanel");
    const xyloPanel = document.getElementById("musicXyloPanel");
    if (ddrPanel) ddrPanel.style.display = tab === "ddr" ? "flex" : "none";
    if (xyloPanel) xyloPanel.style.display = tab === "xylo" ? "flex" : "none";

    if (tab === "ddr") {
      startDdrLoop();
    } else {
      if (ddrRaf) cancelAnimationFrame(ddrRaf);
      ddrRaf = null;
      ddr.playing = false;
      renderXyloSongChips();
      renderXyloKeys();
      updateXyloBanner();
    }
  }

  function refreshUI() {
    const vi = isVi();
    const title = document.querySelector("#viewMusicPlay .sub-title");
    if (title) title.textContent = vi ? "🎶 Nhịp Điệu DDR · Đàn" : "🎶 꼬룡이 DDR · 실로폰";

    const tDdr = document.querySelector('#musicModeTabs [data-musictab="ddr"]');
    if (tDdr) tDdr.textContent = vi ? "🕺 Nhảy DDR" : "🕺 DDR 리듬 댄스";
    const tXylo = document.querySelector('#musicModeTabs [data-musictab="xylo"]');
    if (tXylo) tXylo.textContent = vi ? "🌈 Đàn Đô-Rê-Mi" : "🌈 도레미 실로폰";

    renderSongChips();
    renderDdrPadsLabels();
    updatePlayBtnLabel();
    renderXyloSongChips();
    renderXyloKeys();
    updateXyloBanner();
  }

  let wired = false;
  function wireOnce() {
    if (wired) return;
    wired = true;

    // Tab switching
    document.querySelectorAll('#musicModeTabs [data-musictab]').forEach((b) => {
      b.onclick = () => {
        const api = getApi();
        if (api) api.playSfx("pop", 0.5, 1.12);
        switchMusicTab(b.getAttribute("data-musictab") || "ddr");
      };
    });

    // DDR Start & Speed buttons
    const bStart = document.getElementById("btnDdrStart");
    if (bStart) bStart.onclick = () => startDdrSong();

    const bSpd = document.getElementById("btnDdrSpeed");
    if (bSpd) {
      bSpd.onclick = () => {
        speedMode = speedMode === "baby" ? "easy" : speedMode === "easy" ? "fun" : "baby";
        const wasPlaying = ddr.playing;
        resetDdrState();
        updatePlayBtnLabel();
        if (wasPlaying) startDdrSong();
      };
    }

    // 4 Giant Touch DDR Pads (instant pointerdown — 0ms lag!)
    document.querySelectorAll("#ddrPadsRow [data-ddrlane]").forEach((pad) => {
      const idx = Number(pad.getAttribute("data-ddrlane"));
      pad.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        pressDdrLane(idx);
      });
    });

    // Direct Canvas Tap: toddlers who poke the falling arrow itself also score 100%!
    const ddrCv = document.getElementById("ddrCanvas");
    if (ddrCv) {
      ddrCv.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        const r = ddrCv.getBoundingClientRect();
        if (r.width <= 0) return;
        const laneIdx = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left) / r.width) * 4)));
        pressDdrLane(laneIdx);
      });
    }

    // PC Keyboard support (Arrow Keys + D/F/J/K)
    window.addEventListener("keydown", (ev) => {
      const v = document.getElementById("viewMusicPlay");
      if (!v || !v.classList.contains("active") || activeTab !== "ddr") return;
      if (ev.repeat) return;
      const keyMap = {
        ArrowLeft: 0, KeyD: 0,
        ArrowDown: 1, KeyF: 1,
        ArrowUp: 2, KeyJ: 2,
        ArrowRight: 3, KeyK: 3,
      };
      if (keyMap[ev.code] !== undefined) {
        ev.preventDefault();
        pressDdrLane(keyMap[ev.code]);
      }
    });

    // Xylophone multi-bar finger glissando slide!
    const rack = document.getElementById("xyloKeysRack");
    if (rack) {
      rack.addEventListener("pointermove", (ev) => {
        if (!xyloSwipeDown) return;
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const bar = el && el.closest ? el.closest(".xylo-bar") : null;
        if (bar) {
          const m = Number(bar.getAttribute("data-midi"));
          if (m && m !== xyloLastMidi) {
            xyloLastMidi = m;
            const idx = XYLO_KEYS.findIndex((k) => k.midi === m);
            if (idx >= 0) strikeXyloKey(XYLO_KEYS[idx], idx, bar);
          }
        }
      });
      window.addEventListener("pointerup", () => { xyloSwipeDown = false; xyloLastMidi = -1; });
      window.addEventListener("pointercancel", () => { xyloSwipeDown = false; xyloLastMidi = -1; });
    }
  }

  function open(initialTab = "ddr") {
    wireOnce();
    const api = getApi();
    if (api && api.showView) api.showView("viewMusicPlay");
    resetDdrState();
    refreshUI();
    switchMusicTab(initialTab);
  }

  window.KKORYONG_MUSIC = {
    open,
    stop: stopDdrLoop,
    refreshUI,
    pressLane: pressDdrLane,
    startSong: startDdrSong,
    switchTab: switchMusicTab,
  };
})();

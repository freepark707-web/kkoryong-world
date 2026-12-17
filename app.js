(() => {
  "use strict";

  const DATA = window.KKORYONG_DATA;
  const STORAGE_KEY = "kkoryong_world_v1_state";

  function defaultRoomState() {
    return {
      wallHex: "#FFF7ED",
      floorHex: "#FDE68A",
      ownedFurniture: ["furn_bed", "furn_plant"],
      placed: [
        { id: "furn_bed", x: 20, y: 70 },
        { id: "furn_plant", x: 84, y: 68 },
      ],
      friendPos: {
        kkoryong: { x: 50, y: 74 },
        ttungryong: { x: 35, y: 76 },
        gwiryeong: { x: 66, y: 76 },
        naryong: { x: 78, y: 78 },
      },
    };
  }

  // ==================== Persistent Local-Only State (COPPA Safe) ====================
  function defaultState() {
    return {
      paint: 6, // Starter paint so child can immediately play BOTH modes!
      langMode: "both", // "both" | "ko" | "vi"
      currentWorld: "world_1", // "world_1" | "world_2" (Multi-World Hub!)
      ageTier: "age45", // "age45" | "age56" | "age67" (Lingokids 3-Tier Difficulty!)
      clearedStages: [], // [1, 2, ... 20]
      stageStickers: {}, // { "1": 3, "2": 2, ... } (Candy Crush 3-Sticker system for 4~7yo!)
      bubbleWins: 0,
      memoryWins: 0,
      compareWins: 0,
      patternWins: 0,
      clockWins: 0,
      streak: { count: 0, lastDate: "" }, // Duolingo Daily Streak 🔥
      unlockedWords: ["kkoryong", "ttungryong", "apple", "butterfly", "whale", "crab", "cake", "icecream", "rocket", "planet"], // 2 free per World!
      completedWords: [], // ["apple", ...]
      ownedDecos: [], // ["deco_flowers", ...]
      savedColors: {}, // { apple: { z1: "#EF4444", ... } }
      showNumberHints: true,
      bgmEnabled: true,
      skyMode: "day", // "day" | "sunset" | "night" (Toca/Sago World!)
      heroLevel: 1,
      heroXp: 0,
      hatchedTowers: [], // ["ttungryong", ...] unlocked via Magic Egg (earned paint only!)
      petCare: { kkoryong: 0, ttungryong: 0, gwiryeong: 0, naryong: 0 }, // Affection XP -> Lv.1/2/3 evolution!
      room: defaultRoomState(), // Step 3: Toca Boca / Animal Crossing Treehouse Room Decorator!
      stats: {
        numbersAnswered: 0,
        wordsHeard: 0,
        stagesCleared: 0,
      },
    };
  }

  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const defRoom = defaultRoomState();
      const parsedRoom = parsed.room || {};
      const unl = Array.isArray(parsed.unlockedWords) ? parsed.unlockedWords.slice() : defaultState().unlockedWords;
      ["whale", "crab", "cake", "icecream", "rocket", "planet"].forEach((w) => {
        if (!unl.includes(w)) unl.push(w);
      });
      return Object.assign(defaultState(), parsed, {
        unlockedWords: unl,
        currentWorld: ["world_1", "world_2", "world_3", "world_4"].includes(parsed.currentWorld) ? parsed.currentWorld : "world_1",
        ageTier: ["age45", "age56", "age67"].includes(parsed.ageTier) ? parsed.ageTier : "age45",
        stageStickers: Object.assign({}, parsed.stageStickers || {}),
        streak: Object.assign({ count: 0, lastDate: "" }, parsed.streak || {}),
        petCare: Object.assign({ kkoryong: 0, ttungryong: 0, gwiryeong: 0, naryong: 0 }, parsed.petCare || {}),
        hatchedTowers: Array.isArray(parsed.hatchedTowers) ? parsed.hatchedTowers : [],
        room: {
          wallHex: parsedRoom.wallHex || defRoom.wallHex,
          floorHex: parsedRoom.floorHex || defRoom.floorHex,
          ownedFurniture: Array.isArray(parsedRoom.ownedFurniture) ? parsedRoom.ownedFurniture : defRoom.ownedFurniture,
          placed: Array.isArray(parsedRoom.placed) ? parsedRoom.placed : defRoom.placed,
          friendPos: Object.assign({}, defRoom.friendPos, parsedRoom.friendPos || {}),
        },
        stats: Object.assign(defaultState().stats, parsed.stats || {}),
      });
    } catch {
      return defaultState();
    }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function isTowerUnlocked(t) {
    const done = state.completedWords.length;
    return done >= t.unlockAtColored || (state.hatchedTowers || []).includes(t.id);
  }

  function getUnlockedTowers() {
    return DATA.towers.filter((t) => isTowerUnlocked(t));
  }

  function getPetEvolutionStage(tid) {
    const xp = Number((state.petCare || {})[tid] || 0);
    if (xp >= 120) return { lv: 3, title: "Lv.3 👑 왕관 챔피언", nextAt: 120, xp, hasAura: true, hasCrown: true };
    if (xp >= 50) return { lv: 2, title: "Lv.2 ✨ 별빛 꼬룡", nextAt: 120, xp, hasAura: true, hasCrown: false };
    return { lv: 1, title: "Lv.1 🐣 아기 꼬룡", nextAt: 50, xp, hasAura: false, hasCrown: false };
  }

  // ==================== Studio Game Audio Engine (2-Track BGM + Voice Ducking + Pitch-Varied Foley SFX!) ====================
  let activeVoice = null;
  let voiceQueueToken = 0;
  let bgmAudio = null;
  let bgmMode = "village"; // "village" | "defense"
  let audioUnlocked = false;
  let voiceDucking = false;

  const BGM_VOL_NORMAL = 0.62;
  const BGM_VOL_DUCKED = 0.22;

  function applyBgmVolume() {
    if (!bgmAudio) return;
    if (!state.bgmEnabled) {
      bgmAudio.pause();
      return;
    }
    bgmAudio.volume = voiceDucking ? BGM_VOL_DUCKED : BGM_VOL_NORMAL;
    if (audioUnlocked && bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
    }
  }

  function switchBgm(mode) {
    if (bgmMode === mode && bgmAudio) {
      applyBgmVolume();
      return;
    }
    bgmMode = mode;
    if (bgmAudio) {
      try { bgmAudio.pause(); } catch {}
      bgmAudio = null;
    }
    const src = mode === "defense" ? "./audio/bgm_defense.mp3" : "./audio/bgm_village.mp3";
    bgmAudio = new Audio(src);
    bgmAudio.loop = true;
    bgmAudio.preload = "auto";
    bgmAudio.volume = voiceDucking ? BGM_VOL_DUCKED : BGM_VOL_NORMAL;
    if (audioUnlocked && state.bgmEnabled) {
      bgmAudio.play().catch(() => {});
    }
  }

  function ensureBgmPlaying() {
    audioUnlocked = true;
    if (!state.bgmEnabled) return;
    if (!bgmAudio) {
      switchBgm(bgmMode);
    } else if (bgmAudio.paused) {
      bgmAudio.volume = voiceDucking ? BGM_VOL_DUCKED : BGM_VOL_NORMAL;
      bgmAudio.play().catch(() => {});
    }
  }
  // Retry safely on every user gesture until browser audio unlocks (fixes Chrome/iOS pointerdown block!)
  ["click", "pointerdown", "touchend", "keydown"].forEach((evName) => {
    window.addEventListener(evName, ensureBgmPlaying, { passive: true });
  });

  function playSfx(name, vol = 0.62, pitchRate = 1.0) {
    try {
      const a = new Audio(`./audio/sfx_${name}.mp3`);
      a.volume = Math.max(0.05, Math.min(1.0, vol));
      if (pitchRate && pitchRate !== 1.0) {
        a.preservesPitch = false;
        a.playbackRate = Math.max(0.7, Math.min(1.45, pitchRate));
      }
      a.play().catch(() => {});
    } catch {}
  }

  function playVoiceSequence(files) {
    voiceQueueToken += 1;
    const myToken = voiceQueueToken;
    if (activeVoice) {
      try { activeVoice.pause(); } catch {}
      activeVoice = null;
    }
    if (!files.length) return;
    voiceDucking = true;
    applyBgmVolume();
    let idx = 0;
    function finishDuck() {
      if (myToken === voiceQueueToken) {
        voiceDucking = false;
        applyBgmVolume();
      }
    }
    function next() {
      if (myToken !== voiceQueueToken) return;
      if (idx >= files.length) {
        finishDuck();
        return;
      }
      const a = new Audio(files[idx]);
      a.volume = 0.98;
      activeVoice = a;
      idx += 1;
      a.onended = () => setTimeout(next, 120);
      a.onerror = () => setTimeout(next, 60);
      a.play().catch(() => finishDuck());
    }
    next();
  }

  const SUPPORTED_NUM_AUDIO = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30, 40, 50]);

  function speakNumber(n) {
    const num = Number(n) || 1;
    if (!SUPPORTED_NUM_AUDIO.has(num)) return;
    const seq = [];
    if (state.langMode === "both" || state.langMode === "ko") seq.push(`./audio/num_${num}_ko.mp3`);
    if (state.langMode === "both" || state.langMode === "vi") seq.push(`./audio/num_${num}_vi.mp3`);
    playVoiceSequence(seq);
  }

  function speakWord(wordId) {
    const seq = [];
    if (state.langMode === "both" || state.langMode === "ko") seq.push(`./audio/word_${wordId}_ko.mp3`);
    if (state.langMode === "both" || state.langMode === "vi") seq.push(`./audio/word_${wordId}_vi.mp3`);
    state.stats.wordsHeard += 1;
    saveState();
    playVoiceSequence(seq);
  }

  function speakColor(colorId) {
    const seq = [];
    if (state.langMode === "both" || state.langMode === "ko") seq.push(`./audio/color_${colorId}_ko.mp3`);
    if (state.langMode === "both" || state.langMode === "vi") seq.push(`./audio/color_${colorId}_vi.mp3`);
    playVoiceSequence(seq);
  }

  function speakReact(reactId) {
    const seq = [];
    if (state.langMode === "both" || state.langMode === "ko") seq.push(`./audio/${reactId}_ko.mp3`);
    if (state.langMode === "vi") seq.push(`./audio/${reactId}_vi.mp3`);
    playVoiceSequence(seq);
  }

  function speakPraise(isUnlock = false) {
    const base = isUnlock ? "unlock" : "praise";
    const seq = [];
    if (state.langMode === "both" || state.langMode === "ko") seq.push(`./audio/${base}_ko.mp3`);
    if (state.langMode === "both" || state.langMode === "vi") seq.push(`./audio/${base}_vi.mp3`);
    playVoiceSequence(seq);
  }

  // ==================== Toast & Modal Helpers ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function openRewardModal({ img, title, desc, buttons }) {
    document.getElementById("rewardModalImg").src = img || "./assets/kkoryong.png";
    document.getElementById("rewardModalTitle").textContent = title;
    document.getElementById("rewardModalDesc").textContent = desc;
    const act = document.getElementById("rewardModalActions");
    act.innerHTML = "";
    buttons.forEach((b) => {
      const btn = document.createElement("button");
      btn.className = b.cls || "candy-btn";
      btn.textContent = b.label;
      btn.onclick = () => {
        closeRewardModal();
        if (b.onClick) b.onClick();
      };
      act.appendChild(btn);
    });
    document.getElementById("rewardModal").classList.add("open");
  }

  function closeRewardModal() {
    document.getElementById("rewardModal").classList.remove("open");
  }

  // ==================== View Router & HUD ====================
  function showView(id) {
    stopDefenseLoop();
    stopWorldMapLoop();
    stopBubbleLoop();
    stopRunnerLoop();
    stopSliceLoop();
    stopToyLoop();
    if (id !== "viewMusicPlay" && window.KKORYONG_MUSIC && window.KKORYONG_MUSIC.stop) window.KKORYONG_MUSIC.stop();
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(id);
    if (target) target.classList.add("active");
    document.body.classList.toggle("toy-landing", id === "viewPlayground");
    document.body.classList.toggle("memory-fullscreen", id === "viewMemoryPlay");
    switchBgm(id === "viewDefensePlay" || id === "viewBubblePlay" || id === "viewRunnerPlay" || id === "viewSlicePlay" ? "defense" : "village");
    trackViewEngagement(id);
    refreshHUD();
    applyAgeTierMenuSimplification();
    if (id === "viewHome") startWorldMapLoop();
    if (id === "viewPlayground") startToyLoop();
  }

  function getTotalStickers() {
    return Object.values(state.stageStickers || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function getVillageRestorationPct() {
    // 6 village zones contribute to restoring the fairytale village from grayscale -> vivid full color!
    let pts = 1; // Home always starts warm in color (1/6)
    if (state.clearedStages.length >= 1) pts += 1;
    if (state.clearedStages.length >= 3) pts += 0.5;
    if ((state.bubbleWins || 0) >= 1) pts += 1;
    if (state.completedWords.length >= 1) pts += 1;
    if (state.completedWords.length >= 3) pts += 0.5;
    if (state.ownedDecos.length >= 1) pts += 0.5;
    if (isCastleUnlocked()) pts += 0.5;
    return Math.min(100, Math.round((pts / 6.0) * 100));
  }

  function checkDailyStreakOnBoot() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const yest = new Date(now.getTime() - 86400000);
    const yestStr = `${yest.getFullYear()}-${pad(yest.getMonth() + 1)}-${pad(yest.getDate())}`;

    if (state.streak.lastDate === todayStr) return;

    const nextCount = state.streak.lastDate === yestStr ? (state.streak.count || 0) + 1 : 1;
    state.streak = { count: nextCount, lastDate: todayStr };
    const bonus = nextCount >= 7 && nextCount % 7 === 0 ? 10 : nextCount % 3 === 0 ? 5 : nextCount === 1 ? 2 : 3;
    state.paint += bonus;
    saveState();
    refreshHUD();

    setTimeout(() => {
      openRewardModal({
        img: "./assets/kkoryong.png",
        title: `🔥 ${nextCount}일 연속 출석! 꼬룡이가 춤춰요!`,
        desc: `오늘도 동화 마을에 놀러 왔군요! (Điểm danh ngày ${nextCount}!)\n출석 선물 마법 물감 🎨 +${bonus}개를 드려요!\n${nextCount < 3 ? "3일 연속 오면 물감 +5개 보너스!" : nextCount < 7 ? "7일 연속 오면 물감 +10개 대박 보너스!" : "와! 꾸준한 동화 마을 탐험왕이에요! 👑"}`,
        buttons: [
          {
            label: "🎉 고마워 꼬룡아! 마을 탐험 시작!",
            cls: "candy-btn candy-green",
            onClick: () => {
              ensureBgmPlaying();
              playSfx("fanfare", 0.65);
              playSfx("giggle", 0.55);
            },
          },
        ],
      });
    }, 450);
  }

  function getCurrentWorld() {
    return (DATA.worlds || []).find((w) => w.id === state.currentWorld) || DATA.worlds[0];
  }

  function getActiveLocations() {
    const w = getCurrentWorld();
    return (w && w.locations && w.locations.length) ? w.locations : DATA.mapLocations;
  }

  function getAllDefenseStages() {
    return [
      ...DATA.defenseStages,
      ...(DATA.oceanDefenseStages || []),
      ...(DATA.bakeryDefenseStages || []),
      ...(DATA.spaceDefenseStages || []),
    ];
  }

  function getAgeTierMeta() {
    const map = {
      age45: { id: "age45", label: "🌱 4~5세", speedMult: 0.78, bonusPaint: 0, maxCompare: 6 },
      age56: { id: "age56", label: "🌼 5~6세", speedMult: 1.0, bonusPaint: 0, maxCompare: 10 },
      age67: { id: "age67", label: "🚀 6~7세", speedMult: 1.24, bonusPaint: 1, maxCompare: 14 },
    };
    return map[state.ageTier || "age45"] || map.age45;
  }

  function refreshHUD() {
    const unlocked = getUnlockedTowers();
    const curW = getCurrentWorld();
    const stPill = document.getElementById("hudStreak");
    if (stPill) stPill.textContent = `🔥 ${Math.max(1, (state.streak && state.streak.count) || 1)}일`;
    document.getElementById("hudPaint").textContent = `🎨 물감 ${state.paint}`;
    const cmp = document.getElementById("colorMenuPaintPill");
    if (cmp) cmp.textContent = `🎨 ${state.paint}`;
    document.getElementById("hudTowers").textContent = `🛡️ ${unlocked.length}/${DATA.towers.length}`;
    const brandSub = document.getElementById("brandWorldSub");
    if (brandSub && curW) brandSub.textContent = `Thế Giới Kkoryong · World ${curW.num} ${curW.ko}`;
    const hintTxt = document.getElementById("worldHintText");
    if (hintTxt && curW) {
      const hintMap = {
        world_1: "🗺️ World 1 동화 마을 · 나무·구름·강·열기구를 만져보세요! (Chạm mọi thứ!)",
        world_2: "🏖️ World 2 반짝 바다 섬 · 11~20·뺄셈·크기비교·바다 동물 탐험! (열기구로 월드 이동 🎈)",
        world_3: "🍰 World 3 도넛 베이커리 시티 · 10만들기·합20·패턴기차 탐험! (열기구로 월드 이동 🎈)",
        world_4: "🚀 World 4 별빛 우주 기지 · 시계 읽기·2·5·10 묶어세기 우주 모험! (열기구로 월드 이동 🎈)",
      };
      hintTxt.textContent = state.langMode === "vi" ? `🗺️ World ${curW.num} ${curW.vi} · Chạm nhà để chơi!` : (hintMap[curW.id] || hintMap.world_1);
    }
    const ageBtn = document.getElementById("btnAgeTier");
    if (ageBtn) ageBtn.textContent = getAgeTierMeta().label;
    const bgmBtn = document.getElementById("btnBgmToggle");
    if (bgmBtn) bgmBtn.textContent = state.bgmEnabled ? "🎵 BGM ON" : "🔇 BGM OFF";
    const skyBtn = document.getElementById("btnSkyToggle");
    const skyLabels = state.langMode === "vi" ? { day: "☀️ Ngày", sunset: "🌇 Chiều", night: "🌙 Đêm" } : { day: "☀️ 낮", sunset: "🌇 노을", night: "🌙 밤" };
    if (skyBtn) skyBtn.textContent = skyLabels[state.skyMode || "day"] || "☀️ 낮";
    const langLabels = { both: "🇰🇷+🇻🇳 한·베", ko: "🇰🇷 한국어", vi: "🇻🇳 Tiếng Việt" };
    document.getElementById("btnLangToggle").textContent = langLabels[state.langMode] || "🇰🇷+🇻🇳 한·베";

    const wp = document.getElementById("homeWorldProgress");
    if (wp) {
      wp.textContent = `🎨 ${state.completedWords.length}/${DATA.coloringWords.length} · 🌟 ${getTotalStickers()}`;
    }

    renderTowerSquad();
    renderMapShortcuts();
  }

  function renderTowerSquad() {
    const grid = document.getElementById("homeTowerGrid");
    grid.innerHTML = "";
    DATA.towers.forEach((t) => {
      const unlocked = isTowerUnlocked(t);
      const evo = getPetEvolutionStage(t.id);
      const card = document.createElement("button");
      card.className = `tower-card ${unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <img src="${t.img}" alt="${t.nameKo}" />
        <div class="tower-name">${evo.hasCrown ? "👑 " : evo.hasAura ? "✨ " : ""}${t.nameKo} · ${t.nameVi}</div>
        <div class="tower-role">${
          unlocked
            ? `${evo.title} · 💖 돌보기`
            : `🥚 알 부화(🎨6) · 색칠 ${t.unlockAtColored}개`
        }</div>
      `;
      card.onclick = () => {
        playSfx("pop", 0.5);
        openPetRoom(t.id);
      };
      grid.appendChild(card);
    });
  }

  // ==================== DEFENSE MENU (4 Worlds · 40 Stages!) ====================
  let defenseMenuWorld = "world_1";

  function openDefenseMenu(worldId = null) {
    defenseMenuWorld = worldId || state.currentWorld || "world_1";
    const stageMap = {
      world_1: { list: DATA.defenseStages, title: "🌳 World 1 숫자 숲 · 1~10 세기 & 덧셈 (Đếm & Cộng)", col: "#22C55E" },
      world_2: { list: DATA.oceanDefenseStages || [], title: "🚢 World 2 잠수함 기지 · 11~20 & 뺄셈 (Phép Trừ)", col: "#0EA5E9" },
      world_3: { list: DATA.bakeryDefenseStages || [], title: "🍩 World 3 도넛 오븐 · 10만들기 & 합 20 (Cộng Trừ 20)", col: "#EC4899" },
      world_4: { list: DATA.spaceDefenseStages || [], title: "🚀 World 4 로켓 기지 · 2·5·10 묶어세기 (Đếm Cách 2·5·10)", col: "#6366F1" },
    };
    const meta = stageMap[defenseMenuWorld] || stageMap.world_1;
    const titleEl = document.getElementById("defenseMenuTitle");
    if (titleEl) titleEl.textContent = meta.title;
    [["btnDefTabW1", "world_1"], ["btnDefTabW2", "world_2"], ["btnDefTabW3", "world_3"], ["btnDefTabW4", "world_4"]].forEach(([bid, wid]) => {
      const b = document.getElementById(bid);
      if (b) b.style.borderColor = defenseMenuWorld === wid ? stageMap[wid].col : "#E2E8F0";
    });

    const grid = document.getElementById("defenseStageGrid");
    grid.innerHTML = "";
    meta.list.forEach((st) => {
      const cleared = state.clearedStages.includes(st.id);
      const earnedSt = Number((state.stageStickers || {})[String(st.id)] || (cleared ? 1 : 0));
      const stickerBar = earnedSt > 0 ? "🌟".repeat(earnedSt) + "☆".repeat(Math.max(0, 3 - earnedSt)) : "☆☆☆";
      const card = document.createElement("button");
      card.className = `stage-card ${cleared ? "cleared" : ""}`;
      card.innerHTML = `
        <div class="stage-emoji">${st.icon}</div>
        <div class="stage-num">STAGE ${st.id} · ${stickerBar}</div>
        <div class="stage-ko">${st.titleKo}</div>
        <div class="stage-vi">${st.titleVi}</div>
        <div class="stage-reward">🎨 +${st.rewardPaint}</div>
      `;
      card.onclick = () => {
        playSfx("pop");
        startDefenseStage(st);
      };
      grid.appendChild(card);
    });
    showView("viewDefenseMenu");
  }

  // ==================== DEFENSE GAMEPLAY (4 Worlds: Counting, Add, Sub, Make-10, Skip-Count + Auto-Hint!) ====================
  const NUM_VI_LABELS = {
    1: "Một", 2: "Hai", 3: "Ba", 4: "Bốn", 5: "Năm", 6: "Sáu", 7: "Bảy", 8: "Tám", 9: "Chín", 10: "Mười",
    11: "Mười một", 12: "Mười hai", 13: "Mười ba", 14: "Mười bốn", 15: "Mười lăm",
    16: "Mười sáu", 17: "Mười bảy", 18: "Mười tám", 19: "Mười chín", 20: "Hai mươi",
    25: "Hai mươi lăm", 30: "Ba mươi", 40: "Bốn mươi", 50: "Năm mươi",
  };
  const towerImgs = {};
  DATA.towers.forEach((t) => {
    const im = new Image();
    im.src = t.img;
    towerImgs[t.id] = im;
  });

  // Preload Illustrated Storybook Worlds, Buildings & Custom Monster/Airship Sprites!
  const bgImgs = {};
  [
    ["village", "./assets/bg_village.jpg"],
    ["defense", "./assets/bg_defense.jpg"],
    ["pond", "./assets/bg_pond.jpg"],
    ["ocean", "./assets/bg_ocean.jpg"],
    ["ocean_defense", "./assets/bg_ocean_defense.jpg"],
    ["bakery", "./assets/bg_bakery.jpg"],
    ["bakery_defense", "./assets/bg_bakery_defense.jpg"],
    ["space", "./assets/bg_space.jpg"],
    ["space_defense", "./assets/bg_space_defense.jpg"],
  ].forEach(([k, src]) => {
    const im = new Image();
    im.src = src;
    bgImgs[k] = im;
  });
  const spriteImgs = {};
  [
    ["airship", "./assets/sprite_airship.png"],
    ["slime", "./assets/monster_slime.png"],
    ["crab", "./assets/monster_crab.png"],
    ["cupcake", "./assets/monster_cupcake.png"],
    ["alien", "./assets/monster_alien.png"],
    ["boss", "./assets/monster_boss.png"],
    ["k_run1", "./assets/kkoryong_run1.png"],
    ["k_run2", "./assets/kkoryong_run2.png"],
    ["k_jump", "./assets/kkoryong_jump.png"],
  ].forEach(([k, src]) => {
    const im = new Image();
    im.src = src;
    spriteImgs[k] = im;
  });
  const bldgImgs = {};
  (DATA.worlds || []).forEach((w) => {
    (w.locations || []).forEach((loc) => {
      if (loc.img) {
        const im = new Image();
        im.src = loc.img;
        bldgImgs[loc.id] = im;
      }
    });
  });

  let defRaf = null;
  let defGame = null;

  function stopDefenseLoop() {
    if (defRaf) cancelAnimationFrame(defRaf);
    defRaf = null;
  }

  function makeWaveEnemy(stage, waveIdx) {
    const wId = stage.world || "world_1";
    const iconSets = {
      world_1: ["🍎", "🍩", "⭐", "🍓", "🎈", "🧁"],
      world_2: ["🐚", "🐟", "🦀", "⭐", "🫧", "🐙"],
      world_3: ["🍩", "🧁", "🎂", "🍪", "🍦", "🍰"],
      world_4: ["⭐", "🚀", "🪐", "🌙", "🛸", "☄️"],
    };
    const icons = iconSets[wId] || iconSets.world_1;
    const icon = icons[waveIdx % icons.length];
    let answer = 1;
    let mode = stage.type;
    if (mode === "mixed") mode = waveIdx % 2 === 0 ? "add" : "sub";
    let a = 0;
    let b = 0;
    let step = 0;
    let groups = 0;

    if (mode === "count") {
      answer = stage.min + Math.floor(Math.random() * (stage.max - stage.min + 1));
    } else if (mode === "make10") {
      // "? + b = 10" — classic 6yo number-bond complement!
      b = 1 + Math.floor(Math.random() * 9);
      answer = 10 - b;
      a = answer;
    } else if (mode === "skip") {
      step = stage.step || 2;
      const minG = stage.minGroups || 2;
      const maxG = stage.maxGroups || 5;
      groups = minG + Math.floor(Math.random() * (maxG - minG + 1));
      answer = step * groups;
      if (!stage.choices.includes(answer)) {
        answer = stage.choices[Math.floor(Math.random() * stage.choices.length)];
        groups = Math.max(1, Math.round(answer / step));
      }
      a = step;
      b = groups;
    } else if (mode === "sub") {
      const minA = stage.minA || 3;
      const maxA = stage.maxA || 8;
      const maxB = stage.maxB || 3;
      let tries = 0;
      while (tries < 30) {
        tries += 1;
        const candA = minA + Math.floor(Math.random() * (maxA - minA + 1));
        const candB = 1 + Math.floor(Math.random() * Math.min(maxB, candA - 1));
        const diff = candA - candB;
        if (stage.choices.includes(diff)) {
          a = candA;
          b = candB;
          answer = diff;
          break;
        }
      }
      if (a === 0) {
        answer = stage.choices[Math.floor(Math.random() * stage.choices.length)];
        b = 1 + Math.floor(Math.random() * Math.min(maxB, 3));
        a = answer + b;
      }
    } else {
      const validChoices = stage.choices.filter((c) => c >= (stage.minSum || 2) && c <= (stage.maxSum || 20));
      const pool = validChoices.length ? validChoices : stage.choices;
      const target = Math.max(2, pool[Math.floor(Math.random() * pool.length)]);
      a = 1 + Math.floor(Math.random() * (target - 1));
      b = target - a;
      answer = target;
    }

    const slimeColors = ["#FB7185", "#A78BFA", "#38BDF8", "#FBBF24", "#34D399"];
    const isBoss = stage.id % 5 === 0 && waveIdx === stage.waves - 1;
    const maxHp = isBoss ? 2 : 1;
    const tierSpeed = getAgeTierMeta().speedMult;
    return {
      x: 860,
      y: 235 + (Math.random() * 34 - 17),
      speed: (isBoss ? stage.speed * 0.78 : stage.speed) * tierSpeed,
      answer,
      mode,
      a,
      b,
      step,
      groups,
      icon,
      worldId: wId,
      isOcean: wId === "world_2",
      color: isBoss ? "#9333EA" : slimeColors[waveIdx % slimeColors.length],
      isBoss,
      hp: maxHp,
      maxHp,
      pendingHit: false,
      hitFlash: 0,
      pulse: 0,
      hintPulse: 0,
      scaffoldActive: false,
      scaffoldStep: 0,
      scaffoldTimer: 0,
    };
  }

  let selectedSpell = "bubble"; // "bubble" | "donut" | "rainbow" (Prodigy-Style Spell Casting!)
  const SPELL_META = {
    bubble: { emoji: "🫧", color: "#38BDF8", dmg: 35, label: "물방울 팡!" },
    donut: { emoji: "🍩", color: "#F472B6", dmg: 45, label: "도넛 폭탄!" },
    rainbow: { emoji: "🌈", color: "#FACC15", dmg: 60, label: "무지개 필살기!" },
  };

  function grantHeroXp(amount) {
    state.heroXp = (state.heroXp || 0) + amount;
    while (state.heroXp >= 100) {
      state.heroXp -= 100;
      state.heroLevel = (state.heroLevel || 1) + 1;
      playSfx("fanfare", 0.65);
      showToast(`✨ 꼬룡이 LEVEL UP! → Lv.${state.heroLevel}!`);
    }
    saveState();
  }

  function startDefenseStage(stage) {
    showView("viewDefensePlay");
    document.getElementById("defenseStageTitle").textContent =
      `STAGE ${stage.id} · ${stage.titleKo} (${stage.titleVi})`;

    const unlockedTowers = getUnlockedTowers();
    const hasNaryong = unlockedTowers.some((t) => t.id === "naryong");

    defGame = {
      stage,
      towers: unlockedTowers,
      slowFactor: hasNaryong ? 0.82 : 1.0,
      waveIdx: 0,
      totalWaves: stage.waves,
      hearts: 5,
      earnedPaint: 0,
      shake: 0,
      combo: 0,
      comboBanner: "",
      comboTimer: 0,
      cheerJump: 0,
      splashRings: [],
      enemy: makeWaveEnemy(stage, 0),
      bolts: [],
      particles: [],
      floats: [],
      t: 0,
      finished: false,
      lastTs: performance.now(),
    };

    // Build big kid-friendly 5-button number pad
    const pad = document.getElementById("defenseNumPad");
    pad.innerHTML = "";
    stage.choices.forEach((num) => {
      const btn = document.createElement("button");
      btn.className = "num-btn";
      btn.innerHTML = `<span>${num}</span><span class="num-sub">${NUM_VI_LABELS[num] || ""}</span>`;
      btn.onclick = () => onDefenseTapNumber(num, btn);
      pad.appendChild(btn);
    });

    updateDefenseHud();
    defRaf = requestAnimationFrame(defenseTick);
  }

  function updateDefenseHud() {
    if (!defGame) return;
    document.getElementById("defenseWaveInfo").textContent =
      `🌊 ${Math.min(defGame.waveIdx + 1, defGame.totalWaves)} / ${defGame.totalWaves}`;
    const lvEl = document.getElementById("defenseHeroLv");
    if (lvEl) lvEl.textContent = `⭐ Lv.${state.heroLevel || 1} · XP ${state.heroXp || 0}/100`;
    document.getElementById("defenseHearts").textContent = "💖".repeat(Math.max(1, defGame.hearts));
    document.getElementById("defenseEarnedPaint").textContent = `🎨 +${defGame.earnedPaint}`;
  }

  function spawnParticles(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 2.2 + Math.random() * 4.5;
      defGame.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        r: 5 + Math.random() * 6,
        color,
        life: 1.0,
      });
    }
  }

  function onDefenseTapNumber(num, btnEl) {
    if (!defGame || defGame.finished || !defGame.enemy || defGame.enemy.pendingHit) return;
    const en = defGame.enemy;

    if (num === en.answer) {
      state.stats.numbersAnswered += 1;
      defGame.combo += 1;
      defGame.cheerJump = 1.0;
      saveState();
      const sp = SPELL_META[selectedSpell] || SPELL_META.bubble;
      const comboPitch = 1.0 + Math.min(6, defGame.combo - 1) * 0.055;
      playSfx("boing", 0.62, comboPitch);
      setTimeout(() => playSfx("shoot", 0.52, comboPitch), 55);
      speakNumber(num);

      if (defGame.combo >= 2) {
        defGame.comboBanner =
          defGame.combo >= 5 ? `🔥 ${defGame.combo} MEGA COMBO!! 와!!` : `🔥 ${defGame.combo} COMBO! 우와!`;
        defGame.comboTimer = 1.5;
        if (defGame.combo === 3 || defGame.combo === 5) {
          state.paint += 1;
          defGame.earnedPaint += 1;
          saveState();
          setTimeout(() => playSfx("giggle", 0.6, 1.06), 180);
        }
      }

      const tIdx = defGame.waveIdx % defGame.towers.length;
      const sx = 148;
      const tStartY = Math.max(96, 265 - (defGame.towers.length * 74) / 2);
      const sy = tStartY + tIdx * 74 + 42;

      defGame.bolts.push({
        x: sx,
        y: sy,
        tx: en.x,
        ty: en.y,
        color: sp.color,
        emoji: sp.emoji,
        dmg: sp.dmg,
        answer: num,
        combo: defGame.combo,
        progress: 0,
      });
      en.pendingHit = true;
    } else {
      defGame.combo = 0;
      playSfx("pop", 0.35);
      btnEl.classList.remove("wobble");
      void btnEl.offsetWidth;
      btnEl.classList.add("wobble");
      en.hintPulse = 1.0;
      // Khan Academy Kids Auto-Scaffolding: gently pause monster & visually count items 1, 2, 3...!
      en.scaffoldActive = true;
      en.scaffoldStep = 1;
      en.scaffoldTimer = 0;
      en.x = Math.min(820, en.x + 55);
      showToast("💡 천천히 같이 세어 봐요! (Cùng đếm nhé!)");
    }
  }

  function finishDefenseStage() {
    if (!defGame || defGame.finished) return;
    defGame.finished = true;
    const st = defGame.stage;
    const tierBonus = getAgeTierMeta().bonusPaint || 0;
    const totalBonus = st.rewardPaint + tierBonus;
    // Candy-Crush 3-Sticker Rating (kid-safe: 5 hearts=3, 4=2, <=3=1 — NEVER 0!)
    const earnedStickers = defGame.hearts >= 5 ? 3 : defGame.hearts === 4 ? 2 : 1;
    const prevSt = Number((state.stageStickers || {})[String(st.id)] || 0);
    state.stageStickers = state.stageStickers || {};
    state.stageStickers[String(st.id)] = Math.max(prevSt, earnedStickers);

    state.paint += totalBonus;
    state.stats.stagesCleared += 1;
    if (!state.clearedStages.includes(st.id)) state.clearedStages.push(st.id);
    saveState();
    refreshHUD();

    playSfx("fanfare", 0.72);
    setTimeout(() => speakPraise(false), 550);

    const stickerStr = "🌟".repeat(earnedStickers) + "☆".repeat(3 - earnedStickers);
    const retryHint = earnedStickers < 3 ? "\n(하트를 지키면 스티커 3장 🌟🌟🌟 받을 수 있어요!)" : "\n완벽해요! 최고 스티커 3장 획득! 🌈";
    const allStages = getAllDefenseStages();
    const nextStage = allStages.find((s) => s.id === st.id + 1);

    openRewardModal({
      img: "./assets/kkoryong.png",
      title: `STAGE ${st.id} 클리어! ${stickerStr}`,
      desc: `마법 물감 🎨 +${totalBonus}개 획득!${tierBonus > 0 ? " (🚀 6~7세 보너스 +1 포함!)" : ""}${retryHint}`,
      buttons: [
        {
          label: "🎨 물감으로 색칠하러 가기! (Đi tô màu!)",
          cls: "candy-btn candy-pink",
          onClick: () => openColorMenu(),
        },
        {
          label: nextStage ? `🛡️ 다음 스테이지 (${nextStage.id})` : "🛡️ 스테이지 목록",
          cls: "candy-btn candy-green",
          onClick: () => {
            if (nextStage) {
              startDefenseStage(nextStage);
            } else {
              openDefenseMenu(st.world || "world_1");
            }
          },
        },
      ],
    });
  }

  function defenseTick(ts) {
    if (!defGame) return;
    const dt = Math.min(0.05, (ts - defGame.lastTs) / 1000);
    defGame.lastTs = ts;
    defGame.t += dt;

    const canvas = document.getElementById("defenseCanvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // 1. Background (World 1 Storybook Forest OR World 2 Underwater Coral Reef + Screen Shake!)
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (defGame.shake > 0) {
      defGame.shake = Math.max(0, defGame.shake - dt * 3.5);
      ctx.translate((Math.random() - 0.5) * 14 * defGame.shake, (Math.random() - 0.5) * 10 * defGame.shake);
    }
    const defBgMap = {
      world_1: bgImgs.defense,
      world_2: bgImgs.ocean_defense,
      world_3: bgImgs.bakery_defense,
      world_4: bgImgs.space_defense,
    };
    const defBg = defBgMap[defGame.stage.world || "world_1"] || bgImgs.defense;
    if (defBg && defBg.complete && defBg.naturalWidth > 0) {
      ctx.drawImage(defBg, 0, 0, W, H);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, defGame.stage.world === "world_4" ? "#312E81" : "#BAE6FD");
      sky.addColorStop(0.52, defGame.stage.world === "world_4" ? "#4F46E5" : "#E0F2FE");
      sky.addColorStop(0.53, defGame.stage.world === "world_3" ? "#FBCFE8" : "#BBF7D0");
      sky.addColorStop(1, defGame.stage.world === "world_3" ? "#FDE68A" : "#86EFAC");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
    }

    // Draw unlocked Kkoryong towers right in front of the Storybook Fort (with Combo Cheer Jump!)
    if (defGame.cheerJump > 0) defGame.cheerJump = Math.max(0, defGame.cheerJump - dt * 3.0);
    const cheerLift = Math.sin(defGame.cheerJump * Math.PI) * 26;
    const tStep = 74;
    const tStartY = Math.max(96, 265 - (defGame.towers.length * tStep) / 2);
    defGame.towers.forEach((tw, idx) => {
      const im = towerImgs[tw.id];
      const by = tStartY + idx * tStep + Math.sin(defGame.t * 4 + idx) * 4 - cheerLift;
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(152, tStartY + idx * tStep + 84, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      const s3d = window.KkoryongSprites3D;
      const st3d = defGame.cheerJump > 0.05 ? "dance" : "idle";
      const drawn3d =
        s3d &&
        s3d.draw(ctx, tw.id, st3d, defGame.t + idx * 0.4, 152, by + 88, 92, { sizeBoost: 1.16 });
      if (!drawn3d && im && im.complete) {
        ctx.drawImage(im, 106, by, 92, 92);
      }
    });

    // 2. Update & draw enemy (Custom Storybook Sprite + Pok Pok Jelly Squash & Stretch!)
    const en = defGame.enemy;
    if (en && en.hp > 0) {
      // During Khan Academy visual hint, enemy slows down generously so child has stress-free time to count!
      const scaffoldSlow = en.scaffoldActive ? 0.35 : 1.0;
      en.x -= en.speed * defGame.slowFactor * scaffoldSlow * 95 * dt;
      en.pulse = Math.sin(defGame.t * 6) * 5;
      if (en.hintPulse > 0) en.hintPulse = Math.max(0, en.hintPulse - dt * 2.2);
      if (en.scaffoldActive) {
        en.scaffoldTimer += dt;
        const maxSteps = en.mode === "sub" ? en.a : en.answer;
        if (en.scaffoldTimer >= 0.42) {
          en.scaffoldTimer = 0;
          en.scaffoldStep = en.scaffoldStep >= maxSteps ? 1 : en.scaffoldStep + 1;
        }
      }

      // Gentle bounce back if enemy reaches castle (never scary loss for 4~7yo!)
      if (en.x < 195) {
        playSfx("pop", 0.45);
        defGame.hearts = Math.max(1, defGame.hearts - 1);
        en.x = 760;
        en.hintPulse = 1.0;
        en.scaffoldActive = true;
        en.scaffoldStep = 1;
        updateDefenseHud();
      }
    }

    if (en) {
      const ey = en.y + en.pulse;
      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.beginPath();
      ctx.ellipse(en.x, ey + 64, 54, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Custom Storybook Monster Sprite with Pok Pok Jelly Squash-and-Stretch!
      const worldMonsterMap = {
        world_1: spriteImgs.slime,
        world_2: spriteImgs.crab,
        world_3: spriteImgs.cupcake,
        world_4: spriteImgs.alien,
      };
      const mSprite = en.isBoss ? spriteImgs.boss : worldMonsterMap[en.worldId || "world_1"] || spriteImgs.slime;
      const sxJelly = 1 + Math.sin(defGame.t * 7) * 0.06;
      const syJelly = 1 - Math.sin(defGame.t * 7) * 0.06;
      if (mSprite && mSprite.complete && mSprite.naturalWidth > 0) {
        const mSz = en.isBoss ? 142 : 118;
        ctx.save();
        ctx.translate(en.x, ey + 14);
        ctx.scale(sxJelly, syJelly);
        ctx.drawImage(mSprite, -mSz / 2, -mSz / 2, mSz, mSz);
        ctx.restore();
      } else {
        ctx.fillStyle = en.color;
        ctx.beginPath();
        ctx.arc(en.x, ey + 18, 48, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp HP Bar under monster
      const hpRatio = Math.max(0, en.hp / Math.max(1, en.maxHp));
      ctx.fillStyle = "rgba(15,23,42,0.22)";
      ctx.beginPath();
      ctx.roundRect(en.x - 42, ey + 68, 84, 12, 6);
      ctx.fill();
      ctx.fillStyle = en.isBoss ? "#A855F7" : "#22C55E";
      ctx.beginPath();
      ctx.roundRect(en.x - 42, ey + 68, 84 * hpRatio, 12, 6);
      ctx.fill();

      // Countable Visual Bubble above Monster (10-Frame Counting, Addition, Visual Subtraction, + Khan Auto-Hint!)
      const scaleHint = 1 + en.hintPulse * 0.14;
      const isBigCount = en.mode === "count" && en.answer > 10;
      const bw =
        en.mode === "make10" || en.mode === "skip"
          ? 262
          : en.mode === "sub" || en.mode === "add"
          ? 236
          : isBigCount
          ? 260
          : Math.max(146, Math.min(240, en.answer * 34 + 36));
      const bh = isBigCount ? 128 : en.mode === "make10" || en.mode === "skip" ? 104 : en.answer > 5 && en.mode === "count" ? 102 : 84;
      const bubbleX = Math.max(bw / 2 + 12, Math.min(W - bw / 2 - 12, en.x));
      ctx.save();
      ctx.translate(bubbleX, ey - 98);
      ctx.scale(scaleHint, scaleHint);
      ctx.fillStyle = en.scaffoldActive ? "#FFFBEB" : "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 24);
      ctx.fill();
      ctx.strokeStyle = en.scaffoldActive || en.hintPulse > 0.1 ? "#F97316" : "#38BDF8";
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (en.mode === "count") {
        // Montessori / Khan Academy 5-per-row 10-frame grouping for super clear counting up to 20!
        const perRow = 5;
        const rows = Math.ceil(en.answer / perRow);
        const iconPx = rows >= 3 ? 22 : 28;
        const stepX = rows >= 3 ? 42 : 38;
        const stepY = rows >= 3 ? 28 : 38;
        const startY = -((rows - 1) * stepY) / 2 + (en.scaffoldActive ? -4 : 2);
        let idxCount = 0;
        for (let r = 0; r < rows; r++) {
          const inThisRow = Math.min(perRow, en.answer - r * perRow);
          const startX = -((inThisRow - 1) * stepX) / 2;
          for (let c = 0; c < inThisRow; c++) {
            idxCount += 1;
            const ix = startX + c * stepX;
            const iy = startY + r * stepY;
            if (en.scaffoldActive && idxCount <= en.scaffoldStep) {
              ctx.fillStyle = idxCount === en.scaffoldStep ? "#FACC15" : "rgba(253, 224, 71, 0.45)";
              ctx.beginPath();
              ctx.arc(ix, iy, iconPx * 0.62, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.font = `${iconPx}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
            ctx.fillText(en.icon, ix, iy);
            if (en.scaffoldActive && idxCount === en.scaffoldStep) {
              ctx.fillStyle = "#EA580C";
              ctx.font = "900 13px 'Nunito', sans-serif";
              ctx.fillText(String(idxCount), ix + 14, iy - 12);
            }
          }
        }
        if (en.scaffoldActive) {
          ctx.fillStyle = "#EA580C";
          ctx.font = "900 13px 'Nunito', 'Malgun Gothic', sans-serif";
          ctx.fillText(`💡 하나씩 세어봐요: ${en.scaffoldStep}!`, 0, bh / 2 - 12);
        }
      } else if (en.mode === "sub") {
        // Visual Subtraction: A items shown, last B items have gentle pop-out X ring so kids SEE subtraction!
        ctx.font = "900 30px 'Nunito', 'Malgun Gothic', sans-serif";
        ctx.fillStyle = "#0369A1";
        ctx.fillText(`${en.a}  −  ${en.b}  =  ?`, 0, -20);
        const totalShow = Math.min(10, en.a);
        const sx0 = -((totalShow - 1) * 22) / 2;
        for (let k = 0; k < totalShow; k++) {
          const ix = sx0 + k * 22;
          const isRemoved = k >= totalShow - en.b;
          ctx.globalAlpha = isRemoved ? 0.34 : 1.0;
          ctx.font = "20px 'Segoe UI Emoji', sans-serif";
          ctx.fillText(en.icon, ix, 18);
          ctx.globalAlpha = 1.0;
          if (isRemoved) {
            ctx.strokeStyle = "#EF4444";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(ix - 8, 10);
            ctx.lineTo(ix + 8, 26);
            ctx.stroke();
          } else if (en.scaffoldActive && k + 1 <= en.scaffoldStep && k < en.answer) {
            ctx.strokeStyle = "#F59E0B";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(ix, 18, 11, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (en.mode === "make10") {
        // World 3 Make-10 Visual 10-Frame: "? + b = 10" — shows b filled donuts + answer dashed golden empty slots!
        ctx.font = "900 26px 'Nunito', 'Malgun Gothic', sans-serif";
        ctx.fillStyle = "#BE185D";
        ctx.fillText(`?  +  ${en.b}  =  10`, 0, -28);
        const startX = -((5 - 1) * 34) / 2;
        for (let k = 0; k < 10; k++) {
          const row = Math.floor(k / 5);
          const col = k % 5;
          const ix = startX + col * 34;
          const iy = row === 0 ? 4 : 32;
          if (k < en.b) {
            ctx.font = "20px 'Segoe UI Emoji', sans-serif";
            ctx.fillText(en.icon, ix, iy);
          } else {
            ctx.strokeStyle = en.scaffoldActive ? "#F97316" : "#F472B6";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(ix, iy, 11, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            if (en.scaffoldActive) {
              ctx.fillStyle = "#EA580C";
              ctx.font = "900 12px 'Nunito', sans-serif";
              ctx.fillText(String(k - en.b + 1), ix, iy + 1);
            }
          }
        }
      } else if (en.mode === "skip") {
        // World 4 Skip Counting (2s, 3s, 5s, 10s = Multiplication Intro!)
        ctx.font = "900 24px 'Nunito', 'Malgun Gothic', sans-serif";
        ctx.fillStyle = "#4338CA";
        ctx.fillText(`${en.step}씩 ${en.groups}묶음 = ?  (${en.step}×${en.groups})`, 0, -26);
        const gCount = Math.min(6, en.groups);
        const gStep = Math.min(42, 232 / Math.max(1, gCount));
        const gStart = -((gCount - 1) * gStep) / 2;
        for (let g = 0; g < gCount; g++) {
          const gx = gStart + g * gStep;
          const gy = 14;
          const lit = en.scaffoldActive && g + 1 <= Math.max(1, Math.min(gCount, en.scaffoldStep));
          ctx.fillStyle = lit ? "#FEF08A" : "#EEF2FF";
          ctx.beginPath();
          ctx.roundRect(gx - 17, gy - 16, 34, 34, 10);
          ctx.fill();
          ctx.strokeStyle = lit ? "#F59E0B" : "#818CF8";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = "#312E81";
          ctx.font = "900 15px 'Nunito', sans-serif";
          ctx.fillText(lit ? String((g + 1) * en.step) : `+${en.step}`, gx, gy + 1);
        }
      } else {
        ctx.font = "900 30px 'Nunito', 'Malgun Gothic', sans-serif";
        ctx.fillStyle = "#1E1B4B";
        ctx.fillText(`${en.a}  +  ${en.b}  =  ?`, 0, -16);
        ctx.font = "20px 'Segoe UI Emoji', sans-serif";
        const leftTxt = en.a <= 6 ? en.icon.repeat(en.a) : `${en.icon}×${en.a}`;
        const rightTxt = en.b <= 6 ? en.icon.repeat(en.b) : `${en.icon}×${en.b}`;
        ctx.fillText(`${leftTxt} + ${rightTxt}`, 0, 18);
      }
      ctx.restore();
    }

    // 3. Bolts
    for (let i = defGame.bolts.length - 1; i >= 0; i--) {
      const b = defGame.bolts[i];
      b.progress += dt * 3.4;
      const cx = b.x + (b.tx - b.x) * Math.min(1, b.progress);
      const cy = b.y + (b.ty - b.y) * Math.min(1, b.progress) - Math.sin(Math.min(1, b.progress) * Math.PI) * 70;

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = "28px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.emoji || "🫧", cx, cy + 1);

      if (b.progress >= 1) {
        defGame.bolts.splice(i, 1);
        defGame.shake = 1.0;
        const cPitch = 1.0 + Math.min(6, (b.combo || 1) - 1) * 0.055;
        playSfx("hit", 0.68, cPitch);
        playSfx("sparkle", 0.65, cPitch);
        setTimeout(() => playSfx("coin", 0.52, cPitch + 0.06), 110);
        // Rainbow Suika-style paint splash burst!
        const splashCols = ["#FF5C8D", "#FACC15", "#38BDF8", "#4ADE80", "#A855F7"];
        splashCols.forEach((sc) => spawnParticles(b.tx, b.ty, sc, 7));
        defGame.splashRings.push({ x: b.tx, y: b.ty, r: 16, color: b.color, life: 1.0 });

        const enNow = defGame.enemy;
        if (enNow && enNow.hp > 1) {
          // Boss took 1st hit! Refresh math bubble for 2nd decisive hit!
          enNow.hp -= 1;
          enNow.pendingHit = false;
          enNow.x = Math.min(820, enNow.x + 90);
          const refreshed = makeWaveEnemy(defGame.stage, defGame.waveIdx);
          enNow.answer = refreshed.answer;
          enNow.a = refreshed.a;
          enNow.b = refreshed.b;
          grantHeroXp(15);
          defGame.floats.push({ x: b.tx, y: b.ty - 24, text: `💥 -${b.dmg} XP+15`, life: 1.1 });
          updateDefenseHud();
        } else {
          const drop = enNow && enNow.isBoss ? 3 : 1;
          defGame.earnedPaint += drop;
          state.paint += drop;
          grantHeroXp(enNow && enNow.isBoss ? 35 : 20);
          defGame.floats.push({ x: b.tx, y: b.ty - 22, text: `💥 -${b.dmg}  🎨+${drop}`, life: 1.1 });

          defGame.waveIdx += 1;
          if (defGame.waveIdx >= defGame.totalWaves) {
            defGame.enemy = null;
            updateDefenseHud();
            setTimeout(finishDefenseStage, 520);
          } else {
            defGame.enemy = makeWaveEnemy(defGame.stage, defGame.waveIdx);
            updateDefenseHud();
          }
        }
        refreshHUD();
      }
    }

    // 4. Particles & Floating Paint Text
    for (let i = defGame.particles.length - 1; i >= 0; i--) {
      const p = defGame.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.life -= dt * 1.6;
      if (p.life <= 0) {
        defGame.particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = defGame.floats.length - 1; i >= 0; i--) {
      const f = defGame.floats[i];
      f.y -= 45 * dt;
      f.life -= dt * 1.1;
      if (f.life <= 0) {
        defGame.floats.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = f.life;
      ctx.font = "900 28px sans-serif";
      ctx.fillStyle = "#BE185D";
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }

    // Expanding Rainbow Paint Splash Rings
    for (let i = defGame.splashRings.length - 1; i >= 0; i--) {
      const sr = defGame.splashRings[i];
      sr.r += 190 * dt;
      sr.life -= dt * 2.1;
      if (sr.life <= 0) {
        defGame.splashRings.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = sr.color;
      ctx.globalAlpha = sr.life;
      ctx.lineWidth = 8 * sr.life;
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Giant Subway-Surfers / Suika Combo Banner ("🔥 3 COMBO! 우와!")
    if (defGame.comboTimer > 0 && defGame.comboBanner) {
      defGame.comboTimer = Math.max(0, defGame.comboTimer - dt);
      const popSc = 1 + Math.sin(Math.min(1, defGame.comboTimer) * Math.PI) * 0.14;
      ctx.save();
      ctx.translate(W / 2, 74);
      ctx.scale(popSc, popSc);
      ctx.fillStyle = "rgba(255, 251, 235, 0.95)";
      ctx.beginPath();
      ctx.roundRect(-165, -26, 330, 52, 26);
      ctx.fill();
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = "#C2410C";
      ctx.font = "900 26px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(defGame.comboBanner, 0, 1);
      ctx.restore();
    }

    ctx.restore();
    if (!defGame.finished) {
      defRaf = requestAnimationFrame(defenseTick);
    }
  }

  // ==================== COLORING MENU & STUDIO (Crayola/Bluey Commercial Grade + True Flood-Fill Bucket!) ====================
  let currentWord = null;
  let selectedColor = DATA.colors[0];
  const COLOR_SIZE = 512;

  let activeColorCat = "all";
  const BROTHER_WORD_IDS = new Set(["kkoryong", "gwiryeong", "ttungryong", "naryong"]);

  function openColorMenu(worldPref = null, catOverride = null) {
    if (catOverride) activeColorCat = catOverride;
    const grid = document.getElementById("coloringWordGrid");
    grid.innerHTML = "";
    const pref = worldPref || state.currentWorld || "world_1";
    document.querySelectorAll("#colorCatStrip .color-cat-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-colorcat") === activeColorCat);
    });
    const filteredWords = DATA.coloringWords.filter((w) => {
      if (activeColorCat === "all") return true;
      if (activeColorCat === "brothers") return BROTHER_WORD_IDS.has(w.id);
      return (w.world || "world_1") === activeColorCat;
    });
    const sortedWords = [...filteredWords].sort((a, b) => {
      const aBro = BROTHER_WORD_IDS.has(a.id) ? 0 : 1;
      const bBro = BROTHER_WORD_IDS.has(b.id) ? 0 : 1;
      if (activeColorCat === "all" && aBro !== bBro) return aBro - bBro;
      const aMatch = (a.world || "world_1") === pref ? 0 : 1;
      const bMatch = (b.world || "world_1") === pref ? 0 : 1;
      return aMatch - bMatch;
    });
    const worldEmojiMap = {
      world_2: "🏖️ ",
      world_3: "🍰 ",
      world_4: "🚀 ",
    };
    sortedWords.forEach((w) => {
      const isUnlocked = state.unlockedWords.includes(w.id) || w.cost === 0;
      const isDone = state.completedWords.includes(w.id);
      const card = document.createElement("button");
      card.className = `stage-card ${isDone ? "cleared" : ""}`;
      const previewSrc = w.thumbImg || w.lineart || "";
      const visual = previewSrc
        ? `<div class="coloring-thumb-box"><img src="${previewSrc}" alt="${w.ko}" loading="lazy" /></div>`
        : `<div class="stage-emoji">${w.emoji}</div>`;
      const worldTag = worldEmojiMap[w.world] || "";
      card.innerHTML = `
        ${visual}
        <div class="stage-num">${isDone ? "👑 완성!" : isUnlocked ? `${worldTag}🎨 열림` : `🔒 물감 ${w.cost}개`}</div>
        <div class="stage-ko">${w.ko}</div>
        <div class="stage-vi">${w.vi}</div>
      `;
      card.onclick = () => {
        if (isUnlocked) {
          playSfx("pop");
          openColorStudio(w);
        } else if (state.paint >= w.cost) {
          state.paint -= w.cost;
          state.unlockedWords.push(w.id);
          saveState();
          refreshHUD();
          playSfx("sparkle", 0.65);
          showToast(`🎨 물감 ${w.cost}개로 '${w.ko}' 열었어요!`);
          openColorStudio(w);
        } else {
          playSfx("pop", 0.35);
          openRewardModal({
            img: "./assets/kkoryong.png",
            title: `물감이 ${w.cost - state.paint}개 더 필요해요! 🎨`,
            desc: "카드 뒤집기나 숫자 놀이를 한 판 놀면 마법 물감을 받을 수 있어요!",
            buttons: [
              { label: "🃏 카드 뒤집기로 물감 모으기!", cls: "candy-btn candy-pink", onClick: () => openMemoryGame(memCurrentPairs, memCurrentTheme) },
              { label: "🛡️ 숫자 디펜스로 물감 모으기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
              { label: "닫기", cls: "back-btn", onClick: null },
            ],
          });
        }
      };
      grid.appendChild(card);
    });
    showView("viewColorMenu");
  }

  // ==================== CRAYOLA / BLUEY 4-TOOL COLORING ENGINE (TRUE FLOOD-FILL + STAY-IN-LINES + UNDO!) ====================
  let colorTool = "fill"; // "fill" | "brush" | "glitter" | "sticker"
  const COLOR_STICKERS = ["👑", "💖", "⭐", "🌈", "🦋", "🍓", "🎀", "🦕"];
  let selectedSticker = COLOR_STICKERS[0];
  let isDrawingStroke = false;
  let lastDrawPt = null;

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = COLOR_SIZE;
  maskCanvas.height = COLOR_SIZE;
  const lineBarrierCanvas = document.createElement("canvas");
  lineBarrierCanvas.width = COLOR_SIZE;
  lineBarrierCanvas.height = COLOR_SIZE;

  let maskReady = false;
  let lineReady = false;
  let maskAlphaBuf = null;     // Uint8Array(512*512)
  let lineAlphaBuf = null;     // Uint8Array(512*512)
  let totalInteriorPx = 1;
  let undoStack = [];
  const sessionArtCache = {};  // In-memory artwork preservation per session

  function hexToRgb(hex) {
    const h = String(hex || "#EF4444").replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16) || 0,
      parseInt(h.slice(2, 4), 16) || 0,
      parseInt(h.slice(4, 6), 16) || 0,
    ];
  }

  function pushColorUndoSnapshot() {
    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (!fxCv || !stCv) return;
    undoStack.push({
      fx: fxCv.getContext("2d").getImageData(0, 0, COLOR_SIZE, COLOR_SIZE),
      st: stCv.getContext("2d").getImageData(0, 0, COLOR_SIZE, COLOR_SIZE),
    });
    if (undoStack.length > 12) undoStack.shift();
  }

  function undoColorStep() {
    if (!undoStack.length) {
      playSfx("pop", 0.35, 0.85);
      showToast("더 이상 되돌릴 단계가 없어요!");
      return;
    }
    const snap = undoStack.pop();
    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (fxCv) fxCv.getContext("2d").putImageData(snap.fx, 0, 0);
    if (stCv) stCv.getContext("2d").putImageData(snap.st, 0, 0);
    playSfx("pop", 0.52, 0.92);
    saveSessionArtSnapshot();
    updateLineartProgress(false);
  }

  function saveSessionArtSnapshot() {
    if (!currentWord) return;
    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (!fxCv || !stCv) return;
    sessionArtCache[currentWord.id] = {
      fx: fxCv.getContext("2d").getImageData(0, 0, COLOR_SIZE, COLOR_SIZE),
      st: stCv.getContext("2d").getImageData(0, 0, COLOR_SIZE, COLOR_SIZE),
    };
  }

  function loadColoringLayers(word) {
    maskReady = false;
    lineReady = false;
    maskAlphaBuf = null;
    lineAlphaBuf = null;
    totalInteriorPx = 1;
    const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
    const lctx = lineBarrierCanvas.getContext("2d", { willReadFrequently: true });
    mctx.clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    lctx.clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);

    if (!word || !word.lineart) return;
    const reqWordId = word.id;

    const finalizeInteriorCount = () => {
      if (!currentWord || currentWord.id !== reqWordId) return;
      if (!maskReady || !lineReady || !maskAlphaBuf || !lineAlphaBuf) return;
      let cnt = 0;
      for (let i = 0; i < COLOR_SIZE * COLOR_SIZE; i += 4) {
        if (maskAlphaBuf[i] >= 128 && lineAlphaBuf[i] < 110) cnt++;
      }
      totalInteriorPx = Math.max(100, cnt);
      updateLineartProgress(false);
    };

    const maskImg = new Image();
    maskImg.onload = () => {
      if (!currentWord || currentWord.id !== reqWordId) return;
      mctx.clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
      mctx.drawImage(maskImg, 0, 0, COLOR_SIZE, COLOR_SIZE);
      const md = mctx.getImageData(0, 0, COLOR_SIZE, COLOR_SIZE).data;
      const buf = new Uint8Array(COLOR_SIZE * COLOR_SIZE);
      for (let i = 0; i < COLOR_SIZE * COLOR_SIZE; i++) buf[i] = md[i * 4 + 3];
      maskAlphaBuf = buf;
      maskReady = true;
      finalizeInteriorCount();
    };
    maskImg.src = word.mask;

    const lineImg = new Image();
    lineImg.onload = () => {
      if (!currentWord || currentWord.id !== reqWordId) return;
      lctx.clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
      lctx.drawImage(lineImg, 0, 0, COLOR_SIZE, COLOR_SIZE);
      const ld = lctx.getImageData(0, 0, COLOR_SIZE, COLOR_SIZE).data;
      const buf = new Uint8Array(COLOR_SIZE * COLOR_SIZE);
      for (let i = 0; i < COLOR_SIZE * COLOR_SIZE; i++) buf[i] = ld[i * 4 + 3];
      lineAlphaBuf = buf;
      lineReady = true;
      finalizeInteriorCount();
    };
    lineImg.src = word.lineart;
  }

  function applyStayInLinesClip(ctx) {
    if (!maskReady) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskCanvas, 0, 0, COLOR_SIZE, COLOR_SIZE);
    ctx.restore();
  }

  function clearColorFxCanvas() {
    const cv = document.getElementById("colorFxCanvas");
    if (cv) cv.getContext("2d").clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    const scv = document.getElementById("colorStickerCanvas");
    if (scv) scv.getContext("2d").clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    undoStack = [];
    if (currentWord) delete sessionArtCache[currentWord.id];
  }

  // True 1ms Iterative Scanline Flood-Fill inside closed coloring-book outlines!
  function performFloodFill(ctx, startX, startY, hexColor) {
    if (!maskReady || !lineReady || !maskAlphaBuf || !lineAlphaBuf) return false;
    const W = COLOR_SIZE;
    const H = COLOR_SIZE;
    let sx = Math.max(0, Math.min(W - 1, Math.round(startX)));
    let sy = Math.max(0, Math.min(H - 1, Math.round(startY)));

    const INK_WALL = 96;
    const isFillable = (idx) => maskAlphaBuf[idx] >= 128 && lineAlphaBuf[idx] < INK_WALL;

    // Gentle 4px finger-touch tolerance if child tapped directly on a black outline!
    if (!isFillable(sy * W + sx)) {
      let found = false;
      for (let r = 1; r <= 4 && !found; r++) {
        for (let dy = -r; dy <= r && !found; dy++) {
          for (let dx = -r; dx <= r && !found; dx++) {
            const nx = sx + dx;
            const ny = sy + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H && isFillable(ny * W + nx)) {
              sx = nx;
              sy = ny;
              found = true;
            }
          }
        }
      }
      if (!found) return false;
    }

    pushColorUndoSnapshot();
    const imgData = ctx.getImageData(0, 0, W, H);
    const data = imgData.data;
    const [nr, ng, nb] = hexToRgb(hexColor);

    const visited = new Uint8Array(W * H);
    const stack = new Int32Array(W * H);
    let sp = 0;
    const startIdx = sy * W + sx;
    visited[startIdx] = 1;
    stack[sp++] = startIdx;

    while (sp > 0) {
      const idx = stack[--sp];
      const x = idx % W;
      const y = (idx - x) / W;

      // Scan left & right across this horizontal segment
      let lx = x;
      while (lx > 0) {
        const ni = y * W + (lx - 1);
        if (visited[ni] || !isFillable(ni)) break;
        lx--;
        visited[ni] = 1;
      }
      let rx = x;
      while (rx + 1 < W) {
        const ni = y * W + (rx + 1);
        if (visited[ni] || !isFillable(ni)) break;
        rx++;
        visited[ni] = 1;
      }

      // Paint segment & queue spans above and below
      let spanUp = false;
      let spanDown = false;
      for (let cx = lx; cx <= rx; cx++) {
        const pi = y * W + cx;
        const off = pi * 4;
        data[off] = nr;
        data[off + 1] = ng;
        data[off + 2] = nb;
        data[off + 3] = 255;

        if (y > 0) {
          const ui = (y - 1) * W + cx;
          if (!visited[ui] && isFillable(ui)) {
            if (!spanUp) {
              visited[ui] = 1;
              stack[sp++] = ui;
              spanUp = true;
            }
          } else {
            spanUp = false;
          }
        }
        if (y + 1 < H) {
          const di = (y + 1) * W + cx;
          if (!visited[di] && isFillable(di)) {
            if (!spanDown) {
              visited[di] = 1;
              stack[sp++] = di;
              spanDown = true;
            }
          } else {
            spanDown = false;
          }
        }
      }
    }

    // 1px Anti-Alias Edge Tuck under the top lineart layer -> ZERO white halo seams!
    for (let y = 1; y < H - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const idx = row + x;
        if (visited[idx]) continue;
        if (maskAlphaBuf[idx] < 128) continue;
        if (lineAlphaBuf[idx] >= INK_WALL && lineAlphaBuf[idx] < 245) {
          if (visited[idx - 1] || visited[idx + 1] || visited[idx - W] || visited[idx + W]) {
            const off = idx * 4;
            data[off] = nr;
            data[off + 1] = ng;
            data[off + 2] = nb;
            data[off + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return true;
  }

  function renderStickerTray() {
    const tray = document.getElementById("stickerTray");
    if (!tray) return;
    tray.innerHTML = "";
    COLOR_STICKERS.forEach((st) => {
      const b = document.createElement("button");
      b.className = `sticker-pick ${selectedSticker === st ? "active" : ""}`;
      b.textContent = st;
      b.onclick = () => {
        selectedSticker = st;
        playSfx("pop", 0.5, 1.15);
        renderStickerTray();
      };
      tray.appendChild(b);
    });
  }

  function setColorTool(tool) {
    colorTool = tool;
    document.querySelectorAll("[data-ctool]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-ctool") === tool);
    });
    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (fxCv) fxCv.classList.toggle("drawing-active", tool === "fill" || tool === "brush" || tool === "glitter");
    if (stCv) stCv.classList.toggle("drawing-active", tool === "sticker");
    const palSec = document.getElementById("colorPaletteSection");
    const stSec = document.getElementById("stickerTraySection");
    if (palSec) palSec.style.display = tool === "sticker" ? "none" : "block";
    if (stSec) stSec.style.display = tool === "sticker" ? "block" : "none";
    if (tool === "sticker") renderStickerTray();
  }

  function updateLineartProgress(allowCelebration = true) {
    if (!currentWord) return;
    const fxCv = document.getElementById("colorFxCanvas");
    if (!fxCv || !maskReady || !lineReady || !maskAlphaBuf || !lineAlphaBuf) return;
    const data = fxCv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, COLOR_SIZE, COLOR_SIZE).data;
    let painted = 0;
    for (let i = 0; i < COLOR_SIZE * COLOR_SIZE; i += 4) {
      if (maskAlphaBuf[i] >= 128 && lineAlphaBuf[i] < 110 && data[i * 4 + 3] > 80) {
        painted++;
      }
    }
    const rawRatio = painted / Math.max(100, totalInteriorPx);
    // Celebrate generously once ~60% of interior area is colored!
    const pct = Math.min(100, Math.round((rawRatio / 0.6) * 100));
    const fillEl = document.getElementById("colorProgressFill");
    const txtEl = document.getElementById("colorProgressText");
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (txtEl) {
      txtEl.textContent = pct >= 100
        ? `⭐ 100% 완성! 정말 멋지게 색칠했어요!`
        : `${pct}% 색칠했어요! (선 밖으로 안 나가요 ✨)`;
    }

    if (allowCelebration && pct >= 100 && !state.completedWords.includes(currentWord.id)) {
      const prevTowers = getUnlockedTowers().length;
      state.completedWords.push(currentWord.id);
      awardRandomSticker(currentWord.id);
      saveState();
      refreshHUD();
      const newTowers = getUnlockedTowers();
      const unlockedNew = newTowers.length > prevTowers ? newTowers[newTowers.length - 1] : null;
      setTimeout(() => {
        playSfx("fanfare", 0.72);
        if (unlockedNew) {
          setTimeout(() => speakPraise(true), 520);
          openRewardModal({
            img: unlockedNew.img,
            title: `🎉 새 친구 합류: ${unlockedNew.nameKo}!`,
            desc: `'${currentWord.ko} (${currentWord.vi})' 작품 완성!\n${unlockedNew.nameKo}(${unlockedNew.roleKo})가 이제 동화 마을과 디펜스를 함께해요!`,
            buttons: [
              { label: `🛡️ ${unlockedNew.nameKo}랑 숫자 숲 가기!`, cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
              { label: "🎨 다른 그림 색칠하기", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
            ],
          });
        } else {
          setTimeout(() => speakPraise(false), 520);
          const nextTower = DATA.towers.find((t) => state.completedWords.length < t.unlockAtColored);
          const remainTxt = nextTower
            ? `\n앞으로 ${nextTower.unlockAtColored - state.completedWords.length}개 더 색칠하면 '${nextTower.nameKo}'가 합류해요!`
            : "\n꼬룡이 4형제가 모두 모였어요! 최고예요!";
          openRewardModal({
            img: currentWord.thumbImg || "./assets/ttungryong.png",
            title: `${currentWord.emoji} ${currentWord.ko} · ${currentWord.vi} 완성!`,
            desc: `정말 멋지게 색칠했어요!${remainTxt}`,
            buttons: [
              { label: "🎨 다른 그림 색칠하기", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
              { label: "📸 이 그림 계속 꾸미기", cls: "back-btn", onClick: null },
            ],
          });
        }
      }, 450);
    }
  }

  function initColorFxDrawing() {
    const cv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (!cv || cv.dataset.wired) return;
    cv.dataset.wired = "1";
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    const sctx = stCv ? stCv.getContext("2d", { willReadFrequently: true }) : null;

    function getPt(el, ev) {
      const r = el.getBoundingClientRect();
      return {
        x: ((ev.clientX - r.left) / r.width) * el.width,
        y: ((ev.clientY - r.top) / r.height) * el.height,
      };
    }

    function drawFourPointStar(c, x, y, r, fillCol) {
      c.save();
      c.translate(x, y);
      c.fillStyle = fillCol;
      c.strokeStyle = "#1E1B4B";
      c.lineWidth = 1.6;
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.38;
        const ang = (Math.PI * k) / 4;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (k === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    function paintAt(pt, prev) {
      if (colorTool === "brush") {
        ctx.strokeStyle = selectedColor.hex;
        ctx.lineWidth = 24;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        ctx.moveTo(prev ? prev.x : pt.x, prev ? prev.y : pt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        applyStayInLinesClip(ctx);
      } else if (colorTool === "glitter") {
        ctx.save();
        ctx.strokeStyle = selectedColor.hex;
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(prev ? prev.x : pt.x, prev ? prev.y : pt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        ctx.restore();

        const hues = [selectedColor.hex, "#FACC15", "#EC4899", "#38BDF8", "#A855F7", "#4ADE80", "#FFFFFF"];
        for (let i = 0; i < 7; i++) {
          const ox = pt.x + (Math.random() * 40 - 20);
          const oy = pt.y + (Math.random() * 40 - 20);
          const r = 3.2 + Math.random() * 5.0;
          ctx.fillStyle = hues[Math.floor(Math.random() * hues.length)];
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(30, 27, 75, 0.35)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        drawFourPointStar(
          ctx,
          pt.x + (Math.random() * 22 - 11),
          pt.y + (Math.random() * 22 - 11),
          9.5 + Math.random() * 6.5,
          Math.random() < 0.5 ? "#FDE047" : "#FFFFFF"
        );
        applyStayInLinesClip(ctx);
      }
    }

    // Prevent mobile Safari/Android page scrolling while painting!
    cv.addEventListener("touchstart", (ev) => { ev.preventDefault(); }, { passive: false });
    cv.addEventListener("touchmove", (ev) => { if (isDrawingStroke) ev.preventDefault(); }, { passive: false });

    cv.addEventListener("pointerdown", (ev) => {
      const pt = getPt(cv, ev);
      if (colorTool === "fill") {
        ev.preventDefault();
        const filled = performFloodFill(ctx, pt.x, pt.y, selectedColor.hex);
        if (filled) {
          playSfx("paint", 0.66, 0.90 + Math.random() * 0.22);
          saveSessionArtSnapshot();
          updateLineartProgress(true);
        } else {
          playSfx("pop", 0.25, 0.78);
        }
        return;
      }
      if (colorTool !== "brush" && colorTool !== "glitter") return;
      ev.preventDefault();
      pushColorUndoSnapshot();
      isDrawingStroke = true;
      lastDrawPt = pt;
      try { cv.setPointerCapture(ev.pointerId); } catch {}
      paintAt(pt, null);
      playSfx(colorTool === "glitter" ? "sparkle" : "paint", 0.55, 1.0 + Math.random() * 0.14);
    });

    cv.addEventListener("pointermove", (ev) => {
      if (!isDrawingStroke) return;
      ev.preventDefault();
      const pt = getPt(cv, ev);
      paintAt(pt, lastDrawPt);
      lastDrawPt = pt;
    });

    const endDraw = () => {
      if (!isDrawingStroke) return;
      isDrawingStroke = false;
      lastDrawPt = null;
      saveSessionArtSnapshot();
      updateLineartProgress(true);
    };
    cv.addEventListener("pointerup", endDraw);
    cv.addEventListener("pointercancel", endDraw);

    if (stCv && sctx) {
      stCv.addEventListener("touchstart", (ev) => { if (colorTool === "sticker") ev.preventDefault(); }, { passive: false });
      stCv.addEventListener("pointerdown", (ev) => {
        if (colorTool !== "sticker") return;
        ev.preventDefault();
        pushColorUndoSnapshot();
        const pt = getPt(stCv, ev);
        sctx.font = "54px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
        sctx.textAlign = "center";
        sctx.textBaseline = "middle";
        sctx.fillText(selectedSticker, pt.x, pt.y);
        playSfx("sparkle", 0.62, 0.98 + Math.random() * 0.18);
        saveSessionArtSnapshot();
      });
    }
  }

  function saveColoringArtworkPng() {
    if (!currentWord) return;
    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    const out = document.createElement("canvas");
    out.width = COLOR_SIZE;
    out.height = COLOR_SIZE;
    const octx = out.getContext("2d");
    octx.fillStyle = "#FFFFFF";
    octx.fillRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    if (fxCv) octx.drawImage(fxCv, 0, 0, COLOR_SIZE, COLOR_SIZE);

    const finishExport = () => {
      if (stCv) octx.drawImage(stCv, 0, 0, COLOR_SIZE, COLOR_SIZE);
      const a = document.createElement("a");
      a.download = `kkoryong_${currentWord.id}.png`;
      a.href = out.toDataURL("image/png");
      a.click();
      playSfx("chime", 0.6);
      showToast(`📸 '${currentWord.ko}' 작품이 저장되었어요!`);
    };

    const lineImg = new Image();
    lineImg.onload = () => {
      octx.drawImage(lineImg, 0, 0, COLOR_SIZE, COLOR_SIZE);
      finishExport();
    };
    lineImg.src = currentWord.lineart;
  }

  function openColorStudio(word) {
    currentWord = word;
    showView("viewColorPlay");
    document.getElementById("colorWordKo").textContent = `${word.emoji} ${word.ko}`;
    document.getElementById("colorWordVi").textContent = word.vi;

    const fxCv = document.getElementById("colorFxCanvas");
    const stCv = document.getElementById("colorStickerCanvas");
    if (fxCv) fxCv.getContext("2d").clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    if (stCv) stCv.getContext("2d").clearRect(0, 0, COLOR_SIZE, COLOR_SIZE);
    undoStack = [];

    // Restore in-session artwork if child painted this page already!
    const cached = sessionArtCache[word.id];
    if (cached && fxCv && stCv) {
      fxCv.getContext("2d").putImageData(cached.fx, 0, 0);
      stCv.getContext("2d").putImageData(cached.st, 0, 0);
    }

    initColorFxDrawing();
    loadColoringLayers(word);

    const svgStage = document.getElementById("svgStage");
    if (svgStage) {
      svgStage.innerHTML = `<svg viewBox="0 0 512 512"><rect width="512" height="512" fill="#FFFFFF"/></svg>`;
    }

    const lineTop = document.getElementById("colorLineartTop");
    if (lineTop) {
      lineTop.src = word.lineart;
      lineTop.style.display = "block";
    }

    // Show cute original colored reference peek card for the 4 Kkoryong Brothers!
    const refBtn = document.getElementById("colorRefPeek");
    const refImg = document.getElementById("colorRefPeekImg");
    if (refBtn && refImg) {
      refBtn.classList.remove("expanded");
      if (word.refImg) {
        refImg.src = word.refImg;
        refBtn.style.display = "flex";
      } else {
        refBtn.style.display = "none";
      }
    }

    document.getElementById("colorProgressFill").style.width = "0%";
    document.getElementById("colorProgressText").textContent = "🪣 색깔을 골라 안쪽을 톡! 눌러 색칠해요 ✨";
    setColorTool("fill");
    renderColorSwatches();
    speakWord(word.id);
  }

  function renderColorSwatches() {
    const grid = document.getElementById("colorSwatchGrid");
    grid.innerHTML = "";
    DATA.colors.forEach((c, cIdx) => {
      const btn = document.createElement("button");
      btn.className = `swatch-btn ${selectedColor.id === c.id ? "selected" : ""}`;
      btn.style.background = c.hex;
      btn.innerHTML = `<span class="swatch-label">${c.ko}</span>`;
      btn.onclick = () => {
        const changed = selectedColor.id !== c.id;
        selectedColor = c;
        // Musical ascending xylophone pitch + bilingual color name ONLY when switching colors!
        playSfx("pop", 0.52, 0.84 + cIdx * 0.045);
        if (changed) speakColor(c.id);
        renderColorSwatches();
      };
      grid.appendChild(btn);
    });
  }

  // ==================== COPPA-SAFE PARENT GATE ====================
  let parentAns = 22;

  function openParentGate() {
    const a = 11 + Math.floor(Math.random() * 9);
    const b = 6 + Math.floor(Math.random() * 9);
    parentAns = a + b;
    document.getElementById("parentMathQuestion").textContent = `어른 확인 문제: ${a} + ${b} = ?`;
    document.getElementById("parentMathInput").value = "";
    document.getElementById("parentGateChallenge").style.display = "block";
    document.getElementById("parentDashboard").style.display = "none";
    document.getElementById("parentModal").classList.add("open");
  }

  function getTodayKey() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function trackViewEngagement(viewId) {
    if (!state.activityCounts) state.activityCounts = {};
    const map = {
      viewPlayground: "💖 마법 놀이터",
      viewMemoryPlay: "🃏 카드 뒤집기",
      viewShadowPlay: "👤 그림자 맞추기",
      viewPuzzlePlay: "🧩 조각 퍼즐",
      viewColorPlay: "🎨 색칠 공방",
      viewRoomDeco: "🛋️ 방 꾸미기",
      viewStickerBook: "📒 스티커북",
      viewTracingPlay: "✏️ 한글·숫자 쓰기",
      viewStoryPlay: "📖 꼬룡이 동화극장",
      viewAdventure: "⭐ 오늘의 모험",
    };
    const label = map[viewId];
    if (label) {
      state.activityCounts[label] = (state.activityCounts[label] || 0) + 1;
      saveState();
    }
  }

  function getFavoriteActivityLabel() {
    const counts = state.activityCounts || {};
    let best = "🃏 카드 뒤집기";
    let bestV = 0;
    Object.entries(counts).forEach(([k, v]) => {
      if (v > bestV) { best = k; bestV = v; }
    });
    return bestV > 0 ? best : "💖 마법 놀이터";
  }

  function renderParentDashboard() {
    const g = document.getElementById("parentStatsGrid");
    const todayMins = Math.max(1, Math.round(((state.playSecByDay && state.playSecByDay[getTodayKey()]) || 60) / 60));
    const stkCount = (state.collectedStickers && state.collectedStickers.length) || 0;
    const memWins = state.memoryWins || 0;
    const traceCnt = (state.tracedChars && state.tracedChars.length) || 0;
    g.innerHTML = `
      <div class="pstat"><div class="pstat-k">오늘 놀이 시간</div><div class="pstat-v">⏱️ ${todayMins}분</div></div>
      <div class="pstat"><div class="pstat-k">가장 좋아한 놀이</div><div class="pstat-v" style="font-size:15px;">${getFavoriteActivityLabel()}</div></div>
      <div class="pstat"><div class="pstat-k">모은 스티커</div><div class="pstat-v">🌟 ${stkCount} / 24</div></div>
      <div class="pstat"><div class="pstat-k">쓰기·카드·색칠</div><div class="pstat-v" style="font-size:14px;white-space:nowrap;">✏️${traceCnt} · 🃏${memWins} · 🎨${state.completedWords.length}</div></div>
      <div class="pstat"><div class="pstat-k">들은 한·베 단어</div><div class="pstat-v">🔊 ${state.stats.wordsHeard}회</div></div>
      <div class="pstat"><div class="pstat-k">연속 출석</div><div class="pstat-v">🔥 ${Math.max(1, (state.streak && state.streak.count) || 1)}일</div></div>
    `;
    const curAge = isSimpleKidsTier() ? "age45" : "age67";
    document.querySelectorAll("[data-setage]").forEach((b) => {
      const active = b.getAttribute("data-setage") === curAge;
      b.style.background = active ? "#2563EB" : "";
      b.style.color = active ? "#FFFFFF" : "";
      b.style.borderColor = active ? "#1D4ED8" : "";
    });
  }

  // ==================== FAIRYTALE VILLAGE OPEN-WORLD MAP (Kid-Safe Storybook GTA!) ====================
  let worldRaf = null;
  const keysHeld = new Set();
  const worldState = {
    x: 260,
    y: 340,
    tx: 260,
    ty: 340,
    facing: 1,
    targetLoc: null,
    nearbyLoc: DATA.mapLocations[0],
    trail: [], // position history so unlocked buddies walk behind Kkoryong!
    t: 0,
    lastTs: performance.now(),
    ripples: [],
    stepTimer: 0,
    stepAlt: 0,
    puffs: [],
    // Toca Boca / Sago Mini Living World Toys!
    speechText: "",
    speechTimer: 0,
    jumpingFish: [],
    rainDrops: [],
    treeShakes: {},
    hiddenStars: [
      { x: 345, y: 295, active: true, respawn: 0 },
      { x: 690, y: 235, active: true, respawn: 0 },
      { x: 350, y: 112, active: true, respawn: 0 },
    ],
  };

  function stopWorldMapLoop() {
    if (worldRaf) cancelAnimationFrame(worldRaf);
    worldRaf = null;
  }

  function startWorldMapLoop() {
    stopWorldMapLoop();
    worldState.lastTs = performance.now();
    worldRaf = requestAnimationFrame(worldMapTick);
  }

  function isCastleUnlocked() {
    return state.clearedStages.length >= 3 && state.completedWords.length >= 3;
  }

  function isOceanCastleUnlocked() {
    const w2Done = state.clearedStages.filter((id) => id >= 11 && id <= 20).length;
    return w2Done >= 2 || (state.compareWins || 0) >= 1;
  }

  function isBakeryCastleUnlocked() {
    const w3Done = state.clearedStages.filter((id) => id >= 21 && id <= 30).length;
    return w3Done >= 2 || (state.patternWins || 0) >= 1;
  }

  function isSpaceCastleUnlocked() {
    const w4Done = state.clearedStages.filter((id) => id >= 31 && id <= 40).length;
    return w4Done >= 2 || (state.clockWins || 0) >= 1;
  }

  function enterLocation(loc) {
    if (!loc) return;
    playSfx("door", 0.68);
    if (loc.action === "defense") openDefenseMenu("world_1");
    else if (loc.action === "defense_ocean") openDefenseMenu("world_2");
    else if (loc.action === "defense_bakery") openDefenseMenu("world_3");
    else if (loc.action === "defense_space") openDefenseMenu("world_4");
    else if (loc.action === "compare") openCompareGame();
    else if (loc.action === "pattern") openPatternGame();
    else if (loc.action === "clock") openClockGame();
    else if (loc.action === "coloring") openColorMenu("world_1");
    else if (loc.action === "coloring_ocean") openColorMenu("world_2");
    else if (loc.action === "coloring_bakery") openColorMenu("world_3");
    else if (loc.action === "coloring_space") openColorMenu("world_4");
    else if (loc.action === "bubble") startBubbleGame("world_1");
    else if (loc.action === "bubble_ocean") startBubbleGame("world_2");
    else if (loc.action === "bubble_bakery") startBubbleGame("world_3");
    else if (loc.action === "bubble_space") startBubbleGame("world_4");
    else if (loc.action === "memory") openMemoryGame(4);
    else if (loc.action === "shop") openShop();
    else if (loc.action === "house") openHouse();
    else if (loc.action === "castle") openCastle();
    else if (loc.action === "castle_ocean") openOceanCastle();
    else if (loc.action === "castle_bakery") openBakeryCastle();
    else if (loc.action === "castle_space") openSpaceCastle();
  }

  function openBakeryCastle() {
    if (!isBakeryCastleUnlocked()) {
      playSfx("pop", 0.45);
      openRewardModal({
        img: "./assets/ttungryong.png",
        title: "🏰 달콤 도넛 궁전 · Cung Điện Donut",
        desc: "도넛 궁전 문을 열려면\n🍩 도넛 오븐 2스테이지 클리어 또는 🚂 도넛 패턴 기차 1회 성공이 필요해요!",
        buttons: [
          { label: "🚂 도넛 패턴 기차 타러 가기!", cls: "candy-btn candy-pink", onClick: () => openPatternGame() },
          { label: "🍩 도넛 오븐(합 20) 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu("world_3") },
        ],
      });
      return;
    }
    playSfx("fanfare", 0.78);
    speakPraise(true);
    openRewardModal({
      img: "./assets/ttungryong.png",
      title: "👑 축하해요! World 3 도넛 시티 챔피언! 🍰",
      desc: "합 20과 규칙 패턴까지 마스터했어요! 보너스 마법 물감 🎨 +14개를 드려요!",
      buttons: [
        {
          label: "🎁 물감 +14 받고 World 4 우주로 출발!",
          cls: "candy-btn candy-green",
          onClick: () => {
            state.paint += 14;
            saveState();
            refreshHUD();
            switchWorld("world_4");
          },
        },
      ],
    });
  }

  function openSpaceCastle() {
    if (!isSpaceCastleUnlocked()) {
      playSfx("pop", 0.45);
      openRewardModal({
        img: "./assets/naryong.png",
        title: "🌌 은하수 보물성 · Lâu Đài Ngân Hà",
        desc: "은하수 보물성을 열려면\n🚀 로켓 묶어세기 2스테이지 클리어 또는 ⏰ 별빛 시계 관측소 1회 성공이 필요해요!",
        buttons: [
          { label: "⏰ 별빛 시계 관측소 가기!", cls: "candy-btn candy-blue", onClick: () => openClockGame() },
          { label: "🚀 로켓 묶어세기 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu("world_4") },
        ],
      });
      return;
    }
    playSfx("fanfare", 0.8);
    speakPraise(true);
    openRewardModal({
      img: "./assets/kkoryong.png",
      title: "👑 전설의 꼬룡이 우주 챔피언! 🌌🎉",
      desc: "World 1 동화 마을부터 World 4 별빛 우주까지 모두 정복했어요!\n황금 우주 보물 물감 🎨 +20개를 드려요!",
      buttons: [
        {
          label: "🎁 물감 +20 받고 우리 집 꾸미기!",
          cls: "candy-btn candy-pink",
          onClick: () => {
            state.paint += 20;
            saveState();
            refreshHUD();
            openRoomDeco();
          },
        },
        { label: "🎈 세계 지도로", cls: "candy-btn candy-green", onClick: () => openWorldHub() },
      ],
    });
  }

  function openOceanCastle() {
    const w2Done = state.clearedStages.filter((id) => id >= 11).length;
    if (!isOceanCastleUnlocked()) {
      playSfx("pop", 0.45);
      openRewardModal({
        img: "./assets/gwiryeong.png",
        title: "🏝️ 반짝 모래 보물성 · Lâu Đài Cát",
        desc: `모래 보물성을 열려면 바다 모험 열쇠가 필요해요!\n🚢 잠수함 뺄셈 스테이지 클리어: ${Math.min(w2Done, 2)} / 2\n또는 🐚 진주 크기비교 1회 성공!\n조금만 더 놀면 황금 모래성이 열려요!`,
        buttons: [
          { label: "🚢 잠수함 기지(뺄셈) 가기!", cls: "candy-btn candy-blue", onClick: () => openDefenseMenu("world_2") },
          { label: "🐚 진주 크기비교 하러 가기!", cls: "candy-btn candy-pink", onClick: () => openCompareGame() },
          { label: "🗺️ 바다 섬 계속 구경하기", cls: "back-btn", onClick: null },
        ],
      });
      return;
    }
    playSfx("fanfare", 0.78);
    speakPraise(true);
    openRewardModal({
      img: "./assets/naryong.png",
      title: "👑 축하해요! World 2 반짝 바다 섬 챔피언! 🏝️",
      desc: "뺄셈과 크기비교까지 정복했어요! 보너스 마법 물감 🎨 +12개를 드려요!\n(곧 World 3 도넛 시티 · World 4 별빛 우주도 열려요!)",
      buttons: [
        {
          label: "🎁 보물 물감 +12 받고 방 꾸미기!",
          cls: "candy-btn candy-pink",
          onClick: () => {
            state.paint += 12;
            saveState();
            refreshHUD();
            openRoomDeco();
          },
        },
        { label: "🎈 다른 월드로 날아가기!", cls: "candy-btn candy-green", onClick: () => openWorldHub() },
      ],
    });
  }

  function openHouse() {
    const friends = getUnlockedTowers();
    playSfx("giggle", 0.55);
    openRewardModal({
      img: "./assets/kkoryong.png",
      title: "🏠 꼬룡이네 우리 집 · Nhà Của Bé",
      desc: `지금 함께 사는 친구: ${friends.map((f) => f.nameKo).join(", ")} (${friends.length}/4명)\n보유 물감: 🎨 ${state.paint}개 · 마을 장식: ${state.ownedDecos.length}/${DATA.shopItems.length}개\n오늘도 동화 마을에서 신나게 놀아 볼까요?`,
      buttons: [
        { label: "🌳 숫자 숲으로 출발! (Đi Rừng Số Đếm)", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
        { label: "🎨 색칠 공방으로 출발! (Đi Xưởng Tô Màu)", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
        { label: "🗺️ 마을 계속 구경하기", cls: "back-btn", onClick: null },
      ],
    });
  }

  function openShop() {
    const grid = document.getElementById("shopGrid");
    grid.innerHTML = "";
    DATA.shopItems.forEach((it) => {
      const owned = state.ownedDecos.includes(it.id);
      const card = document.createElement("button");
      card.className = `stage-card ${owned ? "cleared" : ""}`;
      card.innerHTML = `
        <div class="stage-emoji">${it.emoji}</div>
        <div class="stage-num">${owned ? "✅ 마을에 설치됨!" : `🎨 물감 ${it.cost}개`}</div>
        <div class="stage-ko">${it.ko}</div>
        <div class="stage-vi">${it.vi}</div>
      `;
      card.onclick = () => {
        if (owned) {
          playSfx("sparkle", 0.45);
          showToast(`✨ '${it.ko}'가 동화 마을 지도에 반짝이고 있어요!`);
          return;
        }
        if (state.paint >= it.cost) {
          state.paint -= it.cost;
          state.ownedDecos.push(it.id);
          saveState();
          refreshHUD();
          playSfx("chime", 0.65);
          speakPraise(false);
          showToast(`🎉 '${it.ko}' 구매 완료! 마을 지도에 바로 놓였어요!`);
          openShop();
        } else {
          playSfx("pop", 0.35);
          openRewardModal({
            img: "./assets/kkoryong.png",
            title: `물감이 ${it.cost - state.paint}개 더 필요해요! 🎨`,
            desc: "숫자 숲에서 디펜스 한 판만 놀면 물감을 금방 모을 수 있어요!",
            buttons: [
              { label: "🌳 숫자 숲 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
              { label: "닫기", cls: "back-btn", onClick: null },
            ],
          });
        }
      };
      grid.appendChild(card);
    });
    showView("viewShop");
  }

  function openCastle() {
    const defDone = state.clearedStages.length;
    const colDone = state.completedWords.length;
    if (!isCastleUnlocked()) {
      playSfx("pop", 0.45);
      openRewardModal({
        img: "./assets/gwiryeong.png",
        title: "🏰 반짝 보물성 · Lâu Đài Kho Báu",
        desc: `보물성 문을 열려면 열쇠가 필요해요!\n🛡️ 숫자 숲 클리어: ${Math.min(defDone, 3)} / 3\n🎨 색칠 공방 완성: ${Math.min(colDone, 3)} / 3\n조금만 더 놀면 신비한 보물성이 열려요!`,
        buttons: [
          { label: "🌳 숫자 숲으로 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
          { label: "🎨 색칠 공방으로 가기!", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
          { label: "🗺️ 마을로 돌아가기", cls: "back-btn", onClick: null },
        ],
      });
      return;
    }
    playSfx("chime", 0.75);
    speakPraise(true);
    openRewardModal({
      img: "./assets/naryong.png",
      title: "👑 축하해요! 보물성 대모험 성공! 🎉",
      desc: "World 1 동화 마을의 꼬룡이 챔피언이에요!\n보너스 마법 물감 🎨 +10개를 드려요!\n(World 2 바다 마을 · 영어 모험도 곧 열려요!)",
      buttons: [
        {
          label: "🎁 보물 물감 +10 받고 상점 가기!",
          cls: "candy-btn candy-pink",
          onClick: () => {
            state.paint += 10;
            saveState();
            refreshHUD();
            openShop();
          },
        },
        { label: "🗺️ 마을에서 계속 놀기", cls: "candy-btn candy-green", onClick: null },
      ],
    });
  }

  function walkToLocation(loc, autoEnter = true) {
    worldState.tx = loc.x;
    worldState.ty = loc.y + 38;
    worldState.targetLoc = autoEnter ? loc : null;
    worldState.ripples.push({ x: loc.x, y: loc.y + 20, r: 10, life: 1.0 });
    playSfx("pop", 0.35);
  }

  function isSimpleKidsTier() {
    return (state.ageTier || "age45") === "age45";
  }

  function applyAgeTierMenuSimplification() {
    const simple = isSimpleKidsTier();
    const runBtn = document.getElementById("btnOpenRunner");
    const sliceBtn = document.getElementById("btnOpenSlice");
    const worldHubBtn = document.getElementById("btnOpenWorldHub");
    if (runBtn) runBtn.style.display = simple ? "none" : "";
    if (sliceBtn) sliceBtn.style.display = simple ? "none" : "";
    if (worldHubBtn) worldHubBtn.style.display = simple ? "none" : "";
    // Hide 16-card ultra-hard level on 4~5yo simple tier in Memory Card Flip
    const lv16 = document.querySelector('#memoryLevelStrip [data-memlevel="8"]');
    if (lv16) lv16.style.display = (simple && memCurrentMode === "pairs") ? "none" : (memCurrentMode === "pairs" ? "" : "none");
  }

  function renderMapShortcuts() {
    const wrap = document.getElementById("mapShortcuts");
    if (!wrap) return;
    wrap.innerHTML = "";
    const simple = isSimpleKidsTier();
    applyAgeTierMenuSimplification();
    const SIMPLE_KEEP = new Set(["home", "studio", "pond", "beach_studio", "cake_studio", "planet_studio"]);
    const allLocs = getActiveLocations();
    const locs = simple ? allLocs.filter((l) => SIMPLE_KEEP.has(l.id)) : allLocs;
    const isVi = state.langMode === "vi";
    locs.forEach((loc) => {
      const isNear = worldState.nearbyLoc && worldState.nearbyLoc.id === loc.id;
      const btn = document.createElement("button");
      btn.className = `loc-chip ${isNear ? "near" : ""}`;
      btn.textContent = `${loc.emoji} ${isVi ? loc.vi : loc.ko}`;
      btn.onclick = () => walkToLocation(loc, true);
      wrap.appendChild(btn);
    });
    if (simple) {
      // Quick 1-tap kid-friendly Puzzle shortcut tile inside Simple Village!
      const puzChip = document.createElement("button");
      puzChip.className = "loc-chip";
      puzChip.style.background = "linear-gradient(135deg,#E0E7FF,#FCE7F3)";
      puzChip.style.borderColor = "#818CF8";
      puzChip.style.color = "#3730A3";
      puzChip.textContent = isVi ? "🧩 Ghép Hình" : "🧩 그림자·퍼즐";
      puzChip.onclick = () => { playSfx("pop", 0.5); openShadowGame(shadowCurrentTheme); };
      wrap.appendChild(puzChip);
    }
    // v24: Quick 1-tap Finger Tracing Studio chip in BOTH Simple & Full Village!
    const traceChip = document.createElement("button");
    traceChip.className = "loc-chip";
    traceChip.style.background = "linear-gradient(135deg,#DCFCE7,#FEF3C7)";
    traceChip.style.borderColor = "#22C55E";
    traceChip.style.color = "#166534";
    traceChip.textContent = isVi ? "✏️ Tập Viết" : "✏️ 한글·숫자 쓰기";
    traceChip.onclick = () => { playSfx("pop", 0.52, 1.1); if (window.KKORYONG_TRACING) window.KKORYONG_TRACING.open(); };
    wrap.appendChild(traceChip);
    // v25: Interactive Read-Along Storybook Theater chip!
    const storyChip = document.createElement("button");
    storyChip.className = "loc-chip";
    storyChip.style.background = "linear-gradient(135deg,#FCE7F3,#FFEDD5)";
    storyChip.style.borderColor = "#EC4899";
    storyChip.style.color = "#9D174D";
    storyChip.textContent = isVi ? "📖 Truyện Tranh" : "📖 꼬룡이 동화극장";
    storyChip.onclick = () => { playSfx("sparkle", 0.55, 1.1); if (window.KKORYONG_STORYBOOK) window.KKORYONG_STORYBOOK.open(); };
    wrap.appendChild(storyChip);
    const enterBtn = document.getElementById("btnEnterNearby");
    if (enterBtn && worldState.nearbyLoc) {
      enterBtn.textContent = isVi
        ? `🚪 ${worldState.nearbyLoc.emoji} Vào ${worldState.nearbyLoc.vi}!`
        : `🚪 ${worldState.nearbyLoc.emoji} ${worldState.nearbyLoc.ko} 들어가기!`;
    }
  }

  function drawStorybookBuilding(ctx, loc, t, isNear) {
    const bx = loc.x;
    const by = loc.y;
    const bob = isNear ? Math.sin(t * 6) * 4 : 0;

    ctx.save();
    ctx.translate(bx, by + bob);

    // Warm glow halo if Kkoryong is nearby
    if (isNear) {
      ctx.fillStyle = "rgba(253, 224, 71, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, 32, 66, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft ground shadow
    ctx.fillStyle = "rgba(24, 20, 52, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 32, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Render dedicated transparent Storybook Building sprite!
    const locked = (loc.id === "castle" && !isCastleUnlocked()) || (loc.id === "island_castle" && !isOceanCastleUnlocked()) || (loc.id === "donut_palace" && !isBakeryCastleUnlocked()) || (loc.id === "galaxy_castle" && !isSpaceCastleUnlocked());
    const bImg = bldgImgs[loc.id];
    ctx.globalAlpha = locked ? 0.72 : 1.0;
    if (bImg && bImg.complete && bImg.naturalWidth > 0) {
      const sz = isNear ? 124 : 114;
      const ratio = bImg.naturalWidth / Math.max(1, bImg.naturalHeight);
      const dw = ratio >= 1 ? sz : sz * ratio;
      const dh = ratio >= 1 ? sz / ratio : sz;
      ctx.drawImage(bImg, -dw / 2, 34 - dh, dw, dh);
    } else {
      ctx.font = "48px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(loc.emoji, 0, -4);
    }
    ctx.globalAlpha = 1.0;

    if (locked) {
      ctx.font = "24px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🔒", 36, -34);
    }

    // Crisp Bilingual Signpost Pill right beneath the building
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.beginPath();
    ctx.roundRect(-68, 36, 136, 38, 16);
    ctx.fill();
    ctx.strokeStyle = loc.color;
    ctx.lineWidth = isNear ? 4 : 3;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (state.langMode === "vi") {
      ctx.fillStyle = "#1E1B4B";
      ctx.font = "900 13px 'Nunito', sans-serif";
      ctx.fillText(loc.vi, 0, 55);
    } else if (state.langMode === "ko") {
      ctx.fillStyle = "#1E1B4B";
      ctx.font = "900 13.5px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.fillText(loc.ko, 0, 55);
    } else {
      ctx.fillStyle = "#1E1B4B";
      ctx.font = "900 13.5px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.fillText(loc.ko, 0, 49);
      ctx.fillStyle = "#64608A";
      ctx.font = "800 10.5px 'Nunito', sans-serif";
      ctx.fillText(loc.vi, 0, 64);
    }

    ctx.restore();
  }

  function worldMapTick(ts) {
    const dt = Math.min(0.05, (ts - worldState.lastTs) / 1000);
    worldState.lastTs = ts;
    worldState.t += dt;

    const canvas = document.getElementById("worldMapCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // 1. Movement (Keyboard OR Tap-to-Walk)
    let vx = 0;
    let vy = 0;
    if (keysHeld.has("ArrowLeft") || keysHeld.has("KeyA")) vx -= 1;
    if (keysHeld.has("ArrowRight") || keysHeld.has("KeyD")) vx += 1;
    if (keysHeld.has("ArrowUp") || keysHeld.has("KeyW")) vy -= 1;
    if (keysHeld.has("ArrowDown") || keysHeld.has("KeyS")) vy += 1;

    let moving = false;
    const speed = 260;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      worldState.x = Math.max(48, Math.min(W - 48, worldState.x + (vx / len) * speed * dt));
      worldState.y = Math.max(58, Math.min(H - 54, worldState.y + (vy / len) * speed * dt));
      worldState.tx = worldState.x;
      worldState.ty = worldState.y;
      worldState.targetLoc = null;
      moving = true;
    } else {
      const dx = worldState.tx - worldState.x;
      const dy = worldState.ty - worldState.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const step = Math.min(dist, speed * dt);
        if (Math.abs(dx) > 2) worldState.facing = dx >= 0 ? 1 : -1;
        worldState.x += (dx / dist) * step;
        worldState.y += (dy / dist) * step;
        moving = true;
      } else if (worldState.targetLoc) {
        const arrived = worldState.targetLoc;
        worldState.targetLoc = null;
        enterLocation(arrived);
        return;
      }
    }

    if (moving || worldState.trail.length === 0) {
      worldState.trail.unshift({ x: worldState.x, y: worldState.y });
      if (worldState.trail.length > 90) worldState.trail.pop();
    }

    // Playful footstep SFX (grass pop vs wooden bridge xylophone knock!) + cute walking puffs
    if (moving) {
      worldState.stepTimer -= dt;
      if (worldState.stepTimer <= 0) {
        worldState.stepTimer = 0.21;
        worldState.stepAlt = (worldState.stepAlt + 1) % 2;
        const onBridge = worldState.x >= 592 && worldState.x <= 684;
        if (onBridge) {
          playSfx("bridge", 0.95, worldState.stepAlt === 0 ? 0.96 : 1.12);
        } else {
          playSfx("step", 0.90, (worldState.stepAlt === 0 ? 0.94 : 1.08) + Math.random() * 0.06);
        }
        worldState.puffs.push({
          x: worldState.x + (Math.random() * 14 - 7),
          y: worldState.y + 22,
          r: 6,
          life: 1.0,
          color: onBridge ? "#FDE68A" : "#FFFFFF",
        });
      }
    } else {
      worldState.stepTimer = 0.04;
    }

    // Nearest building check (ACTIVE WORLD!)
    const activeLocs = getActiveLocations();
    let nearest = activeLocs[0];
    let bestD = Infinity;
    activeLocs.forEach((loc) => {
      const d = Math.hypot(worldState.x - loc.x, worldState.y - (loc.y + 18));
      if (d < bestD) {
        bestD = d;
        nearest = loc;
      }
    });
    if (!worldState.nearbyLoc || worldState.nearbyLoc.id !== nearest.id) {
      worldState.nearbyLoc = nearest;
      renderMapShortcuts();
    }

    // 2. Draw Gardenscapes-Style Grayscale -> Living Full-Color Multi-World Map!
    const sky = state.skyMode || "day";
    const isVillageWorld = state.currentWorld === "world_1";
    const worldBgMap = {
      world_1: bgImgs.village,
      world_2: bgImgs.ocean,
      world_3: bgImgs.bakery,
      world_4: bgImgs.space,
    };
    const mapBg = worldBgMap[state.currentWorld || "world_1"] || bgImgs.village;
    if (mapBg && mapBg.complete && mapBg.naturalWidth > 0) {
      const restPct = getVillageRestorationPct();
      if (restPct >= 100 || !isVillageWorld) {
        ctx.drawImage(mapBg, 0, 0, W, H);
      } else {
        // Base: soft storybook monochrome sketch waiting to be brought back to life!
        ctx.save();
        ctx.filter = "grayscale(92%) brightness(1.06)";
        ctx.drawImage(mapBg, 0, 0, W, H);
        ctx.restore();

        // Clip vivid full-color portals around every restored village landmark + Kkoryong's live walking aura!
        ctx.save();
        ctx.beginPath();
        // Kkoryong's magical walking color aura (grass blooms wherever he walks!)
        ctx.moveTo(worldState.x + 95, worldState.y);
        ctx.arc(worldState.x, worldState.y, 95, 0, Math.PI * 2);
        // Home always starts warmly restored!
        const locRadii = {
          home: (state.memoryWins || 0) >= 1 || ((state.room && state.room.ownedFurniture.length) || 0) >= 3 ? 185 : 125,
          forest: state.clearedStages.length > 0 ? Math.min(240, 125 + state.clearedStages.length * 24) : 0,
          pond: (state.bubbleWins || 0) > 0 ? 185 : 0,
          studio: state.completedWords.length > 0 ? Math.min(240, 130 + state.completedWords.length * 22) : 0,
          shop: state.ownedDecos.length > 0 ? Math.min(220, 135 + state.ownedDecos.length * 20) : 0,
          castle: isCastleUnlocked() ? 240 : 0,
        };
        activeLocs.forEach((loc) => {
          const rad = locRadii[loc.id] || 0;
          if (rad > 0) {
            ctx.moveTo(loc.x + rad, loc.y);
            ctx.arc(loc.x, loc.y, rad, 0, Math.PI * 2);
          }
        });
        ctx.clip();
        ctx.drawImage(mapBg, 0, 0, W, H);
        ctx.restore();
      }
      if (sky === "sunset") {
        ctx.fillStyle = "rgba(251, 146, 60, 0.24)";
        ctx.fillRect(0, 0, W, H);
      } else if (sky === "night") {
        ctx.fillStyle = "rgba(24, 22, 74, 0.56)";
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      ctx.fillStyle = "#BBF7D0";
      ctx.fillRect(0, 0, W, H);
    }

    // Glowing fireflies & twinkling stars at night!
    if (sky === "night") {
      for (let fi = 0; fi < 22; fi++) {
        const fx = ((fi * 73 + worldState.t * 14) % (W - 40)) + 20;
        const fy = ((fi * 47 + Math.sin(worldState.t * 2 + fi) * 18) % (H - 40)) + 20;
        const glow = 0.45 + 0.5 * Math.sin(worldState.t * 4 + fi);
        ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Collectible hidden exploration stars (walk into them for 🎨 +1!)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    worldState.hiddenStars.forEach((st, si) => {
      if (!st.active) {
        st.respawn -= dt;
        if (st.respawn <= 0) st.active = true;
        return;
      }
      const distStar = Math.hypot(worldState.x - st.x, worldState.y - st.y);
      if (distStar < 44) {
        st.active = false;
        st.respawn = 18.0;
        state.paint += 1;
        saveState();
        refreshHUD();
        playSfx("coin", 0.6, 1.15);
        playSfx("sparkle", 0.55);
        showToast("⭐ 숨은 별 발견! 물감 🎨 +1!");
        return;
      }
      const bobS = Math.sin(worldState.t * 4.5 + si) * 5;
      ctx.fillStyle = "rgba(250, 204, 21, 0.38)";
      ctx.beginPath();
      ctx.arc(st.x, st.y + bobS, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "28px 'Segoe UI Emoji', sans-serif";
      ctx.fillText("⭐", st.x, st.y + bobS);
    });

    // Jumping river fish (triggered by tapping the sparkling brook!)
    for (let i = worldState.jumpingFish.length - 1; i >= 0; i--) {
      const jf = worldState.jumpingFish[i];
      jf.p += dt * 1.6;
      if (jf.p >= 1) {
        worldState.jumpingFish.splice(i, 1);
        continue;
      }
      const fx = jf.x + jf.p * 42 - 21;
      const fy = jf.y - Math.sin(jf.p * Math.PI) * 75;
      ctx.font = "34px 'Segoe UI Emoji', sans-serif";
      ctx.fillText("🐟", fx, fy);
    }

    // Rainbow rain from tapped clouds!
    for (let i = worldState.rainDrops.length - 1; i >= 0; i--) {
      const rd = worldState.rainDrops[i];
      rd.y += 140 * dt;
      rd.life -= dt * 1.4;
      if (rd.life <= 0) {
        worldState.rainDrops.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = rd.life;
      ctx.fillStyle = rd.color;
      ctx.beginPath();
      ctx.arc(rd.x, rd.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Purchased Shop Decorations appear LIVE on World 1 Map!
    if (isVillageWorld) {
      DATA.shopItems.forEach((it, i) => {
        if (!state.ownedDecos.includes(it.id)) return;
        const dy = Math.sin(worldState.t * 3 + i) * 4;
        ctx.font = "40px 'Segoe UI Emoji', sans-serif";
        ctx.fillText(it.emoji, it.mx, it.my + dy);
      });
    }

    // 3. Draw Active World Landmarks
    activeLocs.forEach((loc) => {
      drawStorybookBuilding(ctx, loc, worldState.t, worldState.nearbyLoc && worldState.nearbyLoc.id === loc.id);
    });

    // Tap ripples & walking dust puffs
    for (let i = worldState.puffs.length - 1; i >= 0; i--) {
      const pf = worldState.puffs[i];
      pf.y -= 14 * dt;
      pf.r += 10 * dt;
      pf.life -= dt * 2.2;
      if (pf.life <= 0) {
        worldState.puffs.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = pf.life * 0.65;
      ctx.fillStyle = pf.color;
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = worldState.ripples.length - 1; i >= 0; i--) {
      const rp = worldState.ripples[i];
      rp.r += 75 * dt;
      rp.life -= dt * 1.8;
      if (rp.life <= 0) {
        worldState.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(249, 115, 22, ${rp.life})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Draw Kkoryong + Unlocked Buddies walking in a cute conga line!
    const squad = getUnlockedTowers();
    for (let idx = squad.length - 1; idx >= 0; idx--) {
      const tw = squad[idx];
      const pt = worldState.trail[Math.min(worldState.trail.length - 1, idx * 14)] || { x: worldState.x, y: worldState.y };
      const hop = moving ? Math.abs(Math.sin(worldState.t * 14 - idx)) * 9 : Math.sin(worldState.t * 3.5 + idx) * 2.5;
      const sz = idx === 0 ? 74 : 58;
      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + sz * 0.36, sz * 0.34, sz * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      const evo = getPetEvolutionStage(tw.id);
      if (evo.hasAura) {
        ctx.fillStyle = "rgba(253, 224, 71, 0.34)";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - sz * 0.14 - hop, sz * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
      let im = towerImgs[tw.id];
      let flipX = 1;
      const s3d = window.KkoryongSprites3D;
      const drawn3d =
        s3d &&
        s3d.draw(
          ctx,
          tw.id,
          moving ? "walk" : "idle",
          worldState.t + idx * 0.45,
          pt.x,
          pt.y + sz * 0.36 - (moving ? hop * 0.45 : 0),
          sz,
          { flipX: moving ? (worldState.facing || 1) : 1, speedMult: moving ? 1.15 : 0.95, sizeBoost: 1.18 }
        );
      if (!drawn3d) {
        if (tw.id === "kkoryong" && moving) {
          const runFrame = Math.floor(worldState.t * 7.5) % 2 === 0 ? spriteImgs.k_run1 : spriteImgs.k_run2;
          if (runFrame && runFrame.complete && runFrame.naturalWidth > 0) {
            im = runFrame;
            flipX = worldState.facing || 1;
          }
        }
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.save();
          ctx.translate(pt.x, pt.y - sz * 0.12 - hop);
          if (flipX < 0) ctx.scale(-1, 1);
          ctx.drawImage(im, -sz / 2, -sz * 0.5, sz, sz);
          ctx.restore();
        }
      }
      if (evo.hasCrown) {
        ctx.font = `${idx === 0 ? 24 : 18}px 'Segoe UI Emoji', sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("👑", pt.x, pt.y - sz * 0.66 - hop);
      }
    }

    // Cute Kkoryong bilingual speech bubble when tapped (Toca/Sago toy feel!)
    if (worldState.speechTimer > 0 && worldState.speechText) {
      worldState.speechTimer = Math.max(0, worldState.speechTimer - dt);
      const sx = Math.max(110, Math.min(W - 110, worldState.x));
      const sy = Math.max(46, worldState.y - 72);
      ctx.fillStyle = "rgba(255,255,255,0.96)";
      ctx.beginPath();
      ctx.roundRect(sx - 96, sy - 20, 192, 38, 18);
      ctx.fill();
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#1E1B4B";
      ctx.font = "900 14px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(worldState.speechText, sx, sy);
    }

    // Phase 3: Living 4-World Storybook Ambient Atmosphere (Sago Mini / Pok Pok Polish!)
    if (state.currentWorld === "world_1") {
      // Drifting pastel blossom petals
      const petalCols = ["rgba(251,113,133,0.55)", "rgba(253,224,71,0.55)", "rgba(255,255,255,0.68)"];
      for (let pi = 0; pi < 10; pi++) {
        const px = ((pi * 107 + worldState.t * 22) % (W + 40)) - 20;
        const py = ((pi * 63 + Math.sin(worldState.t * 1.8 + pi) * 24 + worldState.t * 9) % (H - 40)) + 20;
        ctx.fillStyle = petalCols[pi % 3];
        ctx.beginPath();
        ctx.ellipse(px, py, 5, 3, worldState.t + pi, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (state.currentWorld === "world_2") {
      // Shimmering ocean lagoon glints & rising bubbles
      for (let oi = 0; oi < 14; oi++) {
        const ox = ((oi * 89 + Math.sin(worldState.t + oi) * 14) % (W - 60)) + 30;
        const oy = H - (((oi * 53 + worldState.t * 24) % (H - 80)) + 40);
        const alpha = 0.28 + 0.35 * Math.sin(worldState.t * 3 + oi);
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy, 4 + (oi % 4), 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (state.currentWorld === "world_3") {
      // Floating pastel candy sprinkles
      const spCols = ["#F472B6", "#38BDF8", "#FACC15", "#4ADE80", "#C084FC"];
      for (let si = 0; si < 14; si++) {
        const sx = ((si * 79 + worldState.t * 18) % (W + 20)) - 10;
        const sy = ((si * 49 + worldState.t * 15) % (H - 40)) + 20;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(worldState.t * 1.2 + si);
        ctx.fillStyle = spCols[si % spCols.length];
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.roundRect(-5, -2, 10, 4, 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (state.currentWorld === "world_4") {
      // Twinkling starlight & golden shooting star across space!
      for (let gi = 0; gi < 18; gi++) {
        const gx = ((gi * 67 + 31) % (W - 40)) + 20;
        const gy = ((gi * 43 + 19) % (H - 40)) + 20;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(worldState.t * 2.6 + gi));
        ctx.fillStyle = `rgba(254, 240, 138, ${tw})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 2.4 + (gi % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      const shootPhase = (worldState.t * 0.42) % 1;
      if (shootPhase < 0.35) {
        const p = shootPhase / 0.35;
        const shx = 120 + p * 720;
        const shy = 32 + p * 110;
        ctx.strokeStyle = `rgba(254, 240, 138, ${1 - p})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(shx, shy);
        ctx.lineTo(shx - 52, shy - 8);
        ctx.stroke();
      }
    }

    // Drifting clouds + Interactive Floating Multi-World Airship Balloon (Sago Mini Hub!)
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    [160, 560].forEach((cx, i) => {
      const ox = ((cx + worldState.t * (12 + i * 5)) % (W + 140)) - 70;
      ctx.beginPath();
      ctx.arc(ox, 34 + i * 14, 18, 0, Math.PI * 2);
      ctx.arc(ox + 20, 30 + i * 14, 22, 0, Math.PI * 2);
      ctx.arc(ox + 40, 34 + i * 14, 16, 0, Math.PI * 2);
      ctx.fill();
    });

    const airY = 58 + Math.sin(worldState.t * 2.4) * 6;
    if (spriteImgs.airship && spriteImgs.airship.complete && spriteImgs.airship.naturalWidth > 0) {
      ctx.drawImage(spriteImgs.airship, 854, airY - 40, 62, 84);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.roundRect(838, airY + 42, 96, 22, 11);
      ctx.fill();
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#9A3412";
      ctx.font = "900 11px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🎈 월드 이동!", 886, airY + 53);
    }

    worldRaf = requestAnimationFrame(worldMapTick);
  }

  // Canvas tap-to-walk / tap-building handler
  const mapCanvas = document.getElementById("worldMapCanvas");
  if (mapCanvas) {
    mapCanvas.addEventListener("pointerdown", (ev) => {
      const rect = mapCanvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * mapCanvas.width;
      const y = ((ev.clientY - rect.top) / rect.height) * mapCanvas.height;

      // 0. Tap floating Airship Balloon -> open Multi-World Hub!
      if (Math.hypot(x - 885, y - 64) <= 56) {
        playSfx("chime", 0.6, 1.1);
        openWorldHub();
        return;
      }

      // 1. Tap Kkoryong -> bilingual speech bubble + giggle!
      if (Math.hypot(x - worldState.x, y - (worldState.y - 16)) <= 46) {
        const lines =
          state.currentWorld === "world_2"
            ? ["바다 시원해! Biển mát quá! 🏖️", "진주 찾자! Tìm ngọc trai! 🐚", "꽃게 안녕! 🦀", "뺄셈도 쉬워! ✨"]
            : ["안녕! Xin chào! 🦕", "같이 놀자! Chơi nào! ✨", "도넛 맛있어! 🍩", "물감 모으자! 🎨"];
        worldState.speechText = lines[Math.floor(Math.random() * lines.length)];
        worldState.speechTimer = 2.6;
        playSfx("giggle", 0.6);
        return;
      }

      // 2. Tap any living tree (World 1) -> shakes & drops sparkles!
      if (state.currentWorld === "world_1") {
        const trees = [[72, 110], [885, 240], [880, 425], [385, 90], [90, 445]];
        const hitTree = trees.findIndex(([tx, ty]) => Math.hypot(x - tx, y - ty) <= 36);
        if (hitTree >= 0) {
          worldState.treeShakes[hitTree] = 1.0;
          playSfx("sparkle", 0.52, 1.15);
          worldState.ripples.push({ x: trees[hitTree][0], y: trees[hitTree][1], r: 8, life: 1.0 });
          return;
        }
      }

      // 3. Tap top sky clouds -> rainbow raindrops!
      if (y < 68) {
        const cols = ["#EF4444", "#FACC15", "#22C55E", "#38BDF8", "#A855F7"];
        for (let ri = 0; ri < 12; ri++) {
          worldState.rainDrops.push({ x: x + (Math.random() * 80 - 40), y: y + Math.random() * 16, color: cols[ri % cols.length], life: 1.0 });
        }
        playSfx("chime", 0.5, 1.15);
        return;
      }

      // 4. Tap sparkling river (W1) or blue lagoon edges (W2) -> jumping fish splash!
      if (
        (state.currentWorld === "world_1" && x >= 605 && x <= 670 && !(y >= 118 && y <= 178) && !(y >= 336 && y <= 394)) ||
        (state.currentWorld === "world_2" && (x < 95 || y > 435))
      ) {
        worldState.jumpingFish.push({ x, y, p: 0 });
        playSfx("bubble", 0.65, 1.05);
        return;
      }

      // 5. Did the child tap directly on one of the Active World's buildings?
      const hitLoc = getActiveLocations().find((loc) => Math.hypot(x - loc.x, y - (loc.y + 10)) <= 68);
      if (hitLoc) {
        walkToLocation(hitLoc, true);
      } else {
        worldState.tx = Math.max(48, Math.min(mapCanvas.width - 48, x));
        worldState.ty = Math.max(58, Math.min(mapCanvas.height - 54, y));
        worldState.targetLoc = null;
        worldState.ripples.push({ x, y, r: 8, life: 1.0 });
        playSfx("pop", 0.25);
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
      if (document.getElementById("viewHome").classList.contains("active")) {
        e.preventDefault();
        keysHeld.add(e.code);
      }
    } else if (e.code === "Enter" || e.code === "Space") {
      if (document.getElementById("viewHome").classList.contains("active") && worldState.nearbyLoc) {
        e.preventDefault();
        enterLocation(worldState.nearbyLoc);
      }
    }
  });
  window.addEventListener("keyup", (e) => keysHeld.delete(e.code));

  // ==================== MINI-GAME 3: BUBBLE POP LISTENING GAME (방울 연못 · 한·베 단어 팡팡!) ====================
  let bubbleRaf = null;
  let bubbleGame = null;

  function stopBubbleLoop() {
    if (bubbleRaf) cancelAnimationFrame(bubbleRaf);
    bubbleRaf = null;
  }

  function getBubbleLogicalSize() {
    const cv = document.getElementById("bubbleCanvas");
    if (!cv) return { W: 380, H: 480 };
    const r = cv.getBoundingClientRect();
    return { W: Math.max(260, Math.round(r.width || 380)), H: Math.max(260, Math.round(r.height || 480)) };
  }

  function pickBubbleRound() {
    if (!bubbleGame) return;
    const wId = (bubbleGame && bubbleGame.worldId) || "world_1";
    const kkoryongs = DATA.coloringWords.filter((w) => ["kkoryong", "ttungryong", "gwiryeong", "naryong"].includes(w.id));
    let basePool = [...DATA.coloringWords];
    if (wId === "world_2") {
      basePool = [...DATA.coloringWords.filter((w) => w.world === "world_2"), ...(DATA.oceanExtraWords || []), ...kkoryongs];
    } else if (wId === "world_3") {
      basePool = [...DATA.coloringWords.filter((w) => w.world === "world_3"), ...(DATA.bakeryExtraWords || []), ...kkoryongs];
    } else if (wId === "world_4") {
      basePool = [...DATA.coloringWords.filter((w) => w.world === "world_4"), ...(DATA.spaceExtraWords || []), ...kkoryongs];
    }
    const pool = basePool.sort(() => Math.random() - 0.5);
    const target = pool[0];
    const distractors = pool.slice(1, 5);
    const choices = [target, ...distractors].sort(() => Math.random() - 0.5);

    bubbleGame.target = target;
    bubbleGame.roundT = 0;
    bubbleGame.wrongs = 0;
    bubbleGame.roundLocked = false;
    document.getElementById("bubbleTargetLabel").textContent = `${target.ko} · ${target.vi}`;

    // Responsive giant bubbles laid out neatly in exact logical screen space (ZERO letterbox, ZERO offset!)
    const { W, H } = getBubbleLogicalSize();
    const isPortrait = H > W * 0.95;
    const r = Math.max(44, Math.min(64, Math.round(Math.min(W, H) * (isPortrait ? 0.145 : 0.13))));
    const anchors = isPortrait
      ? [
          [0.26, 0.28], [0.74, 0.24],
          [0.50, 0.50],
          [0.28, 0.72], [0.74, 0.76],
        ]
      : [
          [0.14, 0.58], [0.32, 0.34], [0.50, 0.62], [0.68, 0.36], [0.86, 0.58],
        ];

    bubbleGame.bubbles = choices.map((w, i) => {
      const [fx, fy] = anchors[i % anchors.length];
      return {
        word: w,
        fx,
        x: W * fx,
        y: H * fy,
        r,
        vy: 18 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        wobble: 0,
        hue: [195, 330, 45, 145, 270][i % 5],
      };
    });
    speakWord(target.id);
  }

  function startBubbleGame(worldId = "world_1") {
    stopBubbleLoop();
    showView("viewBubblePlay");
    bubbleGame = {
      worldId: worldId || state.currentWorld || "world_1",
      score: 0,
      goal: 8,
      earnedPaint: 0,
      target: null,
      bubbles: [],
      pops: [],
      t: 0,
      roundT: 0,
      wrongs: 0,
      cheerTimer: 0,
      roundLocked: false,
      lastTs: performance.now(),
      finished: false,
    };
    document.getElementById("bubbleScoreInfo").textContent = `⭐ 0 / ${bubbleGame.goal}`;
    document.getElementById("bubblePaintInfo").textContent = "🎨 +0";
    // Wait 1 frame so viewBubblePlay layout settles to exact real CSS dimensions before spawning bubbles
    requestAnimationFrame(() => {
      if (!bubbleGame) return;
      pickBubbleRound();
      bubbleGame.lastTs = performance.now();
      bubbleRaf = requestAnimationFrame(bubbleTick);
    });
  }

  function bubbleTick(ts) {
    if (!bubbleGame) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - bubbleGame.lastTs) / 1000));
    bubbleGame.lastTs = ts;
    bubbleGame.t += dt;
    bubbleGame.roundT = (bubbleGame.roundT || 0) + dt;
    if (bubbleGame.cheerTimer > 0) bubbleGame.cheerTimer = Math.max(0, bubbleGame.cheerTimer - dt);

    const canvas = document.getElementById("bubbleCanvas");
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(260, Math.round(rect.width || 380));
    const H = Math.max(260, Math.round(rect.height || 480));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetCW = Math.round(W * dpr);
    const targetCH = Math.round(H * dpr);
    if (canvas.width !== targetCW || canvas.height !== targetCH) {
      canvas.width = targetCW;
      canvas.height = targetCH;
      const isP = H > W * 0.95;
      const newR = Math.max(44, Math.min(64, Math.round(Math.min(W, H) * (isP ? 0.145 : 0.13))));
      bubbleGame.bubbles.forEach((b) => {
        b.r = newR;
        if (b.fx) b.x = W * b.fx;
        b.y = Math.min(H - newR, Math.max(newR, b.y));
      });
    }

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    // Illustrated Fairytale Lotus Pond Background (cover-crop cleanly with ZERO letterbox!)
    if (bgImgs.pond && bgImgs.pond.complete && bgImgs.pond.naturalWidth > 0) {
      const iw = bgImgs.pond.naturalWidth;
      const ih = bgImgs.pond.naturalHeight;
      const sc = Math.max(W / iw, H / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(bgImgs.pond, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#E0F2FE");
      bg.addColorStop(0.65, "#BAE6FD");
      bg.addColorStop(1, "#38BDF8");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // Live 3D Animated Kkoryong peeking in bottom-left cheering!
    const s3d = window.KkoryongSprites3D;
    const cheerState = bubbleGame.cheerTimer > 0 ? "dance" : "idle";
    const kkSize = Math.min(110, Math.round(Math.min(W, H) * 0.24));
    const drawnKk = s3d && s3d.draw(ctx, "kkoryong", cheerState, bubbleGame.t, kkSize * 0.58, H - 6, kkSize, { sizeBoost: 1.15 });
    if (!drawnKk) {
      const kim = towerImgs["kkoryong"];
      if (kim && kim.complete) {
        const bob = Math.sin(bubbleGame.t * 4) * 5;
        ctx.drawImage(kim, 12, H - kkSize - 8 + bob, kkSize, kkSize);
      }
    }

    // Float giant bubbles gently upward (wrap seamlessly at top so kid NEVER loses a bubble!)
    bubbleGame.bubbles.forEach((b) => {
      b.y -= b.vy * dt;
      if (b.y < -b.r * 0.9) b.y = H + b.r * 0.85;
      if (b.wobble > 0) b.wobble = Math.max(0, b.wobble - dt * 3);
      const sway = Math.min(14, W * 0.032);
      const rawBx = b.x + Math.sin(bubbleGame.t * 2.1 + b.phase) * sway + Math.sin(b.wobble * 24) * b.wobble * 10;
      const bx = Math.max(b.r + 8, Math.min(W - b.r - 8, rawBx));
      const by = b.y;
      b.drawX = bx;
      b.drawY = by;

      // Translucent iridescent soap bubble
      const grad = ctx.createRadialGradient(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.14, bx, by, b.r);
      grad.addColorStop(0, "rgba(255,255,255,0.94)");
      grad.addColorStop(0.65, `hsla(${b.hue}, 85%, 78%, 0.50)`);
      grad.addColorStop(1, `hsla(${b.hue}, 90%, 60%, 0.82)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();

      const showHintHalo = bubbleGame.target && b.word.id === bubbleGame.target.id && ((bubbleGame.roundT || 0) > 4.5 || (bubbleGame.wrongs || 0) >= 1);
      if (showHintHalo) {
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.65 + 0.35 * Math.sin(bubbleGame.t * 8)})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(bx, by, b.r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = showHintHalo ? "#FACC15" : "rgba(255,255,255,0.92)";
      ctx.lineWidth = showHintHalo ? 4.5 : 3.5;
      ctx.stroke();

      // Gloss highlight
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.beginPath();
      ctx.ellipse(bx - b.r * 0.36, by - b.r * 0.36, b.r * 0.22, b.r * 0.13, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Official Kkoryong PNG OR crisp picture emoji inside bubble!
      const iconSz = Math.round(b.r * 1.32);
      const charBubbleImg = b.word.thumbImg ? towerImgs[b.word.id] : null;
      if (charBubbleImg && charBubbleImg.complete && charBubbleImg.naturalWidth > 0) {
        ctx.drawImage(charBubbleImg, bx - iconSz * 0.5, by - iconSz * 0.5, iconSz, iconSz);
      } else {
        ctx.font = `${Math.round(b.r * 0.88)}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.word.emoji, bx, by + 3);
      }
    });

    // Pop sparkle particles
    for (let i = bubbleGame.pops.length - 1; i >= 0; i--) {
      const p = bubbleGame.pops[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.0;
      if (p.life <= 0) {
        bubbleGame.pops.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    if (!bubbleGame.finished) bubbleRaf = requestAnimationFrame(bubbleTick);
  }

  const bubbleCanvasEl = document.getElementById("bubbleCanvas");
  if (bubbleCanvasEl) {
    bubbleCanvasEl.addEventListener("pointerdown", (ev) => {
      if (!bubbleGame || bubbleGame.finished || bubbleGame.roundLocked) return;
      ev.preventDefault();
      // 1:1 exact logical CSS coordinates matching ctx.scale(dpr, dpr) — ZERO offset on any device!
      const rect = bubbleCanvasEl.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;

      // Pick the closest bubble within a generous toddler tap radius (b.r + 22px!)
      let hit = null;
      let bestDist = Infinity;
      for (let i = 0; i < bubbleGame.bubbles.length; i++) {
        const b = bubbleGame.bubbles[i];
        const bx = b.drawX !== undefined ? b.drawX : b.x;
        const by = b.drawY !== undefined ? b.drawY : b.y;
        const dist = Math.hypot(x - bx, y - by);
        if (dist <= b.r + 22 && dist < bestDist) {
          bestDist = dist;
          hit = b;
        }
      }
      if (!hit) return;

      if (hit.word.id === bubbleGame.target.id) {
        bubbleGame.roundLocked = true;
        bubbleGame.cheerTimer = 1.1;
        playSfx("bubble", 0.65, 1.05);
        playSfx("sparkle", 0.6);
        const hx = hit.drawX !== undefined ? hit.drawX : hit.x;
        const hy = hit.drawY !== undefined ? hit.drawY : hit.y;
        for (let k = 0; k < 24; k++) {
          const ang = (Math.PI * 2 * k) / 24;
          bubbleGame.pops.push({
            x: hx,
            y: hy,
            vx: Math.cos(ang) * (2.5 + Math.random() * 4.5),
            vy: Math.sin(ang) * (2.5 + Math.random() * 4.5),
            r: 5 + Math.random() * 5.5,
            color: `hsl(${(k * 22) % 360}, 92%, 62%)`,
            life: 1.0,
          });
        }
        // Remove popped bubble immediately for crisp visual feedback!
        bubbleGame.bubbles = bubbleGame.bubbles.filter((b) => b !== hit);
        bubbleGame.score += 1;
        bubbleGame.earnedPaint += 1;
        state.paint += 1;
        saveState();
        refreshHUD();
        document.getElementById("bubbleScoreInfo").textContent = `⭐ ${bubbleGame.score} / ${bubbleGame.goal}`;
        document.getElementById("bubblePaintInfo").textContent = `🎨 +${bubbleGame.earnedPaint}`;

        if (bubbleGame.score >= bubbleGame.goal) {
          bubbleGame.finished = true;
          state.paint += 4;
          state.bubbleWins = (state.bubbleWins || 0) + 1;
          saveState();
          refreshHUD();
          playSfx("fanfare", 0.72);
          setTimeout(() => speakPraise(false), 520);
          openRewardModal({
            img: "./assets/gwiryeong.png",
            title: "🫧 방울 연못 대성공! 🎉",
            desc: `한·베 단어 ${bubbleGame.goal}개를 척척 맞췄어요!\n보너스 물감 🎨 +4개까지 총 +${bubbleGame.earnedPaint + 4}개 획득!`,
            buttons: [
              { label: "🫧 한 판 더 하기!", cls: "candy-btn candy-blue", onClick: () => startBubbleGame() },
              { label: "🎨 색칠 공방 가기!", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
              { label: "🗺️ 동화 마을로", cls: "back-btn", onClick: () => showView("viewHome") },
            ],
          });
        } else {
          setTimeout(pickBubbleRound, 420);
        }
      } else {
        // Gentle bounce + speak tapped bubble word so kid learns even from wrong taps!
        hit.wobble = 1.0;
        bubbleGame.wrongs = (bubbleGame.wrongs || 0) + 1;
        playSfx("pop", 0.4, 0.85);
        showToast("💡 황금빛으로 반짝이는 방울을 찾아보세요!");
        speakWord(hit.word.id);
      }
    });
  }

  // ==================== MINI-GAME 4: v16 SUPER MEMORY CARD FLIP STUDIO (100dvh Zero-Scroll + 7 Themes!) ====================
  const MEMORY_THEMES = {
    brothers: {
      name: "🦕 꼬룡이 4형제",
      backIcon: "🦕",
      cards: [
        { key: "kkoryong",   ko: "꼬룡이",   vi: "Kkoryong",   img: "./assets/kkoryong.png",         sayWord: "kkoryong" },
        { key: "gwiryeong",  ko: "귀룡이",   vi: "Gwiryeong",  img: "./assets/gwiryeong.png",        sayWord: "gwiryeong" },
        { key: "ttungryong", ko: "뚱룡이",   vi: "Ttungryong", img: "./assets/ttungryong.png",       sayWord: "ttungryong" },
        { key: "naryong",    ko: "나룡이",   vi: "Naryong",    img: "./assets/naryong.png",          sayWord: "naryong" },
        { key: "heart_egg",  ko: "하트알",   vi: "Trứng tim",  img: "./assets/sprite_heart_egg.png", sayReact: "react_egg" },
        { key: "tiara",      ko: "보석왕관", vi: "Vương miện", img: "./assets/prop_tiara_3d.png",    sayReact: "react_transform" },
        { key: "wand",       ko: "마법봉",   vi: "Đũa phép",   img: "./assets/prop_wand_3d.png",     sayReact: "react_transform" },
        { key: "teddy",      ko: "곰돌이",   vi: "Gấu bông",   img: "./assets/furn_teddy.png",       sayReact: "react_giggle" },
      ],
    },
    animals: {
      name: "🐾 귀여운 동물",
      backIcon: "🐾",
      cards: [
        { key: "butterfly", ko: "나비",   vi: "Con bướm",  emoji: "🦋", tint: "#FCE7F3", sayWord: "butterfly" },
        { key: "duck",      ko: "오리",   vi: "Con vịt",   emoji: "🦆", tint: "#FEF3C7", sayWord: "duck" },
        { key: "rabbit",    ko: "토끼",   vi: "Con thỏ",   emoji: "🐰", tint: "#FFE4E6", sayWord: "rabbit" },
        { key: "fish",      ko: "물고기", vi: "Con cá",    emoji: "🐠", tint: "#E0F2FE", sayWord: "fish" },
        { key: "whale",     ko: "고래",   vi: "Cá voi",    emoji: "🐳", tint: "#DBEAFE", sayWord: "whale" },
        { key: "crab",      ko: "꽃게",   vi: "Con cua",   img: "./assets/monster_crab.png", sayWord: "crab" },
        { key: "turtle",    ko: "거북이", vi: "Con rùa",   emoji: "🐢", tint: "#DCFCE7", sayWord: "turtle" },
        { key: "octopus",   ko: "문어",   vi: "Bạch tuộc", emoji: "🐙", tint: "#F3E8FF", sayWord: "octopus" },
      ],
    },
    bakery: {
      name: "🍰 달콤 간식",
      backIcon: "🍰",
      cards: [
        { key: "donut",    ko: "도넛",       vi: "Bánh donut", emoji: "🍩", tint: "#FCE7F3", sayWord: "donut" },
        { key: "cake",     ko: "케이크",     vi: "Bánh kem",   emoji: "🎂", tint: "#FFE4E6", sayWord: "cake" },
        { key: "icecream", ko: "아이스크림", vi: "Kem",        emoji: "🍦", tint: "#E0F2FE", sayWord: "icecream" },
        { key: "pizza",    ko: "피자",       vi: "Bánh pizza", emoji: "🍕", tint: "#FEF3C7", sayWord: "pizza" },
        { key: "cookie",   ko: "쿠키",       vi: "Bánh quy",   emoji: "🍪", tint: "#FFEDD5", sayWord: "cookie" },
        { key: "apple",    ko: "사과",       vi: "Quả táo",    emoji: "🍎", tint: "#FEE2E2", sayWord: "apple" },
        { key: "cupcake",  ko: "컵케이크",   vi: "Bánh nhỏ",   img: "./assets/monster_cupcake.png",   sayReact: "react_yummy" },
        { key: "palace",   ko: "도넛성",     vi: "Lâu đài",    img: "./assets/bldg_donut_palace.png", sayReact: "react_yummy" },
      ],
    },
    space: {
      name: "🚀 우주 & 무지개",
      backIcon: "⭐",
      cards: [
        { key: "rocket",  ko: "로켓",   vi: "Tên lửa",   img: "./assets/bldg_rocket_pad.png", sayWord: "rocket" },
        { key: "planet",  ko: "행성",   vi: "Hành tinh", emoji: "🪐", tint: "#EDE9FE", sayWord: "planet" },
        { key: "moon",    ko: "달",     vi: "Mặt trăng", emoji: "🌙", tint: "#FEF9C3", sayWord: "moon" },
        { key: "ufo",     ko: "우주선", vi: "Đĩa bay",   img: "./assets/monster_alien.png", sayWord: "ufo" },
        { key: "star",    ko: "별",     vi: "Ngôi sao",  emoji: "⭐", tint: "#FEF3C7", sayWord: "star" },
        { key: "rainbow", ko: "무지개", vi: "Cầu vồng",  emoji: "🌈", tint: "#E0F2FE", sayWord: "rainbow" },
        { key: "flower",  ko: "꽃",     vi: "Bông hoa",  emoji: "🌸", tint: "#FCE7F3", sayWord: "flower" },
        { key: "airship", ko: "열기구", vi: "Khinh khí", img: "./assets/sprite_airship.png", sayReact: "react_transform" },
      ],
    },
    numbers: {
      name: "🔢 숫자 짝꿍",
      backIcon: "🔢",
      pairMode: "number_dots",
      pairs: [
        { key: "n1", num: 1, ko: "하나 (1)", vi: "Một",  emoji: "🍓" },
        { key: "n2", num: 2, ko: "둘 (2)",   vi: "Hai",  emoji: "🍎" },
        { key: "n3", num: 3, ko: "셋 (3)",   vi: "Ba",   emoji: "🍩" },
        { key: "n4", num: 4, ko: "넷 (4)",   vi: "Bốn",  emoji: "⭐" },
        { key: "n5", num: 5, ko: "다섯 (5)", vi: "Năm",  emoji: "🦋" },
        { key: "n6", num: 6, ko: "여섯 (6)", vi: "Sáu",  emoji: "🍰" },
        { key: "n7", num: 7, ko: "일곱 (7)", vi: "Bảy",  emoji: "💖" },
        { key: "n8", num: 8, ko: "여덟 (8)", vi: "Tám",  emoji: "🌸" },
      ],
    },
    colors: {
      name: "🎨 색깔 짝꿍",
      backIcon: "🎨",
      pairMode: "color_match",
      pairs: [
        { key: "red",    colorId: "red",    hex: "#EF4444", ko: "빨강", vi: "Đỏ",        emoji: "🍎" },
        { key: "orange", colorId: "orange", hex: "#F97316", ko: "주황", vi: "Cam",       emoji: "🍊" },
        { key: "yellow", colorId: "yellow", hex: "#FACC15", ko: "노랑", vi: "Vàng",      emoji: "⭐" },
        { key: "green",  colorId: "green",  hex: "#22C55E", ko: "초록", vi: "Xanh lá",   emoji: "🐸" },
        { key: "blue",   colorId: "blue",   hex: "#3B82F6", ko: "파랑", vi: "Xanh biển", emoji: "🐳" },
        { key: "purple", colorId: "purple", hex: "#A855F7", ko: "보라", vi: "Tím",       emoji: "🍇" },
        { key: "pink",   colorId: "pink",   hex: "#EC4899", ko: "분홍", vi: "Hồng",      emoji: "🌸" },
        { key: "sky",    colorId: "sky",    hex: "#38BDF8", ko: "하늘", vi: "Xanh trời", emoji: "☁️" },
      ],
    },
    mix: {
      name: "🌈 랜덤 믹스",
      backIcon: "🌈",
      cards: [],
    },
  };

  let memState = null;
  let memCurrentTheme = "brothers";
  let memCurrentPairs = 4;
  let memCurrentMode = "pairs"; // "pairs" | "listen_open" | "listen_flip"
  let memPeekTimer = null;

  function getMemoryGridDims(totalCards) {
    const isPortrait = window.innerHeight > window.innerWidth;
    if (totalCards <= 4) return { cols: 2, rows: 2 };
    if (totalCards <= 6) return isPortrait ? { cols: 2, rows: 3 } : { cols: 3, rows: 2 };
    if (totalCards <= 8) return isPortrait ? { cols: 2, rows: 4 } : { cols: 4, rows: 2 };
    if (totalCards <= 12) return isPortrait ? { cols: 3, rows: 4 } : { cols: 4, rows: 3 };
    return { cols: 4, rows: 4 };
  }

  function applyMemoryGridLayout() {
    if (!memState) return;
    const grid = document.getElementById("memoryGrid");
    if (!grid) return;
    const totalCards = memState.deck ? memState.deck.length : (memState.pairCount * 2);
    const { cols, rows } = getMemoryGridDims(totalCards);
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
    grid.classList.toggle("dense-16", totalCards >= 16);
  }

  function buildUniqueListenPool(themeId) {
    const tDef = MEMORY_THEMES[themeId] || MEMORY_THEMES.brothers;
    if (tDef.pairMode === "number_dots") {
      return tDef.pairs.map((p) => ({
        uid: `ls_num_${p.key}`, matchKey: p.key, kind: "num",
        num: p.num, ko: p.ko, vi: p.vi, sayNum: p.num, flipped: false, matched: false,
      }));
    }
    if (tDef.pairMode === "color_match") {
      return tDef.pairs.map((p) => ({
        uid: `ls_col_${p.key}`, matchKey: p.key, kind: "color_obj",
        hex: p.hex, emoji: p.emoji, ko: p.ko, vi: p.vi, sayColor: p.colorId, flipped: false, matched: false,
      }));
    }
    let pool = [];
    if (themeId === "mix") {
      pool = [
        ...MEMORY_THEMES.brothers.cards,
        ...MEMORY_THEMES.animals.cards,
        ...MEMORY_THEMES.bakery.cards,
        ...MEMORY_THEMES.space.cards,
      ];
    } else {
      pool = tDef.cards || [];
    }
    return pool.map((c) => ({
      uid: `ls_${c.key}`, matchKey: c.key, kind: "img", ...c, flipped: false, matched: false,
    }));
  }

  function buildMemoryDeck(themeId, pairCount, mode = "pairs") {
    const tDef = MEMORY_THEMES[themeId] || MEMORY_THEMES.brothers;
    const deck = [];

    if (mode !== "pairs") {
      const targetCards = pairCount <= 2 ? 4 : pairCount === 3 ? 6 : 8;
      const pool = buildUniqueListenPool(themeId);
      const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(targetCards, pool.length));
      chosen.forEach((c) => deck.push({ ...c, flipped: false, matched: false }));
      deck.sort(() => Math.random() - 0.5);
      return deck;
    }

    if (tDef.pairMode === "number_dots") {
      const chosen = [...tDef.pairs].sort(() => Math.random() - 0.5).slice(0, pairCount);
      chosen.forEach((p) => {
        deck.push({ uid: `${p.key}_num`, matchKey: p.key, kind: "num", num: p.num, ko: p.ko, vi: p.vi, sayNum: p.num, flipped: false, matched: false });
        deck.push({ uid: `${p.key}_dots`, matchKey: p.key, kind: "dots", num: p.num, emoji: p.emoji, ko: `${p.num}개!`, vi: p.vi, sayNum: p.num, flipped: false, matched: false });
      });
    } else if (tDef.pairMode === "color_match") {
      const chosen = [...tDef.pairs].sort(() => Math.random() - 0.5).slice(0, pairCount);
      chosen.forEach((p) => {
        deck.push({ uid: `${p.key}_c`, matchKey: p.key, kind: "color_blob", hex: p.hex, emoji: "🎨", ko: p.ko, vi: p.vi, sayColor: p.colorId, flipped: false, matched: false });
        deck.push({ uid: `${p.key}_o`, matchKey: p.key, kind: "color_obj",  hex: p.hex, emoji: p.emoji, ko: p.ko, vi: p.vi, sayColor: p.colorId, flipped: false, matched: false });
      });
    } else {
      let pool = [];
      if (themeId === "mix") {
        pool = [
          ...MEMORY_THEMES.brothers.cards,
          ...MEMORY_THEMES.animals.cards,
          ...MEMORY_THEMES.bakery.cards,
          ...MEMORY_THEMES.space.cards,
        ];
      } else {
        pool = tDef.cards || [];
      }
      const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, pairCount);
      chosen.forEach((c) => {
        deck.push({ uid: `${c.key}_a`, matchKey: c.key, kind: "img", ...c, flipped: false, matched: false });
        deck.push({ uid: `${c.key}_b`, matchKey: c.key, kind: "img", ...c, flipped: false, matched: false });
      });
    }

    deck.sort(() => Math.random() - 0.5);
    return deck;
  }

  function speakMemoryCard(card) {
    if (!card) return;
    if (card.sayNum) speakNumber(card.sayNum);
    else if (card.sayColor) speakColor(card.sayColor);
    else if (card.sayWord) speakWord(card.sayWord);
    else if (card.sayReact) speakReact(card.sayReact);
  }

  function setMemoryBanner(msg, isAudioPrompt = false) {
    const el = document.getElementById("memoryBanner");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("audio-prompt-banner", !!isAudioPrompt);
  }

  function announceListenTarget(playAudio = true) {
    if (!memState || memState.mode === "pairs") return;
    const tIdx = memState.listenQueue[memState.listenPos];
    if (tIdx === undefined) return;
    const targetCard = memState.deck[tIdx];
    if (!targetCard) return;
    const viPart = targetCard.vi ? ` (${targetCard.vi})` : "";
    const verb = memState.mode === "listen_open" ? "찾아 톡! 눌러봐요!" : "어디 있지? 뒤집어 봐요!";
    setMemoryBanner(`🔊 "${targetCard.ko}"${viPart} ${verb}`, true);
    if (playAudio) {
      playSfx("chime", 0.35, 1.15);
      setTimeout(() => speakMemoryCard(targetCard), 120);
    }
  }

  function spawnMemoryCardSparkles(cardIndex) {
    const layer = document.getElementById("memoryFxLayer");
    const stage = document.getElementById("memoryBoardStage");
    const grid = document.getElementById("memoryGrid");
    if (!layer || !stage || !grid) return;
    const cardEl = grid.children[cardIndex];
    if (!cardEl) return;
    const sr = stage.getBoundingClientRect();
    const cr = cardEl.getBoundingClientRect();
    const cx = cr.left - sr.left + cr.width / 2;
    const cy = cr.top - sr.top + cr.height / 2;
    const icons = ["💖", "⭐", "✨", "🎉", "🌟"];
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement("div");
      sp.className = "mem-sparkle-pop";
      sp.textContent = icons[i % icons.length];
      sp.style.left = `${cx}px`;
      sp.style.top = `${cy}px`;
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const dist = 34 + Math.random() * 34;
      sp.style.setProperty("--tx", `${Math.round(Math.cos(ang) * dist)}px`);
      sp.style.setProperty("--ty", `${Math.round(Math.sin(ang) * dist)}px`);
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 880);
    }
  }

  function openMemoryGame(pairCount = memCurrentPairs || 4, themeId = memCurrentTheme || "brothers", mode = memCurrentMode || "pairs") {
    clearTimeout(memPeekTimer);
    memCurrentPairs = [2, 3, 4, 6, 8].includes(pairCount) ? pairCount : 4;
    memCurrentTheme = MEMORY_THEMES[themeId] ? themeId : "brothers";
    memCurrentMode = ["pairs", "listen_open", "listen_flip"].includes(mode) ? mode : "pairs";
    showView("viewMemoryPlay");

    const shell = document.getElementById("memShell");
    if (shell) {
      shell.className = `mem-fullscreen-shell theme-${memCurrentTheme}`;
    }
    document.querySelectorAll("[data-memmode]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-memmode") === memCurrentMode);
    });
    document.querySelectorAll("[data-memtheme]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-memtheme") === memCurrentTheme);
    });
    document.querySelectorAll("[data-memlevel]").forEach((b) => {
      const lv = Number(b.getAttribute("data-memlevel"));
      b.classList.toggle("active", lv === memCurrentPairs);
      // In listen modes, max unique cards is 8 (levels 2=4장, 3=6장, 4=8장)
      if (memCurrentMode !== "pairs" && lv >= 6) {
        b.style.display = "none";
      } else {
        b.style.display = "";
      }
    });
    if (memCurrentMode !== "pairs" && memCurrentPairs >= 6) {
      memCurrentPairs = 4;
      document.querySelectorAll("[data-memlevel]").forEach((b) => {
        b.classList.toggle("active", Number(b.getAttribute("data-memlevel")) === 4);
      });
    }

    const deck = buildMemoryDeck(memCurrentTheme, memCurrentPairs, memCurrentMode);
    const listenQueue = deck.map((_, i) => i).sort(() => Math.random() - 0.5);

    if (memCurrentMode === "listen_open") {
      deck.forEach((c) => { c.flipped = true; });
    } else {
      // Brief opening peek for pairs & listen_flip
      deck.forEach((c) => { c.flipped = true; });
    }

    memState = {
      mode: memCurrentMode,
      themeId: memCurrentTheme,
      pairCount: memCurrentMode === "pairs" ? memCurrentPairs : deck.length,
      deck,
      listenQueue,
      listenPos: 0,
      picked: [],
      matchedPairs: 0,
      combo: 0,
      locked: memCurrentMode !== "listen_open",
    };

    const tDef = MEMORY_THEMES[memCurrentTheme];
    buildMemoryBoardDOM();
    syncMemoryCardClasses();

    if (memCurrentMode === "listen_open") {
      setMemoryBanner("🔊 소리를 잘 듣고 맞는 그림을 톡! 눌러봐요!", true);
      memPeekTimer = setTimeout(() => {
        if (!memState || memState.mode !== "listen_open") return;
        announceListenTarget(true);
      }, 320);
    } else if (memCurrentMode === "listen_flip") {
      setMemoryBanner(`👀 ${tDef.name} — 2초 동안 그림 위치를 기억해봐요!`);
      memPeekTimer = setTimeout(() => {
        if (!memState || memState.mode !== "listen_flip") return;
        memState.deck.forEach((c) => { if (!c.matched) c.flipped = false; });
        memState.locked = false;
        syncMemoryCardClasses();
        playSfx("pop", 0.45, 0.92);
        announceListenTarget(true);
      }, 2150);
    } else {
      setMemoryBanner(`👀 ${tDef.name} — 어디 있는지 반짝 기억해봐요!`);
      const peekMs = memCurrentPairs >= 6 ? 1900 : 1350;
      memPeekTimer = setTimeout(() => {
        if (!memState || memState.mode !== "pairs") return;
        memState.deck.forEach((c) => { if (!c.matched) c.flipped = false; });
        memState.locked = false;
        syncMemoryCardClasses();
        playSfx("pop", 0.45, 0.92);
        setMemoryBanner(
          tDef.pairMode === "number_dots"
            ? "🔢 숫자와 같은 개수 그림을 짝지어 보세요!"
            : tDef.pairMode === "color_match"
            ? "🎨 같은 색깔 짝꿍 카드를 찾아보세요!"
            : "🃏 똑같은 짝꿍 카드 2장을 찾아 뒤집어 보세요!"
        );
      }, peekMs);
    }
  }

  function buildMemoryBoardDOM() {
    if (!memState) return;
    const grid = document.getElementById("memoryGrid");
    if (!grid) return;
    applyMemoryGridLayout();
    grid.innerHTML = "";
    const tDef = MEMORY_THEMES[memState.themeId] || MEMORY_THEMES.brothers;

    memState.deck.forEach((card, idx) => {
      const btn = document.createElement("button");
      btn.className = "mem-card";
      btn.type = "button";

      let frontContent = "";
      if (card.kind === "num") {
        frontContent = `
          <div class="mem-num-big">${card.num}</div>
          <div class="mem-ko-lbl">${card.ko}</div>
          <div class="mem-vi-lbl">${card.vi}</div>
        `;
      } else if (card.kind === "dots") {
        const dots = Array.from({ length: card.num }, () => `<span>${card.emoji}</span>`).join("");
        frontContent = `
          <div class="mem-dots-grid">${dots}</div>
          <div class="mem-ko-lbl">${card.ko}</div>
        `;
      } else if (card.kind === "color_blob" || card.kind === "color_obj") {
        frontContent = `
          <div class="mem-color-blob" style="background:${card.hex};">${card.emoji}</div>
          <div class="mem-ko-lbl">${card.ko}</div>
          <div class="mem-vi-lbl">${card.vi}</div>
        `;
      } else {
        const art = card.img
          ? `<img class="mem-art-img" src="${card.img}" alt="${card.ko}" />`
          : `<div class="mem-color-blob" style="background:${card.tint || "#FEF3C7"};">${card.emoji || "⭐"}</div>`;
        frontContent = `
          ${art}
          <div class="mem-ko-lbl">${card.ko}</div>
          <div class="mem-vi-lbl">${card.vi || ""}</div>
        `;
      }

      btn.innerHTML = `
        <div class="mem-card-inner">
          <div class="mem-face mem-face-back">
            <div class="mem-back-pattern">${tDef.backIcon || "🦕"}</div>
          </div>
          <div class="mem-face mem-face-front">
            ${frontContent}
          </div>
        </div>
      `;
      btn.onclick = () => onFlipMemoryCard(idx);
      grid.appendChild(btn);
    });
  }

  function syncMemoryCardClasses() {
    if (!memState) return;
    const prog = document.getElementById("memoryProgressInfo");
    const icon = memState.mode === "pairs" ? "🃏" : "🔊";
    if (prog) prog.textContent = `${icon} ${memState.matchedPairs} / ${memState.pairCount}`;
    const comboEl = document.getElementById("memoryComboBadge");
    if (comboEl) {
      if (memState.combo >= 2) {
        comboEl.style.display = "inline-flex";
        comboEl.textContent = `🔥 ${memState.combo}연속!`;
      } else {
        comboEl.style.display = "none";
      }
    }
    const grid = document.getElementById("memoryGrid");
    if (!grid) return;
    memState.deck.forEach((card, idx) => {
      const btn = grid.children[idx];
      if (!btn) return;
      btn.classList.toggle("flipped", !!card.flipped);
      btn.classList.toggle("matched", !!card.matched);
    });
  }

  function triggerMemoryHint() {
    if (!memState || memState.locked) return;
    const grid = document.getElementById("memoryGrid");
    if (!grid) return;

    if (memState.mode !== "pairs") {
      const tIdx = memState.listenQueue[memState.listenPos];
      if (tIdx === undefined) return;
      playSfx("sparkle", 0.65, 1.15);
      announceListenTarget(true);
      const el = grid.children[tIdx];
      if (el) {
        el.classList.remove("hint-wiggle");
        void el.offsetWidth;
        el.classList.add("hint-wiggle");
        setTimeout(() => el.classList.remove("hint-wiggle"), 1250);
      }
      return;
    }

    let targetKey = null;
    if (memState.picked.length === 1) {
      targetKey = memState.deck[memState.picked[0]].matchKey;
    } else {
      const firstUnmatched = memState.deck.find((c) => !c.matched);
      if (firstUnmatched) targetKey = firstUnmatched.matchKey;
    }
    if (!targetKey) return;
    playSfx("sparkle", 0.65, 1.15);
    setMemoryBanner("✨ 반짝반짝 황금 카드를 뒤집어 보세요!");
    memState.deck.forEach((c, idx) => {
      if (c.matchKey === targetKey && !c.matched) {
        const el = grid.children[idx];
        if (el) {
          el.classList.remove("hint-wiggle");
          void el.offsetWidth;
          el.classList.add("hint-wiggle");
          setTimeout(() => el.classList.remove("hint-wiggle"), 1200);
        }
      }
    });
  }

  function celebrateMemoryVictory() {
    const reward = Math.max(4, Math.min(10, memState.pairCount + 2));
    state.paint += reward;
    state.memoryWins = (state.memoryWins || 0) + 1;
        if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.markStepDone("focus");
    const stkRes = awardRandomSticker();
    saveState();
    refreshHUD();

    const themeKeys = Object.keys(MEMORY_THEMES);
    const nextTheme = themeKeys[(themeKeys.indexOf(memCurrentTheme) + 1) % themeKeys.length];
    const nextLevel = memCurrentPairs === 2 ? 3 : memCurrentPairs === 3 ? 4 : memCurrentPairs === 4 ? 6 : memCurrentPairs === 6 ? 8 : 8;
    const stkLine = stkRes && stkRes.sticker
      ? `\n${stkRes.isNew ? "🌟 새 스티커 획득!" : "✨ 반짝 스티커 보너스!"} [${stkRes.sticker.emoji} ${stkRes.sticker.ko}] (${stkRes.total}/${stkRes.max})`
      : "";

    setTimeout(() => {
      playSfx("fanfare", 0.72);
      setTimeout(() => speakPraise(false), 500);
      openRewardModal({
        img: (stkRes && stkRes.sticker && stkRes.sticker.img) || "./assets/gwiryeong.png",
        title: memState.mode === "pairs" ? "🃏 짝꿍 카드 모두 찾았어요! 🎉" : "🔊 소리 듣고 모두 맞혔어요! 🎉",
        desc: `집중력 최고!! 마법 물감 🎨 +${reward}개 선물!${stkLine}`,
        buttons: [
          { label: `✨ ${MEMORY_THEMES[nextTheme].name} 도전!`, cls: "candy-btn candy-pink", onClick: () => openMemoryGame(memCurrentPairs, nextTheme, memCurrentMode) },
          { label: "📒 스티커북 구경하기!", cls: "candy-btn candy-blue", onClick: () => openStickerBook() },
          { label: nextLevel > memCurrentPairs && memCurrentMode === "pairs" ? `👑 ${nextLevel * 2}장 도전!` : "🃏 한 판 더!", cls: "candy-btn candy-green", onClick: () => openMemoryGame(memCurrentMode === "pairs" ? nextLevel : memCurrentPairs, memCurrentTheme, memCurrentMode) },
          { label: "💖 놀이터로", cls: "back-btn", onClick: () => showView("viewPlayground") },
        ],
      });
    }, 440);
  }

  function onFlipMemoryCard(idx) {
    if (!memState || memState.locked) return;
    const card = memState.deck[idx];
    if (card.matched) return;

    ensureBgmPlaying();

    // ---- LISTEN MODES (listen_open & listen_flip) ----
    if (memState.mode !== "pairs") {
      const targetIdx = memState.listenQueue[memState.listenPos];
      const targetCard = memState.deck[targetIdx];
      if (!targetCard) return;

      if (memState.mode === "listen_flip" && card.flipped) return;

      memState.locked = true;
      card.flipped = true;
      syncMemoryCardClasses();

      if (idx === targetIdx || card.matchKey === targetCard.matchKey) {
        card.matched = true;
        memState.matchedPairs += 1;
        memState.combo += 1;
        memState.listenPos += 1;
        const comboPitch = Math.min(1.4, 1.0 + (memState.combo - 1) * 0.1);
        playSfx("sparkle", 0.68, comboPitch);
        playSfx("coin", 0.52, comboPitch);
        spawnMemoryCardSparkles(idx);
        syncMemoryCardClasses();
        setMemoryBanner(`🎉 딩동댕! "${card.ko}" 정확하게 찾았어요! 💖`);

        if (memState.matchedPairs >= memState.pairCount) {
          celebrateMemoryVictory();
        } else {
          setTimeout(() => {
            if (!memState) return;
            memState.locked = false;
            announceListenTarget(true);
          }, 760);
        }
      } else {
        const grid = document.getElementById("memoryGrid");
        if (grid && grid.children[idx]) grid.children[idx].classList.add("mismatch");
        memState.combo = 0;
        playSfx("pop", 0.35, 0.75);
        setMemoryBanner(`앗! 이건 "${card.ko}"예요~ 다시 들어봐요! 🔊`, true);
        setTimeout(() => {
          if (!memState) return;
          if (memState.mode === "listen_flip") card.flipped = false;
          if (grid && grid.children[idx]) grid.children[idx].classList.remove("mismatch");
          memState.locked = false;
          syncMemoryCardClasses();
          announceListenTarget(true);
        }, 850);
      }
      return;
    }

    // ---- CLASSIC PAIRS MODE ----
    if (card.flipped) return;
    card.flipped = true;
    playSfx("pop", 0.55, 1.04 + memState.picked.length * 0.12);
    speakMemoryCard(card);
    memState.picked.push(idx);
    syncMemoryCardClasses();

    if (memState.picked.length === 2) {
      memState.locked = true;
      const [i1, i2] = memState.picked;
      const c1 = memState.deck[i1];
      const c2 = memState.deck[i2];

      if (c1.matchKey === c2.matchKey) {
        setTimeout(() => {
          if (!memState) return;
          c1.matched = true;
          c2.matched = true;
          memState.matchedPairs += 1;
          memState.combo += 1;
          memState.picked = [];
          memState.locked = false;
          const comboPitch = Math.min(1.4, 1.0 + (memState.combo - 1) * 0.1);
          playSfx("sparkle", 0.68, comboPitch);
          playSfx("coin", 0.52, comboPitch);
          spawnMemoryCardSparkles(i1);
          spawnMemoryCardSparkles(i2);
          syncMemoryCardClasses();
          setMemoryBanner(
            memState.combo >= 2
              ? `🔥 우와 ${memState.combo}연속 성공!! ${c1.ko} 짝꿍 찾았어요! 💖`
              : `🎉 야호! ${c1.ko} 짝꿍을 찾았어요! ✨`
          );

          if (memState.matchedPairs >= memState.pairCount) {
            celebrateMemoryVictory();
          }
        }, 300);
      } else {
        const grid = document.getElementById("memoryGrid");
        if (grid) {
          [i1, i2].forEach((ci) => {
            if (grid.children[ci]) grid.children[ci].classList.add("mismatch");
          });
        }
        memState.combo = 0;
        setTimeout(() => {
          if (!memState) return;
          c1.flipped = false;
          c2.flipped = false;
          if (grid) {
            [i1, i2].forEach((ci) => {
              if (grid.children[ci]) grid.children[ci].classList.remove("mismatch");
            });
          }
          memState.picked = [];
          memState.locked = false;
          playSfx("pop", 0.30, 0.80);
          syncMemoryCardClasses();
          setMemoryBanner("괜찮아요! 다시 한 번 톡! 찾아봐요 💪💖");
        }, 780);
      }
    }
  }

  window.addEventListener("resize", () => {
    if (document.body.classList.contains("memory-fullscreen")) applyMemoryGridLayout();
  });

  // ==================== STEP 2: PET CARE & MAGIC EGG HATCH EVOLUTION ROOM (My Talking Tom + Pokémon) ====================
  let currentPetId = "kkoryong";
  let eggTaps = 0;

  function spawnPetFx(emojis, count = 6) {
    const layer = document.getElementById("petFxLayer");
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("div");
      span.className = "pet-float-fx";
      span.textContent = emojis[i % emojis.length];
      span.style.left = `${26 + Math.random() * 48}%`;
      span.style.top = `${34 + Math.random() * 34}%`;
      span.style.animationDelay = `${i * 0.06}s`;
      layer.appendChild(span);
      setTimeout(() => span.remove(), 1250);
    }
  }

  function squishPetAvatar() {
    const wrap = document.getElementById("petAvatarWrap");
    if (!wrap) return;
    wrap.classList.remove("squish");
    void wrap.offsetWidth;
    wrap.classList.add("squish");
    setTimeout(() => wrap.classList.remove("squish"), 200);
  }

  function openPetRoom(petId = "kkoryong") {
    currentPetId = petId || "kkoryong";
    eggTaps = 0;
    showView("viewPetRoom");
    renderPetRoom();
  }

  function renderPetRoom() {
    const tabs = document.getElementById("petTabs");
    tabs.innerHTML = "";
    DATA.towers.forEach((t) => {
      const unl = isTowerUnlocked(t);
      const evo = getPetEvolutionStage(t.id);
      const btn = document.createElement("button");
      btn.className = `pet-tab-btn ${t.id === currentPetId ? "active" : ""}`;
      btn.innerHTML = unl
        ? `<img src="${t.img}" alt="${t.nameKo}" /><span>${evo.hasCrown ? "👑" : ""}${t.nameKo}</span>`
        : `<span style="font-size:26px;">🥚</span><span>${t.nameKo}</span>`;
      btn.onclick = () => {
        currentPetId = t.id;
        eggTaps = 0;
        playSfx("pop", 0.45);
        renderPetRoom();
      };
      tabs.appendChild(btn);
    });

    const tower = DATA.towers.find((t) => t.id === currentPetId) || DATA.towers[0];
    const unlocked = isTowerUnlocked(tower);
    const evo = getPetEvolutionStage(tower.id);

    document.getElementById("petNameTitle").textContent = `${tower.nameKo} · ${tower.nameVi}`;
    document.getElementById("petMainImg").src = tower.img;
    document.getElementById("petMainImg").style.display = unlocked ? "block" : "none";
    document.getElementById("petEggBox").style.display = unlocked ? "none" : "block";
    document.getElementById("petAura").classList.toggle("on", unlocked && evo.hasAura);
    document.getElementById("petCrown").classList.toggle("on", unlocked && evo.hasCrown);
    document.getElementById("petCareActions").style.display = unlocked ? "grid" : "none";
    document.getElementById("petHatchActionWrap").style.display = unlocked ? "none" : "block";

    if (unlocked) {
      document.getElementById("petStageBadge").textContent = `${evo.title} · ${tower.roleKo}`;
      const pct = evo.lv === 3 ? 100 : evo.lv === 2 ? Math.round(((evo.xp - 50) / 70) * 100) : Math.round((evo.xp / 50) * 100);
      document.getElementById("petAffectionText").textContent =
        evo.lv === 3 ? `👑 최고 진화! (💖 ${evo.xp})` : `💖 친밀도 ${evo.xp} / ${evo.nextAt}`;
      document.getElementById("petAffectionFill").style.width = `${Math.max(4, Math.min(100, pct))}%`;
      document.getElementById("petSpeech").textContent =
        evo.lv === 3
          ? `${tower.nameKo}: 왕관 챔피언이에요! 반짝반짝! 👑`
          : `${tower.nameKo}: 머리 쓰다듬거나 간식 주세요! 💖`;
    } else {
      document.getElementById("petStageBadge").textContent = `🥚 신비한 마법 알 · 색칠 ${tower.unlockAtColored}개 또는 물감 6개로 부화!`;
      document.getElementById("petAffectionText").textContent = `🥚 부화 대기 (${eggTaps}/3 톡톡)`;
      document.getElementById("petAffectionFill").style.width = `${Math.round((eggTaps / 3) * 100)}%`;
      document.getElementById("petEggHint").textContent =
        eggTaps === 0 ? "물감 6개로 알을 3번 톡톡 두드려 부화시켜요!" : `와! 금이 갔어요! (${eggTaps}/3) 한 번 더 톡!`;
      document.getElementById("petSpeech").textContent = `알 안에서 ${tower.nameKo}가 꼬물꼬물 움직여요! 🥚`;
    }
  }

  function givePetCare(xpGain, paintCost, sfxName, fxEmojis, speeches) {
    const tower = DATA.towers.find((t) => t.id === currentPetId);
    if (!tower || !isTowerUnlocked(tower)) return;
    if (paintCost > 0) {
      if (state.paint < paintCost) {
        playSfx("pop", 0.35);
        showToast(`🎨 물감이 ${paintCost}개 필요해요! 숫자 숲에서 모아와요!`);
        return;
      }
      state.paint -= paintCost;
    }
    const beforeLv = getPetEvolutionStage(tower.id).lv;
    state.petCare = state.petCare || {};
    state.petCare[tower.id] = Number(state.petCare[tower.id] || 0) + xpGain;
    saveState();
    refreshHUD();

    playSfx(sfxName, 0.65, 0.96 + Math.random() * 0.14);
    squishPetAvatar();
    spawnPetFx(fxEmojis, 7);

    const afterEvo = getPetEvolutionStage(tower.id);
    renderPetRoom();
    document.getElementById("petSpeech").textContent = speeches[Math.floor(Math.random() * speeches.length)];

    if (afterEvo.lv > beforeLv) {
      setTimeout(() => {
        playSfx("fanfare", 0.75);
        speakPraise(true);
        spawnPetFx(["✨", "👑", "🌈", "💖"], 14);
        openRewardModal({
          img: tower.img,
          title: `🎉 ${tower.nameKo} 진화 성공! ${afterEvo.title}`,
          desc:
            afterEvo.lv === 2
              ? `${tower.nameKo}에게 반짝이는 ✨ 별빛 오라가 생겼어요!\n동화 마을 지도에서도 반짝이며 함께 걸어다녀요!`
              : `${tower.nameKo}가 최고 단계 👑 황금 왕관 챔피언으로 진화했어요!\n이제 황금 왕관을 쓰고 마을과 숲을 지켜줘요!`,
          buttons: [{ label: "✨ 와! 너무 멋져요!", cls: "candy-btn candy-green", onClick: null }],
        });
      }, 320);
    }
  }

  function tapMagicEgg() {
    const tower = DATA.towers.find((t) => t.id === currentPetId);
    if (!tower || isTowerUnlocked(tower)) return;
    if (state.paint < 6 && eggTaps === 0) {
      playSfx("pop", 0.35);
      openRewardModal({
        img: "./assets/kkoryong.png",
        title: `물감이 ${6 - state.paint}개 더 필요해요! 🎨`,
        desc: `숫자 숲·방울 연못·카드 놀이에서 물감 6개를 모으거나,\n색칠 공방에서 그림 ${tower.unlockAtColored}개를 완성하면 무료로 알이 부화해요!`,
        buttons: [
          { label: "🌳 숫자 숲으로 물감 모으기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
          { label: "🎨 색칠 공방 가기!", cls: "candy-btn candy-pink", onClick: () => openColorMenu() },
        ],
      });
      return;
    }
    eggTaps += 1;
    const eggEl = document.getElementById("petEggEmoji");
    if (eggEl) {
      eggEl.classList.remove("shake");
      void eggEl.offsetWidth;
      eggEl.classList.add("shake");
    }
    playSfx("pop", 0.6, 0.9 + eggTaps * 0.15);
    spawnPetFx(["✨", "💫", "⭐"], 6);

    if (eggTaps >= 3) {
      if (state.paint >= 6) state.paint -= 6;
      state.hatchedTowers = state.hatchedTowers || [];
      if (!state.hatchedTowers.includes(tower.id)) state.hatchedTowers.push(tower.id);
      saveState();
      refreshHUD();
      eggTaps = 0;
      playSfx("fanfare", 0.78);
      setTimeout(() => speakPraise(true), 450);
      spawnPetFx(["🎉", "💖", "✨", "🌈"], 14);
      renderPetRoom();
      openRewardModal({
        img: tower.img,
        title: `🐣 짠!! ${tower.nameKo}가 알에서 태어났어요!`,
        desc: `${tower.nameKo} (${tower.roleKo})가 이제 동화 마을과 숫자 숲을 함께 지켜줘요!`,
        buttons: [
          { label: `💖 ${tower.nameKo} 쓰다듬어 주기!`, cls: "candy-btn candy-pink", onClick: null },
          { label: "🗺️ 함께 동화 마을 걷기!", cls: "candy-btn candy-green", onClick: () => showView("viewHome") },
        ],
      });
    } else {
      renderPetRoom();
    }
  }

  // ==================== STEP 3: MY TREEHOUSE ROOM DECORATOR (Toca Boca / Animal Crossing) ====================
  let currentRoomTab = "furniture";

  function spawnRoomFx(emojis, xPct = 50, yPct = 55, count = 6) {
    const layer = document.getElementById("roomFxLayer");
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("div");
      span.className = "pet-float-fx";
      span.textContent = emojis[i % emojis.length];
      span.style.left = `${Math.max(8, Math.min(92, xPct + (Math.random() - 0.5) * 18))}%`;
      span.style.top = `${Math.max(12, Math.min(86, yPct + (Math.random() - 0.5) * 14))}%`;
      span.style.animationDelay = `${i * 0.05}s`;
      layer.appendChild(span);
      setTimeout(() => span.remove(), 1200);
    }
  }

  function setRoomSpeech(text) {
    const el = document.getElementById("roomSpeech");
    if (el) el.textContent = text;
  }

  function openRoomDeco() {
    showView("viewRoomDeco");
    setRoomTab(currentRoomTab);
    renderRoomStage();
    renderRoomTray();
  }

  function setRoomTab(tab) {
    currentRoomTab = tab === "paint" ? "paint" : "furniture";
    const furnBtn = document.getElementById("btnRoomTabFurniture");
    const paintBtn = document.getElementById("btnRoomTabPaint");
    const furnPanel = document.getElementById("roomFurniturePanel");
    const paintPanel = document.getElementById("roomPaintPanel");
    if (furnBtn) furnBtn.classList.toggle("active", currentRoomTab === "furniture");
    if (paintBtn) paintBtn.classList.toggle("active", currentRoomTab === "paint");
    if (furnPanel) furnPanel.style.display = currentRoomTab === "furniture" ? "block" : "none";
    if (paintPanel) paintPanel.style.display = currentRoomTab === "paint" ? "block" : "none";
  }

  function renderRoomWindow() {
    const skyEl = document.getElementById("roomWindowSky");
    if (!skyEl) return;
    const sky = state.skyMode || "day";
    skyEl.className = `room-window-sky ${sky}`;
    if (sky === "night") {
      skyEl.innerHTML = `<span>🌙</span><span>✨</span>`;
    } else if (sky === "sunset") {
      skyEl.innerHTML = `<span>🌅</span><span>☁️</span>`;
    } else {
      skyEl.innerHTML = `<span>☀️</span><span>☁️</span>`;
    }
  }

  function bindRoomDraggable(el, getPos, onMovePct, onDropPct, onTap) {
    let dragging = false;
    let moved = false;
    let startClientX = 0;
    let startClientY = 0;
    let activePid = null;

    function clientToPct(clientX, clientY) {
      const stage = document.getElementById("roomStage");
      const rect = stage.getBoundingClientRect();
      const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
      const y = Math.max(18, Math.min(88, ((clientY - rect.top) / rect.height) * 100));
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    }

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      moved = false;
      activePid = e.pointerId;
      startClientX = e.clientX;
      startClientY = e.clientY;
      el.classList.add("dragging");
      try { el.setPointerCapture(e.pointerId); } catch {}
    });

    el.addEventListener("pointermove", (e) => {
      if (!dragging || (activePid !== null && e.pointerId !== activePid)) return;
      e.preventDefault();
      const dist = Math.hypot(e.clientX - startClientX, e.clientY - startClientY);
      if (dist > 6) moved = true;
      if (!moved) return;
      const pos = clientToPct(e.clientX, e.clientY);
      el.style.left = `${pos.x}%`;
      el.style.top = `${pos.y}%`;
      onMovePct(pos.x, pos.y);
    });

    function finishDrag(e) {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("dragging");
      try { if (activePid !== null) el.releasePointerCapture(activePid); } catch {}
      activePid = null;
      if (moved) {
        const pos = clientToPct(e.clientX, e.clientY);
        onDropPct(pos.x, pos.y);
        playSfx("pop", 0.45, 1.08);
        spawnRoomFx(["✨", "⭐"], pos.x, pos.y, 4);
      } else if (onTap) {
        const cur = getPos();
        onTap(cur.x, cur.y);
      }
    }

    el.addEventListener("pointerup", finishDrag);
    el.addEventListener("pointercancel", finishDrag);
    el.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  }

  function renderRoomStage() {
    const room = state.room || defaultRoomState();
    const wallEl = document.getElementById("roomWall");
    const floorEl = document.getElementById("roomFloor");
    if (wallEl) wallEl.style.backgroundColor = room.wallHex || "#FFF7ED";
    if (floorEl) floorEl.style.backgroundColor = room.floorHex || "#FDE68A";
    renderRoomWindow();

    // 1. Render Draggable Placed Furniture
    const itemsLayer = document.getElementById("roomItemsLayer");
    if (itemsLayer) {
      itemsLayer.innerHTML = "";
      (room.placed || []).forEach((placedObj) => {
        const def = DATA.roomFurniture.find((f) => f.id === placedObj.id);
        if (!def) return;
        const itemEl = document.createElement("div");
        itemEl.className = "room-placed-item";
        itemEl.style.left = `${placedObj.x}%`;
        itemEl.style.top = `${placedObj.y}%`;
        itemEl.title = `${def.ko} · ${def.vi} (드래그해서 옮기기)`;
        const visualHtml = def.img
          ? `<img class="room-item-img" src="${def.img}" alt="${def.ko}" style="width:${def.size || 88}px;height:${def.size || 88}px;" />`
          : `<div class="room-item-emoji" style="font-size:${def.size || 58}px;">${def.emoji}</div>`;
        itemEl.innerHTML = `
          ${visualHtml}
          <div class="room-item-shadow"></div>
        `;
        bindRoomDraggable(
          itemEl,
          () => ({ x: placedObj.x, y: placedObj.y }),
          (nx, ny) => {
            placedObj.x = nx;
            placedObj.y = ny;
          },
          (nx, ny) => {
            placedObj.x = nx;
            placedObj.y = ny;
            saveState();
            itemEl.classList.remove("jelly-drop");
            void itemEl.offsetWidth;
            itemEl.classList.add("jelly-drop");
            setRoomSpeech(`${def.emoji} ${def.ko} 자리를 예쁘게 옮겼어요! ✨`);
          },
          (cx, cy) => {
            playSfx(def.sfx || "sparkle", 0.62, 0.96 + Math.random() * 0.14);
            itemEl.classList.remove("jelly-drop");
            void itemEl.offsetWidth;
            itemEl.classList.add("jelly-drop");
            spawnRoomFx([def.emoji, "✨", "💖"], cx, cy, 5);
            setRoomSpeech(def.react || `${def.ko}!`);
          }
        );
        itemsLayer.appendChild(itemEl);
      });
    }

    // 2. Render Unlocked Kkoryong Brothers inside the Room (Rule 17 Official Art + Lv.2 Aura + Lv.3 Crown + Draggable!)
    const friendsLayer = document.getElementById("roomFriendsLayer");
    if (friendsLayer) {
      friendsLayer.innerHTML = "";
      const unlocked = getUnlockedTowers();
      room.friendPos = room.friendPos || defaultRoomState().friendPos;
      unlocked.forEach((t, idx) => {
        if (!room.friendPos[t.id]) {
          room.friendPos[t.id] = { x: 35 + idx * 14, y: 74 };
        }
        const fPos = room.friendPos[t.id];
        const evo = getPetEvolutionStage(t.id);
        const token = document.createElement("div");
        token.className = "room-friend-token";
        token.style.left = `${fPos.x}%`;
        token.style.top = `${fPos.y}%`;
        token.title = `${t.nameKo} · ${t.nameVi}`;
        token.innerHTML = `
          ${evo.hasAura ? '<div class="room-friend-aura"></div>' : ""}
          ${evo.hasCrown ? '<div class="room-friend-crown">👑</div>' : ""}
          <img src="${t.img}" alt="${t.nameKo}" />
        `;
        bindRoomDraggable(
          token,
          () => ({ x: fPos.x, y: fPos.y }),
          (nx, ny) => {
            fPos.x = nx;
            fPos.y = ny;
          },
          (nx, ny) => {
            fPos.x = nx;
            fPos.y = ny;
            saveState();
            playSfx("giggle", 0.55);
            setRoomSpeech(`${t.nameKo}: 여기 자리 너무 포근해요! 💖`);
          },
          (cx, cy) => {
            playSfx("giggle", 0.65, 0.96 + Math.random() * 0.12);
            speakWord(t.id);
            spawnRoomFx(["💖", "✨", "🎵"], cx, cy, 6);
            setRoomSpeech(`${t.nameKo}: 우리 집 정말 멋지게 꾸며졌어요! 🏠✨`);
          }
        );
        friendsLayer.appendChild(token);
      });
    }
  }

  function renderRoomTray() {
    const room = state.room || defaultRoomState();

    // 1. Furniture Grid
    const fGrid = document.getElementById("roomFurnitureGrid");
    if (fGrid) {
      fGrid.innerHTML = "";
      DATA.roomFurniture.forEach((f) => {
        const owned = (room.ownedFurniture || []).includes(f.id);
        const placed = (room.placed || []).some((p) => p.id === f.id);
        const card = document.createElement("button");
        card.className = `room-furn-card ${placed ? "placed" : !owned ? "locked" : ""}`;
        const thumb = f.img
          ? `<img class="room-furn-thumb" src="${f.img}" alt="${f.ko}" />`
          : `<div style="font-size:34px;line-height:1.1;">${f.emoji}</div>`;
        card.innerHTML = `
          ${thumb}
          <div style="font-size:13px;">${f.ko}</div>
          <div style="font-size:11px;color:#64608A;font-weight:700;">${f.vi}</div>
          <div class="room-furn-badge">${placed ? "✅ 놓여있음 (빼기)" : owned ? "➕ 방에 놓기" : `🎨 ${f.cost} 물감`}</div>
        `;
        card.onclick = () => onClickRoomFurniture(f);
        fGrid.appendChild(card);
      });
    }

    // 2. Wall Colors
    const wGrid = document.getElementById("roomWallColorGrid");
    if (wGrid) {
      wGrid.innerHTML = "";
      DATA.roomWallColors.forEach((c) => {
        const btn = document.createElement("button");
        btn.className = `room-color-btn ${room.wallHex === c.hex ? "active" : ""}`;
        btn.innerHTML = `<div class="room-color-dot" style="background:${c.hex};"></div><span>${c.ko}</span>`;
        btn.onclick = () => {
          state.room.wallHex = c.hex;
          saveState();
          playSfx("paint", 0.65, 1.05);
          renderRoomStage();
          renderRoomTray();
          spawnRoomFx(["🎨", "✨"], 50, 32, 6);
          setRoomSpeech(`벽지를 ${c.ko}(${c.vi}) 색으로 예쁘게 칠했어요! 🎨`);
        };
        wGrid.appendChild(btn);
      });
    }

    // 3. Floor Colors
    const flGrid = document.getElementById("roomFloorColorGrid");
    if (flGrid) {
      flGrid.innerHTML = "";
      DATA.roomFloorColors.forEach((c) => {
        const btn = document.createElement("button");
        btn.className = `room-color-btn ${room.floorHex === c.hex ? "active" : ""}`;
        btn.innerHTML = `<div class="room-color-dot" style="background:${c.hex};"></div><span>${c.ko}</span>`;
        btn.onclick = () => {
          state.room.floorHex = c.hex;
          saveState();
          playSfx("paint", 0.65, 0.94);
          renderRoomStage();
          renderRoomTray();
          spawnRoomFx(["🪵", "✨"], 50, 78, 6);
          setRoomSpeech(`바닥을 ${c.ko}(${c.vi}) 색으로 변신시켰어요! ✨`);
        };
        flGrid.appendChild(btn);
      });
    }
  }

  function onClickRoomFurniture(f) {
    const room = state.room;
    const owned = room.ownedFurniture.includes(f.id);

    if (!owned) {
      if (state.paint < f.cost) {
        playSfx("pop", 0.38);
        openRewardModal({
          img: "./assets/kkoryong.png",
          title: `물감이 ${f.cost - state.paint}개 더 필요해요! 🎨`,
          desc: `${f.emoji} ${f.ko}을(를) 열려면 숫자 숲이나 방울 연못에서 마법 물감을 모아오세요!\n(광고·현금 결제 0% · 오직 놀이 물감으로만!)`,
          buttons: [
            { label: "🌳 숫자 숲으로 물감 모으기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu() },
            { label: "🫧 방울 연못 놀러가기!", cls: "candy-btn candy-blue", onClick: () => openBubbleGame() },
          ],
        });
        return;
      }
      state.paint -= f.cost;
      room.ownedFurniture.push(f.id);
      room.placed.push({ id: f.id, x: f.dx, y: f.dy });
      saveState();
      refreshHUD();
      playSfx("fanfare", 0.68);
      renderRoomStage();
      renderRoomTray();
      spawnRoomFx([f.emoji, "✨", "🎉", "💖"], f.dx, f.dy, 10);
      setRoomSpeech(`짠! ${f.emoji} ${f.ko}이(가) 우리 집에 도착했어요! 끌어서 옮겨보세요!`);
      return;
    }

    const idx = room.placed.findIndex((p) => p.id === f.id);
    if (idx >= 0) {
      room.placed.splice(idx, 1);
      playSfx("pop", 0.45, 0.85);
      setRoomSpeech(`${f.emoji} ${f.ko}을(를) 보관함에 잠깐 넣어뒀어요!`);
    } else {
      room.placed.push({ id: f.id, x: f.dx, y: f.dy });
      playSfx("sparkle", 0.6);
      spawnRoomFx([f.emoji, "✨"], f.dx, f.dy, 6);
      setRoomSpeech(`${f.emoji} ${f.ko}을(를) 방에 짠! 놓았어요!`);
    }
    saveState();
    renderRoomStage();
    renderRoomTray();
  }

  function resetRoomLayout() {
    const owned = state.room.ownedFurniture.slice();
    state.room.placed = owned.slice(0, 4).map((id) => {
      const def = DATA.roomFurniture.find((f) => f.id === id) || { dx: 50, dy: 70 };
      return { id, x: def.dx, y: def.dy };
    });
    state.room.friendPos = defaultRoomState().friendPos;
    saveState();
    playSfx("sparkle", 0.55);
    renderRoomStage();
    renderRoomTray();
    setRoomSpeech("방을 깔끔하게 기본 배치로 정리했어요! ✨");
  }

  // ==================== PHASE 1: MULTI-WORLD AIRSHIP HUB + WORLD 2 PEARL COMPARE FISHING ====================
  function openWorldHub() {
    const grid = document.getElementById("worldHubGrid");
    if (!grid) return;
    grid.innerHTML = "";
    (DATA.worlds || []).forEach((w) => {
      const isCur = state.currentWorld === w.id;
      const card = document.createElement("button");
      card.className = `world-hub-card ${isCur ? "active-world" : ""} ${w.comingSoon ? "coming-soon" : ""}`;
      const thumbHtml = w.bgImg
        ? `<img class="world-hub-thumb" src="${w.bgImg}" alt="${w.ko}" />`
        : `<div class="world-hub-thumb-placeholder">${w.emoji}</div>`;
      const badgeTxt = isCur ? "✅ 현재 위치" : w.comingSoon ? "🔜 2단계 오픈 예정" : "🎈 날아가기!";
      card.innerHTML = `
        <div class="world-hub-badge">${badgeTxt}</div>
        ${thumbHtml}
        <div class="world-hub-body">
          <div style="font-size:17px;font-weight:900;color:#1E1B4B;">${w.emoji} World ${w.num} · ${w.ko}</div>
          <div style="font-size:12px;font-weight:800;color:#0369A1;margin-top:2px;">${w.vi}</div>
          <div style="font-size:12px;font-weight:800;color:#64608A;margin-top:4px;">${w.tierKo}</div>
        </div>
      `;
      card.onclick = () => {
        if (w.comingSoon) {
          playSfx("pop", 0.45);
          showToast(`✨ ${w.ko}는 2단계 업데이트에서 곧 열려요!`);
          return;
        }
        switchWorld(w.id);
      };
      grid.appendChild(card);
    });
    document.getElementById("worldHubModal").classList.add("open");
  }

  function closeWorldHub() {
    document.getElementById("worldHubModal").classList.remove("open");
  }

  function switchWorld(worldId) {
    const targetW = (DATA.worlds || []).find((w) => w.id === worldId && !w.comingSoon);
    if (!targetW) return;
    closeWorldHub();
    const overlay = document.getElementById("airshipTransition");
    const label = document.getElementById("airshipFlyLabel");
    if (label) label.textContent = `🎈 ${targetW.emoji} World ${targetW.num} ${targetW.ko}로 날아가요!`;
    if (overlay) overlay.classList.add("show");
    playSfx("chime", 0.65, 1.12);

    const applySwitch = () => {
      state.currentWorld = targetW.id;
      worldState.x = targetW.startX || 260;
      worldState.y = targetW.startY || 320;
      worldState.tx = worldState.x;
      worldState.ty = worldState.y;
      worldState.targetLoc = null;
      worldState.trail = [];
      worldState.nearbyLoc = targetW.locations[0] || null;
      saveState();
      showView("viewHome");
      refreshHUD();
      playSfx("fanfare", 0.62);
      setTimeout(() => {
        if (overlay) overlay.classList.remove("show");
        showToast(`🎈 ${targetW.emoji} World ${targetW.num} ${targetW.ko} 도착!`);
      }, 260);
    };
    setTimeout(applySwitch, 360);
  }

  // World 2 New Mini-Game: Pearl Compare Fishing (크기 비교 + Khan Academy Auto-Scaffolding!)
  let compareState = null;

  function openCompareGame() {
    showView("viewComparePlay");
    compareState = {
      round: 0,
      totalRounds: 6,
      earnedPaint: 0,
      leftCount: 3,
      rightCount: 5,
      askMode: "more", // "more" | "less"
      icon: "🫧",
      locked: false,
      scaffolding: false,
    };
    nextCompareRound();
  }

  function nextCompareRound() {
    if (!compareState) return;
    compareState.round += 1;
    compareState.locked = false;
    compareState.scaffolding = false;
    const maxN = getAgeTierMeta().maxCompare || 8;
    const minN = Math.max(1, Math.floor(maxN / 4));
    const icons = ["🫧", "🐚", "🐟", "🦀", "⭐", "💎"];
    compareState.icon = icons[(compareState.round - 1) % icons.length];
    compareState.askMode = compareState.round % 3 === 0 ? "less" : "more";

    let l = minN + Math.floor(Math.random() * (maxN - minN + 1));
    let r = minN + Math.floor(Math.random() * (maxN - minN + 1));
    // Guarantee occasional equal case (~22%) for genuine "=" learning!
    if (compareState.round === 4) {
      r = l;
    } else if (l === r && Math.random() < 0.7) {
      r = l < maxN ? l + 1 : l - 1;
    }
    compareState.leftCount = l;
    compareState.rightCount = r;
    renderCompareRound();
  }

  function renderCompareRound() {
    if (!compareState) return;
    const askTxt =
      compareState.askMode === "more"
        ? "어느 조개가 더 많아요? (같으면 🟰!) · Bên nào nhiều hơn?"
        : "어느 조개가 더 적어요? (같으면 🟰!) · Bên nào ít hơn?";
    document.getElementById("comparePromptIcon").textContent = compareState.icon;
    document.getElementById("comparePromptText").textContent = askTxt;
    document.getElementById("compareRoundInfo").textContent = `⭐ ${compareState.round} / ${compareState.totalRounds}`;
    document.getElementById("comparePaintInfo").textContent = `🎨 +${compareState.earnedPaint}`;
    document.getElementById("compareVsSign").textContent = "VS";
    document.getElementById("compareHintBar").textContent =
      "✨ 팁: 헷갈리면 조개를 눌러보세요! 꼬룡이가 하나씩 반짝이며 같이 세어줘요!";

    const renderSide = (elId, cntId, count) => {
      const box = document.getElementById(elId);
      box.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const chip = document.createElement("div");
        chip.className = "compare-item-chip";
        chip.textContent = compareState.icon;
        box.appendChild(chip);
      }
      const badge = document.getElementById(cntId);
      badge.style.display = "none";
      badge.textContent = String(count);
    };
    renderSide("compareLeftItems", "compareLeftCount", compareState.leftCount);
    renderSide("compareRightItems", "compareRightCount", compareState.rightCount);
    document.getElementById("btnCompareLeft").classList.remove("correct-flash");
    document.getElementById("btnCompareRight").classList.remove("correct-flash");
  }

  function runCompareAutoScaffold() {
    if (!compareState || compareState.scaffolding) return;
    compareState.scaffolding = true;
    document.getElementById("compareHintBar").textContent =
      "💡 꼬룡이 힌트! 왼쪽과 오른쪽을 하나씩 같이 세어봐요! (Cùng đếm nhé!)";

    const leftChips = Array.from(document.querySelectorAll("#compareLeftItems .compare-item-chip"));
    const rightChips = Array.from(document.querySelectorAll("#compareRightItems .compare-item-chip"));
    const maxLen = Math.max(leftChips.length, rightChips.length);

    for (let i = 0; i < maxLen; i++) {
      setTimeout(() => {
        if (!compareState) return;
        if (leftChips[i]) {
          leftChips[i].classList.add("lit");
          leftChips[i].innerHTML = `${compareState.icon}<span class="compare-item-num">${i + 1}</span>`;
        }
        if (rightChips[i]) {
          rightChips[i].classList.add("lit");
          rightChips[i].innerHTML = `${compareState.icon}<span class="compare-item-num">${i + 1}</span>`;
        }
        playSfx("pop", 0.42, 0.92 + Math.min(10, i) * 0.05);
      }, i * 210);
    }

    setTimeout(() => {
      if (!compareState) return;
      document.getElementById("compareLeftCount").style.display = "inline-block";
      document.getElementById("compareRightCount").style.display = "inline-block";
      document.getElementById("compareHintBar").textContent =
        `💡 왼쪽은 ${compareState.leftCount}개, 오른쪽은 ${compareState.rightCount}개! 이제 다시 골라볼까요?`;
      compareState.scaffolding = false;
    }, maxLen * 210 + 180);
  }

  function onPickCompare(choice) {
    if (!compareState || compareState.locked) return;
    const { leftCount, rightCount, askMode } = compareState;
    let correct = "equal";
    if (leftCount !== rightCount) {
      if (askMode === "more") correct = leftCount > rightCount ? "left" : "right";
      else correct = leftCount < rightCount ? "left" : "right";
    }

    if (choice === correct) {
      compareState.locked = true;
      compareState.earnedPaint += 1;
      state.paint += 1;
      state.stats.numbersAnswered += 1;
      saveState();
      refreshHUD();

      const sym = leftCount > rightCount ? ">" : leftCount < rightCount ? "<" : "=";
      document.getElementById("compareVsSign").textContent = sym;
      document.getElementById("compareLeftCount").style.display = "inline-block";
      document.getElementById("compareRightCount").style.display = "inline-block";
      if (choice === "left") document.getElementById("btnCompareLeft").classList.add("correct-flash");
      if (choice === "right") document.getElementById("btnCompareRight").classList.add("correct-flash");

      playSfx("sparkle", 0.68);
      playSfx("coin", 0.55);
      speakNumber(Math.max(leftCount, rightCount));
      document.getElementById("comparePaintInfo").textContent = `🎨 +${compareState.earnedPaint}`;
      document.getElementById("compareHintBar").textContent =
        `🎉 정답이에요! ${leftCount} ${sym} ${rightCount}! 마법 물감 🎨 +1!`;

      setTimeout(() => {
        if (!compareState) return;
        if (compareState.round >= compareState.totalRounds) {
          const bonus = 4 + (getAgeTierMeta().bonusPaint || 0);
          state.paint += bonus;
          state.compareWins = (state.compareWins || 0) + 1;
          saveState();
          refreshHUD();
          playSfx("fanfare", 0.75);
          setTimeout(() => speakPraise(false), 500);
          openRewardModal({
            img: "./assets/gwiryeong.png",
            title: "🐚 진주 크기비교 대성공! 🎉",
            desc: `어느 쪽이 더 크고 작은지 척척 맞혔어요!\n보너스 마법 물감 🎨 +${bonus}개를 선물로 드려요!`,
            buttons: [
              { label: "🐚 한 판 더 비교하기!", cls: "candy-btn candy-blue", onClick: () => openCompareGame() },
              { label: "🚢 잠수함 뺄셈 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu("world_2") },
              { label: "🏖️ 반짝 바다 섬으로", cls: "back-btn", onClick: () => showView("viewHome") },
            ],
          });
        } else {
          nextCompareRound();
        }
      }, 950);
    } else {
      playSfx("pop", 0.35, 0.8);
      runCompareAutoScaffold();
    }
  }


  // ==================== PHASE 2: WORLD 3 DONUT PATTERN TRAIN (규칙 논리 · Khan Auto-Hint!) ====================
  let patternState = null;
  const PATTERN_TREATS = [
    { id: "donut", emoji: "🍩", ko: "도넛" },
    { id: "strawberry", emoji: "🍓", ko: "딸기" },
    { id: "cupcake", emoji: "🧁", ko: "컵케이크" },
    { id: "cookie", emoji: "🍪", ko: "쿠키" },
    { id: "icecream", emoji: "🍦", ko: "아이스크림" },
    { id: "cake", emoji: "🍰", ko: "케이크" },
  ];

  function openPatternGame() {
    showView("viewPatternPlay");
    patternState = {
      round: 0,
      totalRounds: 6,
      earnedPaint: 0,
      seq: [],
      unitLen: 2,
      answer: null,
      choices: [],
      locked: false,
    };
    nextPatternRound();
  }

  function nextPatternRound() {
    if (!patternState) return;
    patternState.round += 1;
    patternState.locked = false;
    const shuf = [...PATTERN_TREATS].sort(() => Math.random() - 0.5);
    const A = shuf[0];
    const B = shuf[1];
    const C = shuf[2];
    const r = patternState.round;
    let full = [];
    let unitLen = 2;
    if (r <= 2) {
      // ABABAB
      full = [A, B, A, B, A, B];
      unitLen = 2;
    } else if (r <= 4) {
      // AABBAA -> ? (B) or ABCABC
      if (r === 3) {
        full = [A, B, C, A, B, C];
        unitLen = 3;
      } else {
        full = [A, A, B, B, A, A];
        unitLen = 4;
      }
    } else {
      // ABCABC or AABAAB
      full = r === 5 ? [A, A, B, A, A, B] : [A, B, C, A, B, C];
      unitLen = 3;
    }
    patternState.unitLen = unitLen;
    patternState.answer = full[full.length - 1];
    patternState.seq = full.slice(0, full.length - 1);
    patternState.choices = [A, B, C].sort(() => Math.random() - 0.5);
    renderPatternRound();
  }

  function renderPatternRound() {
    if (!patternState) return;
    document.getElementById("patternRoundInfo").textContent = `⭐ ${patternState.round} / ${patternState.totalRounds}`;
    document.getElementById("patternPaintInfo").textContent = `🎨 +${patternState.earnedPaint}`;
    document.getElementById("patternHintBar").textContent =
      "✨ 팁: 앞 칸부터 소리 내어 읽어보면 규칙이 금방 보여요!";

    const carsRow = document.getElementById("patternCarsRow");
    carsRow.innerHTML = "";
    patternState.seq.forEach((it, idx) => {
      const car = document.createElement("div");
      car.className = "train-car";
      car.dataset.carIdx = String(idx);
      car.textContent = it.emoji;
      carsRow.appendChild(car);
    });
    const missCar = document.createElement("div");
    missCar.className = "train-car missing";
    missCar.id = "patternMissingCar";
    missCar.textContent = "?";
    carsRow.appendChild(missCar);

    const choicesRow = document.getElementById("patternChoicesRow");
    choicesRow.innerHTML = "";
    patternState.choices.forEach((ch) => {
      const btn = document.createElement("button");
      btn.className = "pattern-choice-btn";
      btn.innerHTML = `<div>${ch.emoji}</div><span>${ch.ko}</span>`;
      btn.onclick = () => onPickPatternChoice(ch, btn);
      choicesRow.appendChild(btn);
    });
  }

  function runPatternAutoScaffold() {
    if (!patternState) return;
    const cars = Array.from(document.querySelectorAll("#patternCarsRow .train-car:not(.missing)"));
    document.getElementById("patternHintBar").textContent =
      "💡 꼬룡이 규칙 힌트! 반짝이는 묶음이 똑같이 반복되고 있어요!";
    cars.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add("hint-lit");
        playSfx("pop", 0.42, 0.94 + (i % patternState.unitLen) * 0.14);
        setTimeout(() => el.classList.remove("hint-lit"), 420);
      }, i * 240);
    });
  }

  function onPickPatternChoice(ch, btnEl) {
    if (!patternState || patternState.locked) return;
    if (ch.id === patternState.answer.id) {
      patternState.locked = true;
      patternState.earnedPaint += 1;
      state.paint += 1;
      state.stats.numbersAnswered += 1;
      saveState();
      refreshHUD();

      const missCar = document.getElementById("patternMissingCar");
      if (missCar) {
        missCar.classList.remove("missing");
        missCar.classList.add("solved");
        missCar.textContent = ch.emoji;
      }
      playSfx("sparkle", 0.68);
      playSfx("coin", 0.55);
      document.getElementById("patternPaintInfo").textContent = `🎨 +${patternState.earnedPaint}`;
      document.getElementById("patternHintBar").textContent = `🎉 정답! ${ch.emoji} ${ch.ko}! 기차가 칙칙폭폭 출발해요!`;

      setTimeout(() => {
        if (!patternState) return;
        if (patternState.round >= patternState.totalRounds) {
          const bonus = 5 + (getAgeTierMeta().bonusPaint || 0);
          state.paint += bonus;
          state.patternWins = (state.patternWins || 0) + 1;
          saveState();
          refreshHUD();
          playSfx("fanfare", 0.76);
          setTimeout(() => speakPraise(false), 500);
          openRewardModal({
            img: "./assets/ttungryong.png",
            title: "🚂 도넛 패턴 기차 대성공! 🎉",
            desc: `모든 간식 규칙을 척척 맞혔어요! 보너스 마법 물감 🎨 +${bonus}개를 드려요!`,
            buttons: [
              { label: "🚂 한 판 더 타기!", cls: "candy-btn candy-pink", onClick: () => openPatternGame() },
              { label: "🍩 도넛 오븐(합 20) 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu("world_3") },
              { label: "🍰 도넛 시티로", cls: "back-btn", onClick: () => showView("viewHome") },
            ],
          });
        } else {
          nextPatternRound();
        }
      }, 900);
    } else {
      playSfx("pop", 0.35, 0.8);
      btnEl.classList.remove("wobble");
      void btnEl.offsetWidth;
      btnEl.classList.add("wobble");
      runPatternAutoScaffold();
    }
  }

  // ==================== PHASE 2: WORLD 4 STARLIGHT CLOCK OBSERVATORY (시계 읽기 · 정시/30분!) ====================
  let clockState = null;

  function openClockGame() {
    showView("viewClockPlay");
    clockState = {
      round: 0,
      totalRounds: 6,
      earnedPaint: 0,
      hour: 3,
      minute: 0,
      locked: false,
      showHint: false,
    };
    nextClockRound();
  }

  function formatClockLabel(h, m) {
    return {
      ko: m === 30 ? `${h}시 30분` : `${h}시 정각`,
      vi: m === 30 ? `${h} giờ rưỡi (${h}:30)` : `${h} giờ đúng (${h}:00)`,
      key: `${h}:${m}`,
    };
  }

  function drawAnalogClock(hour, minute, showHint = false) {
    const canvas = document.getElementById("clockCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = 136;

    ctx.clearRect(0, 0, W, H);

    // Outer starry bezel
    ctx.fillStyle = "#6366F1";
    ctx.beginPath();
    ctx.arc(cx, cy, R + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 6;
    ctx.stroke();

    // 12 hour numbers + ticks
    for (let n = 1; n <= 12; n++) {
      const ang = ((n - 3) * Math.PI) / 6;
      const nx = cx + Math.cos(ang) * (R - 26);
      const ny = cy + Math.sin(ang) * (R - 26);

      if (showHint && n === hour) {
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath();
        ctx.arc(nx, ny, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      if (showHint && ((minute === 0 && n === 12) || (minute === 30 && n === 6))) {
        ctx.fillStyle = "#DBEAFE";
        ctx.beginPath();
        ctx.arc(nx, ny, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2563EB";
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      ctx.fillStyle = n === hour && showHint ? "#DC2626" : "#1E1B4B";
      ctx.font = "900 24px 'Nunito', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(n), nx, ny + 1);
    }

    // Long BLUE Minute Hand
    const minAng = ((minute / 5 - 3) * Math.PI) / 6;
    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minAng) * (R - 42), cy + Math.sin(minAng) * (R - 42));
    ctx.stroke();

    // Short RED Hour Hand (moves halfway on :30!)
    const hrVal = (hour % 12) + (minute === 30 ? 0.5 : 0);
    const hrAng = ((hrVal - 3) * Math.PI) / 6;
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hrAng) * (R - 68), cy + Math.sin(hrAng) * (R - 68));
    ctx.stroke();

    // Golden Center Cap
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function nextClockRound() {
    if (!clockState) return;
    clockState.round += 1;
    clockState.locked = false;
    clockState.showHint = false;
    clockState.hour = 1 + Math.floor(Math.random() * 12);
    // Rounds 1-3: o'clock (gentle), Rounds 4-6: mix o'clock & half-past (:30)!
    clockState.minute = clockState.round >= 4 && Math.random() < 0.7 ? 30 : 0;

    document.getElementById("clockRoundInfo").textContent = `⭐ ${clockState.round} / ${clockState.totalRounds}`;
    document.getElementById("clockPaintInfo").textContent = `🎨 +${clockState.earnedPaint}`;
    document.getElementById("clockHintBar").textContent =
      "✨ 팁: 빨간 짧은 바늘이 가리키는 숫자가 '시'예요! 파란 긴 바늘이 6이면 '30분'!";
    drawAnalogClock(clockState.hour, clockState.minute, false);

    // Build 4 clear choices
    const ans = formatClockLabel(clockState.hour, clockState.minute);
    const opts = [ans];
    while (opts.length < 4) {
      const h2 = 1 + Math.floor(Math.random() * 12);
      const m2 = clockState.round >= 4 ? (Math.random() < 0.5 ? 30 : 0) : 0;
      const cand = formatClockLabel(h2, m2);
      if (!opts.some((o) => o.key === cand.key)) opts.push(cand);
    }
    opts.sort(() => Math.random() - 0.5);

    const col = document.getElementById("clockChoicesCol");
    col.innerHTML = "";
    opts.forEach((o) => {
      const btn = document.createElement("button");
      btn.className = "clock-choice-btn";
      btn.innerHTML = `<div class="clock-choice-ko">⏰ ${o.ko}</div><div class="clock-choice-vi">${o.vi}</div>`;
      btn.onclick = () => onPickClockChoice(o, ans, btn);
      col.appendChild(btn);
    });
  }

  function onPickClockChoice(opt, ans, btnEl) {
    if (!clockState || clockState.locked) return;
    if (opt.key === ans.key) {
      clockState.locked = true;
      clockState.earnedPaint += 1;
      state.paint += 1;
      state.stats.numbersAnswered += 1;
      saveState();
      refreshHUD();
      btnEl.classList.add("correct");
      playSfx("chime", 0.7);
      playSfx("sparkle", 0.65);
      speakNumber(clockState.hour);
      document.getElementById("clockPaintInfo").textContent = `🎨 +${clockState.earnedPaint}`;
      document.getElementById("clockHintBar").textContent = `🎉 정답! 지금 시간은 ${ans.ko} (${ans.vi})!`;

      setTimeout(() => {
        if (!clockState) return;
        if (clockState.round >= clockState.totalRounds) {
          const bonus = 6 + (getAgeTierMeta().bonusPaint || 0);
          state.paint += bonus;
          state.clockWins = (state.clockWins || 0) + 1;
          saveState();
          refreshHUD();
          playSfx("fanfare", 0.78);
          setTimeout(() => speakPraise(false), 500);
          openRewardModal({
            img: "./assets/naryong.png",
            title: "⏰ 별빛 시계 박사 탄생! 🎉",
            desc: `시계 읽기를 완벽하게 해냈어요! 보너스 마법 물감 🎨 +${bonus}개를 드려요!`,
            buttons: [
              { label: "⏰ 한 판 더 읽기!", cls: "candy-btn candy-blue", onClick: () => openClockGame() },
              { label: "🚀 로켓 묶어세기 가기!", cls: "candy-btn candy-green", onClick: () => openDefenseMenu("world_4") },
              { label: "🚀 별빛 우주로", cls: "back-btn", onClick: () => showView("viewHome") },
            ],
          });
        } else {
          nextClockRound();
        }
      }, 950);
    } else {
      playSfx("pop", 0.35, 0.8);
      btnEl.classList.remove("wobble");
      void btnEl.offsetWidth;
      btnEl.classList.add("wobble");
      clockState.showHint = true;
      drawAnalogClock(clockState.hour, clockState.minute, true);
      document.getElementById("clockHintBar").textContent =
        clockState.minute === 30
          ? `💡 꼬룡이 힌트! 빨간 짧은 바늘이 ${clockState.hour}을 지났고, 파란 긴 바늘이 6(30분)을 가리켜요!`
          : `💡 꼬룡이 힌트! 빨간 짧은 바늘이 노란 동그라미 '${clockState.hour}'을, 파란 긴 바늘이 12(정각)를 가리켜요!`;
    }
  }


  // ==================== ACTION GAME 1: KKORYONG NUMBER RUN (60fps Real Animated Limbs + Double Jump!) ====================
  let runnerRaf = null;
  let runGame = null;

  function stopRunnerLoop() {
    if (runnerRaf) cancelAnimationFrame(runnerRaf);
    runnerRaf = null;
  }

  function buildRunnerSequence() {
    const tier = state.ageTier || "age45";
    if (tier === "age67") return [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    if (tier === "age56") return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return [1, 2, 3, 4, 5, 6, 7, 8];
  }

  function openRunnerGame() {
    showView("viewRunnerPlay");
    const seq = buildRunnerSequence();
    const groundY = 362;
    runGame = {
      seq,
      seqIdx: 0,
      groundY,
      py: groundY,
      vy: 0,
      jumpsUsed: 0,
      spinAngle: 0,
      squash: 0,
      invuln: 0,
      scrollX: 0,
      speed: state.ageTier === "age67" ? 310 : state.ageTier === "age56" ? 275 : 245,
      earnedPaint: 0,
      combo: 0,
      items: [],
      obstacles: [],
      particles: [],
      floats: [],
      spawnTimer: 0.7,
      obsTimer: 2.3,
      t: 0,
      lastTs: performance.now(),
      finished: false,
    };
    updateRunnerHud();
    // Spawn the very first target star right away so the screen immediately pops with action!
    spawnRunnerStar(true);
    runnerRaf = requestAnimationFrame(runnerTick);
  }

  function updateRunnerHud() {
    if (!runGame) return;
    const nextNum = runGame.seq[Math.min(runGame.seqIdx, runGame.seq.length - 1)];
    const viLbl = NUM_VI_LABELS[nextNum] || "";
    document.getElementById("runnerGoalLabel").textContent =
      `다음 별 먹기: ⭐ ${nextNum}${viLbl ? ` (${viLbl})` : ""}`;
    document.getElementById("runnerProgressInfo").textContent = `⭐ ${runGame.seqIdx} / ${runGame.seq.length}`;
    document.getElementById("runnerPaintInfo").textContent = `🎨 +${runGame.earnedPaint}`;
  }

  function triggerRunnerJump() {
    if (!runGame || runGame.finished) return;
    if (runGame.jumpsUsed < 2) {
      const isDouble = runGame.jumpsUsed === 1;
      runGame.vy = isDouble ? -590 : -645;
      runGame.jumpsUsed += 1;
      runGame.spinAngle = isDouble ? 0.01 : 0;
      playSfx("boing", 0.62, isDouble ? 1.24 : 1.02);
      for (let i = 0; i < (isDouble ? 10 : 6); i++) {
        runGame.particles.push({
          x: 165 + (Math.random() - 0.5) * 28,
          y: runGame.py + 12,
          vx: -70 - Math.random() * 80,
          vy: (Math.random() - 0.5) * 90,
          r: 5 + Math.random() * 5,
          color: isDouble ? ["#FACC15", "#F472B6", "#38BDF8"][i % 3] : "#FFFFFF",
          life: 0.75,
        });
      }
    }
  }

  function spawnRunnerStar(isTarget = true) {
    if (!runGame) return;
    const targetNum = runGame.seq[Math.min(runGame.seqIdx, runGame.seq.length - 1)];
    let val = targetNum;
    if (!isTarget) {
      val = Math.max(1, targetNum + (Math.random() < 0.5 ? 1 : -1) * (1 + Math.floor(Math.random() * 3)));
      if (val === targetNum) val = targetNum + 2;
    }
    // Always place stars at comfortable 1-jump or 2-jump heights!
    const heights = [275, 225, 175, 310];
    const y = heights[Math.floor(Math.random() * heights.length)];
    runGame.items.push({
      x: 1010,
      y,
      val,
      isTarget,
      r: isTarget ? 34 : 26,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function runnerTick(ts) {
    if (!runGame) return;
    const dt = Math.min(0.05, (ts - runGame.lastTs) / 1000);
    runGame.lastTs = ts;
    runGame.t += dt;
    runGame.scrollX += runGame.speed * dt;

    const canvas = document.getElementById("runnerCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const px = 168;

    // 1. Player Jump & Gravity Physics
    const wasAir = runGame.py < runGame.groundY - 1;
    runGame.vy += 1680 * dt;
    runGame.py += runGame.vy * dt;
    if (runGame.py >= runGame.groundY) {
      runGame.py = runGame.groundY;
      runGame.vy = 0;
      if (wasAir) {
        runGame.squash = 1.0;
        playSfx("step", 0.55, 0.92);
      }
      runGame.jumpsUsed = 0;
      runGame.spinAngle = 0;
    }
    if (runGame.spinAngle > 0) {
      runGame.spinAngle += dt * 11.5;
      if (runGame.spinAngle >= Math.PI * 2) runGame.spinAngle = 0;
    }
    if (runGame.squash > 0) runGame.squash = Math.max(0, runGame.squash - dt * 5.0);
    if (runGame.invuln > 0) runGame.invuln = Math.max(0, runGame.invuln - dt);

    // Running dust puffs on ground
    if (runGame.py >= runGame.groundY - 2 && Math.floor(runGame.t * 14) !== Math.floor((runGame.t - dt) * 14)) {
      runGame.particles.push({
        x: px - 24,
        y: runGame.groundY + 12,
        vx: -110 - Math.random() * 40,
        vy: -20 - Math.random() * 35,
        r: 6 + Math.random() * 5,
        color: "rgba(255,255,255,0.78)",
        life: 0.55,
      });
    }

    // 2. Spawn Target Stars & Cute Jumpable Obstacles
    runGame.spawnTimer -= dt;
    if (runGame.spawnTimer <= 0) {
      runGame.spawnTimer = 1.35;
      const hasTarget = runGame.items.some((it) => it.isTarget && it.x > px);
      spawnRunnerStar(!hasTarget || Math.random() < 0.72);
    }
    runGame.obsTimer -= dt;
    if (runGame.obsTimer <= 0) {
      runGame.obsTimer = 2.6 + Math.random() * 1.4;
      runGame.obstacles.push({
        x: 1020,
        y: runGame.groundY - 6,
        passed: false,
        kind: Math.random() < 0.5 ? "slime" : "crab",
      });
    }

    // 3. Draw Vibrant 3-Layer Parallax Storybook Scenery
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(0.58, "#BAE6FD");
    sky.addColorStop(1, "#FEF9C3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(845, 76, 42, 0, Math.PI * 2);
    ctx.fill();

    // Far clouds (slow parallax)
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    for (let ci = 0; ci < 5; ci++) {
      const cx = W - (((runGame.scrollX * 0.18 + ci * 240) % (W + 180)) - 60);
      const cy = 62 + (ci % 3) * 32;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy - 6, 30, 0, Math.PI * 2);
      ctx.arc(cx + 54, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mid rolling hills (medium parallax)
    ctx.fillStyle = "#86EFAC";
    for (let hi = 0; hi < 5; hi++) {
      const hx = W - (((runGame.scrollX * 0.42 + hi * 280) % (W + 320)) - 120);
      ctx.beginPath();
      ctx.arc(hx, runGame.groundY + 35, 165, Math.PI, 0);
      ctx.fill();
    }

    // Fast foreground flower meadow & sunlit path
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(0, runGame.groundY + 10, W, H - runGame.groundY);
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(0, runGame.groundY + 14, W, 38);
    ctx.fillStyle = "#F59E0B";
    for (let mi = 0; mi < 12; mi++) {
      const mx = W - (((runGame.scrollX * 1.0 + mi * 95) % (W + 120)) - 40);
      ctx.beginPath();
      ctx.roundRect(mx, runGame.groundY + 29, 34, 8, 4);
      ctx.fill();
    }

    // 4. Update & Draw Collectible Number Stars
    for (let i = runGame.items.length - 1; i >= 0; i--) {
      const it = runGame.items[i];
      it.x -= runGame.speed * dt;
      const iy = it.y + Math.sin(runGame.t * 5 + it.phase) * 7;

      // Check collision with Kkoryong
      if (Math.hypot(it.x - px, iy - (runGame.py - 36)) < it.r + 44) {
        const curTarget = runGame.seq[Math.min(runGame.seqIdx, runGame.seq.length - 1)];
        if (it.val === curTarget) {
          runGame.items.splice(i, 1);
          runGame.seqIdx += 1;
          runGame.earnedPaint += 1;
          state.paint += 1;
          state.stats.numbersAnswered += 1;
          saveState();
          refreshHUD();
          playSfx("coin", 0.68, 1.0 + runGame.seqIdx * 0.04);
          playSfx("sparkle", 0.62);
          speakNumber(curTarget);
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14;
            runGame.particles.push({
              x: it.x,
              y: iy,
              vx: Math.cos(ang) * 190,
              vy: Math.sin(ang) * 190,
              r: 6,
              color: ["#FACC15", "#F472B6", "#38BDF8", "#4ADE80"][k % 4],
              life: 0.8,
            });
          }
          runGame.floats.push({ x: it.x, y: iy - 16, text: `⭐ ${curTarget}! 🎨+1`, life: 1.0 });
          updateRunnerHud();

          if (runGame.seqIdx >= runGame.seq.length) {
            runGame.finished = true;
            const bonus = 5 + (getAgeTierMeta().bonusPaint || 0);
            state.paint += bonus;
            saveState();
            refreshHUD();
            playSfx("fanfare", 0.78);
            setTimeout(() => speakPraise(false), 480);
            openRewardModal({
              img: "./assets/kkoryong_jump.png",
              title: "🏃‍♂️ 꼬룡이 숫자 런 완주!! 🎉",
              desc: `팔다리 힘차게 달려 숫자 ${runGame.seq.length}개를 모두 모았어요!
완주 보너스 마법 물감 🎨 +${bonus}개!`,
              buttons: [
                { label: "🏃‍♂️ 한 번 더 달리기!", cls: "candy-btn candy-green", onClick: () => openRunnerGame() },
                { label: "⚔️ 쓱쓱 베기 놀러가기!", cls: "candy-btn candy-pink", onClick: () => openSliceGame() },
                { label: "🗺️ 월드 지도로", cls: "back-btn", onClick: () => showView("viewHome") },
              ],
            });
            return;
          }
          // Refresh any existing on-screen stars' isTarget flag
          const nextT = runGame.seq[runGame.seqIdx];
          runGame.items.forEach((o) => { o.isTarget = o.val === nextT; });
          continue;
        } else {
          // Non-target star gently bounces off with soft pop (never harsh!)
          runGame.items.splice(i, 1);
          playSfx("pop", 0.35, 0.82);
          runGame.floats.push({ x: it.x, y: iy - 10, text: `지금은 ⭐ ${curTarget}!`, life: 0.9 });
          continue;
        }
      }

      if (it.x < -60) {
        runGame.items.splice(i, 1);
        continue;
      }

      // Draw star badge
      if (it.isTarget) {
        ctx.fillStyle = `rgba(250, 204, 21, ${0.35 + 0.25 * Math.sin(runGame.t * 8)})`;
        ctx.beginPath();
        ctx.arc(it.x, iy, it.r + 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = it.isTarget ? "#FACC15" : "#E2E8F0";
      ctx.beginPath();
      ctx.arc(it.x, iy, it.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = it.isTarget ? "#EA580C" : "#94A3B8";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = it.isTarget ? "#7C2D12" : "#475569";
      ctx.font = `900 ${it.isTarget ? 28 : 22}px 'Nunito', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(it.val), it.x, iy + 2);
    }

    // 5. Update & Draw Jumpable Obstacles (Custom Slime / Crab Sprites!)
    for (let i = runGame.obstacles.length - 1; i >= 0; i--) {
      const ob = runGame.obstacles[i];
      ob.x -= runGame.speed * dt;
      if (ob.x < -70) {
        runGame.obstacles.splice(i, 1);
        continue;
      }
      if (!ob.passed && ob.x < px - 45) {
        ob.passed = true;
        runGame.floats.push({ x: px, y: runGame.py - 90, text: "✨ 점프 굿!", life: 0.75 });
      }
      if (runGame.invuln <= 0 && Math.hypot(ob.x - px, ob.y - 24 - (runGame.py - 28)) < 50) {
        // Kid-safe funny bounce! Never game-over!
        runGame.invuln = 1.25;
        runGame.vy = -420;
        playSfx("boing", 0.55, 0.78);
        runGame.floats.push({ x: px, y: runGame.py - 84, text: "아이쿠! 통통!", life: 0.9 });
      }
      const oImg = ob.kind === "crab" ? spriteImgs.crab : spriteImgs.slime;
      const oBounce = Math.abs(Math.sin(runGame.t * 8 + i)) * 8;
      if (oImg && oImg.complete && oImg.naturalWidth > 0) {
        ctx.drawImage(oImg, ob.x - 36, ob.y - 54 - oBounce, 72, 72);
      }
    }

    // 6. Draw REAL 3D ANIMATED DRAGON (ALL 4 BROTHERS playable! 12-frame 3D walk/run + airborne 3D jump!)
    const isAir = runGame.py < runGame.groundY - 4;
    const activeRunnerChar = (typeof toy !== "undefined" && toy && toy.charId) ? toy.charId : "kkoryong";
    let kImg = isAir
      ? spriteImgs.k_jump
      : Math.floor(runGame.t * 9.5) % 2 === 0
      ? spriteImgs.k_run1
      : spriteImgs.k_run2;
    if (!kImg || !kImg.complete || kImg.naturalWidth === 0) kImg = towerImgs[activeRunnerChar] || towerImgs.kkoryong;

    // Ground shadow shrinks as dragon jumps higher!
    const heightRatio = Math.max(0.35, 1 - (runGame.groundY - runGame.py) / 260);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(px, runGame.groundY + 18, 36 * heightRatio, 10 * heightRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    const s3dRun = window.KkoryongSprites3D;
    const sx = 1 + runGame.squash * 0.18;
    const sy = 1 - runGame.squash * 0.16;
    const runAlpha = runGame.invuln > 0 && Math.floor(runGame.t * 16) % 2 === 0 ? 0.55 : 1.0;
    const drawnRun3d =
      s3dRun &&
      s3dRun.draw(ctx, activeRunnerChar, isAir ? "dance" : "walk", runGame.t, px, runGame.py + 18, 114, {
        scaleX: sx,
        scaleY: sy,
        rotation: runGame.spinAngle || 0,
        alpha: runAlpha,
        speedMult: isAir ? 1.15 : 1.45,
        sizeBoost: 1.16,
      });

    if (!drawnRun3d) {
      ctx.save();
      ctx.translate(px, runGame.py - 36);
      if (runAlpha < 1) ctx.globalAlpha = runAlpha;
      if (runGame.spinAngle > 0) ctx.rotate(runGame.spinAngle);
      ctx.scale(sx, sy);
      if (kImg && kImg.complete) {
        ctx.drawImage(kImg, -54, -56, 108, 108);
      }
      ctx.restore();
    }

    // 7. Particles & Floating Text
    for (let i = runGame.particles.length - 1; i >= 0; i--) {
      const pt = runGame.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt * 1.4;
      if (pt.life <= 0) { runGame.particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = runGame.floats.length - 1; i >= 0; i--) {
      const fl = runGame.floats[i];
      fl.y -= 52 * dt;
      fl.life -= dt * 1.2;
      if (fl.life <= 0) { runGame.floats.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.font = "900 24px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.fillStyle = "#BE185D";
      ctx.textAlign = "center";
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.globalAlpha = 1;
    }

    if (!runGame.finished) runnerRaf = requestAnimationFrame(runnerTick);
  }

  // ==================== ACTION GAME 2: FRUIT/DONUT WORD SLICE (60fps Fruit-Ninja Swipe Physics!) ====================
  let sliceRaf = null;
  let sliceGame = null;

  function stopSliceLoop() {
    if (sliceRaf) cancelAnimationFrame(sliceRaf);
    sliceRaf = null;
  }

  function getSliceWordPool() {
    const base = DATA.coloringWords.filter((w) => !["kkoryong", "ttungryong", "gwiryeong", "naryong"].includes(w.id));
    return [...base, ...(DATA.oceanExtraWords || []), ...(DATA.bakeryExtraWords || [])];
  }

  function openSliceGame() {
    showView("viewSlicePlay");
    const pool = getSliceWordPool();
    sliceGame = {
      pool,
      target: pool[Math.floor(Math.random() * pool.length)],
      score: 0,
      goal: 10,
      earnedPaint: 0,
      combo: 0,
      fever: false,
      slicing: false,
      blade: [], // [{ x, y, life }]
      fruits: [],
      halves: [],
      particles: [],
      floats: [],
      spawnTimer: 0.25,
      shake: 0,
      t: 0,
      lastTs: performance.now(),
      finished: false,
    };
    pickNewSliceTarget();
    sliceRaf = requestAnimationFrame(sliceTick);
  }

  function pickNewSliceTarget() {
    if (!sliceGame) return;
    if (sliceGame.score >= 7 && !sliceGame.fever) {
      sliceGame.fever = true;
      playSfx("fanfare", 0.65);
      document.getElementById("sliceTargetLabel").textContent = "🌈 피버 타임!! 뭐든지 쓱쓱 베어요!! (CHÉM TẤT CẢ!)";
      return;
    }
    if (sliceGame.fever) return;
    sliceGame.target = sliceGame.pool[Math.floor(Math.random() * sliceGame.pool.length)];
    document.getElementById("sliceTargetLabel").textContent =
      `${sliceGame.target.emoji} ${sliceGame.target.ko} · ${sliceGame.target.vi} 만 쓱 베어요!`;
    speakWord(sliceGame.target.id);
  }

  function spawnSliceFruit(forceTarget = false) {
    if (!sliceGame) return;
    const isT = forceTarget || sliceGame.fever || Math.random() < 0.48;
    const w = isT ? sliceGame.target : sliceGame.pool[Math.floor(Math.random() * sliceGame.pool.length)];
    const startX = 160 + Math.random() * 640;
    const vx = (480 - startX) * (0.35 + Math.random() * 0.45) + (Math.random() - 0.5) * 90;
    const vy = -(610 + Math.random() * 145);
    sliceGame.fruits.push({
      word: w,
      x: startX,
      y: 500,
      vx,
      vy,
      rot: 0,
      vrot: (Math.random() - 0.5) * 3.2,
      r: 44,
      isTarget: sliceGame.fever || w.id === sliceGame.target.id,
      sliced: false,
    });
  }

  function sliceAtSegment(x1, y1, x2, y2) {
    if (!sliceGame || sliceGame.finished) return;
    for (let i = sliceGame.fruits.length - 1; i >= 0; i--) {
      const f = sliceGame.fruits[i];
      if (f.sliced) continue;
      // Distance from point (f.x, f.y) to segment (x1,y1)-(x2,y2)
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((f.x - x1) * dx + (f.y - y1) * dy) / len2));
      const cx = x1 + t * dx;
      const cy = y1 + t * dy;
      if (Math.hypot(f.x - cx, f.y - cy) <= f.r + 12) {
        f.sliced = true;
        const ok = sliceGame.fever || f.word.id === sliceGame.target.id;
        if (ok) {
          sliceGame.fruits.splice(i, 1);
          sliceGame.score += 1;
          sliceGame.earnedPaint += 1;
          sliceGame.combo += 1;
          sliceGame.shake = 0.7;
          state.paint += 1;
          saveState();
          refreshHUD();
          playSfx("hit", 0.6, 1.05 + Math.min(5, sliceGame.combo) * 0.06);
          playSfx("sparkle", 0.55);
          if (!sliceGame.fever) speakWord(f.word.id);

          // Split into 2 tumbling halves!
          sliceGame.halves.push(
            { emoji: f.word.emoji, x: f.x - 14, y: f.y, vx: f.vx - 110, vy: f.vy - 40, rot: f.rot, vrot: -4.5, life: 1.0, side: -1 },
            { emoji: f.word.emoji, x: f.x + 14, y: f.y, vx: f.vx + 110, vy: f.vy - 40, rot: f.rot, vrot: 4.5, life: 1.0, side: 1 }
          );
          for (let k = 0; k < 18; k++) {
            const ang = (Math.PI * 2 * k) / 18;
            const spd = 90 + Math.random() * 190;
            sliceGame.particles.push({
              x: f.x,
              y: f.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 5 + Math.random() * 6,
              color: ["#FF5C8D", "#FACC15", "#38BDF8", "#4ADE80", "#A855F7"][k % 5],
              life: 0.9,
            });
          }
          sliceGame.floats.push({
            x: f.x,
            y: f.y - 18,
            text: sliceGame.combo >= 2 ? `⚔️ ${sliceGame.combo} COMBO! 🎨+1` : `⚔️ ${f.word.ko}! 🎨+1`,
            life: 1.0,
          });

          document.getElementById("sliceScoreInfo").textContent = `⚔️ ${sliceGame.score} / ${sliceGame.goal}`;
          document.getElementById("slicePaintInfo").textContent = `🎨 +${sliceGame.earnedPaint}`;

          if (sliceGame.score >= sliceGame.goal) {
            sliceGame.finished = true;
            const bonus = 5 + (getAgeTierMeta().bonusPaint || 0);
            state.paint += bonus;
            saveState();
            refreshHUD();
            playSfx("fanfare", 0.78);
            setTimeout(() => speakPraise(false), 480);
            openRewardModal({
              img: "./assets/ttungryong.png",
              title: "⚔️ 쓱쓱 베기 마스터!! 🎉",
              desc: `번개 같은 손놀림으로 단어 ${sliceGame.goal}개를 싹 베었어요!
보너스 마법 물감 🎨 +${bonus}개!`,
              buttons: [
                { label: "⚔️ 한 판 더 베기!", cls: "candy-btn candy-pink", onClick: () => openSliceGame() },
                { label: "🏃‍♂️ 숫자 런 달리기!", cls: "candy-btn candy-green", onClick: () => openRunnerGame() },
                { label: "🗺️ 월드 지도로", cls: "back-btn", onClick: () => showView("viewHome") },
              ],
            });
            return;
          } else if (!sliceGame.fever) {
            pickNewSliceTarget();
          }
        } else {
          // Wrong word tapped: bounce playfully & speak its name so child learns!
          sliceGame.combo = 0;
          f.vy = -260;
          f.sliced = false;
          playSfx("pop", 0.4, 0.85);
          speakWord(f.word.id);
          sliceGame.floats.push({ x: f.x, y: f.y - 16, text: `${f.word.ko}! (${f.word.vi})`, life: 0.95 });
        }
      }
    }
  }

  function sliceTick(ts) {
    if (!sliceGame) return;
    const dt = Math.min(0.05, (ts - sliceGame.lastTs) / 1000);
    sliceGame.lastTs = ts;
    sliceGame.t += dt;

    const canvas = document.getElementById("sliceCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    ctx.save();
    if (sliceGame.shake > 0) {
      sliceGame.shake = Math.max(0, sliceGame.shake - dt * 4);
      ctx.translate((Math.random() - 0.5) * 10 * sliceGame.shake, (Math.random() - 0.5) * 8 * sliceGame.shake);
    }

    // Cozy Dojo / Bakery Stage Background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, sliceGame.fever ? "#FEF08A" : "#FFF1F2");
    bg.addColorStop(0.55, sliceGame.fever ? "#FBCFE8" : "#FFEDD5");
    bg.addColorStop(1, "#FDE68A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle wooden plank lines
    ctx.strokeStyle = "rgba(180, 83, 9, 0.08)";
    ctx.lineWidth = 3;
    for (let y = 55; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Ttungryong cheering at bottom-left!
    const tImg = towerImgs.ttungryong;
    if (tImg && tImg.complete) {
      const tb = Math.sin(sliceGame.t * 5) * 5;
      ctx.drawImage(tImg, 18, H - 118 + tb, 104, 104);
    }

    // Spawn flying fruits/snacks
    sliceGame.spawnTimer -= dt;
    if (sliceGame.spawnTimer <= 0) {
      sliceGame.spawnTimer = sliceGame.fever ? 0.34 : 0.92;
      const hasTarget = sliceGame.fruits.some((f) => f.word.id === sliceGame.target.id);
      spawnSliceFruit(!hasTarget);
      if (sliceGame.fever) spawnSliceFruit(true);
    }

    // Update & Draw Flying Items
    for (let i = sliceGame.fruits.length - 1; i >= 0; i--) {
      const f = sliceGame.fruits[i];
      f.vy += 680 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vrot * dt;
      if (f.y > H + 90) {
        sliceGame.fruits.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      const isMatch = sliceGame.fever || f.word.id === sliceGame.target.id;
      if (isMatch) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.34)";
        ctx.beginPath();
        ctx.arc(0, 0, f.r + 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isMatch ? "#F59E0B" : "#F9A8D4";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = "54px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(f.word.emoji, 0, 3);
      ctx.restore();
    }

    // Update & Draw Sliced Halves
    for (let i = sliceGame.halves.length - 1; i >= 0; i--) {
      const h = sliceGame.halves[i];
      h.vy += 880 * dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.rot += h.vrot * dt;
      h.life -= dt * 1.4;
      if (h.life <= 0) { sliceGame.halves.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, h.life);
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      ctx.beginPath();
      if (h.side < 0) ctx.rect(-40, -40, 40, 80);
      else ctx.rect(0, -40, 40, 80);
      ctx.clip();
      ctx.font = "54px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(h.emoji, 0, 3);
      ctx.restore();
    }

    // Particles & Floats
    for (let i = sliceGame.particles.length - 1; i >= 0; i--) {
      const pt = sliceGame.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt * 1.5;
      if (pt.life <= 0) { sliceGame.particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = sliceGame.floats.length - 1; i >= 0; i--) {
      const fl = sliceGame.floats[i];
      fl.y -= 55 * dt;
      fl.life -= dt * 1.25;
      if (fl.life <= 0) { sliceGame.floats.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.font = "900 24px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.fillStyle = "#BE185D";
      ctx.textAlign = "center";
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.globalAlpha = 1;
    }

    // Luminous Rainbow Swipe Blade Trail!
    for (let i = sliceGame.blade.length - 1; i >= 0; i--) {
      sliceGame.blade[i].life -= dt * 4.5;
      if (sliceGame.blade[i].life <= 0) sliceGame.blade.splice(i, 1);
    }
    if (sliceGame.blade.length >= 2) {
      for (let i = 1; i < sliceGame.blade.length; i++) {
        const p0 = sliceGame.blade[i - 1];
        const p1 = sliceGame.blade[i];
        ctx.strokeStyle = `hsla(${(i * 22 + sliceGame.t * 260) % 360}, 95%, 60%, ${p1.life})`;
        ctx.lineWidth = Math.max(3, 16 * p1.life);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    ctx.restore();
    if (!sliceGame.finished) sliceRaf = requestAnimationFrame(sliceTick);
  }

  // Bind Runner & Slice Input (Touch + Mouse + Keyboard!)
  const runnerCanvasEl = document.getElementById("runnerCanvas");
  if (runnerCanvasEl) {
    runnerCanvasEl.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerRunnerJump(); });
    runnerCanvasEl.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
  }
  window.addEventListener("keydown", (e) => {
    if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && document.getElementById("viewRunnerPlay").classList.contains("active")) {
      e.preventDefault();
      triggerRunnerJump();
    }
  });

  const sliceCanvasEl = document.getElementById("sliceCanvas");
  if (sliceCanvasEl) {
    let lastSx = 0;
    let lastSy = 0;
    function toSliceCoords(e) {
      const rect = sliceCanvasEl.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * sliceCanvasEl.width,
        y: ((e.clientY - rect.top) / rect.height) * sliceCanvasEl.height,
      };
    }
    sliceCanvasEl.addEventListener("pointerdown", (e) => {
      if (!sliceGame) return;
      e.preventDefault();
      sliceGame.slicing = true;
      const pt = toSliceCoords(e);
      lastSx = pt.x;
      lastSy = pt.y;
      sliceGame.blade.push({ x: pt.x, y: pt.y, life: 1.0 });
      sliceAtSegment(pt.x - 4, pt.y - 4, pt.x + 4, pt.y + 4);
      try { sliceCanvasEl.setPointerCapture(e.pointerId); } catch {}
    });
    sliceCanvasEl.addEventListener("pointermove", (e) => {
      if (!sliceGame || !sliceGame.slicing) return;
      e.preventDefault();
      const pt = toSliceCoords(e);
      sliceGame.blade.push({ x: pt.x, y: pt.y, life: 1.0 });
      if (sliceGame.blade.length > 22) sliceGame.blade.shift();
      sliceAtSegment(lastSx, lastSy, pt.x, pt.y);
      lastSx = pt.x;
      lastSy = pt.y;
    });
    const endSlice = () => { if (sliceGame) sliceGame.slicing = false; };
    sliceCanvasEl.addEventListener("pointerup", endSlice);
    sliceCanvasEl.addEventListener("pointercancel", endSlice);
    sliceCanvasEl.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    sliceCanvasEl.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  }

  // ==================== Wire Global Events ====================
  document.getElementById("btnGoHome").onclick = () => showView("viewHome");
  document.getElementById("btnEnterNearby").onclick = () => enterLocation(worldState.nearbyLoc);
  document.getElementById("btnQuitDefense").onclick = () => openDefenseMenu(defenseMenuWorld);
  const defHintBtn = document.getElementById("btnDefenseHint");
  if (defHintBtn) {
    defHintBtn.onclick = () => {
      if (!defGame || !defGame.enemy) return;
      defGame.enemy.scaffoldActive = true;
      defGame.enemy.scaffoldStep = 1;
      defGame.enemy.scaffoldTimer = 0;
      defGame.enemy.hintPulse = 1.0;
      defGame.enemy.x = Math.min(820, defGame.enemy.x + 60);
      playSfx("chime", 0.6, 1.15);
      showToast("💡 꼬룡이 힌트 ON! 하나씩 천천히 세어봐요!");
    };
  }
  const openRunnerBtn = document.getElementById("btnOpenRunner");
  if (openRunnerBtn) openRunnerBtn.onclick = () => { playSfx("boing", 0.55); openRunnerGame(); };
  const jumpBtn = document.getElementById("btnRunnerJump");
  if (jumpBtn) jumpBtn.onclick = triggerRunnerJump;
  const openSliceBtn = document.getElementById("btnOpenSlice");
  if (openSliceBtn) openSliceBtn.onclick = () => { playSfx("sparkle", 0.55); openSliceGame(); };
  const replaySliceBtn = document.getElementById("btnReplaySliceTarget");
  if (replaySliceBtn) replaySliceBtn.onclick = () => { if (sliceGame && sliceGame.target && !sliceGame.fever) speakWord(sliceGame.target.id); };
  const openWorldHubBtn = document.getElementById("btnOpenWorldHub");
  if (openWorldHubBtn) openWorldHubBtn.onclick = () => { playSfx("chime", 0.55, 1.1); openWorldHub(); };
  const closeWorldHubBtn = document.getElementById("btnCloseWorldHub");
  if (closeWorldHubBtn) closeWorldHubBtn.onclick = closeWorldHub;
  const ageTierBtn = document.getElementById("btnAgeTier");
  if (ageTierBtn) {
    ageTierBtn.onclick = () => {
      const order = ["age45", "age56", "age67"];
      state.ageTier = order[(order.indexOf(state.ageTier || "age45") + 1) % order.length];
      saveState();
      refreshHUD();
      playSfx("chime", 0.55, 1.08);
      showToast(`🎯 난이도 변경: ${getAgeTierMeta().label}!`);
    };
  }
  const btnDefW1 = document.getElementById("btnDefTabW1");
  if (btnDefW1) btnDefW1.onclick = () => { playSfx("pop", 0.45); openDefenseMenu("world_1"); };
  const btnDefW2 = document.getElementById("btnDefTabW2");
  if (btnDefW2) btnDefW2.onclick = () => { playSfx("pop", 0.45); openDefenseMenu("world_2"); };
  const btnDefW3 = document.getElementById("btnDefTabW3");
  if (btnDefW3) btnDefW3.onclick = () => { playSfx("pop", 0.45); openDefenseMenu("world_3"); };
  const btnDefW4 = document.getElementById("btnDefTabW4");
  if (btnDefW4) btnDefW4.onclick = () => { playSfx("pop", 0.45); openDefenseMenu("world_4"); };
  const cmpL = document.getElementById("btnCompareLeft");
  if (cmpL) cmpL.onclick = () => onPickCompare("left");
  const cmpR = document.getElementById("btnCompareRight");
  if (cmpR) cmpR.onclick = () => onPickCompare("right");
  const cmpE = document.getElementById("btnCompareEqual");
  if (cmpE) cmpE.onclick = () => onPickCompare("equal");
  const roomDecoBtn = document.getElementById("btnOpenRoomDeco");
  if (roomDecoBtn) roomDecoBtn.onclick = () => { playSfx("door", 0.55); openRoomDeco(); };
  const switchToRoomBtn = document.getElementById("btnSwitchToRoom");
  if (switchToRoomBtn) switchToRoomBtn.onclick = () => { playSfx("pop", 0.5); openRoomDeco(); };
  const switchToMemoryBtn = document.getElementById("btnSwitchToMemory");
  if (switchToMemoryBtn) switchToMemoryBtn.onclick = () => { playSfx("pop", 0.5); openMemoryGame(4); };
  const resetRoomBtn = document.getElementById("btnResetRoomLayout");
  if (resetRoomBtn) resetRoomBtn.onclick = resetRoomLayout;
  const roomWinBtn = document.getElementById("roomWindow");
  if (roomWinBtn) {
    roomWinBtn.onclick = () => {
      const order = ["day", "sunset", "night"];
      state.skyMode = order[(order.indexOf(state.skyMode || "day") + 1) % order.length];
      saveState();
      refreshHUD();
      renderRoomWindow();
      playSfx("chime", 0.55, state.skyMode === "night" ? 0.9 : 1.12);
      setRoomSpeech(
        state.skyMode === "night"
          ? "🌙 창밖에 반짝이는 별밤이 찾아왔어요!"
          : state.skyMode === "sunset"
          ? "🌇 창밖이 따뜻한 노을빛으로 물들었어요!"
          : "☀️ 상쾌한 동화 마을 아침이에요!"
      );
    };
  }
  document.querySelectorAll("[data-roomtab]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.45);
      setRoomTab(btn.getAttribute("data-roomtab"));
    };
  });
  const petRoomBtn = document.getElementById("btnOpenPetRoom");
  if (petRoomBtn) petRoomBtn.onclick = () => { playSfx("pop", 0.5); openPetRoom("kkoryong"); };
  const petStageEl = document.getElementById("petStageArea");
  if (petStageEl) {
    petStageEl.onclick = () => {
      const tw = DATA.towers.find((t) => t.id === currentPetId);
      if (tw && !isTowerUnlocked(tw)) tapMagicEgg();
      else givePetCare(6, 0, "giggle", ["💖", "💕", "✨"], ["간지러워요! 히히! Nhột quá! 💖", "너무 좋아요! Thích quá! ✨", "또 쓰다듬어 주세요! 🦕"]);
    };
  }
  const btnPetPat = document.getElementById("btnPetPat");
  if (btnPetPat) btnPetPat.onclick = () => givePetCare(6, 0, "giggle", ["💖", "💕", "✨"], ["간지러워요! 히히! Nhột quá! 💖", "기분 최고예요! Tuyệt vời! ✨"]);
  const btnPetApple = document.getElementById("btnPetApple");
  if (btnPetApple) btnPetApple.onclick = () => givePetCare(8, 0, "crunch", ["🍎", "😋", "✨"], ["아삭아삭 사과 맛있어요! Quả táo ngon quá! 🍎", "냠냠! 힘이 불끈 나요! 💪"]);
  const btnPetDonut = document.getElementById("btnPetDonut");
  if (btnPetDonut) btnPetDonut.onclick = () => givePetCare(22, 1, "crunch", ["🍩", "💖", "⭐", "🌈"], ["우와! 달콤한 딸기 도넛! Bánh donut ngon tuyệt! 🍩", "최고의 간식이에요! 사랑해요! 💖"]);
  const btnPetBath = document.getElementById("btnPetBath");
  if (btnPetBath) btnPetBath.onclick = () => givePetCare(10, 0, "bubble", ["🫧", "✨", "💧"], ["보글보글 깨끗해졌어요! Sạch bóng rồi! 🫧", "반짝반짝 상쾌해요! ✨"]);
  const btnHatchEgg = document.getElementById("btnHatchEgg");
  if (btnHatchEgg) btnHatchEgg.onclick = tapMagicEgg;
  document.getElementById("btnReplayBubbleWord").onclick = () => {
    if (bubbleGame && bubbleGame.target) speakWord(bubbleGame.target.id);
  };
  document.querySelectorAll("[data-memlevel]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5);
      openMemoryGame(Number(btn.getAttribute("data-memlevel")) || 4, memCurrentTheme, memCurrentMode);
    };
  });
  document.querySelectorAll("[data-memmode]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.12);
      openMemoryGame(memCurrentPairs, memCurrentTheme, btn.getAttribute("data-memmode") || "pairs");
    };
  });
  document.querySelectorAll("[data-memtheme]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.08);
      openMemoryGame(memCurrentPairs, btn.getAttribute("data-memtheme") || "brothers", memCurrentMode);
    };
  });
  const memBannerBtn = document.getElementById("memoryBanner");
  if (memBannerBtn) {
    memBannerBtn.onclick = () => {
      if (memState && memState.mode !== "pairs" && !memState.locked) {
        announceListenTarget(true);
      }
    };
  }
  const btnMemHint = document.getElementById("btnMemHint");
  if (btnMemHint) btnMemHint.onclick = triggerMemoryHint;
  const btnMemRestart = document.getElementById("btnMemRestart");
  if (btnMemRestart) btnMemRestart.onclick = () => { playSfx("pop", 0.5); openMemoryGame(memCurrentPairs, memCurrentTheme, memCurrentMode); };
  const btnMemBackPlay = document.getElementById("btnMemBackPlay");
  if (btnMemBackPlay) btnMemBackPlay.onclick = () => { playSfx("pop", 0.5); showView("viewPlayground"); };

  document.querySelectorAll("#colorCatStrip .color-cat-btn").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.45, 1.1);
      openColorMenu(null, btn.getAttribute("data-colorcat") || "all");
    };
  });

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.onclick = () => {
      const dest = el.getAttribute("data-nav");
      playSfx("pop", 0.45);
      if (dest === "playground") showView("viewPlayground");
      if (dest === "home") showView("viewHome");
      if (dest === "colorMenu") openColorMenu();
    };
  });

  document.getElementById("btnBgmToggle").onclick = () => {
    state.bgmEnabled = !state.bgmEnabled;
    saveState();
    applyBgmVolume();
    refreshHUD();
    playSfx("pop", 0.5);
  };

  document.getElementById("btnLangToggle").onclick = () => {
    const order = ["both", "ko", "vi"];
    state.langMode = order[(order.indexOf(state.langMode) + 1) % order.length];
    saveState();
    refreshHUD();
    playSfx("pop", 0.45);
  };

  document.getElementById("btnSpeakCurrentWord").onclick = () => {
    if (currentWord) speakWord(currentWord.id);
  };

  const btnUndoColor = document.getElementById("btnUndoColor");
  if (btnUndoColor) btnUndoColor.onclick = undoColorStep;

  const refPeekBtn = document.getElementById("colorRefPeek");
  if (refPeekBtn) {
    refPeekBtn.onclick = () => {
      refPeekBtn.classList.toggle("expanded");
      playSfx("pop", 0.45, 1.15);
    };
  }

  document.getElementById("btnResetColor").onclick = () => {
    if (!currentWord) return;
    clearColorFxCanvas();
    const fillEl = document.getElementById("colorProgressFill");
    const txtEl = document.getElementById("colorProgressText");
    if (fillEl) fillEl.style.width = "0%";
    if (txtEl) txtEl.textContent = "🪣 색깔을 골라 안쪽을 톡! 눌러 색칠해요 ✨";
    playSfx("pop", 0.4);
  };

  document.getElementById("btnSaveArt").onclick = saveColoringArtworkPng;

  document.querySelectorAll("[data-ctool]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.48, 1.1);
      setColorTool(btn.getAttribute("data-ctool") || "fill");
    };
  });

  document.querySelectorAll("[data-spell]").forEach((btn) => {
    btn.onclick = () => {
      selectedSpell = btn.getAttribute("data-spell") || "bubble";
      document.querySelectorAll("[data-spell]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-spell") === selectedSpell);
      });
      playSfx("sparkle", 0.5, 1.1);
    };
  });

  const skyBtnEl = document.getElementById("btnSkyToggle");
  if (skyBtnEl) {
    skyBtnEl.onclick = () => {
      const order = ["day", "sunset", "night"];
      state.skyMode = order[(order.indexOf(state.skyMode || "day") + 1) % order.length];
      saveState();
      refreshHUD();
      playSfx("chime", 0.55, state.skyMode === "night" ? 0.9 : 1.12);
    };
  }

  // Parent Gate Events
  document.getElementById("btnParentGate").onclick = openParentGate;
  document.getElementById("btnCloseParent1").onclick = () => document.getElementById("parentModal").classList.remove("open");
  document.getElementById("btnCloseParent2").onclick = () => document.getElementById("parentModal").classList.remove("open");

  document.getElementById("btnVerifyParent").onclick = () => {
    const val = Number(document.getElementById("parentMathInput").value);
    if (val === parentAns) {
      document.getElementById("parentGateChallenge").style.display = "none";
      document.getElementById("parentDashboard").style.display = "block";
      renderParentDashboard();
    } else {
      showToast("정답이 아니에요!");
    }
  };

  document.querySelectorAll("[data-setlang]").forEach((btn) => {
    btn.onclick = () => {
      state.langMode = btn.getAttribute("data-setlang");
      saveState();
      refreshHUD();
      showToast("언어 모드가 변경되었습니다!");
    };
  });

  document.getElementById("btnGiveParentPaint").onclick = () => {
    state.paint += 10;
    saveState();
    refreshHUD();
    showToast("🎨 마법 물감 +10 선물 완료!");
  };

  document.getElementById("btnResetAllProgress").onclick = () => {
    if (!confirm("모든 학습 기록과 색칠을 초기화할까요?")) return;
    state = defaultState();
    saveState();
    refreshHUD();
    renderParentDashboard();
    showToast("초기화되었습니다!");
  };

  // ==================== 100% FULL-SCREEN LIVING CHARACTER PLAYGROUND (v15) ====================
  // Real 2nd-Order Spring Physics + 24-Strip Live2D Spine Mesh Deformation + Autonomous Roaming + 4-Brother Personalities!
  const TOY_ACCESSORIES = [
    { id: "tiara",  icon: "👑", img: "./assets/prop_tiara_3d.png", label: "왕관",       labelVi: "Vương miện" },
    { id: "wand",   icon: "🪄", img: "./assets/prop_wand_3d.png",  label: "마법봉",     labelVi: "Đũa phép" },
    { id: "bow",    icon: "🎀", label: "리본",       labelVi: "Nơ xinh" },
    { id: "shades", icon: "🕶️", label: "선글라스",   labelVi: "Kính mát" },
    { id: "aura",   icon: "🌈", label: "무지개오라", labelVi: "Cầu vồng" },
  ];

  const TOY_SNACKS = [
    { id: "donut",    icon: "🍩", label: "도넛",       labelVi: "Donut",    react: "yummy" },
    { id: "cake",     icon: "🍰", label: "케이크",     labelVi: "Bánh kem", react: "yummy" },
    { id: "icecream", icon: "🍦", label: "아이스크림", labelVi: "Kem",      react: "cold"  },
    { id: "milk",     icon: "🥛", label: "우유",       labelVi: "Sữa",      react: "milk"  },
    { id: "chili",    icon: "🌶️", label: "매운고추🔥", labelVi: "Ớt cay🔥", react: "spicy" },
    { id: "fart",     icon: "💨", label: "배 간지럼",  labelVi: "Cù bụng",  react: "fart"  },
  ];

  const TOY_CARE_TOOLS = [
    { id: "bubbles", icon: "🫧", label: "비눗방울", labelVi: "Bong bóng", mode: "tap"  },
    { id: "brush",   icon: "🪥", label: "칫솔",     labelVi: "Đánh răng", mode: "drag" },
    { id: "soap",    icon: "🧼", label: "비누",     labelVi: "Xà phòng",  mode: "drag" },
    { id: "shower",  icon: "🚿", label: "샤워",     labelVi: "Tắm sen",   mode: "drag" },
    { id: "comb",    icon: "🪮", label: "빗질",     labelVi: "Chải tóc",  mode: "drag" },
    { id: "book",    icon: "📖", label: "그림책",   labelVi: "Đọc sách",  mode: "drag" },
  ];

  // Official 4-Brother Lore Lines (Rule 16 — 100% authentic personalities!)
  const CHAR_LORE_LINES = {
    gwiryeong: {
      aura: "rgba(244, 114, 182, 0.24)",
      yummy: "어머~ 예쁜 귀룡이 입맛에 딱이야! 윙크! 😉🍰💖",
      milk: "우유 마시고 더 예뻐질래! 거울 어디 있지? 🪞🥛✨",
      spicy: "어머나!! 너무 매워! 귀룡이 입술 빨개졌어!! 🔥🌶️",
      cold: "으으~ 차가워! 그래도 귀룡이는 예쁘게 먹지! ❄️🍦",
      brush: "치카치카~ 반짝반짝 예쁜 이빨! 거울 보고 윙크! 😁🪞✨",
      soap: "보글보글 향기로운 비누 거품! 공주 목욕 시간! 🧼🫧💖",
      shower: "시원해~ 반짝반짝 윤기 나는 귀룡이 완성! 🚿✨",
      comb: "어머~ 거울아 거울아, 귀룡이가 제일 예쁘지? 윙크! 😉🪮💖",
      book: "예쁜 공주님 그림책이다! 나랑 똑같아~ 📖✨",
    },
    kkoryong: {
      aura: "rgba(56, 189, 248, 0.24)",
      yummy: "하하하! 우와 진짜 맛있어! 한 입 더 줘~ 😆🍩💚",
      milk: "꿀꺽꿀꺽! 힘 불끈! 이제 장난치러 뛰어갈까? 🥛😆",
      spicy: "으악!! 하하 입에서 불 나온다!! 파이어!! 🔥🌶️😆",
      cold: "브르르!! 하하하 너무 차가워서 춤이 절로 나와! ❄️🍦",
      brush: "치카치카 쓱싹쓱싹! 하하하 간지러워~ 😁🪥💚",
      soap: "보글보글 거품 장난! 거품 수염 생겼다 하하하! 🧼🫧😆",
      shower: "우와 시원해!! 물장난 최고야!! 🚿💦💚",
      comb: "하하 간지러워! 꼬룡이 멋쟁이 됐다! 🪮😆✨",
      book: "우와 신나는 모험 그림책이다! 같이 읽자!! 📖💚",
    },
    ttungryong: {
      aura: "rgba(251, 146, 60, 0.24)",
      yummy: "우물우물~ 최고야!! 도넛도 케이크도 초콜릿도 다 좋아! 🍩🍰🩷",
      milk: "우물우물 꿀꺽! 우유랑 도넛 같이 먹으면 더 맛있어! 🥛🍩🩷",
      spicy: "우물... 악!! 매워 매워! 달콤한 도넛 빨리 줘요!! 🔥🌶️🍩",
      cold: "우물우물~ 차가워도 맛있어! 아이스크림 한 개 더!! 🍦🩷",
      brush: "치카치카! 이제 이 닦았으니까 또 간식 먹어도 되지? 😁🍩",
      soap: "보글보글~ 거품이 솜사탕 같아! 먹으면 안 되지? 🧼🫧🩷",
      shower: "시원하다~ 목욕 끝! 이제 간식 먹으러 가자! 🚿✨🍩",
      comb: "우물우물~ 빗질 시원해! 고마워요~ 🪮🩷",
      book: "우와! 여기 맛있는 도넛이랑 케이크 그림이 가득해! 📖🍩",
    },
    naryong: {
      aura: "rgba(167, 139, 250, 0.26)",
      yummy: "으음... 천천히~ 우물... 졸려도 맛있게 다 먹을 거야... 💤🍰💛",
      milk: "따뜻한 우유... 꿀꺽... 더 포근하고 졸려져요... 🥛💤💛",
      spicy: "흐암... 앗!! 매워!! 잠이 번쩍 깼어요!! 🔥🌶️😳",
      cold: "으으... 추워서 눈이 반짝... ❄️🍦💛",
      brush: "느릿느릿... 치카치카... 졸려도 이빨은 꼭 닦아야지... 🪥💤💛",
      soap: "보글보글... 따뜻한 거품 목욕... 너무 포근해... 🧼🫧💤",
      shower: "시원한 물방울... 개운해요... 흐암~ 🚿✨💛",
      comb: "살살 빗어주니까... 스르르 잠이 와요... 🪮💤💛",
      book: "꾸벅꾸벅... 졸리지만 끝까지 성실하게 읽어야지... 📖💤💛",
    },
  };

  const CHAR_LORE_LINES_VI = {
    gwiryeong: {
      yummy: "Ôi~ Hợp khẩu vị Gwiryeong xinh đẹp quá! Nháy mắt nè! 😉🍰💖",
      milk: "Uống sữa để xinh đẹp hơn nào! Gương đâu rồi ta? 🪞🥛✨",
      spicy: "Ối trời ơi!! Cay quá đi! Đỏ cả môi Gwiryeong rồi!! 🔥🌶️",
      cold: "Ui da~ Lạnh quá! Nhưng Gwiryeong vẫn ăn thật xinh nhé! ❄️🍦",
      brush: "Chải răng sạch bóng lấp lánh! Soi gương nháy mắt nè! 😁🪞✨",
      soap: "Bọt xà phòng thơm quá! Giờ tắm công chúa đến rồi! 🧼🫧💖",
      shower: "Mát quá đi~ Gwiryeong bóng mượt xinh đẹp hoàn hảo! 🚿✨",
      comb: "Gương kia ngự ở trên tường, Gwiryeong xinh nhất phải không? 😉🪮💖",
      book: "Truyện công chúa xinh đẹp nè! Giống mình ghê~ 📖✨",
    },
    kkoryong: {
      yummy: "Ha ha ha! Ngon tuyệt cú mèo! Cho thêm miếng nữa đi~ 😆🍩💚",
      milk: "Ừng ực! Khỏe re rồi! Giờ đi bày trò nghịch ngợm thôi nào? 🥛😆",
      spicy: "Á á!! Ha ha phun ra lửa luôn rồi nè!! Lửa!! 🔥🌶️😆",
      cold: "Brrr!! Ha ha ha lạnh quá tự nhiên muốn nhảy múa luôn! ❄️🍦",
      brush: "Đánh răng xèo xèo! Ha ha ha buồn cười quá đi~ 😁🪥💚",
      soap: "Nghịch bọt xà phòng! Mọc râu bọt rồi nè ha ha ha! 🧼🫧😆",
      shower: "Woa mát quá!! Nghịch nước là vui nhất luôn!! 🚿💦💚",
      comb: "Ha ha nhột quá! Kkoryong đẹp trai quá trời luôn! 🪮😆✨",
      book: "Woa truyện phiêu lưu hấp dẫn quá! Đọc cùng nhau đi!! 📖💚",
    },
    ttungryong: {
      yummy: "Nhai nhai~ Tuyệt đỉnh!! Donut, bánh kem, sô-cô-la đều thích hết! 🍩🍰🩷",
      milk: "Nhai nhai ừng ực! Uống sữa ăn kèm donut càng ngon hơn! 🥛🍩🩷",
      spicy: "Nhai... Á!! Cay quá cay quá! Cho mình donut ngọt mau lên!! 🔥🌶️🍩",
      cold: "Nhai nhai~ Lạnh mà vẫn ngon! Cho thêm một cây kem nữa!! 🍦🩷",
      brush: "Đánh răng xong rồi! Giờ ăn thêm bánh nữa được không? 😁🍩",
      soap: "Bong bóng~ Bọt trông giống kẹo bông quá! Không ăn được nhỉ? 🧼🫧🩷",
      shower: "Mát quá~ Tắm xong rồi! Giờ đi ăn bánh thôi nào! 🚿✨🍩",
      comb: "Nhai nhai~ Chải tóc đã quá! Cảm ơn bé nha~ 🪮🩷",
      book: "Woa! Trong sách có bao nhiêu hình bánh donut với bánh kem ngon quá! 📖🍩",
    },
    naryong: {
      yummy: "Ừm... Từ từ thôi~ Nhai... Buồn ngủ nhưng vẫn ăn ngon hết nhé... 💤🍰💛",
      milk: "Sữa ấm quá... Ừng ực... Thấy ấm áp và buồn ngủ thêm rồi... 🥛💤💛",
      spicy: "Ngáp... Á!! Cay quá!! Tỉnh cả ngủ luôn rồi!! 🔥🌶️😳",
      cold: "Ui... Lạnh làm mắt mở to lấp lánh... ❄️🍦💛",
      brush: "Chậm rãi... Đánh răng... Buồn ngủ vẫn phải đánh răng thật kỹ... 🪥💤💛",
      soap: "Bong bóng... Tắm bọt ấm áp... Dễ chịu quá đi... 🧼🫧💤",
      shower: "Nước mát quá... Sảng khoái thật... Ngáp~ 🚿✨💛",
      comb: "Chải nhẹ nhàng quá... Lim dim buồn ngủ mất rồi... 🪮💤💛",
      book: "Gật gù... Buồn ngủ nhưng mình sẽ đọc chăm chỉ đến trang cuối... 📖💤💛",
    },
  };

  let toyCareCount = 0;
  let toySoapLevel = 0;

  function recordToyCareAction(fx, fy) {
    toyCareCount += 1;
    if (toyCareCount >= 5) {
      toyCareCount = 0;
      state.paint += 3;
      saveState();
      refreshHUD();
      playSfx("fanfare", 0.65, 1.1);
      spawnToyParticles(fx, fy - 40, "heart", 36);
      spawnToyParticles(fx, fy - 60, "star", 28);
      const isVi = state.langMode === "vi";
      toy.floats.push({ x: fx, y: fy - 125, text: isVi ? "💖 Chăm sóc tuyệt vời! 🎨 +3!" : "💖 최고의 돌봄이! 🎨 +3!", life: 2.0 });
      showToast(isVi ? "💖 Bé chăm sóc thật giỏi! Tặng 🎨 +3 màu phép!" : "💖 정성껏 돌봐줘서 마법 물감 🎨 +3개 선물!");
    }
  }

  const CHAR_MOTION_PROFILE = {
    gwiryeong: { breathRate: 2.55, breathAmp: 1.0,  walkSpeed: 0.48, hopPower: 1.55, sigName: "idol_twirl",  greeting: "안녕! 예쁜 귀룡이랑 반짝반짝 놀자! 💖✨", greetingVi: "Chào bé! Cùng Gwiryeong xinh đẹp chơi nhé! 💖✨" },
    kkoryong:  { breathRate: 3.15, breathAmp: 1.15, walkSpeed: 0.62, hopPower: 1.72, sigName: "playful_hop", greeting: "야호! 꼬룡이랑 신나게 뛰어놀자! 💚😆", greetingVi: "Yay! Cùng Kkoryong tinh nghịch nhảy chơi nhé! 💚😆" },
    ttungryong:{ breathRate: 2.35, breathAmp: 1.25, walkSpeed: 0.42, hopPower: 1.45, sigName: "happy_chew",  greeting: "우물우물~ 뚱룡이한테 맛있는 간식 줘요! 🍩🩷", greetingVi: "Ngon quá~ Cho Ttungryong ăn bánh donut nhé! 🍩🩷" },
    naryong:   { breathRate: 1.65, breathAmp: 0.92, walkSpeed: 0.30, hopPower: 1.32, sigName: "sleepy_nod",  greeting: "흐암~ 나룡이랑 포근하게 놀아요... 💤💛", greetingVi: "Ngáp~ Cùng Naryong chơi nhẹ nhàng nhé... 💤💛" },
  };

  // Pixel-exact normalized (0..1) anatomical rig coordinates measured directly from each sprite PNG!
  const CHAR_RIGS = {
    gwiryeong: {
      spriteScale: 1.0,
      tiaraX: 0.495, tiaraY: 0.132, tiaraScale: 0.34, tiaraRot: -0.04,
      eyeX: 0.462,   eyeY: 0.280,   eyeSpan: 0.188,   eyeRot: 0.04,
      bowX: 0.335,   bowY: 0.185,   bowRot: -0.42,
      handX: 0.365,  handY: 0.625,  wandFlip: -1,     wandRot: -0.24, wandScale: 0.42,
      cheekX: 0.462, cheekY: 0.360, cheekSpan: 0.17,
    },
    kkoryong: {
      spriteScale: 1.0,
      tiaraX: 0.495, tiaraY: 0.136, tiaraScale: 0.33, tiaraRot: 0.0,
      eyeX: 0.492,   eyeY: 0.276,   eyeSpan: 0.188,   eyeRot: 0.0,
      bowX: 0.635,   bowY: 0.185,   bowRot: 0.42,
      handX: 0.595,  handY: 0.628,  wandFlip: 1,      wandRot: 0.24,  wandScale: 0.42,
      cheekX: 0.492, cheekY: 0.350, cheekSpan: 0.17,
    },
    ttungryong: {
      spriteScale: 1.0,
      tiaraX: 0.490, tiaraY: 0.102, tiaraScale: 0.35, tiaraRot: 0.0,
      eyeX: 0.485,   eyeY: 0.250,   eyeSpan: 0.205,   eyeRot: 0.03,
      bowX: 0.648,   bowY: 0.158,   bowRot: 0.42,
      handX: 0.725,  handY: 0.545,  wandFlip: 1,      wandRot: 0.18,  wandScale: 0.42,
      cheekX: 0.485, cheekY: 0.330, cheekSpan: 0.18,
    },
    naryong: {
      spriteScale: 1.0,
      tiaraX: 0.515, tiaraY: 0.098, tiaraScale: 0.33, tiaraRot: 0.06,
      eyeX: 0.452,   eyeY: 0.342,   eyeSpan: 0.178,   eyeRot: 0.06,
      bowX: 0.675,   bowY: 0.182,   bowRot: 0.42,
      handX: 0.660,  handY: 0.680,  wandFlip: 1,      wandRot: 0.20,  wandScale: 0.42,
      cheekX: 0.452, cheekY: 0.405, cheekSpan: 0.16,
    },
    kkoryong_run1: {
      spriteScale: 0.86,
      tiaraX: 0.675, tiaraY: 0.060, tiaraScale: 0.38, tiaraRot: 0.06,
      eyeX: 0.745,   eyeY: 0.240,   eyeSpan: 0.215,   eyeRot: 0.04,
      bowX: 0.530,   bowY: 0.115,   bowRot: -0.32,
      handX: 0.735,  handY: 0.585,  wandFlip: 1,      wandRot: 0.18,  wandScale: 0.44,
      cheekX: 0.745, cheekY: 0.330, cheekSpan: 0.19,
    },
    kkoryong_run2: {
      spriteScale: 0.86,
      tiaraX: 0.685, tiaraY: 0.060, tiaraScale: 0.38, tiaraRot: 0.06,
      eyeX: 0.755,   eyeY: 0.240,   eyeSpan: 0.215,   eyeRot: 0.04,
      bowX: 0.535,   bowY: 0.115,   bowRot: -0.32,
      handX: 0.875,  handY: 0.515,  wandFlip: 1,      wandRot: 0.16,  wandScale: 0.44,
      cheekX: 0.755, cheekY: 0.330, cheekSpan: 0.19,
    },
    kkoryong_jump: {
      spriteScale: 0.86,
      tiaraX: 0.575, tiaraY: 0.060, tiaraScale: 0.38, tiaraRot: 0.02,
      eyeX: 0.640,   eyeY: 0.220,   eyeSpan: 0.215,   eyeRot: 0.02,
      bowX: 0.435,   bowY: 0.110,   bowRot: -0.34,
      handX: 0.845,  handY: 0.395,  wandFlip: 1,      wandRot: 0.22,  wandScale: 0.44,
      cheekX: 0.640, cheekY: 0.310, cheekSpan: 0.19,
    },
  };

  const toyBgLand = new Image(); toyBgLand.src = "./assets/bg_magic_stage.jpg";
  const toyBgPort = new Image(); toyBgPort.src = "./assets/bg_magic_stage_portrait.jpg";
  const toyEggImg = new Image(); toyEggImg.src = "./assets/sprite_heart_egg.png";
  const propTiaraImg = new Image(); propTiaraImg.src = "./assets/prop_tiara_3d.png";
  const propWandImg  = new Image(); propWandImg.src  = "./assets/prop_wand_3d.png";

  const toyCharImgs = {};
  ["gwiryeong", "kkoryong", "ttungryong", "naryong"].forEach((cid) => {
    const im = new Image();
    im.src = `./assets/${cid}.png?v=19`;
    toyCharImgs[cid] = im;
  });
  const toyKkRun1 = new Image(); toyKkRun1.src = "./assets/kkoryong_run1.png";
  const toyKkRun2 = new Image(); toyKkRun2.src = "./assets/kkoryong_run2.png";
  const toyKkJump = new Image(); toyKkJump.src = "./assets/kkoryong_jump.png";

  function makeSpring(v = 0) {
    return { v, vel: 0 };
  }

  function stepSpring(sp, target, dt, stiffness = 190, damping = 16) {
    const a = (target - sp.v) * stiffness - sp.vel * damping;
    sp.vel += a * dt;
    sp.v += sp.vel * dt;
    return sp.v;
  }

  let toyRaf = null;
  let toyLastTs = 0;
  let toySpeechTimer = null;
  const toy = {
    charId: "gwiryeong",
    mode: "magic",
    // Clean original dragon by default (NO butterfly wings!); child taps accessories to dress up!
    equipped: new Set(),
    t: 0,
    W: 960,
    H: 540,
    reactType: null,
    reactTimer: 0,
    reactDuration: 0,
    flashAlpha: 0,
    ringRadius: 0,
    ringAlpha: 0,
    bellyTaps: 0,
    eggActive: false,
    eggTaps: 0,
    eggWobble: 0,
    danceOn: false,
    danceBeatIdx: -1,
    popNoteIdx: 0,
    particles: [],
    bubbles: [],
    floats: [],
    groundRings: [],
    flyingFood: null,
    // Living Character Physics & Autonomous AI State
    anim: {
      x: 0,
      targetX: 0,
      jumpY: 0,
      jumpVy: 0,
      onGround: true,
      crouchTimer: 0,
      pendingJumpPower: 0,
      sx: makeSpring(1),
      sy: makeSpring(1),
      bend: makeSpring(0),
      headLag: makeSpring(0),
      tilt: makeSpring(0),
      facing: makeSpring(1),
      targetFacing: 1,
      jelly: 0,
      spinTimer: 0,
      spinDur: 0.65,
      blush: 0,
      chewAmp: 0,
      nodDepth: 0,
      stepPhase: 0,
      stepDustSign: 1,
      aiState: "idle", // "idle" | "walk" | "signature"
      aiTimer: 2.0,
      sigTimer: 0,
      sigKind: "",
      sigSubFlag: false,
      lookOffset: 0,
      lookTimer: 1.5,
      pointerActive: false,
      pointerX: 0,
      pointerY: 0,
      petActive: false,
      petCooldown: 0,
      petVoiceCooldown: 0,
      lastPetX: 0,
      lastPetY: 0,
      wandX: makeSpring(0),
      wandY: makeSpring(0),
      wandInit: false,
      // Last rendered character anchor for accurate hitboxes & effects
      lastCenterX: 480,
      lastCenterY: 300,
      lastFootX: 480,
      lastFootY: 420,
      lastHeadX: 480,
      lastHeadY: 200,
    },
  };

  function getToyLayout() {
    const W = toy.W || window.innerWidth || 960;
    const H = toy.H || window.innerHeight || 540;
    const isPortrait = H > W;
    const cx = W * 0.5;
    // Align character cleanly onto the glowing golden heart stone stage pedestal!
    const cy = isPortrait ? H * 0.62 : H * 0.58;
    const charSize = isPortrait ? Math.min(W * 0.64, H * 0.35) : Math.min(W * 0.30, H * 0.44);
    const groundY = cy + charSize * 0.50;
    const shadowY = groundY - charSize * 0.085;
    const roamLimit = isPortrait ? Math.min(W * 0.21, 90) : Math.min(W * 0.19, 190);
    return { W, H, isPortrait, cx, cy, charSize, groundY, shadowY, roamLimit };
  }

  function resizeToyCanvas() {
    const cv = document.getElementById("toyStageCanvas");
    if (!cv) return;
    const w = Math.max(320, window.innerWidth || 960);
    const h = Math.max(320, window.innerHeight || 540);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    toy.W = w;
    toy.H = h;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setToySpeech(text, persist = false) {
    const el = document.getElementById("toySpeechBubble");
    if (!el) return;
    el.textContent = text;
    el.classList.remove("faded");
    clearTimeout(toySpeechTimer);
    if (!persist) {
      toySpeechTimer = setTimeout(() => {
        el.classList.add("faded");
      }, 3600);
    }
  }

  function drawCoverImage(ctx, img, W, H) {
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const ir = img.naturalWidth / img.naturalHeight;
    const sr = W / H;
    let dw, dh, dx, dy;
    if (sr > ir) {
      dw = W;
      dh = W / ir;
      dx = 0;
      dy = (H - dh) * 0.52;
    } else {
      dh = H;
      dw = H * ir;
      dx = (W - dw) * 0.5;
      dy = 0;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  }

  function spawnToyParticles(x, y, kind = "heart", count = 18) {
    const cols = ["#FF4D94", "#FACC15", "#38BDF8", "#A855F7", "#4ADE80", "#FB7185", "#FFFFFF"];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = kind === "dust" ? 30 + Math.random() * 65 : 85 + Math.random() * 270;
      toy.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: kind === "dust" ? -(18 + Math.random() * 42) : Math.sin(ang) * spd - (kind === "fire" ? 45 : 115),
        size: kind === "dust" ? 7 + Math.random() * 8 : 10 + Math.random() * 14,
        color: kind === "fire"
          ? ["#EF4444", "#F97316", "#FACC15", "#FEF08A"][Math.floor(Math.random() * 4)]
          : kind === "ice"
          ? ["#38BDF8", "#BAE6FD", "#E0F2FE", "#FFFFFF"][Math.floor(Math.random() * 4)]
          : kind === "fart"
          ? ["#4ADE80", "#FACC15", "#F472B6", "#C084FC"][Math.floor(Math.random() * 4)]
          : kind === "dust"
          ? ["#FEF08A", "#FBCFE8", "#FFFFFF"][Math.floor(Math.random() * 3)]
          : cols[Math.floor(Math.random() * cols.length)],
        kind,
        life: kind === "dust" ? 0.42 + Math.random() * 0.25 : 0.75 + Math.random() * 0.65,
      });
    }
  }

  function spawnGroundRing(x, y, color = "rgba(253, 224, 71, 0.85)", maxR = 110) {
    toy.groundRings.push({ x, y, r: 16, maxR, alpha: 0.9, color });
  }

  function queueCharJump(powerMult = 1.0, withCrouch = true) {
    const A = toy.anim;
    const { charSize } = getToyLayout();
    const prof = CHAR_MOTION_PROFILE[toy.charId] || CHAR_MOTION_PROFILE.gwiryeong;
    const pwr = charSize * prof.hopPower * powerMult;
    if (withCrouch && A.onGround) {
      A.crouchTimer = 0.085;
      A.pendingJumpPower = pwr;
      A.sy.vel -= 3.2;
      A.sx.vel += 2.6;
    } else {
      A.jumpVy = -pwr;
      A.onGround = false;
      A.sy.v = 1.18;
      A.sx.v = 0.86;
      A.jelly = Math.min(1.0, A.jelly + 0.45);
      spawnToyParticles(A.lastFootX, A.lastFootY, "dust", 7);
    }
  }

  function triggerCharSpin(dur = 0.62) {
    toy.anim.spinDur = dur;
    toy.anim.spinTimer = dur;
  }

  function spawnToyBubbles(count = 15) {
    const { W, H } = getToyLayout();
    for (let i = 0; i < count; i++) {
      toy.bubbles.push({
        x: 45 + Math.random() * (W - 90),
        y: H + 20 + Math.random() * 160,
        r: 26 + Math.random() * 24,
        vy: -(52 + Math.random() * 58),
        wobblePhase: Math.random() * Math.PI * 2,
        hue: Math.floor(Math.random() * 360),
      });
    }
  }

  function triggerToyTransformFx(msg) {
    const isVi = state.langMode === "vi";
    const finalMsg = msg || (isVi ? "Ta-da! Biến hình phép thuật lấp lánh! 💖✨" : "짜잔! 반짝반짝 마법 변신! 💖✨");
    const A = toy.anim;
    const fx = A.lastCenterX;
    const fy = A.lastCenterY;
    toy.reactType = "transform";
    toy.reactTimer = 1.55;
    toy.reactDuration = 1.55;
    toy.flashAlpha = 0.78;
    toy.ringRadius = 32;
    toy.ringAlpha = 1.0;
    queueCharJump(1.12, false);
    triggerCharSpin(0.68);
    A.jelly = 1.0;
    A.blush = 1.0;
    spawnGroundRing(A.lastFootX, A.lastFootY, "rgba(244, 114, 182, 0.9)", 140);
    spawnToyParticles(fx, fy, "heart", 38);
    spawnToyParticles(fx, fy, "star", 26);
    playSfx("fanfare", 0.62, 1.08);
    playSfx("sparkle", 0.72, 1.15);
    speakReact("react_transform");
    setToySpeech(finalMsg);
  }

  function triggerToySnack(snack) {
    ensureBgmPlaying();
    const isVi = state.langMode === "vi";
    const { H } = getToyLayout();
    const A = toy.anim;
    const fx = A.lastCenterX;
    const fy = A.lastCenterY;
    toy.eggActive = false;
    // Eager anticipation lean as snack arcs toward mouth!
    A.sx.v = 1.10;
    A.sy.v = 0.92;
    toy.flyingFood = { icon: snack.icon, x: fx, y: H - 90, tx: fx, ty: fy - 18, p: 0, react: snack.react };
    const loreMap = isVi ? CHAR_LORE_LINES_VI : CHAR_LORE_LINES;
    const lore = loreMap[toy.charId] || loreMap.gwiryeong;
    if (snack.react === "spicy") {
      toy.reactType = "spicy";
      toy.reactTimer = 2.6;
      toy.reactDuration = 2.6;
      queueCharJump(1.25, false);
      A.jelly = 1.0;
      playSfx("hit", 0.65, 1.15);
      speakReact("react_spicy");
      setToySpeech(lore.spicy);
      toy.floats.push({ x: fx, y: fy - 110, text: isVi ? "🔥🔥 Cay quá!! 🔥🔥" : "🔥🔥 매워!! 🔥🔥", life: 1.5 });
    } else if (snack.react === "cold") {
      toy.reactType = "cold";
      toy.reactTimer = 2.6;
      toy.reactDuration = 2.6;
      A.sy.v = 0.85;
      A.sx.v = 1.12;
      playSfx("chime", 0.65, 1.25);
      spawnToyParticles(fx, fy - 30, "ice", 34);
      speakReact("react_cold");
      setToySpeech(lore.cold);
      toy.floats.push({ x: fx, y: fy - 110, text: isVi ? "❄️ Lạnh quá!! ❄️" : "❄️ 덜덜 추워!! ❄️", life: 1.5 });
      recordToyCareAction(fx, fy);
    } else if (snack.react === "fart") {
      toy.reactType = "fart";
      toy.reactTimer = 2.2;
      toy.reactDuration = 2.2;
      queueCharJump(0.92, false);
      A.blush = 1.0;
      A.jelly = 0.95;
      playSfx("boing", 0.75, 0.72);
      spawnToyParticles(fx + 42, fy + 38, "fart", 30);
      speakReact("react_fart");
      setToySpeech(isVi ? "Ôi! Xì hơi rồi~! Ngại quá đi! 💨🙈" : "어머! 방귀 뽕~! 부끄러워요! 💨🙈");
      toy.floats.push({ x: fx + 44, y: fy - 30, text: isVi ? "💨 Bủm~!! 🌈" : "💨 뽕~!! 🌈", life: 1.4 });
    } else if (snack.react === "milk") {
      toy.reactType = "yummy";
      toy.reactTimer = 2.2;
      toy.reactDuration = 2.2;
      A.blush = 1.0;
      A.chewAmp = 0.85;
      A.jelly = 0.75;
      playSfx("bubble", 0.6, 1.18);
      setTimeout(() => playSfx("sparkle", 0.65, 1.15), 350);
      spawnToyParticles(fx, fy - 24, "heart", 28);
      speakWord("milk");
      setToySpeech(lore.milk);
      toy.floats.push({ x: fx, y: fy - 110, text: isVi ? "🥛 Ừng ực ngon! 💖" : "🥛 꿀꺽꿀꺽! 💖", life: 1.4 });
      recordToyCareAction(fx, fy);
    } else {
      toy.reactType = "yummy";
      toy.reactTimer = 2.4;
      toy.reactDuration = 2.4;
      A.blush = 1.0;
      A.chewAmp = toy.charId === "ttungryong" ? 1.35 : 1.0;
      A.jelly = 0.85;
      playSfx("crunch", 0.72, 1.05);
      setTimeout(() => {
        playSfx("sparkle", 0.65, 1.12);
        if (toy.reactType === "yummy") queueCharJump(0.85, false);
      }, 420);
      spawnToyParticles(fx, fy - 20, "heart", toy.charId === "ttungryong" ? 50 : 32);
      speakReact("react_yummy");
      setToySpeech(lore.yummy);
      toy.floats.push({
        x: fx,
        y: fy - 110,
        text: isVi
          ? (toy.charId === "ttungryong" ? "🍩 Nhai ngon tuyệt!! 💖" : "😍 Ngon quá! 💖")
          : (toy.charId === "ttungryong" ? "🍩 우물우물 최고!! 💖" : "😍 맛있어! 💖"),
        life: 1.5,
      });
      recordToyCareAction(fx, fy);
    }
  }

  function spawnSurpriseHeartEgg() {
    ensureBgmPlaying();
    const isVi = state.langMode === "vi";
    toy.eggActive = true;
    toy.eggTaps = 0;
    toy.eggWobble = 0.85;
    playSfx("sparkle", 0.68, 1.1);
    setToySpeech(isVi ? "Chạm 3 lần vào trứng tim để mở quà nhé! 🥚💖" : "하트 알을 3번 톡! 톡! 톡! 두드려 봐요! 🥚💖", true);
  }

  function tapSurpriseHeartEgg() {
    if (!toy.eggActive) return;
    const isVi = state.langMode === "vi";
    const { cx, cy } = getToyLayout();
    toy.eggTaps += 1;
    toy.eggWobble = 1.0;
    if (toy.eggTaps < 3) {
      playSfx("pop", 0.72, 0.95 + toy.eggTaps * 0.16);
      playSfx("chime", 0.55, 1.0 + toy.eggTaps * 0.14);
      spawnToyParticles(cx, cy, "star", 18);
      setToySpeech(
        isVi
          ? (toy.eggTaps === 1 ? "Nứt rồi nè! Chạm thêm 2 lần nữa! ✨" : "Ánh sáng tỏa ra rồi! Chạm lần cuối nào!! 💥")
          : (toy.eggTaps === 1 ? "금이 갔어요! 두 번 더 톡! ✨" : "우와 빛이 나와요! 마지막 한 번 톡!! 💥"),
        true
      );
    } else {
      toy.eggActive = false;
      toy.flashAlpha = 0.92;
      toy.ringRadius = 35;
      toy.ringAlpha = 1.0;
      spawnToyParticles(cx, cy, "heart", 50);
      spawnToyParticles(cx, cy, "star", 42);
      playSfx("fanfare", 0.76, 1.06);
      speakReact("react_egg");

      const unequipped = TOY_ACCESSORIES.filter((a) => !toy.equipped.has(a.id));
      const pool = unequipped.length ? unequipped : TOY_ACCESSORIES;
      const prize = pool[Math.floor(Math.random() * pool.length)];
      const prizeLbl = isVi ? (prize.labelVi || prize.label) : prize.label;
      toy.equipped.add(prize.id);
      state.paint += 2;
      saveState();
      refreshHUD();
      toy.anim.x = 0;
      toy.anim.targetX = 0;
      queueCharJump(1.3, false);
      triggerCharSpin(0.75);
      toy.reactType = "transform";
      toy.reactTimer = 2.0;
      toy.reactDuration = 2.0;
      toy.floats.push({ x: cx, y: cy - 115, text: `🎉 ${prize.icon} ${prizeLbl} + 🎨2!`, life: 1.9 });
      setToySpeech(isVi ? `Woa!! Trúng ${prize.icon} ${prizeLbl} rồi!! Đeo ngay thôi! 💖` : `우와!! ${prize.icon} ${prize.label} 당첨!! 바로 장착했어요! 💖`);
      renderToyActionTray();
    }
  }

  function setToyMode(mode) {
    const isVi = state.langMode === "vi";
    toy.mode = mode;
    document.querySelectorAll("[data-toymode]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-toymode") === mode);
    });
    if (mode === "egg") {
      spawnSurpriseHeartEgg();
    } else {
      toy.eggActive = false;
    }
    if (mode === "bubble") {
      playSfx("pop", 0.52, 1.12);
      setToySpeech(isVi ? "Kéo bàn chải, xà phòng, lược để chăm sóc bé rồng nhé! 🪥🧼🫧" : "칫솔·비누·빗을 끌어 문질러 돌봐주세요! 🪥🧼🫧");
    }
    if (mode === "dance") {
      toy.danceOn = true;
      toy.danceBeatIdx = -1;
      ensureBgmPlaying();
      switchBgm("defense");
      playSfx("fanfare", 0.55, 1.12);
      speakReact("react_dance");
      setToySpeech(isVi ? "Tiệc nhảy sôi động! Cùng nhảy và bắn pháo hoa nào! 🎵🎉" : "신나는 댄스 파티! 같이 춤추고 폭죽도 쏴요! 🎵🎉");
    } else {
      toy.danceOn = false;
      switchBgm("village");
    }
    if (mode === "magic") {
      setToySpeech(isVi ? "Trang điểm lấp lánh với vương miện, đũa phép và nơ xinh nhé! 💖👑" : "왕관·마법봉·리본으로 반짝반짝 꾸며봐요! 💖👑");
    }
    if (mode === "snack") {
      setToySpeech(isVi ? "Kéo bánh ngon vào miệng cho bé rồng ăn nhé! 🍩🍰" : "간식을 손가락으로 끌어 입에 쏙! 먹여줘요! 🍩🍰");
    }
    renderToyActionTray();
  }

  function triggerToyCareTool(tool, fromScrub = false) {
    ensureBgmPlaying();
    const isVi = state.langMode === "vi";
    const A = toy.anim;
    const fx = A.lastCenterX;
    const fy = A.lastCenterY;
    const loreMap = isVi ? CHAR_LORE_LINES_VI : CHAR_LORE_LINES;
    const lore = loreMap[toy.charId] || loreMap.gwiryeong;
    toy.eggActive = false;

    if (tool.id === "brush") {
      A.blush = 0.9;
      A.jelly = 0.75;
      playSfx("sparkle", 0.65, 1.25);
      spawnToyParticles(fx, fy - 42, "star", 26);
      setToySpeech(lore.brush);
      toy.floats.push({ x: fx, y: fy - 110, text: isVi ? "😁 Răng sạch bóng! ✨" : "😁 치카치카 반짝! ✨", life: 1.5 });
      if (!fromScrub) queueCharJump(0.7, false);
      recordToyCareAction(fx, fy);
    } else if (tool.id === "soap") {
      toySoapLevel = Math.min(1, toySoapLevel + 0.55);
      A.blush = 0.85;
      A.jelly = 0.8;
      playSfx("bubble", 0.65, 1.12);
      spawnToyBubbles(4);
      spawnToyParticles(fx, fy - 10, "star", 16);
      setToySpeech(lore.soap);
      toy.floats.push({ x: fx, y: fy - 105, text: isVi ? "🧼 Bọt thơm quá~ 🫧" : "🧼 보글보글~ 🫧", life: 1.4 });
      recordToyCareAction(fx, fy);
    } else if (tool.id === "shower") {
      toySoapLevel = 0;
      A.blush = 1.0;
      A.jelly = 0.9;
      queueCharJump(0.9, false);
      playSfx("chime", 0.68, 1.15);
      spawnToyParticles(fx, fy - 35, "ice", 34);
      spawnToyParticles(fx, fy - 30, "star", 24);
      setToySpeech(lore.shower);
      toy.floats.push({ x: fx, y: fy - 115, text: isVi ? "🚿 Sạch sẽ lấp lánh! ✨" : "🚿 반짝반짝 깨끗! ✨", life: 1.5 });
      recordToyCareAction(fx, fy);
    } else if (tool.id === "comb") {
      A.blush = 1.0;
      A.jelly = 0.72;
      if (toy.charId === "gwiryeong") triggerCharSpin(0.62);
      playSfx("sparkle", 0.68, 1.18);
      spawnToyParticles(fx, fy - 55, "heart", 28);
      setToySpeech(lore.comb);
      toy.floats.push({
        x: fx,
        y: fy - 115,
        text: isVi
          ? (toy.charId === "gwiryeong" ? "😉 Nháy mắt xinh!! 💖" : "🪮 Đẹp quá đi! ✨")
          : (toy.charId === "gwiryeong" ? "😉 윙크 반짝!! 💖" : "🪮 멋쟁이! ✨"),
        life: 1.5,
      });
      recordToyCareAction(fx, fy);
    } else if (tool.id === "book") {
      A.blush = 0.7;
      if (toy.charId === "naryong") {
        A.nodDepth = 1.0;
        playSfx("chime", 0.45, 0.85);
      } else {
        A.jelly = 0.65;
        playSfx("pop", 0.55, 1.12);
      }
      spawnToyParticles(fx, fy - 45, "star", 22);
      setToySpeech(lore.book);
      toy.floats.push({
        x: fx,
        y: fy - 112,
        text: isVi
          ? (toy.charId === "naryong" ? "📖 Gật gù đọc sách~ 💤" : "📖 Hay quá đi!! ✨")
          : (toy.charId === "naryong" ? "📖 꾸벅꾸벅~ 💤" : "📖 재밌다!! ✨"),
        life: 1.5,
      });
      recordToyCareAction(fx, fy);
    }
  }

  function startToyDirectDrag({ ev, sourceEl, icon, kind, payload, onTap }) {
    ev.preventDefault();
    ensureBgmPlaying();
    const startX = ev.clientX;
    const startY = ev.clientY;
    let moved = false;
    let scrubEnergy = 0;
    let scrubFired = false;
    let lastScrubSfx = 0;
    let prevX = startX;
    let prevY = startY;
    const ghost = document.getElementById("dragFloatGhost");
    const cv = document.getElementById("toyStageCanvas");

    const getCharCanvasDist = (clientX, clientY) => {
      if (!cv) return { dist: 9999, cx: 0, cy: 0, charSize: 200 };
      const r = cv.getBoundingClientRect();
      const px = clientX - r.left;
      const py = clientY - r.top;
      const layout = getToyLayout();
      const cx = toy.anim.lastCenterX || layout.cx;
      const cy = toy.anim.lastCenterY || layout.cy;
      return { dist: Math.hypot(px - cx, py - cy), px, py, cx, cy, charSize: layout.charSize };
    };

    const onMove = (e) => {
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        moved = true;
        sourceEl.classList.add("dragging-origin");
        if (ghost) {
          ghost.innerHTML = `<div class="toy-drag-orb">${icon}</div>`;
          ghost.style.display = "flex";
        }
      }
      if (!moved) return;
      if (ghost) {
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
      }
      const stepDist = Math.hypot(e.clientX - prevX, e.clientY - prevY);
      prevX = e.clientX;
      prevY = e.clientY;

      const info = getCharCanvasDist(e.clientX, e.clientY);
      // Living gaze tracking: dragon leans & watches dragged snack/tool eagerly!
      const A = toy.anim;
      A.lookX = Math.max(-1, Math.min(1, (info.px - info.cx) / Math.max(80, info.charSize * 0.8)));
      A.lookY = Math.max(-1, Math.min(1, (info.py - info.cy) / Math.max(80, info.charSize * 0.8)));

      if (info.dist < info.charSize * 0.52) {
        A.blush = Math.max(A.blush, 0.75);
        if (kind === "snack") {
          A.chewAmp = Math.max(A.chewAmp, 0.45);
        } else if (kind === "care") {
          // Real-time scrubbing particles!
          scrubEnergy += stepDist;
          A.jelly = Math.max(A.jelly, 0.42);
          const now = performance.now();
          if (now - lastScrubSfx > 160 && stepDist > 4) {
            lastScrubSfx = now;
            if (payload.id === "soap") {
              toySoapLevel = Math.min(1, toySoapLevel + 0.14);
              playSfx("bubble", 0.35, 1.15 + Math.random() * 0.2);
              spawnToyBubbles(2);
            } else if (payload.id === "shower") {
              toySoapLevel = Math.max(0, toySoapLevel - 0.25);
              playSfx("pop", 0.3, 1.3);
              spawnToyParticles(info.px, info.py, "ice", 6);
            } else if (payload.id === "brush") {
              playSfx("sparkle", 0.32, 1.35);
              spawnToyParticles(info.px, info.py, "star", 5);
            } else {
              playSfx("sparkle", 0.3, 1.18);
              spawnToyParticles(info.px, info.py, "heart", 4);
            }
          }
          if (scrubEnergy > 140) {
            scrubEnergy = 0;
            scrubFired = true;
            triggerToyCareTool(payload, true);
          }
        }
      }
    };

    const onUp = (e) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      sourceEl.classList.remove("dragging-origin");
      if (ghost) {
        ghost.style.display = "none";
        ghost.innerHTML = "";
      }
      if (!moved) {
        if (onTap) onTap();
        return;
      }
      const info = getCharCanvasDist(e.clientX, e.clientY);
      if (info.dist < info.charSize * 0.62) {
        if (kind === "snack") {
          triggerToySnack(payload);
        } else if (kind === "care" && !scrubFired) {
          triggerToyCareTool(payload, false);
        }
      }
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function renderToyActionTray() {
    const tray = document.getElementById("toyActionTray");
    if (!tray) return;
    const isVi = state.langMode === "vi";
    tray.innerHTML = "";
    if (toy.mode === "magic") {
      TOY_ACCESSORIES.forEach((acc) => {
        const lbl = isVi ? (acc.labelVi || acc.label) : acc.label;
        const b = document.createElement("button");
        b.className = `toy-item-btn ${toy.equipped.has(acc.id) ? "equipped" : ""}`;
        const ico = acc.img ? `<img src="${acc.img}" alt="" />` : acc.icon;
        b.innerHTML = `<span class="ti-ico">${ico}</span><span>${lbl}</span>`;
        b.onclick = () => {
          ensureBgmPlaying();
          if (toy.equipped.has(acc.id)) {
            toy.equipped.delete(acc.id);
            playSfx("pop", 0.52, 0.9);
            toy.anim.jelly = Math.max(toy.anim.jelly, 0.5);
          } else {
            toy.equipped.add(acc.id);
            triggerToyTransformFx(isVi ? `Ta-da! ${acc.icon} ${lbl} lấp lánh quá! ✨` : `짜잔! ${acc.icon} ${acc.label} 반짝 변신! ✨`);
          }
          renderToyActionTray();
        };
        tray.appendChild(b);
      });
      const fullBtn = document.createElement("button");
      fullBtn.className = `toy-item-btn ${toy.equipped.size === TOY_ACCESSORIES.length ? "equipped" : ""}`;
      fullBtn.innerHTML = `<span class="ti-ico">✨</span><span>${isVi ? "Biến hình hết!" : "풀 변신!"}</span>`;
      fullBtn.onclick = () => {
        ensureBgmPlaying();
        if (toy.equipped.size === TOY_ACCESSORIES.length) {
          toy.equipped.clear();
          playSfx("pop", 0.52, 0.85);
          setToySpeech(isVi ? "Quay lại dáng vẻ đáng yêu ban đầu! 💖" : "깔끔한 원래 모습으로 변신! 💖");
        } else {
          TOY_ACCESSORIES.forEach((a) => toy.equipped.add(a.id));
          triggerToyTransformFx(isVi ? "Biến hình phép thuật hoàn tất!! 💖👑🪄" : "반짝반짝 풀 마법 변신 완료!! 💖👑🪄");
        }
        renderToyActionTray();
      };
      tray.appendChild(fullBtn);
    } else if (toy.mode === "egg") {
      const b = document.createElement("button");
      b.className = "toy-item-btn equipped";
      b.style.padding = "8px 20px";
      const eggLbl = isVi
        ? (toy.eggActive ? "Chạm mở trứng tim!" : "Chọn trứng tim mới!")
        : (toy.eggActive ? "하트 알 톡! 두드리기!" : "새 하트 알 뽑기!");
      b.innerHTML = `<span class="ti-ico"><img src="./assets/sprite_heart_egg.png" alt="" /></span><span>${eggLbl}</span>`;
      b.onclick = () => {
        if (toy.eggActive) tapSurpriseHeartEgg();
        else spawnSurpriseHeartEgg();
        renderToyActionTray();
      };
      tray.appendChild(b);
    } else if (toy.mode === "snack") {
      TOY_SNACKS.forEach((sn) => {
        const lbl = isVi ? (sn.labelVi || sn.label) : sn.label;
        const b = document.createElement("button");
        b.className = "toy-item-btn draggable-toy-btn";
        b.innerHTML = `<span class="ti-ico">${sn.icon}</span><span>${lbl}</span>`;
        b.addEventListener("pointerdown", (ev) => {
          startToyDirectDrag({
            ev,
            sourceEl: b,
            icon: sn.icon,
            kind: "snack",
            payload: sn,
            onTap: () => triggerToySnack(sn),
          });
        });
        tray.appendChild(b);
      });
    } else if (toy.mode === "bubble") {
      TOY_CARE_TOOLS.forEach((tool) => {
        const lbl = isVi ? (tool.labelVi || tool.label) : tool.label;
        const b = document.createElement("button");
        b.className = `toy-item-btn ${tool.mode === "drag" ? "draggable-toy-btn" : "equipped"}`;
        b.innerHTML = `<span class="ti-ico">${tool.icon}</span><span>${lbl}</span>`;
        if (tool.mode === "tap") {
          b.onclick = () => {
            ensureBgmPlaying();
            spawnToyBubbles(10);
            playSfx("bubble", 0.68, 1.12);
            queueCharJump(0.75, false);
            setToySpeech(isVi ? "Chạm vỡ bong bóng cầu vồng bay lơ lửng nhé! 🫧✨" : "둥실둥실 무지개 비눗방울을 톡톡 터트려요! 🫧✨");
          };
        } else {
          b.addEventListener("pointerdown", (ev) => {
            startToyDirectDrag({
              ev,
              sourceEl: b,
              icon: tool.icon,
              kind: "care",
              payload: tool,
              onTap: () => triggerToyCareTool(tool),
            });
          });
        }
        tray.appendChild(b);
      });
    } else if (toy.mode === "dance") {
      const b1 = document.createElement("button");
      b1.className = "toy-item-btn equipped";
      b1.style.padding = "8px 20px";
      b1.innerHTML = `<span class="ti-ico">🎆</span><span>${isVi ? "Pháo hoa cầu vồng!" : "무지개 폭죽 팡팡!"}</span>`;
      b1.onclick = () => {
        const { W, H } = getToyLayout();
        spawnToyParticles(W * (0.25 + Math.random() * 0.5), H * (0.2 + Math.random() * 0.25), "heart", 34);
        spawnToyParticles(W * (0.25 + Math.random() * 0.5), H * (0.2 + Math.random() * 0.25), "star", 28);
        playSfx("sparkle", 0.7, 1.05 + Math.random() * 0.2);
        queueCharJump(1.05, false);
        triggerCharSpin(0.62);
      };
      tray.appendChild(b1);

      const b2 = document.createElement("button");
      b2.className = "toy-item-btn";
      b2.innerHTML = `<span class="ti-ico">🕺</span><span>${isVi ? "Nhảy DDR!" : "DDR 리듬 게임!"}</span>`;
      b2.onclick = () => {
        playSfx("sparkle", 0.6, 1.15);
        if (window.KKORYONG_MUSIC) window.KKORYONG_MUSIC.open("ddr");
      };
      tray.appendChild(b2);

      const b3 = document.createElement("button");
      b3.className = "toy-item-btn";
      b3.innerHTML = `<span class="ti-ico">🌈</span><span>${isVi ? "Đàn Đô-Rê-Mi!" : "도레미 실로폰!"}</span>`;
      b3.onclick = () => {
        playSfx("pop", 0.55, 1.15);
        if (window.KKORYONG_MUSIC) window.KKORYONG_MUSIC.open("xylo");
      };
      tray.appendChild(b3);
    }
  }

  function drawHeartShape(ctx, x, y, size) {
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y - s * 0.45, x - s, y - s * 0.45, x - s, y + s * 0.15);
    ctx.bezierCurveTo(x - s, y + s * 0.72, x, y + s * 1.05, x, y + s * 1.25);
    ctx.bezierCurveTo(x, y + s * 1.05, x + s, y + s * 0.72, x + s, y + s * 0.15);
    ctx.bezierCurveTo(x + s, y - s * 0.45, x, y - s * 0.45, x, y + s * 0.35);
    ctx.closePath();
  }

  function drawStarShape(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = (Math.PI * i) / 5 - Math.PI / 2;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // ==================== LIVING AI + SPRING PHYSICS STEP ====================
  function updateToyLivingMotion(dt, layout) {
    const A = toy.anim;
    const { cx, charSize, groundY, roamLimit } = layout;
    const prof = CHAR_MOTION_PROFILE[toy.charId] || CHAR_MOTION_PROFILE.gwiryeong;

    // 1. Decay transient energies smoothly
    A.jelly = Math.max(0, A.jelly - dt * 1.55);
    A.blush = Math.max(0, A.blush - dt * 0.45);
    A.chewAmp = Math.max(0, A.chewAmp - dt * 0.65);
    A.nodDepth = Math.max(0, A.nodDepth - dt * 0.9);
    A.petCooldown = Math.max(0, A.petCooldown - dt);
    A.petVoiceCooldown = Math.max(0, A.petVoiceCooldown - dt);
    if (A.spinTimer > 0) A.spinTimer = Math.max(0, A.spinTimer - dt);

    // 2. Anticipation crouch -> explosive jump launch!
    if (A.crouchTimer > 0) {
      A.crouchTimer = Math.max(0, A.crouchTimer - dt);
      if (A.crouchTimer <= 0 && A.pendingJumpPower > 0) {
        A.jumpVy = -A.pendingJumpPower;
        A.pendingJumpPower = 0;
        A.onGround = false;
        A.sy.v = 1.20;
        A.sx.v = 0.85;
        A.jelly = Math.min(1.0, A.jelly + 0.5);
        spawnToyParticles(cx + A.x, groundY, "dust", 8);
      }
    }

    // 3. Vertical jump gravity + squishy impact landing!
    const gravity = charSize * 10.5;
    if (!A.onGround || A.jumpVy < 0 || A.jumpY < 0) {
      A.jumpVy += gravity * dt;
      A.jumpY += A.jumpVy * dt;
      // Soft ceiling so character NEVER flies behind the top speech bubble or HUD!
      const maxJumpH = charSize * 0.38;
      if (A.jumpY < -maxJumpH) {
        A.jumpY = -maxJumpH;
        if (A.jumpVy < 0) A.jumpVy *= 0.25;
      }
      if (A.jumpY >= 0) {
        const impact = Math.min(1.0, Math.abs(A.jumpVy) / (charSize * 2.4));
        A.jumpY = 0;
        A.jumpVy = 0;
        A.onGround = true;
        // Elastic Pixar landing squash!
        A.sy.v = 1 - 0.22 * impact;
        A.sx.v = 1 + 0.22 * impact;
        A.jelly = Math.min(1.0, A.jelly + 0.62 * impact);
        if (impact > 0.35) {
          spawnToyParticles(cx + A.x, groundY, "dust", 9);
          spawnGroundRing(cx + A.x, groundY, "rgba(253, 224, 71, 0.75)", charSize * 0.45);
        }
      }
    }

    // 4. Multi-frequency organic breathing
    const breath =
      Math.sin(toy.t * prof.breathRate) * 0.72 +
      Math.sin(toy.t * prof.breathRate * 0.47 + 1.1) * 0.28;

    let targetSx = 1 + breath * 0.026 * prof.breathAmp;
    let targetSy = 1 - breath * 0.022 * prof.breathAmp;
    let targetBend = Math.sin(toy.t * prof.breathRate * 0.55) * 0.10;
    let targetTilt = Math.sin(toy.t * prof.breathRate * 0.55 - 0.5) * 0.035;
    let stepBob = 0;
    let isWalkingNow = false;

    // Crouch squash override during jump anticipation
    if (A.crouchTimer > 0) {
      targetSy = 0.79;
      targetSx = 1.19;
    }

    // 5. Look-around idle curiosity
    A.lookTimer -= dt;
    if (A.lookTimer <= 0) {
      A.lookTimer = 1.6 + Math.random() * 2.4;
      A.lookOffset = (Math.random() - 0.5) * 0.42;
    }
    targetBend += A.lookOffset * 0.35;

    // 6. Pointer/finger curiosity tracking (character leans & tilts curiously toward the child's finger!)
    if (A.pointerActive && !toy.eggActive) {
      const dxPtr = A.pointerX - (cx + A.x);
      const normDx = Math.max(-1, Math.min(1, dxPtr / (charSize * 1.15)));
      targetBend += normDx * 0.36;
      targetTilt += normDx * 0.08;
      if (Math.abs(dxPtr) > charSize * 0.35) {
        A.targetFacing = dxPtr >= 0 ? 1 : -1;
      }
    }

    // 7. Mode & Autonomous AI State Machine
    if (toy.danceOn) {
      // Real 130 BPM 8-Beat Choreography!
      const beatClock = toy.t * (130 / 60);
      const beatIdx = Math.floor(beatClock);
      const beatFrac = beatClock - beatIdx;
      const barBeat = beatIdx % 8;

      if (beatIdx !== toy.danceBeatIdx) {
        toy.danceBeatIdx = beatIdx;
        spawnGroundRing(cx + A.x, groundY, barBeat % 2 === 0 ? "rgba(244, 114, 182, 0.85)" : "rgba(56, 189, 248, 0.85)", charSize * 0.55);
        if (barBeat === 0) A.targetX = -roamLimit * 0.65;
        else if (barBeat === 2) A.targetX = roamLimit * 0.65;
        else if (barBeat === 3) triggerCharSpin(0.55);
        else if (barBeat === 4) A.targetX = 0;
        else if (barBeat === 6) queueCharJump(1.18, false);
        else if (A.onGround) {
          // Rhythmic bouncy knee-pop on every beat!
          A.sy.vel -= 2.4;
          A.sx.vel += 2.0;
          A.jelly = Math.min(1.0, A.jelly + 0.35);
        }
      }

      const groove = Math.sin(beatClock * Math.PI);
      targetBend += groove * 0.42;
      targetTilt += groove * 0.11;
      stepBob = -Math.abs(Math.sin(beatClock * Math.PI)) * (charSize * 0.08);
    } else if (toy.reactType) {
      // Multi-phase expressive interactive reactions!
      const elap = Math.max(0, (toy.reactDuration || 1.8) - toy.reactTimer);
      if (toy.reactType === "giggle") {
        const w = Math.sin(toy.t * 17);
        targetBend += w * 0.38;
        targetTilt += w * 0.12;
        A.jelly = Math.max(A.jelly, 0.65);
        A.blush = Math.max(A.blush, 0.85);
      } else if (toy.reactType === "yummy") {
        // 3 juicy chomp cycles + joyful sway
        const chomp = Math.abs(Math.sin(elap * 11.5));
        A.chewAmp = Math.max(A.chewAmp, elap < 1.3 ? 0.95 : 0.35);
        targetSy = 1 - chomp * 0.10;
        targetSx = 1 + chomp * 0.11;
        targetBend += Math.sin(elap * 7.5) * 0.30;
        A.blush = Math.max(A.blush, 0.95);
      } else if (toy.reactType === "spicy") {
        // Comical frantic spicy shiver + hop!
        const shiv = Math.sin(toy.t * 42);
        targetBend += shiv * 0.35;
        targetTilt += shiv * 0.14;
        targetSy = 1.07 + Math.abs(shiv) * 0.08;
        targetSx = 0.94;
        if (A.onGround && Math.random() < dt * 4.5) queueCharJump(0.75, false);
      } else if (toy.reactType === "cold") {
        // Tight hunched icy shiver
        const shiv = Math.sin(toy.t * 54);
        targetSy = 0.88;
        targetSx = 1.08;
        targetBend += shiv * 0.22;
        targetTilt += shiv * 0.06;
      } else if (toy.reactType === "fart") {
        // Shy blushing tilt
        targetBend -= 0.32;
        targetTilt -= 0.13;
        A.blush = 1.0;
      } else if (toy.reactType === "transform") {
        targetBend += Math.sin(toy.t * 11) * 0.28;
        A.blush = Math.max(A.blush, 0.8);
      }
    } else if (!toy.eggActive) {
      // Autonomous Living Stage AI (Never feels frozen like a sticker!)
      A.aiTimer -= dt;
      if (A.aiState === "idle" && A.aiTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.44) {
          // Pick a cute spot on the stage pedestal to waddle-hop over to!
          A.aiState = "walk";
          let nextX = (Math.random() * 2 - 1) * roamLimit;
          if (Math.abs(nextX - A.x) < roamLimit * 0.45) {
            nextX = A.x > 0 ? -roamLimit * 0.72 : roamLimit * 0.72;
          }
          A.targetX = nextX;
          A.aiTimer = 3.2;
        } else if (roll < 0.72) {
          // Playful signature character personality behavior!
          A.aiState = "signature";
          A.sigKind = prof.sigName;
          A.sigTimer = prof.sigName === "sleepy_nod" ? 2.6 : 1.7;
          A.sigSubFlag = false;
          A.aiTimer = A.sigTimer;
          if (prof.sigName === "idol_twirl") {
            triggerCharSpin(0.72);
            A.blush = 0.7;
            spawnToyParticles(cx + A.x, groundY - charSize * 0.55, "star", 10);
          } else if (prof.sigName === "playful_hop") {
            queueCharJump(0.88, true);
          }
        } else {
          // Joyful spontaneous mini-hop!
          queueCharJump(0.76, true);
          A.aiTimer = 2.0 + Math.random() * 1.6;
        }
      } else if (A.aiState === "signature") {
        A.sigTimer -= dt;
        if (A.sigKind === "sleepy_nod") {
          // Naryong: gently nods off like a sloth -> cute sudden "깜짝!" wake-up hop!
          if (A.sigTimer > 0.65) {
            A.nodDepth = Math.min(1, A.nodDepth + dt * 1.4);
            targetSy = 0.91 - A.nodDepth * 0.05;
            targetSx = 1.06;
            targetTilt += 0.10 * A.nodDepth;
            targetBend += 0.22 * A.nodDepth;
            if (Math.random() < dt * 2.2) {
              toy.floats.push({ x: cx + A.x + charSize * 0.22, y: groundY - charSize * 0.88, text: "💤", life: 1.25 });
            }
          } else if (!A.sigSubFlag) {
            A.sigSubFlag = true;
            A.nodDepth = 0;
            queueCharJump(0.62, false);
            A.blush = 0.8;
          }
        } else if (A.sigKind === "happy_chew") {
          // Ttungryong: happy rhythmic snack chewing + tummy wiggle!
          A.chewAmp = 0.9;
          const chewBeat = Math.abs(Math.sin(toy.t * 10.5));
          targetSy = 1 - chewBeat * 0.07;
          targetSx = 1 + chewBeat * 0.08;
          targetBend += Math.sin(toy.t * 5.2) * 0.22;
          A.blush = Math.max(A.blush, 0.55);
          if (Math.random() < dt * 1.6) {
            toy.floats.push({ x: cx + A.x + (Math.random() - 0.5) * 40, y: groundY - charSize * 0.85, text: Math.random() < 0.5 ? "🍩" : "✨", life: 1.1 });
          }
        } else if (A.sigKind === "playful_hop") {
          targetBend += Math.sin(toy.t * 11) * 0.25;
          if (!A.sigSubFlag && A.sigTimer < 0.78 && A.onGround) {
            A.sigSubFlag = true;
            queueCharJump(0.75, false);
          }
        } else if (A.sigKind === "idol_twirl") {
          targetBend += Math.sin(toy.t * 6.5) * 0.24;
          targetTilt += Math.sin(toy.t * 6.5) * 0.07;
        }
        if (A.sigTimer <= 0) {
          A.aiState = "idle";
          A.aiTimer = 2.2 + Math.random() * 2.2;
        }
      }
    }

    // 8. Smooth horizontal stage walking with cute waddle-hop gait!
    const distToTarget = A.targetX - A.x;
    if (Math.abs(distToTarget) > 4) {
      isWalkingNow = true;
      const dir = Math.sign(distToTarget);
      A.targetFacing = dir;
      const spd = charSize * (toy.danceOn ? 0.68 : prof.walkSpeed);
      const step = Math.min(Math.abs(distToTarget), spd * dt);
      A.x += dir * step;
      A.stepPhase += (step / Math.max(12, charSize * 0.14)) * Math.PI;
      const sinStep = Math.sin(A.stepPhase);
      if (A.onGround) {
        stepBob = Math.min(stepBob, -Math.abs(sinStep) * (charSize * 0.078));
      }
      targetTilt += sinStep * 0.11;
      targetBend += dir * 0.16 + sinStep * 0.14;
      targetSy *= 1 + Math.abs(sinStep) * 0.055 - 0.025;
      targetSx *= 1 - Math.abs(sinStep) * 0.045 + 0.02;

      // Spawn tiny sparkle footstep puff on each footplant!
      const curSign = sinStep >= 0 ? 1 : -1;
      if (curSign !== A.stepDustSign && A.onGround) {
        A.stepDustSign = curSign;
        spawnToyParticles(cx + A.x, groundY, "dust", 3);
      }
    } else if (A.aiState === "walk") {
      A.aiState = "idle";
      A.aiTimer = 2.0 + Math.random() * 2.4;
      // Gentle settle bounce when stopping
      A.sy.vel -= 1.2;
      A.sx.vel += 1.0;
    }

    // 9. Advance all 2nd-order springs (gives true Pixar/Live2D fluid follow-through!)
    stepSpring(A.sx, targetSx, dt, 220, 15);
    stepSpring(A.sy, targetSy, dt, 220, 15);
    stepSpring(A.bend, targetBend, dt, 150, 13);
    // Head lags slightly behind spine bend for overlapping secondary motion!
    stepSpring(A.headLag, A.bend.v, dt, 85, 10);
    stepSpring(A.tilt, targetTilt, dt, 165, 14);
    stepSpring(A.facing, A.targetFacing, dt, 180, 16);

    // 10. Compute final spin scale
    let spinScale = 1;
    if (A.spinTimer > 0) {
      const p = 1 - A.spinTimer / Math.max(0.01, A.spinDur);
      spinScale = Math.cos(p * Math.PI * 2);
    }
    const facingScale = A.facing.v * spinScale;

    return {
      footX: cx + A.x,
      footY: groundY + A.jumpY + stepBob,
      groundY,
      jumpHeight: Math.max(0, -(A.jumpY + stepBob)),
      sx: Math.max(0.68, Math.min(1.38, A.sx.v)),
      sy: Math.max(0.68, Math.min(1.38, A.sy.v)),
      bend: A.bend.v,
      headLag: A.headLag.v,
      tilt: A.tilt.v,
      facingScale,
      breath,
      jelly: A.jelly,
      chewPulse: A.chewAmp * Math.abs(Math.sin(toy.t * 12)),
      isWalkingNow,
    };
  }

  // ==================== LIVE2D-STYLE 24-STRIP ORGANIC SPINE MESH RENDERER ====================
  // Keeps 100% of our official 4-brother master artwork while giving real squishy spine bending,
  // belly breathing, secondary head-lag follow-through, and elastic jelly physics!
  function drawLivingCharacterMesh(ctx, spr, pose, charSize, rigKey = "gwiryeong", srcRect = null) {
    const rig = CHAR_RIGS[rigKey] || CHAR_RIGS.gwiryeong;
    const padBoost = srcRect ? 1.12 : 1.0; // Compensate for 14px zero-clipping safety padding on 3D strips!
    const effSize = charSize * (rig.spriteScale || 1.0) * padBoost;
    const { footX, footY, sx, sy, bend, headLag, tilt, facingScale, breath, jelly, chewPulse } = pose;
    const srcX = srcRect ? srcRect.sx : 0;
    const srcY = srcRect ? srcRect.sy : 0;
    const sw = srcRect ? srcRect.sw : spr.naturalWidth;
    const sh = srcRect ? srcRect.sh : spr.naturalHeight;
    const bendScale = srcRect ? 0.35 : 1.0; // Keep real 3D animated frames crisp without over-shearing!
    const drawH = effSize * sy;
    const STRIPS = 16;
    const facingSign = facingScale >= 0 ? 1 : -1;
    const absFace = Math.max(0.12, Math.abs(facingScale));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Horizontal spine curve at normalized sprite Y (u = 0 top, u = 1 bottom/feet)
    function sliceCurveX(u) {
      const inv = 1 - u;
      const spineCurve = bend * bendScale * (inv * inv) * (effSize * 0.20);
      const upperFactor = Math.max(0, 1 - u / 0.65);
      const secondaryLag = (headLag - bend) * bendScale * Math.pow(upperFactor, 1.7) * (effSize * 0.22);
      const jellyWave = jelly * bendScale * Math.sin(u * 5.8 - toy.t * 23) * inv * (effSize * 0.042);
      return spineCurve + secondaryLag + jellyWave;
    }

    function localScaleAt(u) {
      const bellyBell = Math.exp(-Math.pow((u - 0.60) / 0.24, 2));
      const chewBell = Math.exp(-Math.pow((u - 0.42) / 0.16, 2));
      return sx * (1 + breath * 0.042 * bellyBell + chewPulse * 0.068 * chewBell);
    }

    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(tilt);

    if (toy.reactType === "spicy") ctx.filter = "sepia(0.50) saturate(3.0) hue-rotate(-36deg)";
    else if (toy.reactType === "cold") ctx.filter = "hue-rotate(150deg) saturate(1.35) brightness(1.12)";

    const stripDestH = drawH / STRIPS;
    const stripSrcH = sh / STRIPS;

    for (let i = 0; i < STRIPS; i++) {
      const u = (i + 0.5) / STRIPS;
      const offsetX = sliceCurveX(u);
      const localSx = localScaleAt(u);
      const dw = effSize * localSx * absFace;
      const dy = -drawH + i * stripDestH;
      const sySrc = srcY + i * stripSrcH;

      ctx.save();
      ctx.translate(offsetX, dy + stripDestH * 0.5);
      ctx.scale(facingSign, 1);
      // +1.6px overlap prevents any subpixel hairline seams or encoder shimmer
      ctx.drawImage(spr, srcX, sySrc, sw, stripSrcH, -dw * 0.5, -stripDestH * 0.5, dw, stripDestH + 1.6);
      ctx.restore();
    }

    ctx.filter = "none";

    // Subtle soft rosy cheek blush mapped directly to this character's exact cheek coordinates!
    if (toy.anim.blush > 0.06) {
      const cheekU = rig.cheekY || 0.36;
      const localSx = localScaleAt(cheekU);
      const cxLocal = sliceCurveX(cheekU) + ((rig.cheekX || 0.5) - 0.5) * effSize * localSx * facingScale;
      const cyLocal = -drawH * (1 - cheekU);
      const cheekSpread = effSize * (rig.cheekSpan || 0.17) * localSx * absFace;
      const cheekR = effSize * 0.064;
      ctx.save();
      ctx.globalAlpha = Math.min(0.52, toy.anim.blush * 0.48);
      [-cheekSpread, cheekSpread].forEach((ox) => {
        const g = ctx.createRadialGradient(cxLocal + ox, cyLocal, 1, cxLocal + ox, cyLocal, cheekR);
        g.addColorStop(0, "rgba(255, 77, 148, 0.85)");
        g.addColorStop(1, "rgba(255, 77, 148, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cxLocal + ox, cyLocal, cheekR, cheekR * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    ctx.restore();

    // Exact World-Space Rig Point Mapper (transforms any sprite (uX, uY) identically to the Live2D mesh!)
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    function mapSpritePoint(uX, uY) {
      const localSx = localScaleAt(uY);
      const lx = sliceCurveX(uY) + (uX - 0.5) * effSize * localSx * facingScale;
      const ly = -drawH * (1 - uY);
      const wx = footX + lx * cosT - ly * sinT;
      const wy = footY + lx * sinT + ly * cosT;
      const uTop = Math.max(0, uY - 0.11);
      const uBot = Math.min(1, uY + 0.11);
      const dxSlope = sliceCurveX(uTop) - sliceCurveX(uBot);
      const localRot = tilt + Math.atan2(dxSlope, Math.max(10, drawH * (uBot - uTop))) * 0.85;
      return { x: wx, y: wy, rot: localRot, localSx };
    }

    const tiaraPt = mapSpritePoint(rig.tiaraX, rig.tiaraY);
    const eyePt   = mapSpritePoint(rig.eyeX, rig.eyeY);
    const bowPt   = mapSpritePoint(rig.bowX, rig.bowY);
    const handPt  = mapSpritePoint(rig.handX, rig.handY);
    const midPt   = mapSpritePoint(0.50, 0.50);

    return {
      rig,
      effSize,
      headX: tiaraPt.x,
      headY: tiaraPt.y,
      headRot: tiaraPt.rot,
      tiaraPt,
      eyePt,
      bowPt,
      handPt,
      centerX: midPt.x,
      centerY: midPt.y,
      handX: handPt.x,
      handY: handPt.y,
      footX,
      footY,
      drawH,
      facingSign,
      absFace,
    };
  }

  function drawToyAccessoriesBack(ctx, anchor, charSize, t) {
    const sc = charSize / 250;
    if (toy.equipped.has("aura")) {
      ctx.save();
      ctx.translate(anchor.centerX, anchor.centerY + 6 * sc);
      ctx.rotate(t * 0.75);
      const rad = 175 * sc;
      const grad = ctx.createRadialGradient(0, 0, 45 * sc, 0, 0, rad);
      grad.addColorStop(0, "rgba(255, 240, 150, 0.52)");
      grad.addColorStop(0.55, "rgba(244, 114, 182, 0.30)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
      ctx.lineWidth = 3.5 * sc;
      ctx.setLineDash([14 * sc, 11 * sc]);
      ctx.beginPath();
      ctx.arc(0, 0, 146 * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        ctx.fillStyle = i % 2 === 0 ? "#FF4D94" : "#FDE047";
        drawHeartShape(ctx, Math.cos(a) * 146 * sc, Math.sin(a) * 146 * sc - 4 * sc, 17 * sc);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawToyAccessoriesFront(ctx, anchor, charSize, t, dt) {
    const rig = anchor.rig || CHAR_RIGS.gwiryeong;
    const effSize = anchor.effSize || charSize;
    const sc = effSize / 250;

    // 1. Real Pixar 3D Jeweled Golden Heart Tiara — locked to exact crown pixel rig!
    if (toy.equipped.has("tiara") && propTiaraImg.complete && propTiaraImg.naturalWidth > 0 && anchor.tiaraPt) {
      const pt = anchor.tiaraPt;
      const baseW = effSize * (rig.tiaraScale || 0.35);
      const tw = baseW * Math.max(0.22, anchor.absFace);
      const th = baseW * (propTiaraImg.naturalHeight / propTiaraImg.naturalWidth);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot + (rig.tiaraRot || 0) * anchor.facingSign);
      ctx.shadowColor = "rgba(180, 83, 9, 0.34)";
      ctx.shadowBlur = 9;
      // Sit the base band of the tiara directly onto the crown contour
      ctx.drawImage(propTiaraImg, -tw / 2, -th * 0.72, tw, th);
      ctx.restore();
    }

    // 2. Glossy 3D-Shaded Pink Ribbon Bow — locked neatly to side-of-head pixel rig!
    if (toy.equipped.has("bow") && anchor.bowPt) {
      const pt = anchor.bowPt;
      const bsc = sc * 0.72;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot + (rig.bowRot || 0.36) * anchor.facingSign);
      ctx.scale(Math.max(0.25, anchor.absFace), 1);
      ctx.shadowColor = "rgba(190, 24, 93, 0.32)";
      ctx.shadowBlur = 7;
      // Left & right plump bow loops with glossy gradient
      const loopGrad = ctx.createLinearGradient(0, -14 * bsc, 0, 14 * bsc);
      loopGrad.addColorStop(0, "#F9A8D4");
      loopGrad.addColorStop(0.5, "#EC4899");
      loopGrad.addColorStop(1, "#BE185D");
      ctx.fillStyle = loopGrad;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.4 * bsc;
      ctx.beginPath();
      ctx.ellipse(-16 * bsc, 0, 17 * bsc, 11 * bsc, -0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(16 * bsc, 0, 17 * bsc, 11 * bsc, 0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-16 * bsc, -3.5 * bsc, 8 * bsc, 3.2 * bsc, -0.22, 0, Math.PI * 2);
      ctx.ellipse(16 * bsc, -3.5 * bsc, 8 * bsc, 3.2 * bsc, 0.22, 0, Math.PI * 2);
      ctx.fill();
      const knotGrad = ctx.createRadialGradient(-2 * bsc, -2 * bsc, 1, 0, 0, 8.5 * bsc);
      knotGrad.addColorStop(0, "#FEF9C3");
      knotGrad.addColorStop(0.55, "#FACC15");
      knotGrad.addColorStop(1, "#D97706");
      ctx.fillStyle = knotGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 7.8 * bsc, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 3. Glossy Pixar-Style Sunglasses — DEAD-CENTER ON EACH DRAGON'S REAL PUPILS!
    if (toy.equipped.has("shades") && anchor.eyePt) {
      const pt = anchor.eyePt;
      const span = effSize * (rig.eyeSpan || 0.19) * pt.localSx;
      const halfSpan = span * 0.5;
      const lensRx = span * 0.43;
      const lensRy = span * 0.36;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot + (rig.eyeRot || 0) * anchor.facingSign);
      ctx.scale(Math.max(0.18, anchor.absFace), 1);

      // Subtle golden temple arms curving back toward sides of face
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = Math.max(2.2, 3.0 * sc);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-halfSpan - lensRx * 0.85, -lensRy * 0.15);
      ctx.lineTo(-halfSpan - lensRx * 1.28, -lensRy * 0.32);
      ctx.moveTo(halfSpan + lensRx * 0.85, -lensRy * 0.15);
      ctx.lineTo(halfSpan + lensRx * 1.28, -lensRy * 0.32);
      ctx.stroke();

      // Curved golden nose bridge
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = Math.max(2.5, 3.6 * sc);
      ctx.beginPath();
      ctx.moveTo(-halfSpan + lensRx * 0.78, -lensRy * 0.18);
      ctx.quadraticCurveTo(0, -lensRy * 0.55, halfSpan - lensRx * 0.78, -lensRy * 0.18);
      ctx.stroke();

      // Left & right rounded-cat-eye glossy tinted lenses directly over left & right eyes!
      ctx.shadowColor = "rgba(30, 27, 75, 0.35)";
      ctx.shadowBlur = 6;
      [-halfSpan, halfSpan].forEach((ox, idx) => {
        const tiltLens = idx === 0 ? -0.08 : 0.08;
        ctx.save();
        ctx.translate(ox, 0);
        ctx.rotate(tiltLens);

        // Dark glossy sunset-violet lens gradient
        const lg = ctx.createLinearGradient(0, -lensRy, 0, lensRy);
        lg.addColorStop(0, "rgba(30, 27, 75, 0.90)");
        lg.addColorStop(0.55, "rgba(109, 40, 217, 0.82)");
        lg.addColorStop(1, "rgba(236, 72, 153, 0.78)");
        ctx.fillStyle = lg;

        // Golden outer frame
        const fg = ctx.createLinearGradient(0, -lensRy, 0, lensRy);
        fg.addColorStop(0, "#FEF08A");
        fg.addColorStop(0.5, "#F59E0B");
        fg.addColorStop(1, "#F472B6");
        ctx.strokeStyle = fg;
        ctx.lineWidth = Math.max(2.6, 3.8 * sc);

        ctx.beginPath();
        ctx.ellipse(0, 0, lensRx, lensRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp diagonal specular sunlight reflection inside lens
        ctx.shadowBlur = 0;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, 0, lensRx * 0.88, lensRy * 0.88, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
        ctx.beginPath();
        ctx.moveTo(-lensRx * 0.75, -lensRy);
        ctx.lineTo(-lensRx * 0.15, -lensRy);
        ctx.lineTo(-lensRx * 0.65, lensRy);
        ctx.lineTo(-lensRx * 1.15, lensRy);
        ctx.closePath();
        ctx.fill();
        // Tiny sparkling white glint dot
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        ctx.beginPath();
        ctx.ellipse(-lensRx * 0.36, -lensRy * 0.34, lensRx * 0.18, lensRy * 0.11, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
      });

      ctx.restore();
    }

    // 4. Real Pixar 3D Golden Heart Scepter Wand — HELD DIRECTLY IN THE DRAGON'S REAL PAW!
    if (toy.equipped.has("wand") && propWandImg.complete && propWandImg.naturalWidth > 0 && anchor.handPt) {
      const pt = anchor.handPt;
      const wh = effSize * (rig.wandScale || 0.42);
      const ww = wh * (propWandImg.naturalWidth / propWandImg.naturalHeight);
      const wFlip = (rig.wandFlip || 1) * anchor.facingSign;
      // Gentle living wrist wave (anchored right at the paw grip, NEVER drifting off into empty air!)
      const wristWave = Math.sin(t * (toy.danceOn ? 8.5 : 3.4)) * (toy.danceOn ? 0.18 : 0.08);

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot + (rig.wandRot || 0.16) * wFlip + wristWave);
      ctx.scale(wFlip * Math.max(0.30, anchor.absFace), 1);
      ctx.shadowColor = "rgba(244, 114, 182, 0.42)";
      ctx.shadowBlur = 12;
      // Pivot at exact golden shaft grip coordinate (0.24w, 0.72h) measured from prop_wand_3d.png!
      ctx.drawImage(propWandImg, -ww * 0.24, -wh * 0.72, ww, wh);
      ctx.restore();
    }
  }

  function toyTick(ts) {
    const cv = document.getElementById("toyStageCanvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const dt = toyLastTs ? Math.min(0.05, (ts - toyLastTs) / 1000) : 0.016;
    toyLastTs = ts;
    toy.t += dt;

    const layout = getToyLayout();
    const { W, H, isPortrait, cx, cy, charSize, groundY } = layout;

    // 1. Full-Bleed Pixar 3D Magic Castle Stage (Auto-selects Portrait 9:16 vs Landscape 16:9!)
    const bgImg = isPortrait ? toyBgPort : toyBgLand;
    if (!drawCoverImage(ctx, bgImg, W, H)) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#FCE7F3");
      g.addColorStop(1, "#FEF9C3");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Pinkfong Disco Spotlights during Dance Party!
    if (toy.danceOn) {
      const cols = ["rgba(244,114,182,0.28)", "rgba(56,189,248,0.26)", "rgba(250,204,21,0.28)"];
      for (let i = 0; i < 3; i++) {
        const ang = Math.sin(toy.t * (1.8 + i * 0.5) + i * 2) * 0.42;
        ctx.save();
        ctx.translate(W * (0.22 + i * 0.28), -20);
        ctx.rotate(ang);
        ctx.fillStyle = cols[i];
        ctx.beginPath();
        ctx.moveTo(-25, 0);
        ctx.lineTo(25, 0);
        ctx.lineTo(155, H + 80);
        ctx.lineTo(-155, H + 80);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (Math.random() < dt * 3.8) {
        toy.floats.push({
          x: W * (0.14 + Math.random() * 0.72),
          y: H - 110,
          text: ["🎵", "🎶", "💖", "⭐"][Math.floor(Math.random() * 4)],
          life: 1.7,
        });
      }
    }

    // Ambient fairytale gentle twinkling stars drifting calmly across the sky (zero strobe)
    for (let i = 0; i < 12; i++) {
      const sx = ((i * 113 + toy.t * 10) % Math.max(100, W - 40)) + 20;
      const sy = H * 0.10 + ((i * 71 + Math.sin(toy.t * 1.1 + i) * 18) % (H * 0.34));
      const a = 0.45 + 0.22 * Math.sin(toy.t * 1.4 + i * 1.7);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, a).toFixed(3)})`;
      drawStarShape(ctx, sx, sy, 4 + (i % 3) * 1.8);
      ctx.fill();
    }

    // 3. Reaction Timers & Continuous Particle Emitters
    if (toy.reactTimer > 0) {
      toy.reactTimer = Math.max(0, toy.reactTimer - dt);
      if (toy.reactType === "spicy" && Math.random() < dt * 28) {
        spawnToyParticles(toy.anim.lastCenterX + toy.anim.facing.v * charSize * 0.14, toy.anim.lastCenterY - charSize * 0.08, "fire", 3);
      }
      if (toy.reactType === "cold" && Math.random() < dt * 16) {
        spawnToyParticles(toy.anim.lastCenterX + (Math.random() * charSize * 0.7 - charSize * 0.35), toy.anim.lastCenterY - charSize * 0.42, "ice", 2);
      }
      if (toy.reactTimer <= 0) toy.reactType = null;
    }

    // 4. Expanding Stage Ground Ripple Rings (landing & disco beat shockwaves!)
    for (let i = toy.groundRings.length - 1; i >= 0; i--) {
      const gr = toy.groundRings[i];
      gr.r += 210 * dt;
      gr.alpha = Math.max(0, gr.alpha - dt * 2.1);
      if (gr.alpha <= 0 || gr.r > gr.maxR) {
        toy.groundRings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = gr.alpha;
      ctx.strokeStyle = gr.color;
      ctx.lineWidth = 4 * gr.alpha;
      ctx.beginPath();
      ctx.ellipse(gr.x, gr.y, gr.r, gr.r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (toy.eggActive) {
      // Soft contact shadow under egg
      ctx.fillStyle = "rgba(190, 24, 93, 0.20)";
      ctx.beginPath();
      ctx.ellipse(cx, groundY, charSize * 0.42, charSize * 0.095, 0, 0, Math.PI * 2);
      ctx.fill();

      // Giant Glossy 3D Teenieping Heart Jewel Surprise Egg!
      toy.eggWobble = Math.max(0, toy.eggWobble - dt * 2.2);
      const rot = Math.sin(toy.t * 24) * 0.22 * toy.eggWobble + Math.sin(toy.t * 3.5) * 0.05;
      const bob = Math.abs(Math.sin(toy.t * 4.2)) * -18;
      const eggSize = charSize * 1.06;

      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.rotate(toy.t * 0.55);
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        ctx.fillStyle = i % 2 === 0 ? "rgba(253, 224, 71, 0.28)" : "rgba(244, 114, 182, 0.22)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-24, -eggSize * 0.92);
        ctx.lineTo(24, -eggSize * 0.92);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.rotate(rot);
      const esc = 1 + toy.eggWobble * 0.12;
      ctx.scale(esc, esc);
      if (toyEggImg.complete && toyEggImg.naturalWidth > 0) {
        ctx.drawImage(toyEggImg, -eggSize / 2, -eggSize / 2, eggSize, eggSize);
      }
      if (toy.eggTaps >= 1) {
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-25, -40); ctx.lineTo(4, -12); ctx.lineTo(-14, 16); ctx.lineTo(22, 42);
        ctx.stroke();
      }
      if (toy.eggTaps >= 2) {
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(32, -55); ctx.lineTo(12, -20); ctx.lineTo(44, 6);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // ==================== LIVING ORGANIC CHARACTER CENTERPIECE ====================
      const pose = updateToyLivingMotion(dt, layout);

      // Dynamic Ground Contact Shadow hugging the actual painted toes (shrinks smoothly when jumping!)
      const airRatio = Math.max(0.45, 1 - pose.jumpHeight / (charSize * 0.85));
      ctx.save();
      ctx.fillStyle = `rgba(190, 24, 93, ${(0.20 * airRatio).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(pose.footX, layout.shadowY, charSize * 0.32 * airRatio * pose.sx, charSize * 0.068 * airRatio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Select REAL 3D Animated Sprite (ALL 4 BROTHERS: idle | walk | dance) with instant fallback to static PNG!
      let spr = toyCharImgs[toy.charId] || toyCharImgs.gwiryeong;
      let rigKey = toy.charId;
      let srcRect = null;
      const s3dToy = window.KkoryongSprites3D;
      if (s3dToy) {
        let desiredState = "idle";
        let speedMult = 1.0;
        if (
          (!toy.anim.onGround && pose.jumpHeight > charSize * 0.10) ||
          toy.danceOn ||
          toy.reactType === "giggle" ||
          toy.reactType === "happy" ||
          toy.reactType === "spicy"
        ) {
          desiredState = "dance";
          speedMult = toy.danceOn ? 1.15 : 1.05;
        } else if (pose.isWalkingNow) {
          desiredState = "walk";
          speedMult = 1.15;
        }
        const fInfo = s3dToy.getFrameInfo(toy.charId, desiredState, toy.t, speedMult);
        if (fInfo) {
          spr = fInfo.img;
          srcRect = fInfo;
        }
      }
      if (!srcRect && toy.charId === "kkoryong") {
        if (!toy.anim.onGround && pose.jumpHeight > charSize * 0.14 && toyKkJump.complete && toyKkJump.naturalWidth > 0) {
          spr = toyKkJump;
          rigKey = "kkoryong_jump";
        } else if (pose.isWalkingNow || toy.danceOn || toy.reactType === "giggle" || toy.reactType === "spicy") {
          const strideIdx = Math.floor((pose.isWalkingNow ? toy.anim.stepPhase / Math.PI : toy.t * 5.2)) % 2;
          if (strideIdx === 0 && toyKkRun1.complete && toyKkRun1.naturalWidth > 0) {
            spr = toyKkRun1;
            rigKey = "kkoryong_run1";
          } else if (toyKkRun2.complete && toyKkRun2.naturalWidth > 0) {
            spr = toyKkRun2;
            rigKey = "kkoryong_run2";
          }
        }
      }

      // Subtle per-brother themed pastel spotlight halo behind the dragon (zero flicker!)
      const approxAnchor = { centerX: pose.footX, centerY: pose.footY - charSize * 0.5 * pose.sy };
      const loreGlow = (CHAR_LORE_LINES[toy.charId] && CHAR_LORE_LINES[toy.charId].aura) || "rgba(244, 114, 182, 0.22)";
      ctx.save();
      const spotG = ctx.createRadialGradient(approxAnchor.centerX, approxAnchor.centerY, charSize * 0.08, approxAnchor.centerX, approxAnchor.centerY, charSize * 0.62);
      spotG.addColorStop(0, loreGlow);
      spotG.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spotG;
      ctx.beginPath();
      ctx.arc(approxAnchor.centerX, approxAnchor.centerY, charSize * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawToyAccessoriesBack(ctx, approxAnchor, charSize, toy.t);

      let anchor = approxAnchor;
      if (spr && spr.complete && spr.naturalWidth > 0) {
        anchor = drawLivingCharacterMesh(ctx, spr, pose, charSize, rigKey, srcRect);
        toy.anim.lastCenterX = anchor.centerX;
        toy.anim.lastCenterY = anchor.centerY;
        toy.anim.lastFootX = anchor.footX;
        if (toySoapLevel > 0.05) {
          ctx.save();
          const bCount = Math.ceil(toySoapLevel * 10);
          for (let bi = 0; bi < bCount; bi++) {
            const ang = bi * 1.15 + toy.t * 0.9;
            const rad = charSize * (0.16 + (bi % 3) * 0.09);
            const bx = anchor.centerX + Math.cos(ang) * rad;
            const by = anchor.centerY + Math.sin(ang) * rad * 0.82;
            const br = 8 + (bi % 4) * 3.5;
            ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
            ctx.strokeStyle = "rgba(186, 230, 253, 0.92)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
        toy.anim.lastFootY = pose.groundY;
        toy.anim.lastHeadX = anchor.headX;
        toy.anim.lastHeadY = anchor.headY;
        drawToyAccessoriesFront(ctx, anchor, charSize, toy.t, dt);
      }
    }

    // 5. Flying Snack Animation (tracks character's live moving mouth position!)
    if (toy.flyingFood) {
      toy.flyingFood.p += dt * 3.4;
      const p = Math.min(1, toy.flyingFood.p);
      toy.flyingFood.tx = toy.anim.lastCenterX;
      toy.flyingFood.ty = toy.anim.lastCenterY - charSize * 0.06;
      const fx = toy.flyingFood.x + (toy.flyingFood.tx - toy.flyingFood.x) * p;
      const fy = toy.flyingFood.y + (toy.flyingFood.ty - toy.flyingFood.y) * p - Math.sin(p * Math.PI) * 95;
      ctx.save();
      ctx.font = "58px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.translate(fx, fy);
      ctx.rotate(p * Math.PI * 1.4);
      ctx.scale(1.15 - p * 0.35, 1.15 - p * 0.35);
      ctx.fillText(toy.flyingFood.icon, 0, 0);
      ctx.restore();
      if (p >= 1) {
        toy.flyingFood = null;
        // Juicy bite squish right as the snack lands!
        toy.anim.sy.v = 0.84;
        toy.anim.sx.v = 1.16;
        toy.anim.jelly = 0.9;
      }
    }

    // 6. Interactive Iridescent Soap Bubbles
    for (let i = toy.bubbles.length - 1; i >= 0; i--) {
      const b = toy.bubbles[i];
      b.y += b.vy * dt;
      b.x += Math.sin(toy.t * 2.5 + b.wobblePhase) * 26 * dt;
      if (b.y < -60) {
        toy.bubbles.splice(i, 1);
        continue;
      }
      ctx.save();
      const bg = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 4, b.x, b.y, b.r);
      bg.addColorStop(0, "rgba(255,255,255,0.94)");
      bg.addColorStop(0.5, `hsla(${b.hue}, 92%, 78%, 0.44)`);
      bg.addColorStop(1, `hsla(${(b.hue + 60) % 360}, 95%, 68%, 0.74)`);
      ctx.fillStyle = bg;
      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.ellipse(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.22, b.r * 0.12, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Expanding Magic Transformation Ring & Flash
    if (toy.ringAlpha > 0) {
      toy.ringRadius += 440 * dt;
      toy.ringAlpha = Math.max(0, toy.ringAlpha - dt * 1.4);
      ctx.save();
      ctx.strokeStyle = `rgba(244, 114, 182, ${toy.ringAlpha})`;
      ctx.lineWidth = 14 * toy.ringAlpha;
      ctx.beginPath();
      ctx.arc(toy.anim.lastCenterX, toy.anim.lastCenterY, toy.ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (toy.flashAlpha > 0) {
      toy.flashAlpha = Math.max(0, toy.flashAlpha - dt * 2.2);
      // Soft localized radial sparkle glow around character (NO full-screen white flash!)
      const gx = toy.anim.lastCenterX || cx;
      const gy = toy.anim.lastCenterY || cy;
      const gr = Math.max(charSize * 0.95, 160);
      const rg = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
      rg.addColorStop(0, `rgba(255, 240, 250, ${(toy.flashAlpha * 0.36).toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(253, 224, 71, ${(toy.flashAlpha * 0.16).toFixed(3)})`);
      rg.addColorStop(1, "rgba(255, 240, 250, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. 60fps Heart / Star / Fire / Ice / Dust / Rainbow Particles
    for (let i = toy.particles.length - 1; i >= 0; i--) {
      const p = toy.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === "fire" ? -120 : p.kind === "ice" ? 65 : p.kind === "dust" ? 35 : 220) * dt;
      p.life -= dt;
      if (p.life <= 0) {
        toy.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 0.42);
      ctx.fillStyle = p.color;
      if (p.kind === "heart") {
        drawHeartShape(ctx, p.x, p.y, p.size);
        ctx.fill();
      } else if (p.kind === "star") {
        drawStarShape(ctx, p.x, p.y, p.size * 0.6);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 9. Floating Reaction Text
    for (let i = toy.floats.length - 1; i >= 0; i--) {
      const f = toy.floats[i];
      f.y -= 55 * dt;
      f.life -= dt;
      if (f.life <= 0) {
        toy.floats.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.font = "900 30px 'Nunito', 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = "#DB2777";
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    toyRaf = requestAnimationFrame(toyTick);
  }

  function startToyLoop() {
    stopToyLoop();
    resizeToyCanvas();
    toyLastTs = 0;
    const { cx, cy, groundY } = getToyLayout();
    toy.anim.lastCenterX = cx;
    toy.anim.lastCenterY = cy;
    toy.anim.lastFootX = cx;
    toy.anim.lastFootY = groundY;
    toy.anim.wandInit = false;
    // Welcome entrance hop so character immediately bursts to life on screen!
    queueCharJump(0.85, false);
    renderToyActionTray();
    const prof = CHAR_MOTION_PROFILE[toy.charId] || CHAR_MOTION_PROFILE.gwiryeong;
    setToySpeech(state.langMode === "vi" ? (prof.greetingVi || prof.greeting) : prof.greeting);
    toyRaf = requestAnimationFrame(toyTick);
  }

  function stopToyLoop() {
    if (toyRaf) {
      cancelAnimationFrame(toyRaf);
      toyRaf = null;
    }
  }

  function wireToyPlayground() {
    const cv = document.getElementById("toyStageCanvas");
    if (!cv || cv.dataset.wired) return;
    cv.dataset.wired = "1";
    window.addEventListener("resize", () => {
      if (document.body.classList.contains("toy-landing")) resizeToyCanvas();
    });

    function handleStageHit(ev, isMove = false) {
      const r = cv.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const { cx, cy, charSize, groundY, roamLimit } = getToyLayout();
      const A = toy.anim;
      const charHitX = A.lastCenterX;
      const charHitY = A.lastCenterY;

      A.pointerX = x;
      A.pointerY = y;
      A.pointerActive = true;

      // 1. Bubble pop (tap OR finger swipe!)
      for (let i = toy.bubbles.length - 1; i >= 0; i--) {
        const b = toy.bubbles[i];
        if (Math.hypot(x - b.x, y - b.y) <= b.r + 20) {
          toy.bubbles.splice(i, 1);
          const scalePitches = [0.85, 0.94, 1.02, 1.1, 1.18, 1.26, 1.35, 1.44];
          playSfx("pop", 0.68, scalePitches[toy.popNoteIdx % scalePitches.length]);
          toy.popNoteIdx += 1;
          spawnToyParticles(b.x, b.y, "heart", 12);
          return;
        }
      }

      // 2. Continuous Squishy Petting / Tickling when dragging finger across character!
      if (isMove) {
        if (!toy.eggActive && Math.hypot(x - charHitX, y - charHitY) <= charSize * 0.56) {
          const moved = Math.hypot(x - A.lastPetX, y - A.lastPetY);
          if (moved > 8) {
            A.lastPetX = x;
            A.lastPetY = y;
            A.blush = Math.min(1.0, A.blush + 0.35);
            A.jelly = Math.min(1.0, A.jelly + 0.25);
            // Gentle plush squish directly responding to child's petting stroke!
            A.sy.vel -= 1.2;
            A.sx.vel += 1.0;
            if (A.petCooldown <= 0) {
              A.petCooldown = 0.16;
              spawnToyParticles(x, y, "heart", 4);
            }
            if (A.petVoiceCooldown <= 0) {
              A.petVoiceCooldown = 1.45;
              playSfx("giggle", 0.58, 1.04 + Math.random() * 0.12);
              setToySpeech("히히~ 쓰담쓰담 너무 기분 좋아요! 💖🥰");
            }
          }
        }
        return;
      }

      ensureBgmPlaying();
      // 3. Surprise Heart Egg tap!
      if (toy.eggActive && Math.hypot(x - cx, y - cy) <= charSize * 0.65) {
        tapSurpriseHeartEgg();
        renderToyActionTray();
        return;
      }

      // 4. Tap Character -> Joyful Spring Jump + Giggle & Hearts (every 3rd belly tap = hilarious rainbow fart!)
      if (!toy.eggActive && Math.hypot(x - charHitX, y - charHitY) <= charSize * 0.56) {
        if (y > charHitY + charSize * 0.06) {
          toy.bellyTaps += 1;
          if (toy.bellyTaps >= 3) {
            toy.bellyTaps = 0;
            triggerToySnack(TOY_SNACKS[4]);
            return;
          }
        }
        toy.reactType = "giggle";
        toy.reactTimer = 1.35;
        toy.reactDuration = 1.35;
        queueCharJump(1.02, false);
        A.jelly = 1.0;
        A.blush = 1.0;
        playSfx("giggle", 0.72, 1.0 + Math.random() * 0.14);
        spawnToyParticles(x, y, "heart", 24);
        speakReact("react_giggle");
        setToySpeech("히히히! 간지러워요! 또 만져줘요! 💖😆");
        return;
      }

      // 5. Tap Lower Stage Pedestal -> Character excitedly trots/hops over to where you tapped!
      if (!toy.eggActive && y >= groundY - charSize * 0.38 && y <= groundY + charSize * 0.35) {
        const clampedTarget = Math.max(-roamLimit, Math.min(roamLimit, x - cx));
        A.targetX = clampedTarget;
        A.aiState = "walk";
        A.aiTimer = 3.2;
        playSfx("pop", 0.52, 1.12);
        spawnGroundRing(cx + clampedTarget, groundY, "rgba(255, 255, 255, 0.85)", 54);
        spawnToyParticles(x, y, "star", 10);
        return;
      }

      // 6. Tap open sky -> Rainbow heart fireworks + floating clickable soap bubble!
      playSfx("sparkle", 0.58, 0.96 + Math.random() * 0.22);
      spawnToyParticles(x, y, Math.random() < 0.5 ? "heart" : "star", 18);
      toy.bubbles.push({
        x, y,
        r: 28 + Math.random() * 18,
        vy: -(54 + Math.random() * 32),
        wobblePhase: Math.random() * Math.PI * 2,
        hue: Math.floor(Math.random() * 360),
      });
    }

    cv.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      handleStageHit(ev, false);
    });
    cv.addEventListener("pointermove", (ev) => {
      const r = cv.getBoundingClientRect();
      toy.anim.pointerX = ev.clientX - r.left;
      toy.anim.pointerY = ev.clientY - r.top;
      toy.anim.pointerActive = true;
      if (ev.buttons > 0 || ev.pointerType === "touch") handleStageHit(ev, true);
    });
    cv.addEventListener("pointerup", () => { toy.anim.pointerActive = false; });
    cv.addEventListener("pointercancel", () => { toy.anim.pointerActive = false; });
    cv.addEventListener("pointerleave", () => { toy.anim.pointerActive = false; });

    document.querySelectorAll("[data-toychar]").forEach((btn) => {
      btn.onclick = () => {
        ensureBgmPlaying();
        toy.charId = btn.getAttribute("data-toychar") || "gwiryeong";
        toySoapLevel = 0;
        toy.bubbles = [];
        document.querySelectorAll("[data-toychar]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-toychar") === toy.charId);
        });
        toy.eggActive = false;
        toy.anim.x = 0;
        toy.anim.targetX = 0;
        toy.anim.aiState = "idle";
        toy.anim.aiTimer = 1.6;
        const prof = CHAR_MOTION_PROFILE[toy.charId] || CHAR_MOTION_PROFILE.gwiryeong;
        triggerToyTransformFx(state.langMode === "vi" ? (prof.greetingVi || prof.greeting) : prof.greeting);
      };
    });

    document.querySelectorAll("[data-toymode]").forEach((btn) => {
      btn.onclick = () => {
        playSfx("pop", 0.52, 1.1);
        setToyMode(btn.getAttribute("data-toymode") || "magic");
      };
    });

    const bMem = document.getElementById("btnToyToMemory");
    if (bMem) bMem.onclick = () => { playSfx("pop", 0.55, 1.1); openMemoryGame(memCurrentPairs, memCurrentTheme); };
    const bCol = document.getElementById("btnToyToColor");
    if (bCol) bCol.onclick = () => { playSfx("pop", 0.55); openColorMenu(); };
    const bWld = document.getElementById("btnToyToWorld");
    if (bWld) bWld.onclick = () => { playSfx("pop", 0.55); showView("viewHome"); };
    const bBgm = document.getElementById("btnToyBgm");
    if (bBgm) {
      bBgm.onclick = () => {
        state.bgmEnabled = !state.bgmEnabled;
        saveState();
        applyBgmVolume();
        refreshHUD();
        bBgm.textContent = state.bgmEnabled ? "🎵" : "🔇";
        playSfx("pop", 0.45);
      };
    }
    const bPar = document.getElementById("btnToyParent");
    if (bPar) bPar.onclick = openParentGate;
    const bPuz = document.getElementById("btnToyToPuzzle");
    if (bPuz) bPuz.onclick = () => { playSfx("pop", 0.55, 1.12); openShadowGame(shadowCurrentTheme); };
    const bTLang = document.getElementById("btnToyLang");
    if (bTLang) bTLang.onclick = cycleGlobalLanguage;
    const bHLang = document.getElementById("btnHomeLang");
    if (bHLang) bHLang.onclick = cycleGlobalLanguage;
    const bAdv = document.getElementById("btnToyToAdventure");
    if (bAdv) bAdv.onclick = () => { playSfx("sparkle", 0.6, 1.15); if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.open(); };
    const bMus = document.getElementById("btnToyToMusic");
    if (bMus) bMus.onclick = () => { playSfx("sparkle", 0.6, 1.15); if (window.KKORYONG_MUSIC) window.KKORYONG_MUSIC.open("ddr"); };
    const bSty = document.getElementById("btnToyToStory");
    if (bSty) bSty.onclick = () => { playSfx("sparkle", 0.58, 1.12); if (window.KKORYONG_STORYBOOK) window.KKORYONG_STORYBOOK.open(); };
    const bTrc = document.getElementById("btnToyToTrace");
    if (bTrc) bTrc.onclick = () => { playSfx("pop", 0.55, 1.15); if (window.KKORYONG_TRACING) window.KKORYONG_TRACING.open(); };
    const bStk = document.getElementById("btnToyToStickers");
    if (bStk) bStk.onclick = () => { playSfx("sparkle", 0.55, 1.15); openStickerBook(); };
    const bOpenPlay = document.getElementById("btnOpenPlayground");
    if (bOpenPlay) bOpenPlay.onclick = () => { playSfx("sparkle", 0.6); showView("viewPlayground"); };
  }

  // ============================================================================
  // v21: 24-STICKER COLLECTIBLE ALBUM + SHADOW MATCHING + 4/6/9 JIGSAW PUZZLE
  // ============================================================================
  const STICKER_ALBUM = [
    { id: "gwiryeong",  ko: "귀룡이",   vi: "Gwiryeong",  emoji: "💙", img: "./assets/gwiryeong.png?v=19",  tint: "#FCE7F3", sayWord: "gwiryeong" },
    { id: "kkoryong",   ko: "꼬룡이",   vi: "Kkoryong",   emoji: "💚", img: "./assets/kkoryong.png?v=19",   tint: "#DCFCE7", sayWord: "kkoryong" },
    { id: "ttungryong", ko: "뚱룡이",   vi: "Ttungryong", emoji: "🩷", img: "./assets/ttungryong.png?v=19", tint: "#FFEDD5", sayWord: "ttungryong" },
    { id: "naryong",    ko: "나룡이",   vi: "Naryong",    emoji: "💛", img: "./assets/naryong.png?v=19",    tint: "#EDE9FE", sayWord: "naryong" },
    { id: "tiara",      ko: "마법 왕관", vi: "Vương miện", emoji: "👑", img: "./assets/prop_tiara_3d.png",  tint: "#FEF3C7", sayReact: "transform" },
    { id: "wand",       ko: "별 마법봉", vi: "Đũa phép",   emoji: "🪄", img: "./assets/prop_wand_3d.png",   tint: "#FCE7F3", sayReact: "transform" },
    { id: "heart_egg",  ko: "하트알",   vi: "Trứng tim",  emoji: "🥚", img: "./assets/sprite_heart_egg.png", tint: "#FFE4E6", sayReact: "egg" },
    { id: "airship",    ko: "열기구",   vi: "Khinh khí cầu", emoji: "🎈", img: "./assets/sprite_airship.png", tint: "#E0F2FE", sayReact: "giggle" },
    { id: "duck",       ko: "오리",     vi: "Con vịt",    emoji: "🦆", tint: "#FEF08A", sayWord: "duck" },
    { id: "rabbit",     ko: "토끼",     vi: "Con thỏ",    emoji: "🐰", tint: "#FCE7F3", sayWord: "rabbit" },
    { id: "butterfly",  ko: "나비",     vi: "Con bướm",   emoji: "🦋", tint: "#DDD6FE", sayWord: "butterfly" },
    { id: "whale",      ko: "고래",     vi: "Cá voi",     emoji: "🐳", tint: "#BAE6FD", sayWord: "whale" },
    { id: "turtle",     ko: "거북이",   vi: "Con rùa",    emoji: "🐢", tint: "#BBF7D0", sayWord: "turtle" },
    { id: "octopus",    ko: "문어",     vi: "Bạch tuộc",  emoji: "🐙", tint: "#FBCFE8", sayWord: "octopus" },
    { id: "apple",      ko: "사과",     vi: "Quả táo",    emoji: "🍎", tint: "#FECACA", sayWord: "apple" },
    { id: "donut",      ko: "도넛",     vi: "Bánh donut", emoji: "🍩", tint: "#FDE68A", sayWord: "donut" },
    { id: "cake",       ko: "케이크",   vi: "Bánh kem",   emoji: "🎂", tint: "#FBCFE8", sayWord: "cake" },
    { id: "icecream",   ko: "아이스크림", vi: "Kem",       emoji: "🍦", tint: "#DBEAFE", sayWord: "icecream" },
    { id: "cookie",     ko: "쿠키",     vi: "Bánh quy",   emoji: "🍪", tint: "#FED7AA", sayWord: "cookie" },
    { id: "pizza",      ko: "피자",     vi: "Pizza",      emoji: "🍕", tint: "#FEF08A", sayWord: "pizza" },
    { id: "rocket",     ko: "로켓",     vi: "Tên lửa",    emoji: "🚀", tint: "#C7D2FE", sayWord: "rocket" },
    { id: "planet",     ko: "행성",     vi: "Hành tinh",  emoji: "🪐", tint: "#DDD6FE", sayWord: "planet" },
    { id: "moon",       ko: "달",       vi: "Mặt trăng",  emoji: "🌙", tint: "#FEF08A", sayWord: "moon" },
    { id: "rainbow",    ko: "무지개",   vi: "Cầu vồng",   emoji: "🌈", tint: "#BAE6FD", sayWord: "rainbow" },
  ];

  function ensureStickerState() {
    if (!Array.isArray(state.collectedStickers)) {
      state.collectedStickers = ["gwiryeong", "kkoryong"]; // 2 starter stickers so album feels welcoming!
    }
    return state.collectedStickers;
  }

  function awardRandomSticker(preferredId = null) {
    const owned = ensureStickerState();
    let picked = null;
    if (preferredId) {
      const exact = STICKER_ALBUM.find((s) => s.id === preferredId && !owned.includes(s.id));
      if (exact) picked = exact;
    }
    if (!picked) {
      const remaining = STICKER_ALBUM.filter((s) => !owned.includes(s.id));
      if (remaining.length > 0) {
        picked = remaining[Math.floor(Math.random() * remaining.length)];
      }
    }
    if (picked) {
      owned.push(picked.id);
      saveState();
      return { sticker: picked, isNew: true, total: owned.length, max: STICKER_ALBUM.length };
    }
    const bonus = STICKER_ALBUM[Math.floor(Math.random() * STICKER_ALBUM.length)];
    return { sticker: bonus, isNew: false, total: owned.length, max: STICKER_ALBUM.length };
  }

  function openStickerBook() {
    const owned = ensureStickerState();
    const pill = document.getElementById("stickerCountPill");
    if (pill) pill.textContent = `🌟 ${owned.length} / ${STICKER_ALBUM.length}`;
    const grid = document.getElementById("stickerBookGrid");
    if (grid) {
      grid.innerHTML = "";
      STICKER_ALBUM.forEach((stk) => {
        const isOwned = owned.includes(stk.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `sticker-album-card ${isOwned ? "owned" : "locked"}`;
        const visual = stk.img
          ? `<img class="stk-art-img" src="${stk.img}" alt="${stk.ko}" />`
          : `<div class="stk-emoji-badge" style="background:${stk.tint};">${stk.emoji}</div>`;
        card.innerHTML = `
          <div class="stk-visual-box">${visual}</div>
          <div class="stk-ko">${isOwned ? stk.ko : "???"}</div>
          <div class="stk-vi">${isOwned ? stk.vi : "놀면 열려요!"}</div>
        `;
        card.onclick = () => {
          if (isOwned) {
            playSfx("sparkle", 0.58, 1.12);
            speakMemoryCard(stk);
            card.classList.remove("stk-pop");
            void card.offsetWidth;
            card.classList.add("stk-pop");
            const ban = document.getElementById("stickerBookBanner");
            if (ban) ban.textContent = `✨ ${stk.emoji} ${stk.ko} (${stk.vi})! 반짝반짝 멋져요!`;
          } else {
            playSfx("pop", 0.35, 0.85);
            const ban = document.getElementById("stickerBookBanner");
            if (ban) ban.textContent = "🎁 카드·그림자·퍼즐·색칠을 1판 깨면 이 스티커를 모을 수 있어요!";
          }
        };
        grid.appendChild(card);
      });
    }
    showView("viewStickerBook");
  }

  // ---- Shared Floating Touch/Mouse Drag Controller ----
  const dragGhostEl = document.getElementById("dragFloatGhost");
  let activeDragSession = null;

  function startPointerDrag({ ev, sourceEl, renderGhostHTML, dropSelector, onDrop, onTapFallback }) {
    ev.preventDefault();
    const startX = ev.clientX;
    const startY = ev.clientY;
    let moved = false;
    let lastHover = null;

    const moveHandler = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        if (dragGhostEl) {
          dragGhostEl.innerHTML = renderGhostHTML();
          dragGhostEl.style.display = "flex";
        }
        sourceEl.classList.add("dragging-origin");
      }
      if (moved && dragGhostEl) {
        dragGhostEl.style.left = `${e.clientX}px`;
        dragGhostEl.style.top = `${e.clientY}px`;
        dragGhostEl.style.visibility = "hidden";
        const under = document.elementFromPoint(e.clientX, e.clientY);
        dragGhostEl.style.visibility = "visible";
        const zone = under ? under.closest(dropSelector) : null;
        if (lastHover && lastHover !== zone) lastHover.classList.remove("drag-over");
        if (zone) zone.classList.add("drag-over");
        lastHover = zone;
      }
    };

    const upHandler = (e) => {
      window.removeEventListener("pointermove", moveHandler);
      window.removeEventListener("pointerup", upHandler);
      window.removeEventListener("pointercancel", upHandler);
      if (lastHover) lastHover.classList.remove("drag-over");
      sourceEl.classList.remove("dragging-origin");
      if (dragGhostEl) {
        dragGhostEl.style.display = "none";
        dragGhostEl.innerHTML = "";
      }
      activeDragSession = null;

      if (!moved) {
        if (onTapFallback) onTapFallback();
        return;
      }
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const zone = under ? under.closest(dropSelector) : null;
      if (zone && onDrop) onDrop(zone);
    };

    activeDragSession = { moveHandler, upHandler };
    window.addEventListener("pointermove", moveHandler, { passive: false });
    window.addEventListener("pointerup", upHandler);
    window.addEventListener("pointercancel", upHandler);
  }

  // ---- GAME A: SHADOW MATCHING PUZZLE (#viewShadowPlay) ----
  let shadowCurrentTheme = "brothers";
  let shadowState = null;

  function openShadowGame(themeId = shadowCurrentTheme || "brothers") {
    shadowCurrentTheme = ["brothers", "animals", "bakery", "space"].includes(themeId) ? themeId : "brothers";
    showView("viewShadowPlay");
    document.querySelectorAll("[data-shadowtheme]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-shadowtheme") === shadowCurrentTheme);
    });
    shadowState = {
      themeId: shadowCurrentTheme,
      round: 1,
      totalRounds: 4,
      items: [],
      matchedKeys: new Set(),
      selectedPieceKey: null,
    };
    startShadowRound();
  }

  function startShadowRound() {
    if (!shadowState) return;
    const pool = (MEMORY_THEMES[shadowState.themeId] && MEMORY_THEMES[shadowState.themeId].cards) || MEMORY_THEMES.brothers.cards;
    const count = shadowState.round <= 2 ? 3 : 4;
    const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
    shadowState.items = chosen;
    shadowState.matchedKeys = new Set();
    shadowState.selectedPieceKey = null;

    const pill = document.getElementById("shadowRoundPill");
    if (pill) pill.textContent = `⭐ ${shadowState.round} / ${shadowState.totalRounds}`;
    const ban = document.getElementById("shadowBanner");
    if (ban) ban.textContent = "👤 그림자에 꼭 맞는 친구를 끌어오거나 톡 눌러 맞춰요!";
    renderShadowBoard();
  }

  function renderShadowVisual(item, isSilhouette) {
    if (item.img) {
      return `<img class="shadow-art-img ${isSilhouette ? "silhouette-img" : ""}" src="${item.img}" alt="${item.ko}" draggable="false" />`;
    }
    return `<div class="shadow-emoji-art ${isSilhouette ? "silhouette-emoji" : ""}" style="${isSilhouette ? "" : `background:${item.tint || "#FEF3C7"};`}">${item.emoji}</div>`;
  }

  function renderShadowBoard() {
    if (!shadowState) return;
    const targetsEl = document.getElementById("shadowTargetsGrid");
    const trayEl = document.getElementById("shadowPiecesTray");
    if (!targetsEl || !trayEl) return;

    targetsEl.innerHTML = "";
    targetsEl.style.gridTemplateColumns = `repeat(${shadowState.items.length <= 3 ? 3 : 2}, minmax(0, 1fr))`;

    shadowState.items.forEach((item) => {
      const isMatched = shadowState.matchedKeys.has(item.key);
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = `shadow-slot ${isMatched ? "matched" : ""}`;
      slot.setAttribute("data-shadow-key", item.key);
      slot.innerHTML = `
        <div class="shadow-slot-art">${renderShadowVisual(item, !isMatched)}</div>
        <div class="shadow-slot-lbl">${isMatched ? `⭐ ${item.ko}` : "누구일까?"}</div>
      `;
      slot.onclick = () => {
        if (isMatched) {
          speakMemoryCard(item);
          return;
        }
        if (shadowState.selectedPieceKey) {
          attemptShadowMatch(shadowState.selectedPieceKey, item.key, slot);
        } else {
          playSfx("pop", 0.35, 0.9);
          const ban = document.getElementById("shadowBanner");
          if (ban) ban.textContent = "👇 먼저 아래에서 컬러 친구를 톡 누르거나 끌어와 보세요!";
        }
      };
      targetsEl.appendChild(slot);
    });

    trayEl.innerHTML = "";
    const shuffledPieces = [...shadowState.items].sort((a, b) => a.key.localeCompare(b.key)).reverse();
    // Deterministic shuffle per round so pieces don't jump on tap
    if (!shadowState.trayOrder) {
      shadowState.trayOrder = [...shadowState.items].sort(() => Math.random() - 0.5).map((x) => x.key);
    }
    const ordered = shadowState.trayOrder
      .map((k) => shadowState.items.find((x) => x.key === k))
      .filter(Boolean);

    ordered.forEach((item) => {
      const isUsed = shadowState.matchedKeys.has(item.key);
      const piece = document.createElement("button");
      piece.type = "button";
      piece.className = `shadow-piece ${isUsed ? "used" : ""} ${shadowState.selectedPieceKey === item.key ? "selected" : ""}`;
      piece.innerHTML = `
        <div class="shadow-piece-art">${renderShadowVisual(item, false)}</div>
        <div class="shadow-piece-lbl">${item.ko}</div>
      `;
      if (!isUsed) {
        piece.addEventListener("pointerdown", (ev) => {
          startPointerDrag({
            ev,
            sourceEl: piece,
            renderGhostHTML: () => `<div class="drag-ghost-card">${renderShadowVisual(item, false)}</div>`,
            dropSelector: ".shadow-slot",
            onDrop: (zone) => {
              const targetKey = zone.getAttribute("data-shadow-key");
              attemptShadowMatch(item.key, targetKey, zone);
            },
            onTapFallback: () => {
              playSfx("pop", 0.5, 1.1);
              speakMemoryCard(item);
              shadowState.selectedPieceKey = shadowState.selectedPieceKey === item.key ? null : item.key;
              const ban = document.getElementById("shadowBanner");
              if (ban && shadowState.selectedPieceKey) {
                ban.textContent = `👆 이제 위에서 "${item.ko}" 그림자를 톡 눌러봐요!`;
              }
              renderShadowBoard();
            },
          });
        });
      }
      trayEl.appendChild(piece);
    });
  }

  function attemptShadowMatch(pieceKey, targetKey, slotEl) {
    if (!shadowState || shadowState.matchedKeys.has(targetKey)) return;
    if (pieceKey === targetKey) {
      const item = shadowState.items.find((x) => x.key === pieceKey);
      shadowState.matchedKeys.add(pieceKey);
      shadowState.selectedPieceKey = null;
      playSfx("sparkle", 0.68, 1.15);
      playSfx("coin", 0.5, 1.1);
      if (item) speakMemoryCard(item);
      const ban = document.getElementById("shadowBanner");
      if (ban && item) ban.textContent = `🎉 찰칵! "${item.ko}" 그림자를 딱 맞혔어요! ✨`;
      renderShadowBoard();

      if (shadowState.matchedKeys.size >= shadowState.items.length) {
        if (shadowState.round < shadowState.totalRounds) {
          shadowState.round += 1;
          shadowState.trayOrder = null;
          setTimeout(() => {
            playSfx("chime", 0.55);
            startShadowRound();
          }, 820);
        } else {
          const reward = 6;
          state.paint += reward;
          const stkRes = awardRandomSticker();
        if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.markStepDone("focus");
          saveState();
          refreshHUD();
          const stkLine = stkRes && stkRes.sticker
            ? `\n${stkRes.isNew ? "🌟 새 스티커 획득!" : "✨ 반짝 스티커!"} [${stkRes.sticker.emoji} ${stkRes.sticker.ko}] (${stkRes.total}/${stkRes.max})`
            : "";
          setTimeout(() => {
            playSfx("fanfare", 0.72);
            setTimeout(() => speakPraise(false), 480);
            openRewardModal({
              img: (stkRes && stkRes.sticker && stkRes.sticker.img) || "./assets/kkoryong.png",
              title: "👤 그림자 짝맞추기 완벽 성공! 🎉",
              desc: `눈썰미 최고!! 마법 물감 🎨 +${reward}개 선물!${stkLine}`,
              buttons: [
                { label: "🧩 조각 퍼즐도 해볼까요?", cls: "candy-btn candy-pink", onClick: () => openPuzzleGame() },
                { label: "📒 스티커북 보기!", cls: "candy-btn candy-blue", onClick: () => openStickerBook() },
                { label: "👤 그림자 한 판 더!", cls: "candy-btn candy-green", onClick: () => openShadowGame(shadowCurrentTheme) },
                { label: "💖 놀이터로", cls: "back-btn", onClick: () => showView("viewPlayground") },
              ],
            });
          }, 520);
        }
      }
    } else {
      playSfx("pop", 0.32, 0.72);
      if (slotEl) {
        slotEl.classList.remove("wrong-shake");
        void slotEl.offsetWidth;
        slotEl.classList.add("wrong-shake");
      }
      const ban = document.getElementById("shadowBanner");
      if (ban) ban.textContent = "모양이 조금 달라요! 다른 그림자를 찾아볼까요? 💪";
    }
  }

  // ---- GAME B: 4/6/9-PIECE JIGSAW DRAG PUZZLE (#viewPuzzlePlay) ----
  const PUZZLE_PICTURES = {
    gwiryeong:  { ko: "귀룡이",   src: "./assets/gwiryeong.png?v=19",  bg1: "#FCE7F3", bg2: "#FDE68A", sayWord: "gwiryeong",  isChar: true },
    kkoryong:   { ko: "꼬룡이",   src: "./assets/kkoryong.png?v=19",   bg1: "#DCFCE7", bg2: "#BAE6FD", sayWord: "kkoryong",   isChar: true },
    ttungryong: { ko: "뚱룡이",   src: "./assets/ttungryong.png?v=19", bg1: "#FFEDD5", bg2: "#FBCFE8", sayWord: "ttungryong", isChar: true },
    naryong:    { ko: "나룡이",   src: "./assets/naryong.png?v=19",    bg1: "#EDE9FE", bg2: "#FEF9C3", sayWord: "naryong",    isChar: true },
    castle:     { ko: "하트성",   src: "./assets/bg_magic_stage.jpg",  bg1: "#FCE7F3", bg2: "#E0E7FF", sayReact: "transform", isChar: false },
    village:    { ko: "동화마을", src: "./assets/bg_village.jpg",      bg1: "#DCFCE7", bg2: "#FEF3C7", sayReact: "giggle",    isChar: false },
  };
  const puzzleImageCache = {};
  let puzCurrentPic = "gwiryeong";
  let puzCurrentSize = 4; // 4 (2x2), 6 (3x2), 9 (3x3)
  let puzState = null;

  function getPuzzleCompositeUrl(picId, cb) {
    if (puzzleImageCache[picId]) {
      cb(puzzleImageCache[picId]);
      return;
    }
    const def = PUZZLE_PICTURES[picId] || PUZZLE_PICTURES.gwiryeong;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, def.bg1);
      grad.addColorStop(1, def.bg2);
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 512);

      if (def.isChar) {
        // Decorative pastel polka/star backdrop so every edge tile is visually rich & distinguishable!
        g.save();
        g.fillStyle = "rgba(255,255,255,0.45)";
        g.beginPath();
        g.arc(256, 265, 200, 0, Math.PI * 2);
        g.fill();
        const dots = [[70,80,"#F472B6"],[442,88,"#38BDF8"],[76,434,"#FBBF24"],[438,430,"#A78BFA"],[256,56,"#FB7185"],[58,256,"#34D399"],[454,256,"#F59E0B"]];
        dots.forEach(([x, y, col]) => {
          g.fillStyle = col;
          g.globalAlpha = 0.55;
          g.beginPath();
          g.arc(x, y, 22, 0, Math.PI * 2);
          g.fill();
        });
        g.restore();
        const pad = 34;
        const maxS = 512 - pad * 2;
        const scale = Math.min(maxS / img.naturalWidth, maxS / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        g.drawImage(img, (512 - dw) / 2, (512 - dh) / 2 + 8, dw, dh);
      } else {
        // Center-crop square cover
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;
        g.drawImage(img, sx, sy, side, side, 0, 0, 512, 512);
      }
      const url = c.toDataURL("image/png");
      puzzleImageCache[picId] = url;
      cb(url);
    };
    img.onerror = () => cb(def.src);
    img.src = def.src;
  }

  function openPuzzleGame(picId = puzCurrentPic || "gwiryeong", size = puzCurrentSize || 4) {
    puzCurrentPic = PUZZLE_PICTURES[picId] ? picId : "gwiryeong";
    puzCurrentSize = [4, 6, 9].includes(size) ? size : 4;
    showView("viewPuzzlePlay");

    document.querySelectorAll("[data-puzpic]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-puzpic") === puzCurrentPic);
    });
    document.querySelectorAll("[data-puzsize]").forEach((b) => {
      b.classList.toggle("active", Number(b.getAttribute("data-puzsize")) === puzCurrentSize);
    });

    const cols = puzCurrentSize === 4 ? 2 : 3;
    const rows = puzCurrentSize === 9 ? 3 : 2;
    const total = cols * rows;
    const trayOrder = Array.from({ length: total }, (_, i) => i).sort(() => Math.random() - 0.5);

    puzState = {
      picId: puzCurrentPic,
      cols,
      rows,
      total,
      placed: new Set(),
      trayOrder,
      selectedPiece: null,
      imgUrl: "",
    };

    const ban = document.getElementById("puzzleBanner");
    if (ban) ban.textContent = `🧩 ${PUZZLE_PICTURES[puzCurrentPic].ko} 조각을 끌어다 빈칸에 찰칵 맞춰보세요!`;

    getPuzzleCompositeUrl(puzCurrentPic, (url) => {
      if (!puzState || puzState.picId !== puzCurrentPic) return;
      puzState.imgUrl = url;
      renderPuzzleBoard();
    });
  }

  function puzzleTileBgStyle(idx, cols, rows, url) {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const posX = cols > 1 ? (c / (cols - 1)) * 100 : 50;
    const posY = rows > 1 ? (r / (rows - 1)) * 100 : 50;
    return `background-image:url('${url}');background-size:${cols * 100}% ${rows * 100}%;background-position:${posX}% ${posY}%;`;
  }

  function renderPuzzleBoard() {
    if (!puzState) return;
    const board = document.getElementById("puzzleBoard");
    const tray = document.getElementById("puzzleTray");
    const pill = document.getElementById("puzzleProgressPill");
    if (!board || !tray) return;

    const { cols, rows, total, placed, imgUrl } = puzState;
    if (pill) pill.textContent = `🧩 ${placed.size} / ${total}`;

    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    board.style.aspectRatio = `${cols} / ${rows}`;
    board.classList.toggle("completed", placed.size >= total);
    board.innerHTML = "";

    // Translucent guide backdrop inside puzzle board
    board.style.backgroundImage = `linear-gradient(rgba(255,255,255,0.74), rgba(255,255,255,0.74)), url('${imgUrl}')`;
    board.style.backgroundSize = "100% 100%";

    for (let i = 0; i < total; i++) {
      const isPlaced = placed.has(i);
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = `puzzle-slot ${isPlaced ? "filled" : ""}`;
      slot.setAttribute("data-puz-slot", String(i));
      if (isPlaced) {
        slot.setAttribute("style", puzzleTileBgStyle(i, cols, rows, imgUrl));
      } else {
        slot.innerHTML = `<span class="puz-slot-num">${i + 1}</span>`;
      }
      slot.onclick = () => {
        if (isPlaced) return;
        if (puzState.selectedPiece !== null) {
          attemptPuzzlePlace(puzState.selectedPiece, i, slot);
        } else {
          playSfx("pop", 0.32, 0.9);
          const ban = document.getElementById("puzzleBanner");
          if (ban) ban.textContent = "👇 먼저 아래 조각을 톡 누르거나 끌어와 보세요!";
        }
      };
      board.appendChild(slot);
    }

    tray.innerHTML = "";
    puzState.trayOrder.forEach((pieceIdx) => {
      if (placed.has(pieceIdx)) return;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `puzzle-piece ${puzState.selectedPiece === pieceIdx ? "selected" : ""}`;
      const bgStyle = puzzleTileBgStyle(pieceIdx, cols, rows, imgUrl);
      tile.setAttribute("style", bgStyle);
      tile.innerHTML = `<span class="puz-piece-badge">${pieceIdx + 1}</span>`;

      tile.addEventListener("pointerdown", (ev) => {
        startPointerDrag({
          ev,
          sourceEl: tile,
          renderGhostHTML: () => `<div class="drag-ghost-puzzle" style="${bgStyle}"></div>`,
          dropSelector: ".puzzle-slot",
          onDrop: (zone) => {
            const targetIdx = Number(zone.getAttribute("data-puz-slot"));
            attemptPuzzlePlace(pieceIdx, targetIdx, zone);
          },
          onTapFallback: () => {
            playSfx("pop", 0.48, 1.1);
            puzState.selectedPiece = puzState.selectedPiece === pieceIdx ? null : pieceIdx;
            const ban = document.getElementById("puzzleBanner");
            if (ban && puzState.selectedPiece !== null) {
              ban.textContent = `👆 이제 위 퍼즐 판에서 ${pieceIdx + 1}번 자리를 톡 눌러봐요!`;
            }
            renderPuzzleBoard();
          },
        });
      });
      tray.appendChild(tile);
    });
  }

  function attemptPuzzlePlace(pieceIdx, slotIdx, slotEl) {
    if (!puzState || puzState.placed.has(slotIdx)) return;
    if (pieceIdx === slotIdx) {
      puzState.placed.add(pieceIdx);
      puzState.selectedPiece = null;
      playSfx("sparkle", 0.65, 1.05 + puzState.placed.size * 0.05);
      playSfx("coin", 0.45, 1.1);
      const ban = document.getElementById("puzzleBanner");
      if (ban) ban.textContent = `✨ 찰칵! ${puzState.placed.size}/${puzState.total} 조각 맞췄어요!`;
      renderPuzzleBoard();

      if (puzState.placed.size >= puzState.total) {
        const def = PUZZLE_PICTURES[puzState.picId];
        if (def) speakMemoryCard(def);
        const reward = puzState.total === 9 ? 9 : puzState.total === 6 ? 7 : 5;
        state.paint += reward;
        const stkRes = awardRandomSticker(puzState.picId);
        if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.markStepDone("focus");
        saveState();
        refreshHUD();
        const picKeys = Object.keys(PUZZLE_PICTURES);
        const nextPic = picKeys[(picKeys.indexOf(puzCurrentPic) + 1) % picKeys.length];
        const stkLine = stkRes && stkRes.sticker
          ? `\n${stkRes.isNew ? "🌟 새 스티커 획득!" : "✨ 반짝 스티커!"} [${stkRes.sticker.emoji} ${stkRes.sticker.ko}] (${stkRes.total}/${stkRes.max})`
          : "";
        setTimeout(() => {
          playSfx("fanfare", 0.72);
          setTimeout(() => speakPraise(false), 500);
          openRewardModal({
            img: (def && def.src) || "./assets/gwiryeong.png",
            title: `🧩 ${def ? def.ko : "꼬룡이"} 퍼즐 완성!! 🎉`,
            desc: `${puzState.total}조각을 혼자서 다 맞췄어요! 물감 🎨 +${reward}개 선물!${stkLine}`,
            buttons: [
              { label: `🧩 다음 그림 (${PUZZLE_PICTURES[nextPic].ko})!`, cls: "candy-btn candy-pink", onClick: () => openPuzzleGame(nextPic, puzCurrentSize) },
              { label: "📒 스티커북 보기!", cls: "candy-btn candy-blue", onClick: () => openStickerBook() },
              { label: puzCurrentSize < 9 ? `👑 ${puzCurrentSize === 4 ? 6 : 9}조각 도전!` : "👤 그림자 맞추기!", cls: "candy-btn candy-green", onClick: () => puzCurrentSize < 9 ? openPuzzleGame(puzCurrentPic, puzCurrentSize === 4 ? 6 : 9) : openShadowGame() },
              { label: "💖 놀이터로", cls: "back-btn", onClick: () => showView("viewPlayground") },
            ],
          });
        }, 620);
      }
    } else {
      playSfx("pop", 0.3, 0.74);
      if (slotEl) {
        slotEl.classList.remove("wrong-shake");
        void slotEl.offsetWidth;
        slotEl.classList.add("wrong-shake");
      }
      const ban = document.getElementById("puzzleBanner");
      if (ban) ban.textContent = `여기가 아니에요! 숫자 힌트(${pieceIdx + 1})를 보고 맞춰봐요 💪`;
    }
  }

  // Wire Focus Tabs (Shadow <-> Puzzle), Theme & Size Controls
  document.querySelectorAll("[data-focusmode]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.1);
      const fm = btn.getAttribute("data-focusmode");
      if (fm === "shadow") openShadowGame(shadowCurrentTheme);
      if (fm === "puzzle") openPuzzleGame(puzCurrentPic, puzCurrentSize);
    };
  });
  document.querySelectorAll("[data-shadowtheme]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.08);
      openShadowGame(btn.getAttribute("data-shadowtheme") || "brothers");
    };
  });
  document.querySelectorAll("[data-puzpic]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.08);
      openPuzzleGame(btn.getAttribute("data-puzpic") || "gwiryeong", puzCurrentSize);
    };
  });
  document.querySelectorAll("[data-puzsize]").forEach((btn) => {
    btn.onclick = () => {
      playSfx("pop", 0.5, 1.12);
      openPuzzleGame(puzCurrentPic, Number(btn.getAttribute("data-puzsize")) || 4);
    };
  });

  // ==================== v23: PWA SERVICE WORKER + INSTALL + LOCAL PLAYTIME TRACKER ====================
  let deferredPwaPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    const btn = document.getElementById("btnInstallPwaApp");
    if (btn) btn.textContent = "📲 폰 홈화면에 꼬룡이 앱 바로 설치!";
  });

  const btnInstallPwa = document.getElementById("btnInstallPwaApp");
  if (btnInstallPwa) {
    btnInstallPwa.onclick = async () => {
      if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        await deferredPwaPrompt.userChoice;
        deferredPwaPrompt = null;
      } else {
        showToast("📱 사파리/크롬 공유 버튼 → '홈 화면에 추가'를 누르면 진짜 앱으로 설치돼요!");
      }
    };
  }

  document.querySelectorAll("[data-setage]").forEach((btn) => {
    btn.onclick = () => {
      state.ageTier = btn.getAttribute("data-setage") || "age45";
      saveState();
      refreshHUD();
      applyAgeTierMenuSimplification();
      renderParentDashboard();
      playSfx("pop", 0.5, 1.1);
      showToast(isSimpleKidsTier() ? "🌱 4~5세 유아 심플 모드로 전환했어요!" : "🚀 6~7세 전체 탐험 모드로 전환했어요!");
    };
  });

  // Local-only playtime counter (increments every 15s while visible)
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if (!state.playSecByDay) state.playSecByDay = {};
    const k = getTodayKey();
    state.playSecByDay[k] = (state.playSecByDay[k] || 0) + 15;
    saveState();
  }, 15000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }


  // ==================== v26: GLOBAL LANGUAGE CONTEXT SYNC (KO / VI / BOTH) ====================
  function cycleGlobalLanguage() {
    const order = ["both", "ko", "vi"];
    state.langMode = order[(order.indexOf(state.langMode || "both") + 1) % order.length];
    saveState();
    refreshHUD();
    applyGlobalLanguageUI();
    playSfx("pop", 0.52, 1.12);
    const toastMap = {
      both: "🇰🇷+🇻🇳 한·베 동시 모드로 전환했어요!",
      ko: "🇰🇷 한국어 전용 모드로 전환했어요!",
      vi: "🇻🇳 Đã chuyển sang chế độ Tiếng Việt!",
    };
    showToast(toastMap[state.langMode] || toastMap.both);
  }

  function applyGlobalLanguageUI() {
    const lang = state.langMode || "both";
    const isVi = lang === "vi";
    const shortLbl = lang === "both" ? "🇰🇷+🇻🇳 한·베" : lang === "ko" ? "🇰🇷 한국어" : "🇻🇳 Tiếng Việt";
    const miniLbl = lang === "both" ? "🇰🇷+🇻🇳" : lang === "ko" ? "🇰🇷 KO" : "🇻🇳 VI";

    const bToyLang = document.getElementById("btnToyLang");
    if (bToyLang) bToyLang.textContent = shortLbl;
    const bHomeLang = document.getElementById("btnHomeLang");
    if (bHomeLang) bHomeLang.textContent = miniLbl;

    // 1. Unified 7 Play Menu Pills on Main Playground
    const setTxt = (id, ko, vi) => { const el = document.getElementById(id); if (el) el.textContent = isVi ? vi : ko; };
    setTxt("btnToyToMusic",    "🎶 리듬",      "🎶 Nhạc");
    setTxt("btnToyToTrace",    "✏️ 쓰기",      "✏️ Tập viết");
    setTxt("btnToyToMemory",   "🃏 카드",      "🃏 Thẻ nhớ");
    setTxt("btnToyToPuzzle",   "🧩 퍼즐",      "🧩 Xếp hình");
    setTxt("btnToyToColor",    "🎨 색칠",      "🎨 Tô màu");
    setTxt("btnToyToStory",    "📖 동화",      "📖 Truyện");
    setTxt("btnToyToStickers", "📒 스티커",    "📒 Sticker");
    setTxt("btnToyToWorld",    "🗺️ 마을",      "🗺️ Làng");

    // 2. Playground Bottom 5 Mode Tabs
    const modeMap = {
      magic:  ["변신", "Biến hình"],
      egg:    ["하트알", "Trứng"],
      snack:  ["간식", "Bánh"],
      bubble: ["돌보기", "Chăm sóc"],
      dance:  ["댄스", "Nhảy"],
    };
    document.querySelectorAll("#toyModeTabs [data-toymode]").forEach((btn) => {
      const k = btn.getAttribute("data-toymode");
      const b = btn.querySelector("b");
      if (b && modeMap[k]) b.textContent = isVi ? modeMap[k][1] : modeMap[k][0];
    });

    // 3. Common Back-to-Playground Buttons across ALL sub-views
    document.querySelectorAll('.back-btn[data-nav="playground"]').forEach((btn) => {
      btn.textContent = isVi ? "⬅ Sân chơi" : "⬅ 놀이터";
    });

    // 4. Village Top Buttons & Hint Bar
    setTxt("btnOpenWorldHub", "🎈 월드", "🎈 Thế giới");
    setTxt("btnOpenRoomDeco", "🛋️ 방", "🛋️ Phòng");
    setTxt("btnOpenPetRoom",  "💖 알", "💖 Trứng");
    const skyBtn = document.getElementById("btnSkyToggle"); if (skyBtn) { const sk = state.skyMode || "day"; skyBtn.textContent = isVi ? (sk === "night" ? "🌙 Đêm" : sk === "sunset" ? "🌅 Chiều" : "☀️ Ngày") : (sk === "night" ? "🌙 밤" : sk === "sunset" ? "🌅 노을" : "☀️ 낮"); }
    const activeProf = CHAR_MOTION_PROFILE[toy.charId] || CHAR_MOTION_PROFILE.gwiryeong;
    const bub = document.getElementById("toySpeechBubble");
    if (bub) bub.textContent = isVi ? (activeProf.greetingVi || "Chào bé! Chạm vào mình chơi nhé! 💖") : activeProf.greeting;
    renderToyActionTray();
    const w = getCurrentWorld();
    const wHint = document.getElementById("worldHintText");
    if (wHint && w) {
      wHint.textContent = isVi
        ? `🗺️ World ${w.num} ${w.vi} · Chạm nhà để chơi!`
        : `🗺️ World ${w.num} ${w.ko} · 건물을 톡 눌러 놀러가요!`;
    }
    renderMapShortcuts();

    // 5. Sub-view Headers & Tabs (Tracing, Storybook, Sticker Book, Puzzle, Memory)
    const setSel = (sel, ko, vi) => { const el = document.querySelector(sel); if (el) el.textContent = isVi ? vi : ko; };
    setSel("#viewTracingPlay .sub-title", "✏️ 꼬룡이 따라 쓰기", "✏️ Tập Viết Kkoryong");
    setSel('#traceCatStrip [data-tracecat="numbers"]', "🔢 숫자 1~10", "🔢 Số 1~10");
    setSel('#traceCatStrip [data-tracecat="consonants"]', "🇰🇷 자음 ㄱ~ㅎ", "🇰🇷 Phụ âm");
    setSel('#traceCatStrip [data-tracecat="vowels"]', "✨ 모음 ㅏ~ㅣ", "✨ Nguyên âm");
    setTxt("btnTracePrev",  "⬅ 이전",      "⬅ Trước");
    setTxt("btnTraceReset", "🔄 다시",      "🔄 Viết lại");
    setTxt("btnTraceNext",  "다음 글자 ➡️", "Tiếp theo ➡️");

    setSel("#viewStoryPlay .sub-title", "📖 꼬룡이 동화극장", "📖 Truyện Kkoryong");
    setSel(".story-tap-hint", "👆 캐릭터·소품을 톡톡 눌러보세요!", "👆 Chạm nhân vật để nghe nhé!");
    setTxt("btnStoryPrev", "⬅ 이전 장", "⬅ Trang trước");

    setSel("#viewStickerBook .sub-title", "📒 꼬룡이 스티커북", "📒 Album Sticker");
    setTxt("stickerBookBanner",
      "✨ 카드·퍼즐·색칠을 깰 때마다 반짝 스티커가 모여요! 모은 스티커를 톡 눌러보세요!",
      "✨ Chơi thẻ, xếp hình và tô màu để sưu tầm Sticker nhé! Chạm sticker để nghe!");

    document.querySelectorAll('.focus-tab[data-focusmode="shadow"]').forEach((el) => { el.textContent = isVi ? "👤 Tìm bóng" : "👤 그림자"; });
    document.querySelectorAll('.focus-tab[data-focusmode="puzzle"]').forEach((el) => { el.textContent = isVi ? "🧩 Xếp hình" : "🧩 퍼즐"; });
    setTxt("shadowBanner", "👤 그림자에 꼭 맞는 친구를 끌어오거나 톡 눌러 맞춰요!", "👤 Kéo hoặc chạm hình khớp với bóng nhé!");
    setTxt("puzzleBanner", "🧩 조각을 끌어다 빈칸에 찰칵 맞춰보세요!", "🧩 Kéo mảnh ghép vào đúng ô trống nhé!");

    setSel('#memoryModeStrip [data-memmode="pairs"]', "🃏 짝찾기", "🃏 Ghép cặp");
    setSel('#memoryModeStrip [data-memmode="listen_open"]', "👀 듣고찾기", "👀 Nghe tìm");
    setSel('#memoryModeStrip [data-memmode="listen_flip"]', "🙈 기억듣기", "🙈 Ghi nhớ");

    if (window.KKORYONG_TRACING && window.KKORYONG_TRACING.refreshUI) window.KKORYONG_TRACING.refreshUI();
    if (window.KKORYONG_STORYBOOK && window.KKORYONG_STORYBOOK.refreshUI) window.KKORYONG_STORYBOOK.refreshUI();
    if (window.KKORYONG_ADVENTURE && window.KKORYONG_ADVENTURE.refreshUI) window.KKORYONG_ADVENTURE.refreshUI();
    if (window.KKORYONG_MUSIC && window.KKORYONG_MUSIC.refreshUI) window.KKORYONG_MUSIC.refreshUI();
  }

  // Expose clean bridge for modular studios (Tracing v24, Storybook v25, etc.)
  window.KKORYONG_API = {
    getState: () => state,
    saveState,
    refreshHUD,
    showToast,
    showView,
    playSfx,
    playVoiceSequence,
    awardRandomSticker,
    openMemory: () => openMemoryGame(4, memCurrentTheme, "listen_open"),
    openShadow: () => openShadowGame(shadowCurrentTheme),
    openPuzzle: () => openPuzzleGame(puzCurrentPic, 4),
    openMusic: (tab) => { if (window.KKORYONG_MUSIC) window.KKORYONG_MUSIC.open(tab || "ddr"); },
    pauseBgm: () => { if (bgmAudio) { try { bgmAudio.pause(); } catch {} } },
    resumeBgm: () => { if (state.bgmEnabled && bgmAudio && bgmAudio.paused && audioUnlocked) { bgmAudio.play().catch(() => {}); } },
  };

  // Boot directly into the 100% Full-Screen Living Character Playground!
  ensureStickerState();
  wireToyPlayground();
  applyAgeTierMenuSimplification();
  applyGlobalLanguageUI();
  showView("viewPlayground");
})();

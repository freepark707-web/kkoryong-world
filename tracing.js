// 꼬룡이 손가락 따라 쓰기 공방 (v24 · Pinkfong / Todo Hangul-Grade Tracing Engine)
// 34 Essential Early-Childhood Tracing Items: Numbers 1~10 + Hangul Consonants ㄱ~ㅎ (14) + Vowels ㅏ~ㅣ (10)
(function () {
  const TRACING_ITEMS = [
    // ==================== 1. NUMBERS 1~10 ====================
    {
      id: "num_1", cat: "numbers", ch: "1", num: 1,
      ko: "일 · 하나", vi: "Một", wordKo: "사과 1개", wordVi: "Một quả táo", emoji: "🍎", count: 1,
      strokes: [[[50, 18], [50, 82]]],
    },
    {
      id: "num_2", cat: "numbers", ch: "2", num: 2,
      ko: "이 · 둘", vi: "Hai", wordKo: "도넛 2개", wordVi: "Hai bánh donut", emoji: "🍩", count: 2,
      strokes: [[[28, 34], [36, 20], [52, 17], [68, 24], [72, 38], [58, 55], [26, 82], [76, 82]]],
    },
    {
      id: "num_3", cat: "numbers", ch: "3", num: 3,
      ko: "삼 · 셋", vi: "Ba", wordKo: "별 3개", wordVi: "Ba ngôi sao", emoji: "⭐", count: 3,
      strokes: [[[30, 26], [46, 18], [66, 22], [70, 36], [52, 48], [44, 49], [62, 54], [72, 68], [64, 81], [46, 84], [28, 76]]],
    },
    {
      id: "num_4", cat: "numbers", ch: "4", num: 4,
      ko: "사 · 넷", vi: "Bốn", wordKo: "나비 4마리", wordVi: "Bốn con bướm", emoji: "🦋", count: 4,
      strokes: [[[58, 18], [22, 62], [78, 62]], [[58, 18], [58, 84]]],
    },
    {
      id: "num_5", cat: "numbers", ch: "5", num: 5,
      ko: "오 · 다섯", vi: "Năm", wordKo: "딸기 5개", wordVi: "Năm quả dâu", emoji: "🍓", count: 5,
      strokes: [[[34, 20], [31, 48], [52, 44], [70, 54], [72, 70], [58, 82], [34, 82], [26, 74]], [[34, 20], [72, 20]]],
    },
    {
      id: "num_6", cat: "numbers", ch: "6", num: 6,
      ko: "육 · 여섯", vi: "Sáu", wordKo: "오리 6마리", wordVi: "Sáu con vịt", emoji: "🦆", count: 6,
      strokes: [[[64, 19], [42, 26], [28, 48], [28, 70], [42, 82], [62, 80], [72, 66], [64, 50], [46, 48], [30, 58]]],
    },
    {
      id: "num_7", cat: "numbers", ch: "7", num: 7,
      ko: "칠 · 일곱", vi: "Bảy", wordKo: "하트 7개", wordVi: "Bảy trái tim", emoji: "💖", count: 7,
      strokes: [[[24, 22], [76, 22], [44, 84]]],
    },
    {
      id: "num_8", cat: "numbers", ch: "8", num: 8,
      ko: "팔 · 여덟", vi: "Tám", wordKo: "꽃 8송이", wordVi: "Tám bông hoa", emoji: "🌸", count: 8,
      strokes: [[[50, 18], [32, 26], [34, 42], [50, 50], [68, 58], [70, 74], [52, 84], [32, 76], [32, 60], [50, 50], [66, 40], [66, 26], [50, 18]]],
    },
    {
      id: "num_9", cat: "numbers", ch: "9", num: 9,
      ko: "구 · 아홉", vi: "Chín", wordKo: "쿠키 9개", wordVi: "Chín bánh quy", emoji: "🍪", count: 9,
      strokes: [[[68, 36], [60, 20], [40, 20], [28, 34], [34, 48], [54, 50], [68, 38], [68, 68], [56, 82], [38, 82]]],
    },
    {
      id: "num_10", cat: "numbers", ch: "10", num: 10,
      ko: "십 · 열", vi: "Mười", wordKo: "별빛 10개", wordVi: "Mười ngôi sao", emoji: "🌟", count: 10,
      strokes: [
        [[26, 20], [26, 82]],
        [[64, 20], [48, 28], [44, 51], [48, 74], [64, 82], [80, 74], [84, 51], [80, 28], [64, 20]],
      ],
    },

    // ==================== 2. HANGUL CONSONANTS ㄱ~ㅎ (14) ====================
    {
      id: "c_g", cat: "consonants", ch: "ㄱ", traceKey: "g",
      ko: "기역", vi: "Gi-yeok (G/K)", wordKo: "거북이", wordVi: "Con rùa", emoji: "🐢",
      strokes: [[[24, 26], [74, 26], [74, 80]]],
    },
    {
      id: "c_n", cat: "consonants", ch: "ㄴ", traceKey: "n",
      ko: "니은", vi: "Ni-eun (N)", wordKo: "나비", wordVi: "Con bướm", emoji: "🦋",
      strokes: [[[26, 22], [26, 76], [78, 76]]],
    },
    {
      id: "c_d", cat: "consonants", ch: "ㄷ", traceKey: "d",
      ko: "디귿", vi: "Di-geut (D/T)", wordKo: "도넛", wordVi: "Bánh donut", emoji: "🍩",
      strokes: [[[26, 24], [74, 24]], [[26, 24], [26, 76], [76, 76]]],
    },
    {
      id: "c_r", cat: "consonants", ch: "ㄹ", traceKey: "r",
      ko: "리을", vi: "Ri-eul (R/L)", wordKo: "로켓", wordVi: "Tên lửa", emoji: "🚀",
      strokes: [[[26, 22], [74, 22], [74, 48]], [[26, 48], [74, 48]], [[26, 48], [26, 78], [76, 78]]],
    },
    {
      id: "c_m", cat: "consonants", ch: "ㅁ", traceKey: "m",
      ko: "미음", vi: "Mi-eum (M)", wordKo: "무지개", wordVi: "Cầu vồng", emoji: "🌈",
      strokes: [[[26, 24], [26, 76]], [[26, 24], [74, 24], [74, 76]], [[26, 76], [74, 76]]],
    },
    {
      id: "c_b", cat: "consonants", ch: "ㅂ", traceKey: "b",
      ko: "비읍", vi: "Bi-eup (B/P)", wordKo: "별", wordVi: "Ngôi sao", emoji: "⭐",
      strokes: [[[28, 20], [28, 80]], [[72, 20], [72, 80]], [[28, 50], [72, 50]], [[28, 80], [72, 80]]],
    },
    {
      id: "c_s", cat: "consonants", ch: "ㅅ", traceKey: "s",
      ko: "시옷", vi: "Si-ot (S)", wordKo: "사과", wordVi: "Quả táo", emoji: "🍎",
      strokes: [[[50, 20], [46, 48], [22, 80]], [[48, 46], [78, 80]]],
    },
    {
      id: "c_ng", cat: "consonants", ch: "ㅇ", traceKey: "ng",
      ko: "이응", vi: "I-eung (O/Ng)", wordKo: "오리", wordVi: "Con vịt", emoji: "🦆",
      strokes: [[[50, 20], [30, 28], [22, 50], [30, 72], [50, 80], [70, 72], [78, 50], [70, 28], [50, 20]]],
    },
    {
      id: "c_j", cat: "consonants", ch: "ㅈ", traceKey: "j",
      ko: "지읒", vi: "Ji-eut (J)", wordKo: "자동차", wordVi: "Xe ô tô", emoji: "🚗",
      strokes: [[[24, 26], [76, 26], [50, 48], [24, 80]], [[50, 48], [76, 80]]],
    },
    {
      id: "c_ch", cat: "consonants", ch: "ㅊ", traceKey: "ch",
      ko: "치읓", vi: "Chi-eut (Ch)", wordKo: "치즈", wordVi: "Phô mai", emoji: "🧀",
      strokes: [[[50, 14], [50, 25]], [[24, 32], [76, 32], [50, 52], [24, 82]], [[50, 52], [76, 82]]],
    },
    {
      id: "c_k", cat: "consonants", ch: "ㅋ", traceKey: "k",
      ko: "키읔", vi: "Ki-euk (Kh)", wordKo: "케이크", wordVi: "Bánh kem", emoji: "🎂",
      strokes: [[[24, 24], [74, 24], [74, 80]], [[24, 52], [74, 52]]],
    },
    {
      id: "c_t", cat: "consonants", ch: "ㅌ", traceKey: "t",
      ko: "티읕", vi: "Ti-eut (Th)", wordKo: "토끼", wordVi: "Con thỏ", emoji: "🐰",
      strokes: [[[26, 24], [74, 24]], [[26, 50], [72, 50]], [[26, 24], [26, 76], [76, 76]]],
    },
    {
      id: "c_p", cat: "consonants", ch: "ㅍ", traceKey: "p",
      ko: "피읖", vi: "Pi-eup (Ph)", wordKo: "피자", wordVi: "Bánh pizza", emoji: "🍕",
      strokes: [[[22, 26], [78, 26]], [[36, 26], [36, 76]], [[64, 26], [64, 76]], [[22, 76], [78, 76]]],
    },
    {
      id: "c_h", cat: "consonants", ch: "ㅎ", traceKey: "h",
      ko: "히읗", vi: "Hi-eut (H)", wordKo: "해", wordVi: "Mặt trời", emoji: "☀️",
      strokes: [
        [[50, 14], [50, 24]],
        [[22, 34], [78, 34]],
        [[50, 44], [32, 52], [28, 66], [36, 80], [50, 84], [64, 80], [72, 66], [68, 52], [50, 44]],
      ],
    },

    // ==================== 3. HANGUL VOWELS ㅏ~ㅣ (10) ====================
    {
      id: "v_a", cat: "vowels", ch: "ㅏ", traceKey: "a",
      ko: "아", vi: "A", wordKo: "아이스크림", wordVi: "Kem", emoji: "🍦",
      strokes: [[[42, 18], [42, 82]], [[42, 50], [74, 50]]],
    },
    {
      id: "v_ya", cat: "vowels", ch: "ㅑ", traceKey: "ya",
      ko: "야", vi: "Ya", wordKo: "야옹이", wordVi: "Con mèo", emoji: "🐱",
      strokes: [[[42, 18], [42, 82]], [[42, 38], [74, 38]], [[42, 62], [74, 62]]],
    },
    {
      id: "v_eo", cat: "vowels", ch: "ㅓ", traceKey: "eo",
      ko: "어", vi: "Ơ", wordKo: "어항", wordVi: "Bể cá", emoji: "🐟",
      strokes: [[[26, 50], [58, 50]], [[58, 18], [58, 82]]],
    },
    {
      id: "v_yeo", cat: "vowels", ch: "ㅕ", traceKey: "yeo",
      ko: "여", vi: "Yơ", wordKo: "여우", wordVi: "Con cáo", emoji: "🦊",
      strokes: [[[26, 38], [58, 38]], [[26, 62], [58, 62]], [[58, 18], [58, 82]]],
    },
    {
      id: "v_o", cat: "vowels", ch: "ㅗ", traceKey: "o",
      ko: "오", vi: "Ô", wordKo: "오리", wordVi: "Con vịt", emoji: "🦆",
      strokes: [[[50, 24], [50, 60]], [[18, 60], [82, 60]]],
    },
    {
      id: "v_yo", cat: "vowels", ch: "ㅛ", traceKey: "yo",
      ko: "요", vi: "Yô", wordKo: "요정", wordVi: "Cô tiên", emoji: "🧚",
      strokes: [[[38, 24], [38, 60]], [[62, 24], [62, 60]], [[18, 60], [82, 60]]],
    },
    {
      id: "v_u", cat: "vowels", ch: "ㅜ", traceKey: "u",
      ko: "우", vi: "U", wordKo: "우유", wordVi: "Sữa", emoji: "🥛",
      strokes: [[[18, 38], [82, 38]], [[50, 38], [50, 78]]],
    },
    {
      id: "v_yu", cat: "vowels", ch: "ㅠ", traceKey: "yu",
      ko: "유", vi: "Yu", wordKo: "우주선", wordVi: "Đĩa bay", emoji: "🛸",
      strokes: [[[18, 38], [82, 38]], [[38, 38], [38, 78]], [[62, 38], [62, 78]]],
    },
    {
      id: "v_eu", cat: "vowels", ch: "ㅡ", traceKey: "eu",
      ko: "으", vi: "Ư", wordKo: "으라차 꼬룡", wordVi: "Kkoryong", emoji: "🦕",
      strokes: [[[18, 50], [82, 50]]],
    },
    {
      id: "v_i", cat: "vowels", ch: "ㅣ", traceKey: "i",
      ko: "이", vi: "I", wordKo: "이빨", wordVi: "Cái răng", emoji: "🦷",
      strokes: [[[50, 18], [50, 82]]],
    },
  ];

  const STROKE_COLORS = [
    ["#FF6B9D", "#F59E0B"],
    ["#38BDF8", "#6366F1"],
    ["#22C55E", "#14B8A6"],
    ["#A855F7", "#EC4899"],
  ];

  const ts = {
    cat: "numbers",
    itemIdx: 0,
    strokeIdx: 0,
    strokeProgress: 0, // 0..1 along current stroke
    completed: false,
    celebrateTimer: 0,
    pointerDown: false,
    guidePhase: 0,
    startPulse: 0,
    particles: [],
    rafId: null,
    lastFrame: 0,
    canvas: null,
    ctx: null,
    dpr: 1,
    size: 320,
    bound: false,
  };

  function getApi() {
    return window.KKORYONG_API || null;
  }

  function getCatItems(cat = ts.cat) {
    return TRACING_ITEMS.filter((it) => it.cat === cat);
  }

  function getCurrentItem() {
    const list = getCatItems();
    return list[ts.itemIdx] || list[0];
  }

  function getTracedSet() {
    const api = getApi();
    if (!api) return new Set();
    const st = api.getState();
    if (!Array.isArray(st.tracedChars)) st.tracedChars = [];
    return new Set(st.tracedChars);
  }

  // ==================== Polyline Math ====================
  function buildDensePolyline(pts, samples = 80) {
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dy);
      segs.push({ x0: pts[i][0], y0: pts[i][1], x1: pts[i + 1][0], y1: pts[i + 1][1], len, start: total });
      total += len;
    }
    const dense = [];
    for (let s = 0; s <= samples; s++) {
      const d = (s / samples) * total;
      let seg = segs[segs.length - 1];
      for (let i = 0; i < segs.length; i++) {
        if (d <= segs[i].start + segs[i].len + 1e-6) { seg = segs[i]; break; }
      }
      const u = seg.len > 0 ? Math.max(0, Math.min(1, (d - seg.start) / seg.len)) : 0;
      dense.push([seg.x0 + (seg.x1 - seg.x0) * u, seg.y0 + (seg.y1 - seg.y0) * u, s / samples]);
    }
    return { dense, total };
  }

  function toPx(pt) {
    const pad = ts.size * 0.06;
    const inner = ts.size - pad * 2;
    return [pad + (pt[0] / 100) * inner, pad + (pt[1] / 100) * inner];
  }

  function toNorm(px, py) {
    const pad = ts.size * 0.06;
    const inner = ts.size - pad * 2;
    return [((px - pad) / inner) * 100, ((py - pad) / inner) * 100];
  }

  function spawnSparkles(nx, ny, count = 6) {
    const [x, y] = toPx([nx, ny]);
    const palette = ["#FACC15", "#F472B6", "#38BDF8", "#4ADE80", "#C084FC", "#FB923C"];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      ts.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 4 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1.0,
      });
    }
  }

  function speakItem(item) {
    const api = getApi();
    if (!api || !item) return;
    const st = api.getState();
    const lang = st.langMode || "both";
    const seq = [];
    if (item.cat === "numbers") {
      if (lang === "both" || lang === "ko") seq.push(`./audio/num_${item.num}_ko.mp3`);
      if (lang === "both" || lang === "vi") seq.push(`./audio/num_${item.num}_vi.mp3`);
    } else if (item.traceKey) {
      if (lang === "both" || lang === "ko") seq.push(`./audio/trace_${item.traceKey}_ko.mp3`);
      if (lang === "both" || lang === "vi") seq.push(`./audio/trace_${item.traceKey}_vi.mp3`);
    }
    if (seq.length) {
      api.playVoiceSequence(seq);
      st.stats.wordsHeard = (st.stats.wordsHeard || 0) + 1;
      api.saveState();
    }
  }

  function renderTopUI() {
    const item = getCurrentItem();
    const traced = getTracedSet();

    // Update category tabs
    document.querySelectorAll("#traceCatStrip [data-tracecat]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tracecat") === ts.cat);
    });

    // Update progress pill
    const pill = document.getElementById("traceCountPill");
    if (pill) pill.textContent = `⭐ ${traced.size} / ${TRACING_ITEMS.length}`;

    // Update character picker strip
    const picker = document.getElementById("traceCharStrip");
    if (picker) {
      picker.innerHTML = "";
      const list = getCatItems();
      list.forEach((it, idx) => {
        const b = document.createElement("button");
        const isDone = traced.has(it.id);
        b.className = `trace-char-chip ${idx === ts.itemIdx ? "active" : ""} ${isDone ? "done" : ""}`;
        b.setAttribute("data-traceid", it.id);
        b.innerHTML = `<span>${it.ch}</span>${isDone ? '<i class="trace-done-dot">⭐</i>' : ""}`;
        b.onclick = () => {
          const api = getApi();
          if (api) api.playSfx("pop", 0.5, 1.08);
          selectItem(idx);
        };
        picker.appendChild(b);
      });
      const activeBtn = picker.querySelector(".trace-char-chip.active");
      if (activeBtn && activeBtn.scrollIntoView) {
        try { activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch {}
      }
    }

    const lang = (getApi() && getApi().getState().langMode) || "both";
    const isVi = lang === "vi";
    const isKo = lang === "ko";

    // Update word card & visual counter based on active language context!
    const card = document.getElementById("traceWordCard");
    if (card && item) {
      const countRow = item.cat === "numbers"
        ? `<div class="trace-count-icons">${item.emoji.repeat(item.count)}</div>`
        : `<div class="trace-word-emoji">${item.emoji}</div>`;
      const mainLine = isVi
        ? `${item.ch} · ${item.vi} — <b>${item.wordVi}</b>`
        : `${item.ch} · ${item.ko} — <b>${item.wordKo}</b>`;
      const subLine = isVi
        ? `${item.ko} · ${item.wordKo}`
        : isKo ? "" : `${item.vi} · ${item.wordVi}`;
      card.innerHTML = `
        ${countRow}
        <div class="trace-word-info">
          <div class="trace-word-ko">${mainLine}</div>
          ${subLine ? `<div class="trace-word-vi">${subLine}</div>` : ""}
        </div>
        <button class="trace-speak-btn" id="btnTraceSpeak" title="소리 듣기">🔊</button>
      `;
      const spk = document.getElementById("btnTraceSpeak");
      if (spk) spk.onclick = () => speakItem(item);
    }

    // Update banner based on active language context
    const banner = document.getElementById("traceBanner");
    if (banner && item) {
      if (ts.completed) {
        banner.textContent = isVi
          ? `🎉 Tuyệt vời! Bé viết "${item.ch}" xong rồi! (${item.wordVi} ${item.emoji})`
          : `🎉 우와! "${item.ch}" 완벽하게 썼어요! (${item.wordKo} ${item.emoji})`;
        banner.classList.add("celebrate");
      } else {
        banner.textContent = isVi
          ? `⭐ Kéo ngón tay từ số ${ts.strokeIdx + 1} theo đường sáng nhé! (${ts.strokeIdx + 1}/${item.strokes.length})`
          : `⭐ 초록 별 ${ts.strokeIdx + 1}번부터 반짝길을 쓱~ 그려요! (${ts.strokeIdx + 1}/${item.strokes.length}획)`;
        banner.classList.remove("celebrate");
      }
    }

    const nextBtn = document.getElementById("btnTraceNext");
    if (nextBtn) {
      nextBtn.classList.toggle("pulse-ready", ts.completed);
    }
  }

  function selectItem(idx, shouldSpeak = true) {
    const list = getCatItems();
    ts.itemIdx = ((idx % list.length) + list.length) % list.length;
    ts.strokeIdx = 0;
    ts.strokeProgress = 0;
    ts.completed = false;
    ts.celebrateTimer = 0;
    ts.guidePhase = 0;
    ts.particles = [];
    renderTopUI();
    if (shouldSpeak) speakItem(getCurrentItem());
  }

  function completeCurrentStroke() {
    const item = getCurrentItem();
    const api = getApi();
    const stroke = item.strokes[ts.strokeIdx];
    const endPt = stroke[stroke.length - 1];
    spawnSparkles(endPt[0], endPt[1], 14);
    if (api) api.playSfx("chime", 0.65, 1.05 + ts.strokeIdx * 0.08);

    if (ts.strokeIdx + 1 < item.strokes.length) {
      ts.strokeIdx += 1;
      ts.strokeProgress = 0;
      ts.guidePhase = 0;
      renderTopUI();
    } else {
      // ALL STROKES COMPLETE!
      ts.completed = true;
      ts.celebrateTimer = 1.0;
      ts.pointerDown = false;
      for (let i = 0; i < 4; i++) {
        spawnSparkles(25 + Math.random() * 50, 25 + Math.random() * 50, 12);
      }
      if (api) {
        api.playSfx("fanfare", 0.72);
        const st = api.getState();
        if (!Array.isArray(st.tracedChars)) st.tracedChars = [];
        const isFirstTime = !st.tracedChars.includes(item.id);
        if (isFirstTime) {
          st.tracedChars.push(item.id);
          st.paint = (st.paint || 0) + 2;
          api.saveState();
          api.refreshHUD();
          if (st.tracedChars.length % 3 === 0) {
            const res = api.awardRandomSticker();
            if (res && res.isNew) {
              api.showToast(`🎉 "${item.ch}" 완성! 🎨물감+2 & 🌟새 스티커 [${res.sticker.ko}] 획득!`);
            } else {
              api.showToast(`🎉 "${item.ch}" 완벽 완성! 🎨물감 +2 선물!`);
            }
          } else {
            api.showToast(`🎉 "${item.ch}" (${item.wordKo}) 완벽하게 썼어요! 🎨+2`);
          }
        } else {
          api.showToast(`✨ "${item.ch}" 또 한 번 멋지게 썼어요! 최고!`);
        }
        if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.markStepDone("trace");
        setTimeout(() => speakItem(item), 380);
      }
      renderTopUI();
    }
  }

  function handleTracePoint(px, py, isDownEvent) {
    if (ts.completed) return;
    const item = getCurrentItem();
    if (!item) return;
    const stroke = item.strokes[ts.strokeIdx];
    const { dense } = buildDensePolyline(stroke, 90);
    const [nx, ny] = toNorm(px, py);

    // Search forward window along the active stroke so kids can't jump straight to the end
    const minU = Math.max(0, ts.strokeProgress - 0.08);
    const maxU = Math.min(1, ts.strokeProgress + 0.28);
    let bestDist = Infinity;
    let bestU = ts.strokeProgress;
    let bestPt = dense[0];

    for (let i = 0; i < dense.length; i++) {
      const [dx, dy, u] = dense[i];
      if (u < minU || u > maxU) continue;
      const dist = Math.hypot(nx - dx, ny - dy);
      if (dist < bestDist) {
        bestDist = dist;
        bestU = u;
        bestPt = dense[i];
      }
    }

    const TOLERANCE = 18.5; // Generous forgiving hit radius for 4~5yo fingers!
    if (bestDist <= TOLERANCE) {
      if (bestU > ts.strokeProgress) {
        const prevStep = Math.floor(ts.strokeProgress * 12);
        ts.strokeProgress = bestU;
        const curStep = Math.floor(ts.strokeProgress * 12);
        if (curStep > prevStep) {
          spawnSparkles(bestPt[0], bestPt[1], 3);
          const api = getApi();
          if (api) api.playSfx("sparkle", 0.22, 0.95 + ts.strokeProgress * 0.4);
        }
      }
      if (ts.strokeProgress >= 0.84) {
        ts.strokeProgress = 1.0;
        completeCurrentStroke();
      }
    } else if (isDownEvent) {
      // Gently pulse the start star to guide toddler without negative buzzer!
      ts.startPulse = 1.0;
      const api = getApi();
      if (api) api.playSfx("boing", 0.25, 1.2);
    }
  }

  function resizeCanvas() {
    const canvas = ts.canvas;
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const s = Math.max(220, Math.min(Math.floor(rect.width), Math.floor(rect.height), 420));
    ts.dpr = Math.min(window.devicePixelRatio || 1, 2);
    ts.size = s;
    canvas.style.width = `${s}px`;
    canvas.style.height = `${s}px`;
    canvas.width = Math.floor(s * ts.dpr);
    canvas.height = Math.floor(s * ts.dpr);
  }

  function drawStrokePolyline(ctx, pts, uptoU = 1.0) {
    const { dense } = buildDensePolyline(pts, 90);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < dense.length; i++) {
      const [nx, ny, u] = dense[i];
      if (u > uptoU + 0.001) break;
      const [x, y] = toPx([nx, ny]);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function renderCanvas(now) {
    const view = document.getElementById("viewTracingPlay");
    if (!view || !view.classList.contains("active")) {
      ts.rafId = null;
      return;
    }
    const dt = Math.max(0, Math.min(0.05, (now - (ts.lastFrame || now)) / 1000));
    ts.lastFrame = now;
    ts.guidePhase = (ts.guidePhase + dt * 0.42) % 1.25;
    if (ts.guidePhase < 0) ts.guidePhase = 0;
    if (ts.startPulse > 0) ts.startPulse = Math.max(0, ts.startPulse - dt * 2.5);
    if (ts.celebrateTimer > 0) ts.celebrateTimer = Math.max(0, ts.celebrateTimer - dt * 0.65);

    const ctx = ts.ctx;
    if (!ctx) return;
    const S = ts.size;
    ctx.save();
    ctx.scale(ts.dpr, ts.dpr);

    // 1. Warm Storybook Practice Sheet Background
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, S, S);

    // Subtle notebook crosshairs & inner frame
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(S / 2, 16); ctx.lineTo(S / 2, S - 16);
    ctx.moveTo(16, S / 2); ctx.lineTo(S - 16, S / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const item = getCurrentItem();
    if (item) {
      const trackW = Math.max(28, S * 0.125);
      const scalePop = ts.completed ? (1 + Math.sin(ts.celebrateTimer * Math.PI * 3) * 0.06) : 1;

      ctx.save();
      if (scalePop !== 1) {
        ctx.translate(S / 2, S / 2);
        ctx.scale(scalePop, scalePop);
        ctx.translate(-S / 2, -S / 2);
      }

      // 2. Draw all strokes background guide track
      item.strokes.forEach((stroke, idx) => {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = trackW;
        ctx.strokeStyle = idx === ts.strokeIdx && !ts.completed ? "#E2E8F0" : "#F1F5F9";
        drawStrokePolyline(ctx, stroke, 1.0);

        // Dashed center guide line for unfinished strokes
        if (!ts.completed && idx >= ts.strokeIdx) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = idx === ts.strokeIdx ? "#94A3B8" : "#CBD5E1";
          ctx.setLineDash([7, 8]);
          drawStrokePolyline(ctx, stroke, 1.0);
          ctx.setLineDash([]);
        }
      });

      // 3. Draw completed strokes in vibrant rainbow gradients
      const completedCount = ts.completed ? item.strokes.length : ts.strokeIdx;
      for (let idx = 0; idx < completedCount; idx++) {
        const stroke = item.strokes[idx];
        const [c1, c2] = STROKE_COLORS[idx % STROKE_COLORS.length];
        const grad = ctx.createLinearGradient(0, 0, S, S);
        grad.addColorStop(0, ts.completed ? "#F59E0B" : c1);
        grad.addColorStop(1, ts.completed ? "#EC4899" : c2);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = trackW * 0.86;
        ctx.strokeStyle = grad;
        drawStrokePolyline(ctx, stroke, 1.0);

        // Glossy inner highlight
        ctx.lineWidth = trackW * 0.22;
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        drawStrokePolyline(ctx, stroke, 1.0);
      }

      // 4. Draw current active stroke progress + animated guide star!
      if (!ts.completed && item.strokes[ts.strokeIdx]) {
        const stroke = item.strokes[ts.strokeIdx];
        const [c1, c2] = STROKE_COLORS[ts.strokeIdx % STROKE_COLORS.length];
        if (ts.strokeProgress > 0.01) {
          const grad = ctx.createLinearGradient(0, 0, S, S);
          grad.addColorStop(0, c1);
          grad.addColorStop(1, c2);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.lineWidth = trackW * 0.86;
          ctx.strokeStyle = grad;
          drawStrokePolyline(ctx, stroke, ts.strokeProgress);
        }

        const { dense } = buildDensePolyline(stroke, 90);
        const startPt = toPx(dense[0]);
        const endPt = toPx(dense[dense.length - 1]);

        // Animated ghost star gliding along remaining stroke
        if (!ts.pointerDown) {
          const gU = Math.max(0, Math.min(1, ts.guidePhase));
          const gIdx = Math.max(0, Math.min(dense.length - 1, Math.floor(gU * (dense.length - 1))));
          const [gx, gy] = toPx(dense[gIdx]);
          ctx.save();
          ctx.globalAlpha = ts.guidePhase <= 1.0 ? 0.88 : Math.max(0, 1 - (ts.guidePhase - 1.0) * 4);
          ctx.fillStyle = "#FACC15";
          ctx.beginPath();
          ctx.arc(gx, gy, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "18px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("✨", gx, gy + 1);
          ctx.restore();
        }

        // End flag marker
        ctx.save();
        ctx.fillStyle = "#FEF3C7";
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(endPt[0], endPt[1], 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = "14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🏁", endPt[0], endPt[1] + 1);
        ctx.restore();

        // Start point green numbered badge (or current finger anchor)
        const curIdx = Math.min(dense.length - 1, Math.floor(ts.strokeProgress * (dense.length - 1)));
        const anchorPt = toPx(dense[curIdx]);
        const pulseR = 19 + Math.sin(now / 180) * 2.5 + ts.startPulse * 8;
        ctx.save();
        ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
        ctx.beginPath();
        ctx.arc(anchorPt[0], anchorPt[1], pulseR + 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#22C55E";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(anchorPt[0], anchorPt[1], 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 15px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(ts.strokeIdx + 1), anchorPt[0], anchorPt[1] + 1);
        ctx.restore();
      }
      ctx.restore();
    }

    // 5. Render sparkle particles
    for (let i = ts.particles.length - 1; i >= 0; i--) {
      const p = ts.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt * 1.45;
      if (p.life <= 0) { ts.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    ts.rafId = requestAnimationFrame(renderCanvas);
  }

  function bindEventsOnce() {
    if (ts.bound) return;
    ts.bound = true;
    ts.canvas = document.getElementById("traceCanvas");
    if (!ts.canvas) return;
    ts.ctx = ts.canvas.getContext("2d");

    const getCanvasPos = (ev) => {
      const rect = ts.canvas.getBoundingClientRect();
      return [ev.clientX - rect.left, ev.clientY - rect.top];
    };

    ts.canvas.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      try { ts.canvas.setPointerCapture(ev.pointerId); } catch {}
      ts.pointerDown = true;
      const [px, py] = getCanvasPos(ev);
      handleTracePoint(px, py, true);
    });

    ts.canvas.addEventListener("pointermove", (ev) => {
      if (!ts.pointerDown) return;
      ev.preventDefault();
      const [px, py] = getCanvasPos(ev);
      handleTracePoint(px, py, false);
    });

    const endPtr = () => { ts.pointerDown = false; };
    ts.canvas.addEventListener("pointerup", endPtr);
    ts.canvas.addEventListener("pointercancel", endPtr);

    document.querySelectorAll("#traceCatStrip [data-tracecat]").forEach((btn) => {
      btn.onclick = () => {
        const api = getApi();
        if (api) api.playSfx("pop", 0.5, 1.1);
        ts.cat = btn.getAttribute("data-tracecat") || "numbers";
        selectItem(0, true);
      };
    });

    const btnReset = document.getElementById("btnTraceReset");
    if (btnReset) btnReset.onclick = () => {
      const api = getApi();
      if (api) api.playSfx("pop", 0.48);
      selectItem(ts.itemIdx, false);
    };

    const btnPrev = document.getElementById("btnTracePrev");
    if (btnPrev) btnPrev.onclick = () => {
      const api = getApi();
      if (api) api.playSfx("pop", 0.5, 0.96);
      selectItem(ts.itemIdx - 1, true);
    };

    const btnNext = document.getElementById("btnTraceNext");
    if (btnNext) btnNext.onclick = () => {
      const api = getApi();
      if (api) api.playSfx("pop", 0.55, 1.12);
      selectItem(ts.itemIdx + 1, true);
    };

    window.addEventListener("resize", () => {
      const view = document.getElementById("viewTracingPlay");
      if (view && view.classList.contains("active")) resizeCanvas();
    });
  }

  function openTracingStudio(cat = null) {
    bindEventsOnce();
    if (cat) ts.cat = cat;
    const api = getApi();
    if (api) api.showView("viewTracingPlay");
    setTimeout(() => {
      resizeCanvas();
      selectItem(ts.itemIdx, true);
      if (!ts.rafId) {
        ts.lastFrame = performance.now();
        ts.rafId = requestAnimationFrame(renderCanvas);
      }
    }, 30);
  }

  // Expose public API for app.js & Playwright QA verification
  window.KKORYONG_TRACING = {
    open: openTracingStudio,
    refreshUI: renderTopUI,
    getTotalCount: () => TRACING_ITEMS.length,
    getState: () => ({
      cat: ts.cat,
      item: getCurrentItem(),
      strokeIdx: ts.strokeIdx,
      strokeProgress: ts.strokeProgress,
      completed: ts.completed,
      size: ts.size,
    }),
  };
})();

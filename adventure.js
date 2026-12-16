// ⭐ 오늘의 꼬룡이 모험 (v27 · Khan Academy Kids Daily 3-Step Guided Adventure!)
// Auto-curated daily 3-step routine: 1) Finger Tracing -> 2) Focus Matching/Puzzle -> 3) 4-Brother Storybook -> Golden Treasure Chest!
(function () {
  function getApi() { return window.KKORYONG_API || null; }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getDaySeed() {
    const d = new Date();
    return d.getFullYear() * 400 + (d.getMonth() + 1) * 32 + d.getDate();
  }

  function getDailyPlan() {
    const seed = getDaySeed();
    const traceCats = [
      { cat: "numbers",    ko: "숫자 1~10 따라 쓰기",    vi: "Tập viết số 1~10",    emoji: "🔢" },
      { cat: "consonants", ko: "한글 자음 ㄱ~ㅎ 쓰기",   vi: "Tập viết phụ âm Hàn", emoji: "🇰🇷" },
      { cat: "vowels",     ko: "한글 모음 ㅏ~ㅣ 쓰기",   vi: "Tập viết nguyên âm",  emoji: "✨" },
    ];
    const focusGames = [
      { kind: "ddr",    ko: "꼬룡이 DDR 리듬 댄스 1곡",  vi: "Nhảy DDR Kkoryong 1 bài", emoji: "🕺" },
      { kind: "shadow", ko: "그림자 짝맞추기 1판",       vi: "Tìm bóng đúng 1 vòng", emoji: "👤" },
      { kind: "memory", ko: "듣고 카드 찾기 1판",        vi: "Nghe tìm thẻ 1 vòng",  emoji: "🃏" },
      { kind: "puzzle", ko: "꼬룡이 조각 퍼즐 1판",      vi: "Xếp hình 1 bức tranh", emoji: "🧩" },
    ];
    const storyBooks = [
      { idx: 0, ko: "꼬룡이의 무지개 비눗방울 동화",     vi: "Truyện Bong Bóng Kkoryong",  emoji: "🫧" },
      { idx: 1, ko: "뚱룡이의 무지개 도넛 동화",         vi: "Truyện Bánh Donut Ttungryong", emoji: "🍩" },
      { idx: 2, ko: "나룡이의 밤하늘 별빛 동화",         vi: "Truyện Ngắm Sao Naryong",    emoji: "🌙" },
      { idx: 3, ko: "귀룡이의 반짝 거울 동화",           vi: "Truyện Chiếc Gương Gwiryeong", emoji: "🪞" },
    ];
    const tPick = traceCats[seed % traceCats.length];
    const fPick = focusGames[seed % focusGames.length];
    const sPick = storyBooks[seed % storyBooks.length];

    return [
      {
        step: 1,
        key: "trace",
        emoji: tPick.emoji,
        titleKo: `1단계 · ${tPick.ko}`,
        titleVi: `Bước 1 · ${tPick.vi}`,
        subKo: "글자나 숫자 1개만 끝까지 따라 써요!",
        subVi: "Viết theo 1 chữ hoặc số thật đẹp nhé!",
        color: "#22C55E",
        launch: () => {
          if (window.KKORYONG_TRACING) window.KKORYONG_TRACING.open(tPick.cat);
        },
      },
      {
        step: 2,
        key: "focus",
        emoji: fPick.emoji,
        titleKo: `2단계 · ${fPick.ko}`,
        titleVi: `Bước 2 · ${fPick.vi}`,
        subKo: "귀 쫑긋! 집중해서 1판 신나게 놀아요!",
        subVi: "Tập trung hoàn thành 1 màn chơi nhé!",
        color: "#6366F1",
        launch: () => {
          const api = getApi();
          if (!api) return;
          if (fPick.kind === "ddr") api.openMusic("ddr");
          else if (fPick.kind === "memory") api.openMemory();
          else if (fPick.kind === "puzzle") api.openPuzzle();
          else api.openShadow();
        },
      },
      {
        step: 3,
        key: "story",
        emoji: sPick.emoji,
        titleKo: `3단계 · ${sPick.ko}`,
        titleVi: `Bước 3 · ${sPick.vi}`,
        subKo: "4형제 그림책을 끝까지 넘기며 읽어요!",
        subVi: "Đọc hết cuốn truyện tranh 4 anh em nhé!",
        color: "#EC4899",
        launch: () => {
          if (window.KKORYONG_STORYBOOK) window.KKORYONG_STORYBOOK.open(sPick.idx);
        },
      },
    ];
  }

  function ensureDailyState() {
    const api = getApi();
    if (!api) return { date: getTodayKey(), done: {}, chestClaimed: false };
    const st = api.getState();
    const today = getTodayKey();
    if (!st.dailyAdventure || st.dailyAdventure.date !== today) {
      st.dailyAdventure = { date: today, done: { trace: false, focus: false, story: false }, chestClaimed: false };
      api.saveState();
    }
    return st.dailyAdventure;
  }

  function getProgressCount() {
    const d = ensureDailyState();
    return (d.done.trace ? 1 : 0) + (d.done.focus ? 1 : 0) + (d.done.story ? 1 : 0);
  }

  function markStepDone(stepKey) {
    const api = getApi();
    if (!api) return;
    const d = ensureDailyState();
    if (!d.done[stepKey]) {
      d.done[stepKey] = true;
      api.saveState();
      updateAdventureBadges();
      const cnt = getProgressCount();
      const isVi = (api.getState().langMode || "both") === "vi";
      if (cnt === 3 && !d.chestClaimed) {
        api.showToast(isVi
          ? "👑 Đủ 3 bước! Vào ⭐Phiêu lưu mở rương vàng! 🎁"
          : "👑 3단계 완주! ⭐모험에서 보물상자 열어요! 🎁");
      } else {
        api.showToast(isVi
          ? `⭐ Đóng dấu Phiêu lưu hôm nay! (${cnt}/3)`
          : `⭐ 오늘의 꼬룡이 모험 도장 쾅! (${cnt}/3)`);
      }
      const view = document.getElementById("viewAdventure");
      if (view && view.classList.contains("active")) renderAdventureView();
    }
  }

  function updateAdventureBadges() {
    const cnt = getProgressCount();
    const d = ensureDailyState();
    const api = getApi();
    const isVi = (api && api.getState().langMode === "vi");
    const badge = d.chestClaimed ? "👑" : `${cnt}/3`;
    const mainBtn = document.getElementById("btnToyToAdventure");
    if (mainBtn) {
      mainBtn.innerHTML = isVi
        ? `⭐ Phiêu lưu <span class="adv-mini-badge">${badge}</span>`
        : `⭐ 모험 <span class="adv-mini-badge">${badge}</span>`;
    }
    const pill = document.getElementById("advProgressPill");
    if (pill) {
      pill.textContent = d.chestClaimed ? "👑 완주!" : `⭐ ${cnt} / 3`;
      if (isVi && d.chestClaimed) pill.textContent = "👑 Xong!";
    }
  }

  function claimGoldenChest() {
    const api = getApi();
    if (!api) return;
    const d = ensureDailyState();
    const cnt = getProgressCount();
    const isVi = (api.getState().langMode || "both") === "vi";
    if (cnt < 3) {
      api.playSfx("boing", 0.45, 1.1);
      api.showToast(isVi
        ? `Hoàn thành đủ 3 bước để mở rương vàng nhé! (${cnt}/3)`
        : `3단계 도장을 모두 모으면 황금 보물상자가 열려요! (${cnt}/3)`);
      return;
    }
    if (d.chestClaimed) {
      api.playSfx("sparkle", 0.55);
      api.showToast(isVi ? "👑 Hôm nay bé đã mở rương vàng rồi! Tuyệt vời!" : "👑 오늘의 황금 보물상자를 이미 열었어요! 최고예요!");
      return;
    }
    d.chestClaimed = true;
    const st = api.getState();
    st.paint = (st.paint || 0) + 10;
    st.adventureDays = (st.adventureDays || 0) + 1;
    api.saveState();
    api.refreshHUD();
    const s1 = api.awardRandomSticker();
    const s2 = api.awardRandomSticker();
    api.playSfx("fanfare", 0.8);
    const names = [s1, s2].filter((r) => r && r.isNew).map((r) => r.sticker.ko);
    if (isVi) {
      api.showToast("🎁 Mở rương vàng! 🎨 +10 & 🌟 Sticker x2!");
    } else if (names.length) {
      api.showToast(`🎁 보물상자 오픈! 🎨+10 & 🌟[${names.join("·")}]!`);
    } else {
      api.showToast("🎁 황금 보물상자 오픈! 🎨 물감 +10 선물!");
    }
    updateAdventureBadges();
    renderAdventureView();
  }

  function renderAdventureView() {
    const api = getApi();
    const isVi = (api && api.getState().langMode === "vi");
    const d = ensureDailyState();
    const plan = getDailyPlan();
    const cnt = getProgressCount();

    updateAdventureBadges();

    const titleEl = document.querySelector("#viewAdventure .sub-title");
    if (titleEl) titleEl.textContent = isVi ? "⭐ Phiêu Lưu Hôm Nay" : "⭐ 오늘의 꼬룡이 모험";

    const banner = document.getElementById("advBanner");
    if (banner) {
      if (d.chestClaimed) {
        banner.textContent = isVi
          ? "👑 Tuyệt vời! Bé đã hoàn thành hành trình hôm nay!"
          : "👑 오늘의 3단계 모험 모두 완주! 최고예요!";
        banner.classList.add("celebrate");
      } else if (cnt === 3) {
        banner.textContent = isVi
          ? "🎁 Đủ 3 dấu sao! Chạm rương vàng nhận quà ngay!"
          : "🎁 도장 3개 완성! 아래 황금 상자를 열어봐요!";
        banner.classList.add("celebrate");
      } else {
        banner.textContent = isVi
          ? `🚀 Hoàn thành 3 bước để mở Rương Vàng! (${cnt}/3)`
          : `🚀 3단계 모험 깨고 황금 보물상자 열어요! (${cnt}/3)`;
        banner.classList.remove("celebrate");
      }
    }

    const listEl = document.getElementById("advStepsList");
    if (listEl) {
      listEl.innerHTML = "";
      plan.forEach((p, idx) => {
        const isDone = !!d.done[p.key];
        const isNext = !isDone && plan.slice(0, idx).every((prev) => d.done[prev.key]);
        const card = document.createElement("button");
        card.className = `adv-step-card ${isDone ? "done" : ""} ${isNext ? "next-up" : ""}`;
        card.setAttribute("data-advstep", p.key);
        card.innerHTML = `
          <div class="adv-step-orb" style="background:${isDone ? "#F59E0B" : p.color};">
            ${isDone ? "⭐" : p.emoji}
          </div>
          <div class="adv-step-body">
            <div class="adv-step-title">${isVi ? p.titleVi : p.titleKo}</div>
            <div class="adv-step-sub">${isVi ? p.subVi : p.subKo}</div>
          </div>
          <div class="adv-step-action">
            ${isDone
              ? `<span class="adv-stamp-ok">${isVi ? "Xong! ✓" : "완료! ✓"}</span>`
              : `<span class="adv-go-pill">${isVi ? "Đi ngay ▶" : "출발! ▶"}</span>`}
          </div>
        `;
        card.onclick = () => {
          if (api) api.playSfx("pop", 0.55, 1.12);
          p.launch();
        };
        listEl.appendChild(card);
      });
    }

    const chestBtn = document.getElementById("btnAdvClaimChest");
    if (chestBtn) {
      chestBtn.classList.toggle("chest-ready", cnt === 3 && !d.chestClaimed);
      chestBtn.classList.toggle("chest-claimed", d.chestClaimed);
      if (d.chestClaimed) {
        chestBtn.innerHTML = isVi
          ? "👑 Rương Vàng Hôm Nay Đã Mở! (Hẹn gặp ngày mai ✨)"
          : "👑 오늘의 황금 보물상자 완주! (내일 또 모험해요 ✨)";
      } else if (cnt === 3) {
        chestBtn.innerHTML = isVi
          ? "🎁 Mở Rương Vàng Ngay! (🎨+10 & 🌟 Sticker x2)"
          : "🎁 황금 보물상자 열기! (🎨물감+10 & 🌟스티커 2장)";
      } else {
        chestBtn.innerHTML = isVi
          ? `🔒 Rương Vàng Khóa (${cnt}/3 bước · 🎨+10 & 🌟x2)`
          : `🔒 황금 보물상자 (${cnt}/3 완료 시 오픈 · 🎨+10 & 🌟2장)`;
      }
      chestBtn.onclick = claimGoldenChest;
    }
  }

  function openAdventure() {
    const api = getApi();
    if (api) api.showView("viewAdventure");
    renderAdventureView();
  }

  window.KKORYONG_ADVENTURE = {
    open: openAdventure,
    markStepDone,
    refreshUI: () => {
      updateAdventureBadges();
      const view = document.getElementById("viewAdventure");
      if (view && view.classList.contains("active")) renderAdventureView();
    },
    getState: () => ({
      daily: ensureDailyState(),
      progress: getProgressCount(),
      plan: getDailyPlan(),
    }),
  };
})();

/**
 * Cadence V2 · 个人主导力修习与成长手账 — 核心应用逻辑
 * 纯本地离线运行，零第三方依赖，支持双主题、PIN 锁、情景模拟、趋势图与 Markdown/JSON 导出
 */

(function () {
  "use strict";

  const DATA = window.CADENCE_DATA;
  const ONLINE_DATA = window.CADENCE_ONLINE_DATA;
  const EXAM_DATA = window.CADENCE_EXAM_DATA;
  const GLOSSARY_DATA = window.CADENCE_GLOSSARY_DATA;
  const CB_DATA = window.CADENCE_CROSSBORDER_DATA;
  const SPICY_DATA = window.CADENCE_SPICY_LINES_DATA;
  const DYNAMICS_DATA = window.CADENCE_DYNAMICS_DATA;
  const RESCUE_DATA = window.CADENCE_REPLY_RESCUE_DATA;
  const GAMES_DATA = window.CADENCE_GAMES_DATA;
  const CHECKINS_DATA = window.CADENCE_CHECKINS_DATA;
  const ASSESSMENT_DATA = window.CADENCE_ASSESSMENT_DATA;
  const STORAGE_KEY = "cadence_personal_guide_v1";
  const THEME_STORAGE_KEY = "color-scheme";
  const TEXT_SCALE_STORAGE_KEY = "cadence_text_scale";
  const SPEECH_RATE_STORAGE_KEY = "cadence_speech_rate_v1";
  const SPEECH_VOICE_STORAGE_KEY = "cadence_speech_voice_v1";
  const PIN_STORAGE_KEY = "cadence_pin_hash_v1";
  const PIN_OPTIONS_KEY = "cadence_pin_opts_v1";
  const DISCREET_LOCKED_KEY = "cadence_discreet_locked_v1";

  // --------------------------------------------------------------------------
  // 基础工具函数
  // --------------------------------------------------------------------------

  function getLocalDateStr(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getLastNDates(n) {
    const list = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      list.push({
        iso: getLocalDateStr(d),
        dayLabel: `${d.getDate()}`
      });
    }
    return list;
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function debounce(fn, waitMs) {
    let t = null;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), waitMs || 110);
    };
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "className") {
          node.className = v;
        } else if (k === "textContent") {
          node.textContent = v;
        } else if (k === "dataset") {
          for (const [dk, dv] of Object.entries(v)) {
            node.dataset[dk] = dv;
          }
        } else if (k.startsWith("on") && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v !== undefined && v !== null) {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children !== undefined && children !== null) {
      const arr = Array.isArray(children) ? children : [children];
      for (const child of arr) {
        if (child === null || child === undefined || child === false) continue;
        if (typeof child === "string" || typeof child === "number") {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function downloadTextFile(filename, mimeType, text, toastMsg) {
    if (window.CadenceAndroid && typeof window.CadenceAndroid.saveTextFile === "function") {
      try {
        const res = window.CadenceAndroid.saveTextFile(filename, mimeType.split(";")[0], text);
        if (String(res).startsWith("ok")) {
          showToast("已保存至手机「下载 / Cadence」目录");
          return;
        }
      } catch (e) {}
    }
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(toastMsg || "文件已开始下载");
  }

  // --------------------------------------------------------------------------
  // 全站英文标准语音朗读引擎（Web Speech API · 本机离线语音，零云端上传）
  // --------------------------------------------------------------------------

  let activeSpeakBtn = null;
  let activeSpeakOrigLabel = "";

  function getStoredSpeechRate() {
    try {
      const v = parseFloat(localStorage.getItem(SPEECH_RATE_STORAGE_KEY) || "0.95");
      if (v === 0.82 || v === 0.95 || v === 1.08) return v;
    } catch (e) {}
    return 0.95;
  }

  function saveSpeechRate(rate) {
    try {
      localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(rate));
    } catch (e) {}
  }

  function getStoredSpeechVoice() {
    try {
      return localStorage.getItem(SPEECH_VOICE_STORAGE_KEY) || "auto";
    } catch (e) {
      return "auto";
    }
  }

  function saveSpeechVoice(voiceURI) {
    try {
      localStorage.setItem(SPEECH_VOICE_STORAGE_KEY, voiceURI || "auto");
    } catch (e) {}
  }

  function getEnglishVoices() {
    if (!("speechSynthesis" in window) || !window.speechSynthesis.getVoices) return [];
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.filter((v) => /^en[-_]/i.test(v.lang || ""));
  }

  function populateSpeechVoiceSelect() {
    const sel = document.getElementById("speech-voice-select");
    if (!sel) return;
    const saved = getStoredSpeechVoice();
    const enVoices = getEnglishVoices();
    sel.innerHTML = "";
    sel.appendChild(el("option", { value: "auto", textContent: "智能优选清晰英语音色（默认）" }));
    enVoices.forEach((v) => {
      const label = `${v.name}（${v.lang}${v.localService ? " · 本机" : ""}）`;
      sel.appendChild(el("option", { value: v.voiceURI || v.name, textContent: label }));
    });
    const hasSaved = saved === "auto" || enVoices.some((v) => (v.voiceURI || v.name) === saved);
    sel.value = hasSaved ? saved : "auto";
  }

  function cleanEnglishForSpeech(raw) {
    return String(raw || "")
      .replace(/[\u4e00-\u9fff（）【】「」『』]/g, " ")
      .replace(/[^\x20-\x7E’'‘“”—–-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function pickPreferredEnglishVoice() {
    const enVoices = getEnglishVoices();
    if (!enVoices.length) return null;
    const saved = getStoredSpeechVoice();
    if (saved && saved !== "auto") {
      const chosen = enVoices.find((v) => (v.voiceURI || v.name) === saved);
      if (chosen) return chosen;
    }
    const preferPatterns = [
      /Natural|Neural/i,
      /Google US English/i,
      /Google UK English/i,
      /Samantha|Alex|Daniel|Karen|Aria|Guy|Jenny|Ryan/i,
      /en-US/i,
      /en-GB/i
    ];
    for (const pat of preferPatterns) {
      const hit = enVoices.find((v) => pat.test(`${v.name} ${v.lang}`));
      if (hit) return hit;
    }
    return enVoices[0];
  }

  function clearActiveSpeakButton() {
    if (activeSpeakBtn) {
      activeSpeakBtn.classList.remove("is-speaking");
      if (activeSpeakOrigLabel) activeSpeakBtn.textContent = activeSpeakOrigLabel;
      activeSpeakBtn.setAttribute("aria-pressed", "false");
      activeSpeakBtn = null;
      activeSpeakOrigLabel = "";
    }
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    clearActiveSpeakButton();
  }

  function speakEnglishText(text, btnEl) {
    const clean = cleanEnglishForSpeech(text);
    if (!clean) {
      showToast("当前卡片没有可朗读的英文句子");
      return;
    }
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      showToast("当前浏览器环境暂不支持语音朗读，建议使用系统 Chrome / Edge 打开");
      return;
    }
    const isSameBtn = Boolean(btnEl && activeSpeakBtn === btnEl && btnEl.classList.contains("is-speaking"));
    stopSpeaking();
    if (isSameBtn) return;

    try {
      const utter = new window.SpeechSynthesisUtterance(clean);
      utter.lang = "en-US";
      utter.rate = getStoredSpeechRate();
      utter.pitch = 1.0;
      const voice = pickPreferredEnglishVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "en-US";
      }

      if (btnEl) {
        activeSpeakBtn = btnEl;
        activeSpeakOrigLabel = btnEl.dataset.speakLabel || btnEl.textContent || "🔊";
        btnEl.dataset.speakLabel = activeSpeakOrigLabel;
        btnEl.classList.add("is-speaking");
        btnEl.textContent = activeSpeakOrigLabel.length > 3 ? "⏹ 停止" : "⏹";
        btnEl.setAttribute("aria-pressed", "true");
      }

      const finish = () => {
        if (!btnEl || activeSpeakBtn === btnEl) clearActiveSpeakButton();
      };
      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      clearActiveSpeakButton();
      showToast("本机语音引擎暂不可用，请检查系统媒体音量");
    }
  }

  function createSpeakBtn(enText, label, cls) {
    const txt = label || "🔊";
    const btn = el("button", {
      type: "button",
      className: `${cls || "btn-ghost btn-sm"} speak-en-btn`,
      textContent: txt,
      title: "朗读英文发音（点击停止）",
      "aria-label": "朗读本句英文发音",
      "aria-pressed": "false",
      onClick: (e) => speakEnglishText(enText, e.currentTarget)
    });
    btn.dataset.speakLabel = txt;
    return btn;
  }

  if ("speechSynthesis" in window && typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => populateSpeechVoiceSelect();
    } catch (e) {}
  }

  // 本地 PIN 码哈希（优先 Web Crypto SHA-256，file:// 无安全上下文时自动回退加盐哈希）
  async function hashPin(rawPin) {
    const salted = `cadence_v2_salt::${rawPin}::sanctuary`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const bytes = new TextEncoder().encode(salted);
        const buf = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch (e) {}
    }
    let h1 = 0xdeadbeef ^ salted.length;
    let h2 = 0x41c6ce57 ^ salted.length;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `fb_${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
  }

  function getStoredPinHash() {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function getPinOptions() {
    const defaults = { lockOnStart: true, lockDiscreetExit: true };
    try {
      const raw = localStorage.getItem(PIN_OPTIONS_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        lockOnStart: parsed.lockOnStart !== false,
        lockDiscreetExit: parsed.lockDiscreetExit !== false
      };
    } catch (e) {
      return defaults;
    }
  }

  function savePinOptions(opts) {
    try {
      localStorage.setItem(PIN_OPTIONS_KEY, JSON.stringify({
        lockOnStart: Boolean(opts.lockOnStart),
        lockDiscreetExit: Boolean(opts.lockDiscreetExit)
      }));
    } catch (e) {}
  }

  function shouldLockDiscreetExit() {
    return Boolean(getStoredPinHash() && getPinOptions().lockDiscreetExit);
  }

  function shouldLockOnStart() {
    return Boolean(getStoredPinHash() && getPinOptions().lockOnStart);
  }

  function isDiscreetLockedPersisted() {
    try {
      return localStorage.getItem(DISCREET_LOCKED_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setDiscreetLockedPersisted(locked) {
    try {
      if (locked) localStorage.setItem(DISCREET_LOCKED_KEY, "1");
      else localStorage.removeItem(DISCREET_LOCKED_KEY);
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 状态初始化与本地持久化（向后兼容 V1）
  // --------------------------------------------------------------------------

  function createEditionBucket(edition) {
    const useOnline = edition === "online" && Boolean(ONLINE_DATA);
    return {
      habits: deepClone(useOnline ? ONLINE_DATA.defaultHabits : DATA.defaultHabits),
      boundaries: deepClone(useOnline ? ONLINE_DATA.defaultBoundaries : DATA.defaultBoundaries),
      transitionStage: useOnline ? "oft-1" : "ft-1",
      transitionTasks: {},
      transitionSignals: {}
    };
  }

  function createDefaultState(defaultEdition) {
    const edition = defaultEdition === "full" ? "full" : "online";
    const onlineBucket = createEditionBucket("online");
    const fullBucket = createEditionBucket("full");
    const active = edition === "online" ? onlineBucket : fullBucket;
    return {
      version: 3,
      edition,
      editionStore: {
        online: deepClone(onlineBucket),
        full: deepClone(fullBucket)
      },
      quoteIndex: 0,
      masteredLessons: {},
      masteredTerms: {},
      masteredDynamics: {},
      favoriteDynamics: {},
      lessonNotes: {},
      habits: deepClone(active.habits),
      habitLogs: {},
      safewords: {
        green: "绿灯 · 状态很好",
        yellow: "黄灯 · 放慢确认",
        red: "红灯 · 立刻停下"
      },
      boundaries: deepClone(active.boundaries),
      partnerMemo: {
        nickname: "",
        loveLang: "",
        calm: "",
        aftercare: "",
        stress: "",
        triggers: ""
      },
      pinnedPersonalities: [],
      transitionStage: active.transitionStage,
      transitionTasks: deepClone(active.transitionTasks),
      transitionSignals: deepClone(active.transitionSignals),
      healthAudit: {},
      simProgress: {},
      examTierBest: {},
      examWrongIds: [],
      examHistory: [],
      hostTz: CB_DATA ? CB_DATA.defaultHostTz : "Asia/Shanghai",
      partnerTz: CB_DATA ? CB_DATA.defaultPartnerTz : "Asia/Damascus",
      discussedQCards: {},
      completedDates: {},
      favoriteSpicyLines: {},
      favoriteRescues: {},
      playedGames: {},
      favoriteGames: {},
      sentCheckins: {},
      favoriteCheckins: {},
      customLines: [],
      recentCopies: [],
      tutorialDismissed: false,
      assessmentDraft: { mode: "full", answers: {} },
      journals: [],
      assessments: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState("online");
      const parsed = JSON.parse(raw);
      const edition = parsed.edition === "full" ? "full" : "online";
      const base = createDefaultState(edition);

      // 兼容旧版（无 editionStore）平滑迁移：旧数据保入 full 桶，online 桶用纯线上默认模板
      const onlineBucket = parsed.editionStore && parsed.editionStore.online
        ? { ...createEditionBucket("online"), ...parsed.editionStore.online }
        : createEditionBucket("online");
      const fullBucket = parsed.editionStore && parsed.editionStore.full
        ? { ...createEditionBucket("full"), ...parsed.editionStore.full }
        : {
            habits: Array.isArray(parsed.habits) && parsed.habits.length ? parsed.habits : createEditionBucket("full").habits,
            boundaries: Array.isArray(parsed.boundaries) ? parsed.boundaries : createEditionBucket("full").boundaries,
            transitionStage: parsed.transitionStage || "ft-1",
            transitionTasks: parsed.transitionTasks || {},
            transitionSignals: parsed.transitionSignals || {}
          };

      const active = edition === "online" ? onlineBucket : fullBucket;
      return {
        ...base,
        ...parsed,
        version: 3,
        edition,
        editionStore: { online: onlineBucket, full: fullBucket },
        safewords: { ...base.safewords, ...(parsed.safewords || {}) },
        partnerMemo: { ...base.partnerMemo, ...(parsed.partnerMemo || {}) },
        masteredLessons: parsed.masteredLessons || {},
        masteredTerms: parsed.masteredTerms || {},
        masteredDynamics: parsed.masteredDynamics || {},
        favoriteDynamics: parsed.favoriteDynamics || {},
        lessonNotes: parsed.lessonNotes || {},
        habitLogs: parsed.habitLogs || {},
        pinnedPersonalities: Array.isArray(parsed.pinnedPersonalities) ? parsed.pinnedPersonalities : [],
        healthAudit: parsed.healthAudit || {},
        simProgress: parsed.simProgress || {},
        examTierBest: parsed.examTierBest || {},
        examWrongIds: Array.isArray(parsed.examWrongIds) ? parsed.examWrongIds : [],
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        hostTz: parsed.hostTz || base.hostTz,
        partnerTz: parsed.partnerTz || base.partnerTz,
        discussedQCards: parsed.discussedQCards || {},
        completedDates: parsed.completedDates || {},
        favoriteSpicyLines: parsed.favoriteSpicyLines || {},
        favoriteRescues: parsed.favoriteRescues || {},
        playedGames: parsed.playedGames || {},
        favoriteGames: parsed.favoriteGames || {},
        sentCheckins: parsed.sentCheckins || {},
        favoriteCheckins: parsed.favoriteCheckins || {},
        customLines: Array.isArray(parsed.customLines) ? parsed.customLines : [],
        recentCopies: Array.isArray(parsed.recentCopies) ? parsed.recentCopies.slice(0, 5) : [],
        tutorialDismissed: Boolean(parsed.tutorialDismissed),
        assessmentDraft: parsed.assessmentDraft && typeof parsed.assessmentDraft === "object"
          ? {
              mode: parsed.assessmentDraft.mode === "core" ? "core" : "full",
              answers: parsed.assessmentDraft.answers && typeof parsed.assessmentDraft.answers === "object" ? parsed.assessmentDraft.answers : {}
            }
          : { mode: "full", answers: {} },
        habits: Array.isArray(active.habits) ? active.habits : base.habits,
        boundaries: Array.isArray(active.boundaries) ? active.boundaries : base.boundaries,
        transitionStage: active.transitionStage || (edition === "online" ? "oft-1" : "ft-1"),
        transitionTasks: active.transitionTasks || {},
        transitionSignals: active.transitionSignals || {},
        journals: Array.isArray(parsed.journals) ? parsed.journals : [],
        assessments: Array.isArray(parsed.assessments) ? parsed.assessments : []
      };
    } catch (e) {
      return createDefaultState("online");
    }
  }

  let state = loadState();
  let activeView = "overview";
  let guideDimFilter = "all";
  let guideStateFilter = "all";
  let glossaryMode = "dict";
  let glossaryCatFilter = "all";
  let glossaryStateFilter = "all";
  let glossarySearchQuery = "";
  let flashDeckIds = [];
  let flashIndex = 0;
  let flashFlipped = false;
  let dynamicsCatFilter = "all";
  let dynamicsStateFilter = "all";
  let dynamicsSearchQuery = "";
  let dynamicsSpotlightId = DYNAMICS_DATA && DYNAMICS_DATA.items.length ? DYNAMICS_DATA.items[0].id : null;
  let habitPackFilter = "all";
  let boundaryStatusFilter = "all";
  let personalityTagFilter = "all";
  let journalTagFilter = "all";
  let journalSearchQuery = "";

  // 情景模拟运行时状态
  let activeSimId = "sim-1";
  let simRun = { roundIndex: 0, choices: [] };

  // 五段位考试运行时状态
  let examSession = null;
  let examLastResult = null;
  let examReviewFilterMode = "all";
  let examTimerInterval = null;

  // 跨国纯线上工具运行时状态
  let cbDateLang = "zh";
  let cbDateMoodFilter = "all";
  let cbPickedDateId = null;
  let cbQLevelFilter = "all";
  let cbCurrentQCardId = CB_DATA ? CB_DATA.questionCards[0].id : null;
  let cbShowAllQCards = false;
  let cbQListSearch = "";
  let cbQListState = "all";
  let cbVoiceLang = "zh";
  let spicyCatFilter = "all";
  let spicySpiceFilter = "all";
  let spicySearchQuery = "";
  let spicyCurrentId = SPICY_DATA ? SPICY_DATA.lines[0].id : null;
  let rescueCatFilter = "all";
  let rescueFavOnly = false;
  let rescueSearchQuery = "";
  let rescueDisplayLang = "both"; // "both" | "en" | "zh"
  let rescueSpotlightId = RESCUE_DATA && RESCUE_DATA.items.length ? RESCUE_DATA.items[0].id : null;
  let gamesMode = "games"; // "games" | "scripts"
  let gamesCatFilter = "all";
  let gamesStateFilter = "all";
  let gamesSearchQuery = "";
  let gamesSpotlightId = GAMES_DATA && GAMES_DATA.games.length ? GAMES_DATA.games[0].id : null;
  let globalSearchScope = "all"; // "all" | "rescue" | "spicy" | "dynamics" | "pocket" | "guide" | "personal"
  let pocketFilter = "all"; // "all" | "custom" | "rescue" | "spicy" | "dynamics"
  let pocketSearchQuery = "";
  let cbVoiceScriptIdx = 0;
  let breatherTimer = null;
  let mediaRecorder = null;
  let recStream = null;
  let recAudioCtx = null;
  let recAnimFrame = null;
  let recTimerInterval = null;
  let recBlobUrl = null;
  let recChunks = [];
  let cbLastTimelineHourKey = "";

  // 双版本数据解析器（online 纯线上异国版 vs full 全场景含线下版）
  function isOnlineEdition() {
    return state.edition === "online" && Boolean(ONLINE_DATA);
  }

  function getGuideModules() {
    if (!isOnlineEdition() || !ONLINE_DATA.lessonOverrides) return DATA.guideModules;
    return DATA.guideModules.map((mod) => ({
      ...mod,
      lessons: mod.lessons.map((l) => {
        const ov = ONLINE_DATA.lessonOverrides[l.id];
        return ov ? { ...l, ...ov } : l;
      })
    }));
  }

  function getDefaultHabits() {
    return isOnlineEdition() ? ONLINE_DATA.defaultHabits : DATA.defaultHabits;
  }

  function getHabitPresetPacks() {
    return isOnlineEdition() ? ONLINE_DATA.habitPresetPacks : DATA.habitPresetPacks;
  }

  function getHabitPresets() {
    return isOnlineEdition() ? ONLINE_DATA.habitPresets : DATA.habitPresets;
  }

  function getFriendsToLovers() {
    return isOnlineEdition() ? ONLINE_DATA.friendsToLovers : DATA.friendsToLovers;
  }

  function getSimScenarios() {
    return isOnlineEdition() ? ONLINE_DATA.simScenarios : DATA.simScenarios;
  }

  function getAftercareChecklist() {
    return isOnlineEdition() ? ONLINE_DATA.aftercareChecklist : DATA.aftercareChecklist;
  }

  function getSOSSteps() {
    if (isOnlineEdition() && Array.isArray(ONLINE_DATA.sosSteps)) return ONLINE_DATA.sosSteps;
    return [
      "立刻归零：1 秒内停下一切指令与推进动作，彻底撤除压迫感。",
      "零扫兴零追问：微笑、用日常最温和的声音说“停下来了，谢谢你告诉我，我在这儿”。",
      "无条件托底：提供温水、保暖与对方想要的物理距离或拥抱。"
    ];
  }

  function syncActiveEditionToStore() {
    if (!state.editionStore) {
      state.editionStore = {
        online: createEditionBucket("online"),
        full: createEditionBucket("full")
      };
    }
    state.editionStore[state.edition] = {
      habits: state.habits,
      boundaries: state.boundaries,
      transitionStage: state.transitionStage,
      transitionTasks: state.transitionTasks,
      transitionSignals: state.transitionSignals
    };
  }

  function switchEdition(nextEdition) {
    if (nextEdition !== "online" && nextEdition !== "full") return;
    if (state.edition === nextEdition) return;
    syncActiveEditionToStore();
    state.edition = nextEdition;
    const bucket = state.editionStore[nextEdition] || createEditionBucket(nextEdition);
    state.habits = bucket.habits;
    state.boundaries = bucket.boundaries;
    state.transitionStage = bucket.transitionStage || (nextEdition === "online" ? "oft-1" : "ft-1");
    state.transitionTasks = bucket.transitionTasks || {};
    state.transitionSignals = bucket.transitionSignals || {};

    habitPackFilter = "all";
    boundaryStatusFilter = "all";
    simRun = { roundIndex: 0, choices: [] };
    saveState();
    syncEditionUI();
    renderAll();
    showToast(nextEdition === "online" ? "已切换至「纯线上 · 异国版」（全站零线下场景）" : "已切换至「全场景 · 含线下版」");
  }

  function syncEditionUI() {
    const online = isOnlineEdition();
    document.querySelectorAll("#edition-switcher .mode-btn, #mobile-edition-switcher .mode-btn").forEach((btn) => {
      const match = btn.dataset.edition === state.edition;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", String(match));
    });
    const eyebrow = document.getElementById("overview-eyebrow");
    if (eyebrow) {
      eyebrow.textContent = online
        ? "PERSONAL SANCTUARY · 纯线上跨国版（仅文字/语音/连麦）"
        : "PERSONAL SANCTUARY · 全场景完整版（线上 + 线下）";
    }
    // 动态更新伴侣安心画像占位符与新增边界分类选项
    const ph = online && ONLINE_DATA.partnerMemoPlaceholders
      ? ONLINE_DATA.partnerMemoPlaceholders
      : {
          nickname: "例如：平时叫名字，独处时喜欢的称呼…",
          loveLang: "例如：肯定言辞 + 肢体接触；略偏焦虑型需要高确定性",
          calm: "例如：放低声音摸头、提前报备行程、帮对方把纠结的琐事直接拍板…",
          aftercare: "例如：温热的蜂蜜水、盖厚毛毯、安静抱 10 分钟不说话、次日早上发一句肯定消息…",
          stress: "例如：回复变短、下意识耸肩咬嘴唇、连续加班后需要独处充电…",
          triggers: "例如：极度讨厌突然提高音量、讨厌被当众调侃、疲惫时不想做选择题…"
        };
    const setPh = (id, val) => { const n = document.getElementById(id); if (n) n.placeholder = val; };
    setPh("pm-nickname", ph.nickname);
    setPh("pm-love-lang", ph.loveLang);
    setPh("pm-calm", ph.calm);
    setPh("pm-aftercare", ph.aftercare);
    setPh("pm-stress", ph.stress);
    setPh("pm-triggers", ph.triggers);

    const habitSub = document.getElementById("habit-list-sub");
    if (habitSub) {
      const presetCnt = (getHabitPresets() || []).length;
      habitSub.textContent = online
        ? `勾选项自动记录至今日日期；下方纯线上跨国预设库含 ${presetCnt} 项零线下修习动作，建议每日保持 5–8 项精练打卡。`
        : `勾选项自动记录至今日日期；下方全场景预设库含 ${presetCnt} 项日常微主导动作，建议每日保持 5–8 项精练打卡。`;
    }
    const catSel = document.getElementById("new-boundary-cat");
    if (catSel) {
      const cats = online
        ? ["跨时区节奏", "线上沟通边界", "隐私与安全红线", "远程情绪承托", "自定义约定"]
        : ["日常引领", "沟通与边界", "安全红线", "事后承托", "自定义约定"];
      catSel.innerHTML = "";
      cats.forEach((c) => catSel.appendChild(el("option", { value: c, textContent: c })));
    }
  }

  function saveState() {
    syncActiveEditionToStore();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("浏览器限制了本地存储，本次修改仅在当前页面有效");
    }
    updatePocketBadges();
  }

  // --------------------------------------------------------------------------
  // 主题模式管理（遵循 dark-mode & dark-mode-toggle）
  // --------------------------------------------------------------------------

  const darkMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredTheme() {
    try {
      const v = localStorage.getItem(THEME_STORAGE_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function getStoredTextScale() {
    try {
      const v = localStorage.getItem(TEXT_SCALE_STORAGE_KEY);
      return v === "normal" || v === "relaxed" ? v : "compact";
    } catch (e) {
      return "compact";
    }
  }

  function applyTextScale(scale) {
    const clean = scale === "normal" || scale === "relaxed" ? scale : "compact";
    document.documentElement.dataset.textScale = clean;
  }

  function applyThemeMeta(mode) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = mode === "light" || mode === "dark" ? mode : "light dark";
    }
    // 同步移动端状态栏主题色（PWA 独立窗口顶部沉浸融合）
    const lightMeta = document.getElementById("meta-theme-color-light");
    const darkMeta = document.getElementById("meta-theme-color-dark");
    if (lightMeta && darkMeta) {
      if (mode === "dark") {
        lightMeta.content = "#131317";
        darkMeta.content = "#131317";
      } else if (mode === "light") {
        lightMeta.content = "#FBF9F5";
        darkMeta.content = "#FBF9F5";
      } else {
        lightMeta.content = "#FBF9F5";
        darkMeta.content = "#131317";
      }
    }
    // 若运行于安卓原生 APK 内，同步系统状态栏与导航栏深浅色调
    if (window.CadenceAndroid && typeof window.CadenceAndroid.setSystemBarTheme === "function") {
      const effectiveDark = mode === "dark" ? true : mode === "light" ? false : darkMediaQuery.matches;
      try {
        window.CadenceAndroid.setSystemBarTheme(Boolean(effectiveDark));
      } catch (e) {}
    }
  }

  function syncThemeControls() {
    const stored = getStoredTheme();
    const radioVal = stored || "system";
    document.querySelectorAll('input[name="theme-mode"]').forEach((r) => {
      r.checked = r.value === radioVal;
    });
    const sysLabel = document.getElementById("theme-system-label");
    if (sysLabel) {
      sysLabel.textContent = darkMediaQuery.matches ? "跟随系统 · 深色" : "跟随系统 · 浅色";
    }
    const textScale = getStoredTextScale();
    document.querySelectorAll('input[name="text-scale"]').forEach((r) => {
      r.checked = r.value === textScale;
    });
    const speechRate = String(getStoredSpeechRate());
    document.querySelectorAll('input[name="speech-rate"]').forEach((r) => {
      r.checked = r.value === speechRate;
    });
    populateSpeechVoiceSelect();
  }

  function initThemeSystem() {
    applyThemeMeta(getStoredTheme());
    applyTextScale(getStoredTextScale());
    syncThemeControls();
    darkMediaQuery.addEventListener("change", () => {
      applyThemeMeta(getStoredTheme());
      syncThemeControls();
    });
    window.addEventListener("storage", (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        applyThemeMeta(getStoredTheme());
        syncThemeControls();
      } else if (e.key === TEXT_SCALE_STORAGE_KEY) {
        applyTextScale(getStoredTextScale());
        syncThemeControls();
      }
    });

    document.querySelectorAll('input[name="theme-mode"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const val = e.target.value;
        try {
          if (val === "system") {
            localStorage.removeItem(THEME_STORAGE_KEY);
          } else {
            localStorage.setItem(THEME_STORAGE_KEY, val);
          }
        } catch (err) {}
        applyThemeMeta(val === "system" ? null : val);
        syncThemeControls();
      });
    });

    document.querySelectorAll('input[name="text-scale"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const val = e.target.value;
        try {
          localStorage.setItem(TEXT_SCALE_STORAGE_KEY, val);
        } catch (err) {}
        applyTextScale(val);
        syncThemeControls();
        const label = val === "compact" ? "精致小字" : val === "relaxed" ? "舒展阅读" : "标准适中";
        showToast(`已切换为「${label}」字号`);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 现代化无障碍标签页（遵循 tabs 指南：selection follows focus + hidden="until-found" + beforematch）
  // --------------------------------------------------------------------------

  function updateTablistFade(tablist) {
    if (!tablist) return;
    const maxScroll = tablist.scrollWidth - tablist.clientWidth;
    if (maxScroll <= 4) {
      tablist.classList.remove("has-fade-left", "has-fade-right", "has-fade-both");
      return;
    }
    const left = tablist.scrollLeft > 4;
    const right = tablist.scrollLeft < maxScroll - 4;
    tablist.classList.toggle("has-fade-both", left && right);
    tablist.classList.toggle("has-fade-left", left && !right);
    tablist.classList.toggle("has-fade-right", !left && right);
  }

  function refreshAllTablistFades() {
    document.querySelectorAll(".tabs-wrapper > .tablist").forEach((tl) => updateTablistFade(tl));
  }

  function activateTab(tabBtn, shouldFocus) {
    if (!tabBtn) return;
    const wrapper = tabBtn.closest(".tabs-wrapper");
    if (!wrapper) return;
    const tabs = Array.from(wrapper.querySelectorAll(':scope > .tablist > [role="tab"]'));
    const panels = Array.from(wrapper.querySelectorAll(':scope > [role="tabpanel"]'));

    tabs.forEach((t) => {
      const isSelected = t === tabBtn;
      t.setAttribute("aria-selected", String(isSelected));
      t.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((p) => {
      const match = p.getAttribute("aria-labelledby") === tabBtn.id;
      p.hidden = match ? false : "until-found";
    });

    // 指南与术语页顶部的“展开全部章节”按钮仅在课程标签页显示
    if (wrapper.dataset.tabgroup === "guide") {
      const toggleBtn = document.getElementById("toggle-all-lessons-btn");
      if (toggleBtn) toggleBtn.hidden = tabBtn.id !== "gtab-lessons";
    }

    // 按需懒渲染当前激活的页签（大幅减少首次渲染 DOM 体积）
    ensureTabRendered(tabBtn.id);

    const tablist = wrapper.querySelector(":scope > .tablist");
    requestAnimationFrame(() => {
      tabBtn.scrollIntoView({ block: "nearest", inline: "center" });
      updateTablistFade(tablist);
    });
    if (shouldFocus) tabBtn.focus();
  }

  function initTabs() {
    document.querySelectorAll(".tabs-wrapper").forEach((wrapper) => {
      const tablist = wrapper.querySelector(':scope > .tablist');
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

      tabs.forEach((tab) => {
        tab.addEventListener("click", () => activateTab(tab, false));
      });

      tablist.addEventListener("scroll", () => updateTablistFade(tablist), { passive: true });
      updateTablistFade(tablist);

      tablist.addEventListener("keydown", (e) => {
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activateTab(next, true);
        }
      });
    });

    window.addEventListener("resize", debounce(refreshAllTablistFades, 120), { passive: true });

    // 浏览器页内查找命中隐藏 tabpanel 时自动切到对应标签
    document.addEventListener("beforematch", (e) => {
      const panel = e.target.closest('[role="tabpanel"]');
      if (!panel) return;
      const tabId = panel.getAttribute("aria-labelledby");
      const tabBtn = tabId && document.getElementById(tabId);
      if (tabBtn) activateTab(tabBtn, false);
    });
  }

  // --------------------------------------------------------------------------
  // 表单交互后校验与 ARIA 同步（遵循 validate-input-after-interaction）
  // --------------------------------------------------------------------------

  function initFormValidation() {
    const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.appendChild(announcer);
    let announceTimer = null;
    let announcedField = null;

    function linkError(input, shown) {
      const errorId = input.dataset.error;
      if (!errorId) return;
      const ids = (input.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) input.setAttribute("aria-describedby", ids.join(" "));
      else input.removeAttribute("aria-describedby");
    }

    function announceError(input) {
      const errorNode = input.dataset.error && document.getElementById(input.dataset.error);
      if (!errorNode) return;
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = input;
      const msg = errorNode.textContent.replace(/\s+/g, " ").trim();
      announceTimer = setTimeout(() => {
        announcer.textContent = msg;
      }, 450);
    }

    function syncAria(input, shouldAnnounce) {
      if (!input || !input.matches || !input.matches("input[data-error], textarea[data-error]")) return;
      const invalid = supportsUserInvalid
        ? input.matches(":user-invalid")
        : input.classList.contains("user-invalid-fallback");
      if (invalid) {
        if (shouldAnnounce && !announced.has(input)) {
          announceError(input);
          announced.add(input);
        }
        input.setAttribute("aria-invalid", "true");
        linkError(input, true);
        flagged.add(input);
      } else if (flagged.has(input) || input.getAttribute("aria-invalid") !== "true") {
        input.setAttribute("aria-invalid", "false");
        linkError(input, false);
        flagged.delete(input);
        announced.delete(input);
        if (announcedField === input) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    }

    document.querySelectorAll("input[data-error], textarea[data-error]").forEach((f) => {
      f.setAttribute("aria-invalid", "false");
    });

    // 若浏览器不支持 :user-invalid，则使用 WeakMap 交互追踪回退
    function updateFallback(input) {
      if (supportsUserInvalid || !input.validity) return;
      const valid = input.validity.valid;
      input.classList.toggle("user-invalid-fallback", !valid);
    }

    document.addEventListener("blur", (e) => {
      const target = e.target;
      if (!target.matches?.("input[data-error], textarea[data-error]")) return;
      if (!supportsUserInvalid) {
        const st = dirtyState.get(target) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(target, st);
        if (st.interacted) updateFallback(target);
      }
      syncAria(target, true);
    }, true);

    document.addEventListener("input", (e) => {
      const target = e.target;
      if (!target.matches?.("input[data-error], textarea[data-error]")) return;
      if (!supportsUserInvalid) {
        const st = dirtyState.get(target) || { interacted: false, blurred: false };
        st.interacted = true;
        dirtyState.set(target, st);
        if (st.blurred) updateFallback(target);
      }
      if (target.hasAttribute("aria-invalid")) syncAria(target, false);
    });

    document.addEventListener("invalid", (e) => {
      const target = e.target;
      if (!target.matches?.("input[data-error], textarea[data-error]")) return;
      if (!supportsUserInvalid) {
        dirtyState.set(target, { interacted: true, blurred: true });
        updateFallback(target);
      }
      announced.add(target);
      syncAria(target, false);
    }, true);

    document.addEventListener("reset", (e) => {
      setTimeout(() => {
        Array.from(e.target.elements || []).forEach((f) => {
          dirtyState.delete(f);
          f.classList?.remove("user-invalid-fallback");
          syncAria(f, false);
        });
      });
    }, true);
  }

  // --------------------------------------------------------------------------
  // 原生 <dialog> 管理与降级回退
  // --------------------------------------------------------------------------

  function initDialogs() {
    document.querySelectorAll("dialog.modal-dialog").forEach((dialog) => {
      dialog.addEventListener("close", () => {
        dialog.returnValue = "";
      });
    });

    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close("cancel");
      });
    });

    // closedby="any" 安全坐标回退
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => {
          pressedOutside = isOutside(e, dialog);
        });
        dialog.addEventListener("pointerup", (e) => {
          if (pressedOutside && isOutside(e, dialog)) dialog.close("dismiss");
          pressedOutside = false;
        });
      });
    }

    if (!CSS.supports("accent-color", "auto")) {
      document.querySelectorAll('input[type="range"]').forEach((slider) => {
        const sync = () => {
          const min = Number(slider.min || 0);
          const max = Number(slider.max || 100);
          const pct = ((Number(slider.value) - min) / (max - min)) * 100;
          slider.style.setProperty("--progress", `${pct}%`);
        };
        sync();
        slider.addEventListener("input", sync);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 本地 4 位数字密码锁屏 & 隐私伪装退出校验逻辑
  // --------------------------------------------------------------------------

  let pinBuffer = "";
  let pinLockMode = "startup"; // "startup" | "discreet-exit"
  let pinVerifying = false;
  let pinErrorTimer = null;
  let lastPageHiddenAt = 0;
  let suppressAutoLockUntil = 0;

  function normalizePinDigits(raw) {
    return String(raw || "")
      .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/\D/g, "")
      .slice(0, 4);
  }

  function showPinInlineFeedback(msg, isError) {
    const elNode = document.getElementById("pin-inline-feedback");
    if (!elNode) return;
    if (!msg) {
      elNode.hidden = true;
      elNode.textContent = "";
      elNode.className = "pin-inline-feedback";
      return;
    }
    elNode.textContent = msg;
    elNode.className = `pin-inline-feedback ${isError ? "is-err" : "is-ok"}`;
    elNode.hidden = false;
  }

  function renderPinDots(isError) {
    const dotsWrap = document.getElementById("pin-dots");
    if (!dotsWrap) return;
    const dots = dotsWrap.querySelectorAll(".pin-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-filled", idx < pinBuffer.length);
      dot.classList.toggle("is-error", Boolean(isError));
    });
    dotsWrap.setAttribute("aria-label", `已输入 ${pinBuffer.length} 位密码，共 4 位`);
  }

  function triggerPinShake() {
    const dotsWrap = document.getElementById("pin-dots");
    if (!dotsWrap) return;
    dotsWrap.classList.remove("is-shaking");
    void dotsWrap.offsetWidth;
    dotsWrap.classList.add("is-shaking");
    setTimeout(() => dotsWrap.classList.remove("is-shaking"), 380);
  }

  function syncPinUI() {
    const hasPin = Boolean(getStoredPinHash());
    const opts = getPinOptions();

    const lockBtn = document.getElementById("lock-now-btn");
    if (lockBtn) lockBtn.hidden = !hasPin;
    const mLockBtn = document.getElementById("mobile-lock-now-btn");
    if (mLockBtn) mLockBtn.hidden = !hasPin;
    const disableBtn = document.getElementById("disable-pin-btn");
    if (disableBtn) disableBtn.hidden = !hasPin;
    const testLockBtn = document.getElementById("test-pin-lock-btn");
    if (testLockBtn) testLockBtn.hidden = !hasPin;
    const testDiscreetBtn = document.getElementById("test-discreet-lock-btn");
    if (testDiscreetBtn) testDiscreetBtn.hidden = !hasPin;

    const optDiscreet = document.getElementById("pin-opt-discreet");
    const optStart = document.getElementById("pin-opt-start");
    if (optDiscreet) optDiscreet.checked = opts.lockDiscreetExit;
    if (optStart) optStart.checked = opts.lockOnStart;

    const activeBadge = document.getElementById("pin-active-badge");
    if (activeBadge) {
      activeBadge.className = hasPin ? "tag-sage" : "tag-neutral";
      activeBadge.textContent = hasPin ? "已开启 4 位密码" : "未开启";
    }

    const statusText = document.getElementById("pin-status-text");
    if (statusText) {
      if (!hasPin) {
        statusText.textContent = "当前状态：未设置（退出隐私伪装与打开手账无需密码）";
      } else if (opts.lockDiscreetExit && opts.lockOnStart) {
        statusText.textContent = "当前状态：已启用 4 位密码（打开/切回手账 + 退出隐私伪装均需验证）";
      } else if (opts.lockDiscreetExit) {
        statusText.textContent = "当前状态：已启用 4 位密码（退出隐私伪装时需验证）";
      } else if (opts.lockOnStart) {
        statusText.textContent = "当前状态：已启用 4 位密码（打开或切回手账时需验证）";
      } else {
        statusText.textContent = "当前状态：已保存 4 位密码（可点击「立即锁定」手动锁屏）";
      }
    }

    // 同步隐私伪装页面的退出按钮文案、加锁高亮与提示
    const exitProtected = shouldLockDiscreetExit();
    const exitDiscreetBtn = document.getElementById("exit-discreet-btn");
    if (exitDiscreetBtn) {
      exitDiscreetBtn.textContent = exitProtected ? "🔒 验证退出" : "返回工作区";
      exitDiscreetBtn.classList.toggle("is-locked", exitProtected);
    }
    const discreetHint = document.getElementById("discreet-hint-text");
    if (discreetHint) {
      discreetHint.textContent = exitProtected
        ? "已开启 4 位密码保护：点击右上角或双击 Esc 需验证后返回，刷新页面不会绕过。"
        : "提示：点击右上角按钮或双击 Esc 键返回；建议在设置中开启 4 位退出密码保护。";
    }
  }

  function hideLockScreen() {
    const overlay = document.getElementById("pin-lock-overlay");
    if (overlay) overlay.hidden = true;
    clearTimeout(pinErrorTimer);
    pinBuffer = "";
    pinVerifying = false;
    renderPinDots(false);
    const err = document.getElementById("pin-unlock-error");
    if (err) err.hidden = true;
  }

  function showLockScreen(mode) {
    stopSpeaking();
    pinLockMode = mode === "discreet-exit" ? "discreet-exit" : "startup";
    clearTimeout(pinErrorTimer);
    pinBuffer = "";
    pinVerifying = false;

    const badge = document.getElementById("pin-overlay-badge");
    const title = document.getElementById("pin-overlay-title");
    const sub = document.getElementById("pin-overlay-sub");
    const altBtn = document.getElementById("pin-to-discreet-btn");

    if (pinLockMode === "discreet-exit") {
      if (badge) badge.textContent = "PRIVACY VERIFY";
      if (title) title.textContent = "验证 4 位隐私密码";
      if (sub) sub.textContent = "请输入 4 位数字密码以退出专注伪装并回到手账";
      if (altBtn) altBtn.textContent = "返回专注页";
    } else {
      if (badge) badge.textContent = "PRIVATE SANCTUARY";
      if (title) title.textContent = "CADENCE 手账已锁定";
      if (sub) sub.textContent = "请输入 4 位私密数字密码以解锁";
      if (altBtn) altBtn.textContent = "切换伪装";
    }

    const err = document.getElementById("pin-unlock-error");
    if (err) err.hidden = true;
    renderPinDots(false);

    const overlay = document.getElementById("pin-lock-overlay");
    if (overlay) overlay.hidden = false;
  }

  async function verifyPinBuffer() {
    if (pinVerifying || pinBuffer.length !== 4) return;
    pinVerifying = true;
    const expected = getStoredPinHash();
    const enteredHash = await hashPin(pinBuffer);
    if (enteredHash === expected) {
      const completedMode = pinLockMode;
      hideLockScreen();
      if (completedMode === "discreet-exit") {
        exitDiscreetUnlocked();
        showToast("密码验证通过，已返回工作区");
      } else {
        showToast("已解锁个人手账");
      }
    } else {
      const err = document.getElementById("pin-unlock-error");
      if (err) err.hidden = false;
      renderPinDots(true);
      triggerPinShake();
      pinErrorTimer = setTimeout(() => {
        pinBuffer = "";
        pinVerifying = false;
        renderPinDots(false);
      }, 420);
    }
  }

  function appendPinDigit(digit) {
    if (pinVerifying || pinBuffer.length >= 4) return;
    if (!/^[0-9]$/.test(digit)) return;
    const err = document.getElementById("pin-unlock-error");
    if (err) err.hidden = true;
    pinBuffer += digit;
    renderPinDots(false);
    if (pinBuffer.length === 4) {
      verifyPinBuffer();
    }
  }

  function backspacePin() {
    if (pinVerifying || !pinBuffer.length) return;
    pinBuffer = pinBuffer.slice(0, -1);
    const err = document.getElementById("pin-unlock-error");
    if (err) err.hidden = true;
    renderPinDots(false);
  }

  function clearPinBuffer() {
    if (pinVerifying) return;
    pinBuffer = "";
    const err = document.getElementById("pin-unlock-error");
    if (err) err.hidden = true;
    renderPinDots(false);
  }

  function initPinSystem() {
    syncPinUI();

    // 启动防绕过：若上次停留在带密码保护的隐私伪装模式，刷新或重开 App 仍保持伪装
    if (isDiscreetLockedPersisted() && shouldLockDiscreetExit()) {
      toggleDiscreetMode(true);
    } else if (shouldLockOnStart()) {
      showLockScreen("startup");
    }

    document.getElementById("lock-now-btn")?.addEventListener("click", () => {
      if (getStoredPinHash()) showLockScreen("startup");
    });

    document.getElementById("pin-to-discreet-btn")?.addEventListener("click", () => {
      if (pinLockMode === "discreet-exit") {
        hideLockScreen();
      } else {
        hideLockScreen();
        toggleDiscreetMode(true);
      }
    });

    // 触控拟态 0-9 数字键盘点击事件
    document.getElementById("pin-keypad")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button.pin-key");
      if (!btn) return;
      if (btn.dataset.digit !== undefined) {
        appendPinDigit(btn.dataset.digit);
      } else if (btn.dataset.action === "clear") {
        clearPinBuffer();
      } else if (btn.dataset.action === "backspace") {
        backspacePin();
      }
    });

    // 电脑端物理键盘直输 0-9 / Backspace / Delete / Esc
    document.addEventListener("keydown", (e) => {
      const overlay = document.getElementById("pin-lock-overlay");
      if (!overlay || overlay.hidden) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendPinDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspacePin();
      } else if (e.key === "Delete") {
        e.preventDefault();
        clearPinBuffer();
      } else if (e.key === "Escape" && pinLockMode === "discreet-exit") {
        e.preventDefault();
        hideLockScreen();
      }
    });

    // 设置弹窗：自动清理全角数字与非数字字符，防止手机输入法空格或全角数字导致保存失败
    const pinNewInput = document.getElementById("pin-new-input");
    pinNewInput?.addEventListener("input", () => {
      const cleaned = normalizePinDigits(pinNewInput.value);
      if (pinNewInput.value !== cleaned) {
        pinNewInput.value = cleaned;
      }
      if (cleaned.length > 0) showPinInlineFeedback("", false);
    });

    // 设置弹窗：实时保存两个密码生效场景勾选
    const syncOptionsFromCheckboxes = () => {
      const optDiscreet = document.getElementById("pin-opt-discreet");
      const optStart = document.getElementById("pin-opt-start");
      savePinOptions({
        lockDiscreetExit: optDiscreet ? optDiscreet.checked : true,
        lockOnStart: optStart ? optStart.checked : true
      });
      if (!shouldLockDiscreetExit()) {
        setDiscreetLockedPersisted(false);
      }
      syncPinUI();
      if (getStoredPinHash()) {
        showPinInlineFeedback("✓ 4 位密码保护策略已实时更新。", false);
      }
    };
    document.getElementById("pin-opt-discreet")?.addEventListener("change", syncOptionsFromCheckboxes);
    document.getElementById("pin-opt-start")?.addEventListener("change", syncOptionsFromCheckboxes);

    // 统一的 4 位密码校验与持久化保存函数（带本地存储回读验证）
    async function persistPinFromForm(formEl) {
      const input = document.getElementById("pin-new-input");
      if (!input) return false;
      const rawPin = normalizePinDigits(input.value);
      input.value = rawPin;
      if (!/^\d{4}$/.test(rawPin)) {
        showPinInlineFeedback("请输入恰好 4 位纯数字（例如 2026），再点击保存。", true);
        input.focus();
        return false;
      }
      const hashed = await hashPin(rawPin);
      const optDiscreet = document.getElementById("pin-opt-discreet");
      const optStart = document.getElementById("pin-opt-start");
      const savedOpts = {
        lockDiscreetExit: optDiscreet ? optDiscreet.checked : true,
        lockOnStart: optStart ? optStart.checked : true
      };
      let storedOk = false;
      try {
        localStorage.setItem(PIN_STORAGE_KEY, hashed);
        storedOk = localStorage.getItem(PIN_STORAGE_KEY) === hashed;
      } catch (err) {
        storedOk = false;
      }
      if (!storedOk) {
        showPinInlineFeedback("当前浏览器禁止写入本地存储（可能处于无痕模式），无法保存密码。", true);
        return false;
      }
      savePinOptions(savedOpts);
      // 调用原生 form.reset() 彻底清除输入框 :user-invalid 脏状态，再回填保护策略勾选
      if (formEl) formEl.reset();
      syncPinUI();
      showPinInlineFeedback(
        "✓ 4 位隐私密码已生效！退出「隐私伪装」或切后台再回到手账时都会要求输入密码，也可直接点下方按钮立即体验。",
        false
      );
      showToast("4 位隐私密码已保存并生效");
      return true;
    }

    // 设置弹窗：保存 4 位数字密码
    const pinSetupForm = document.getElementById("pin-setup-form");
    pinSetupForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await persistPinFromForm(pinSetupForm);
    });

    // 设置弹窗快捷测试按钮：立刻进入带密码的隐私伪装 / 立刻锁屏验证
    document.getElementById("test-discreet-lock-btn")?.addEventListener("click", () => {
      document.getElementById("settings-dialog")?.close("test-discreet");
      toggleDiscreetMode(true);
    });
    document.getElementById("test-pin-lock-btn")?.addEventListener("click", () => {
      document.getElementById("settings-dialog")?.close("test-lock");
      if (getStoredPinHash()) showLockScreen("startup");
    });

    // 设置弹窗底部「完成」按钮：若用户填好了 4 位数字却忘了点保存，自动帮忙保存再关闭
    document.getElementById("settings-done-btn")?.addEventListener("click", async () => {
      const dlg = document.getElementById("settings-dialog");
      const input = document.getElementById("pin-new-input");
      const pending = input ? normalizePinDigits(input.value) : "";
      if (pending.length === 4) {
        const ok = await persistPinFromForm(pinSetupForm);
        if (ok && dlg && dlg.open) dlg.close("saved");
        return;
      }
      if (pending.length > 0 && pending.length < 4) {
        showPinInlineFeedback(`您已输入 ${pending.length} 位数字，请补满 4 位并保存，或清空后再点完成。`, true);
        input?.focus();
        return;
      }
      if (dlg && dlg.open) dlg.close("close");
    });

    document.getElementById("disable-pin-btn")?.addEventListener("click", () => {
      try {
        localStorage.removeItem(PIN_STORAGE_KEY);
      } catch (err) {}
      setDiscreetLockedPersisted(false);
      syncPinUI();
      showPinInlineFeedback("已关闭 4 位隐私密码保护。", false);
      showToast("已关闭 4 位隐私密码保护");
    });

    // 手机/桌面切到后台或息屏再切回前台时自动触发 4 位密码锁屏（避开选备份文件/授权录音瞬间）
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        lastPageHiddenAt = Date.now();
        return;
      }
      if (document.visibilityState === "visible" && lastPageHiddenAt > 0) {
        const awayMs = Date.now() - lastPageHiddenAt;
        lastPageHiddenAt = 0;
        if (awayMs < 1500) return;
        if (Date.now() < suppressAutoLockUntil) return;
        const discreet = document.getElementById("discreet-overlay");
        const pinOverlay = document.getElementById("pin-lock-overlay");
        const inDiscreet = discreet && !discreet.hidden;
        const inPin = pinOverlay && !pinOverlay.hidden;
        if (!inDiscreet && !inPin && shouldLockOnStart()) {
          document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close("autolock"));
          showLockScreen("startup");
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 导航与视图切换
  // --------------------------------------------------------------------------

  function switchView(viewName, subAction) {
    if (viewName === "toolkit-sim") {
      viewName = "toolkit";
      subAction = () => activateTab(document.getElementById("tab-simulator"), false);
    } else if (viewName === "toolkit-quiz") {
      viewName = "toolkit";
      subAction = () => activateTab(document.getElementById("tab-assessment"), false);
    }
    activeView = viewName;
    document.querySelectorAll(".view").forEach((sec) => {
      const match = sec.id === `view-${viewName}`;
      sec.hidden = !match;
      sec.classList.toggle("is-active", match);
    });
    document.querySelectorAll("#main-nav .nav-item").forEach((btn) => {
      const match = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", match);
      if (match) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    // 同步手机底部 5 键导航栏与「更多」面板高亮状态
    const bottomViews = new Set(["overview", "habits", "crossborder", "boundaries"]);
    document.querySelectorAll("#mobile-bottom-nav .mnav-item[data-view]").forEach((btn) => {
      const match = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", match);
      if (match) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    const moreBtn = document.getElementById("mobile-more-btn");
    if (moreBtn) {
      const inMore = !bottomViews.has(viewName);
      moreBtn.classList.toggle("is-active", inMore);
    }
    document.querySelectorAll("#mobile-more-dialog [data-mobile-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mobileView === viewName);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    renderNavPills();
    renderActiveView(true);
    if (typeof subAction === "function") subAction();
    requestAnimationFrame(refreshAllTablistFades);
  }

  // --------------------------------------------------------------------------
  // 统计辅助函数
  // --------------------------------------------------------------------------

  function getAllLessonsFlat() {
    const list = [];
    getGuideModules().forEach((m) => {
      m.lessons.forEach((l) => list.push({ ...l, dimId: m.dimId, stage: m.stage, modTitle: m.title }));
    });
    return list;
  }

  function getTotalLessonsCount() {
    return getGuideModules().reduce((acc, m) => acc + m.lessons.length, 0);
  }

  function getMasteredCount() {
    const allIds = new Set(getAllLessonsFlat().map((l) => l.id));
    return Object.keys(state.masteredLessons).filter((id) => state.masteredLessons[id] && allIds.has(id)).length;
  }

  function getTodayHabitDoneIds() {
    const today = getLocalDateStr();
    return Array.isArray(state.habitLogs[today]) ? state.habitLogs[today] : [];
  }

  function getValidHabitLogsForDate(iso) {
    const raw = state.habitLogs[iso];
    if (!Array.isArray(raw) || raw.length === 0) return [];
    const activeIds = new Set(state.habits.map((h) => h.id));
    return raw.filter((id) => activeIds.has(id));
  }

  function computeHabitStreak() {
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = getLocalDateStr(d);
      const logs = getValidHabitLogsForDate(iso);
      if (logs.length > 0) {
        streak++;
      } else {
        if (i === 0) continue;
        break;
      }
    }
    return streak;
  }

  function compute30DayActiveDays() {
    return getLastNDates(30).filter((d) => getValidHabitLogsForDate(d.iso).length > 0).length;
  }

  function getCompletedSimsCount() {
    return getSimScenarios().filter((s) => Boolean(state.simProgress[s.id])).length;
  }

  function getLatestAssessment() {
    return state.assessments.length > 0 ? state.assessments[0] : null;
  }

  function getDimLabel(dimId) {
    const d = DATA.dimensions.find((x) => x.id === dimId);
    return d ? d.name : dimId;
  }

  // --------------------------------------------------------------------------
  // SVG 图表：1. 五维雷达图  2. 复盘双曲线趋势图
  // --------------------------------------------------------------------------

  function buildRadarSVG(scoresMap, prevScoresMap) {
    const ns = "http://www.w3.org/2000/svg";
    const size = 260;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 88;
    const dims = DATA.dimensions;
    const count = dims.length;

    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "DOM五维能力雷达图");

    function polar(index, ratio) {
      const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
      return {
        x: cx + Math.cos(angle) * maxR * ratio,
        y: cy + Math.sin(angle) * maxR * ratio
      };
    }

    [0.2, 0.4, 0.6, 0.8, 1].forEach((r) => {
      const pts = dims.map((_, idx) => {
        const p = polar(idx, r);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(" ");
      const poly = document.createElementNS(ns, "polygon");
      poly.setAttribute("points", pts);
      poly.setAttribute("fill", "none");
      poly.setAttribute("stroke", "var(--border-strong)");
      poly.setAttribute("stroke-width", r === 1 ? "1.2" : "0.7");
      poly.setAttribute("opacity", r === 1 ? "0.7" : "0.45");
      svg.appendChild(poly);
    });

    dims.forEach((dim, idx) => {
      const edge = polar(idx, 1);
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", cx);
      line.setAttribute("y1", cy);
      line.setAttribute("x2", edge.x.toFixed(1));
      line.setAttribute("y2", edge.y.toFixed(1));
      line.setAttribute("stroke", "var(--border-color)");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);

      const lblPos = polar(idx, 1.24);
      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", lblPos.x.toFixed(1));
      text.setAttribute("y", (lblPos.y + 4).toFixed(1));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("fill", "var(--text-secondary)");
      text.setAttribute("font-size", "11.5");
      text.setAttribute("font-weight", "600");
      text.textContent = dim.name;
      svg.appendChild(text);
    });

    // 若存在历史基线，先叠加一层虚线对比多边形，直观呈现各维度涨跌
    if (prevScoresMap) {
      const prevPts = dims.map((dim, idx) => {
        const val = Math.max(0.5, Math.min(5, Number(prevScoresMap[dim.id] || 0)));
        return polar(idx, val / 5);
      });
      const prevPoly = document.createElementNS(ns, "polygon");
      prevPoly.setAttribute("points", prevPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
      prevPoly.setAttribute("fill", "var(--brand-gold)");
      prevPoly.setAttribute("fill-opacity", "0.10");
      prevPoly.setAttribute("stroke", "var(--brand-gold)");
      prevPoly.setAttribute("stroke-width", "1.6");
      prevPoly.setAttribute("stroke-dasharray", "4 3");
      svg.appendChild(prevPoly);
    }

    const hasScores = Boolean(scoresMap);
    const dataPts = dims.map((dim, idx) => {
      const val = hasScores ? Math.max(0.5, Math.min(5, Number(scoresMap[dim.id] || 0))) : 2.5;
      return polar(idx, val / 5);
    });

    const dataPoly = document.createElementNS(ns, "polygon");
    dataPoly.setAttribute("points", dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
    dataPoly.setAttribute("fill", hasScores ? "var(--brand-burgundy)" : "var(--brand-gold)");
    dataPoly.setAttribute("fill-opacity", hasScores ? "0.26" : "0.12");
    dataPoly.setAttribute("stroke", hasScores ? "var(--brand-burgundy)" : "var(--brand-gold)");
    dataPoly.setAttribute("stroke-width", "2");
    if (!hasScores) dataPoly.setAttribute("stroke-dasharray", "4 4");
    svg.appendChild(dataPoly);

    if (hasScores) {
      dataPts.forEach((p) => {
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", p.x.toFixed(1));
        dot.setAttribute("cy", p.y.toFixed(1));
        dot.setAttribute("r", "3.8");
        dot.setAttribute("fill", "var(--brand-gold)");
        dot.setAttribute("stroke", "var(--bg-surface)");
        dot.setAttribute("stroke-width", "1.5");
        svg.appendChild(dot);
      });
    }

    return svg;
  }

  function buildJournalTrendSVG(entriesDesc) {
    const ns = "http://www.w3.org/2000/svg";
    const recent = entriesDesc.slice(0, 10).reverse(); // 时间从左到右
    const W = 680;
    const H = 190;
    const padL = 34;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "近十篇复盘情绪稳态与自身电量折线趋势图");

    // 水平参考线（2, 5, 8, 10 分）
    [2, 5, 8, 10].forEach((val) => {
      const y = padT + plotH - ((val - 1) / 9) * plotH;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", padL);
      line.setAttribute("y1", y.toFixed(1));
      line.setAttribute("x2", W - padR);
      line.setAttribute("y2", y.toFixed(1));
      line.setAttribute("stroke", "var(--border-color)");
      line.setAttribute("stroke-dasharray", val === 5 ? "4 3" : "");
      svg.appendChild(line);

      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", padL - 8);
      lbl.setAttribute("y", (y + 3.5).toFixed(1));
      lbl.setAttribute("text-anchor", "end");
      lbl.setAttribute("font-size", "10.5");
      lbl.setAttribute("fill", "var(--text-muted)");
      lbl.textContent = String(val);
      svg.appendChild(lbl);
    });

    function coord(idx, val) {
      const x = recent.length === 1
        ? padL + plotW / 2
        : padL + (idx / (recent.length - 1)) * plotW;
      const y = padT + plotH - ((Math.max(1, Math.min(10, val)) - 1) / 9) * plotH;
      return { x, y };
    }

    const stabPts = recent.map((e, i) => coord(i, Number(e.stability || 5)));
    const enerPts = recent.map((e, i) => coord(i, Number(e.energy || 5)));

    function drawSeries(pts, color, dashed) {
      const pl = document.createElementNS(ns, "polyline");
      pl.setAttribute("points", pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
      pl.setAttribute("fill", "none");
      pl.setAttribute("stroke", color);
      pl.setAttribute("stroke-width", "2.2");
      pl.setAttribute("stroke-linecap", "round");
      pl.setAttribute("stroke-linejoin", "round");
      if (dashed) pl.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(pl);

      pts.forEach((p, idx) => {
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", p.x.toFixed(1));
        c.setAttribute("cy", p.y.toFixed(1));
        c.setAttribute("r", "3.8");
        c.setAttribute("fill", color);
        c.setAttribute("stroke", "var(--bg-surface)");
        c.setAttribute("stroke-width", "1.5");
        const title = document.createElementNS(ns, "title");
        const e = recent[idx];
        title.textContent = `${e.date} ${e.title}｜稳态 ${e.stability}/10 · 电量 ${e.energy}/10`;
        c.appendChild(title);
        svg.appendChild(c);
      });
    }

    drawSeries(enerPts, "var(--brand-gold)", true);
    drawSeries(stabPts, "var(--brand-burgundy)", false);

    // X 轴日期标签
    recent.forEach((e, idx) => {
      const p = stabPts[idx];
      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", p.x.toFixed(1));
      lbl.setAttribute("y", H - 8);
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("font-size", "10.5");
      lbl.setAttribute("fill", "var(--text-muted)");
      lbl.textContent = (e.date || "").slice(5);
      svg.appendChild(lbl);
    });

    return svg;
  }

  // --------------------------------------------------------------------------
  // 渲染：导航数字角标
  // --------------------------------------------------------------------------

  function renderNavPills() {
    document.getElementById("nav-guide-pill").textContent = `${getMasteredCount()}/${getTotalLessonsCount()}`;
    const todayDone = getTodayHabitDoneIds().filter((id) => state.habits.some((h) => h.id === id)).length;
    document.getElementById("nav-habits-pill").textContent = `${todayDone}/${state.habits.length}`;
    document.getElementById("nav-journal-pill").textContent = String(state.journals.length);
    document.getElementById("nav-sim-pill").textContent = `${getCompletedSimsCount()}/${getSimScenarios().length}`;
    const topTier = getHighestCertifiedTier();
    document.getElementById("nav-exam-pill").textContent = topTier ? topTier.name : "未定级";
  }

  // --------------------------------------------------------------------------
  // 渲染：1. 个人总览仪表盘
  // --------------------------------------------------------------------------

  function renderOverview() {
    const quote = DATA.dailyQuotes[state.quoteIndex % DATA.dailyQuotes.length];
    document.getElementById("daily-quote-text").textContent = `“${quote.text}”`;
    document.getElementById("daily-quote-sub").textContent = quote.sub;

    // 此刻跨时区自动匹配早安/晚安/想你双语日签速发条
    renderOverviewCheckinStrip();

    // 智能推荐今日焦点行动
    renderSmartFocusCard();

    // KPI 1: 指南掌握
    const totalLessons = getTotalLessonsCount();
    const mastered = getMasteredCount();
    const pct = totalLessons ? Math.round((mastered / totalLessons) * 100) : 0;
    document.getElementById("kpi-guide-count").textContent = `${mastered} / ${totalLessons}`;
    document.getElementById("kpi-guide-pct").textContent = `${pct}%`;
    const gProg = document.getElementById("kpi-guide-progress");
    gProg.max = totalLessons;
    gProg.value = mastered;

    // KPI 2: 今日修行
    const doneIds = getTodayHabitDoneIds().filter((id) => state.habits.some((h) => h.id === id));
    const totalHabits = state.habits.length;
    document.getElementById("kpi-habit-today").textContent = `${doneIds.length} / ${totalHabits}`;
    document.getElementById("kpi-habit-streak").textContent = `连续 ${computeHabitStreak()} 天`;
    const hProg = document.getElementById("kpi-habit-progress");
    hProg.max = Math.max(1, totalHabits);
    hProg.value = doneIds.length;

    // KPI 3: 情景演练通关 + 边界数
    const simsDone = getCompletedSimsCount();
    const simTotal = getSimScenarios().length;
    const clearBoundaries = state.boundaries.filter((b) => b.status === "yes" || b.status === "no").length;
    document.getElementById("kpi-sim-done").textContent = `${simsDone} / ${simTotal}`;
    document.getElementById("kpi-boundary-sub").textContent = `${clearBoundaries} 项清晰边界`;
    const sProg = document.getElementById("kpi-sim-progress");
    sProg.max = simTotal;
    sProg.value = simsDone;

    // KPI 4: 稳态均分
    const recent7 = state.journals.slice(0, 7);
    document.getElementById("kpi-stability-avg").textContent = recent7.length
      ? `${(recent7.reduce((s, j) => s + Number(j.stability || 0), 0) / recent7.length).toFixed(1)} 分`
      : "--";
    document.getElementById("kpi-journal-total").textContent = `共 ${state.journals.length} 篇复盘`;

    // 五维雷达图
    const latest = getLatestAssessment();
    const radarWrap = document.getElementById("overview-radar-wrap");
    radarWrap.innerHTML = "";
    radarWrap.appendChild(buildRadarSVG(latest ? latest.scores : null));

    const archLabel = document.getElementById("overview-archetype-label");
    if (latest) {
      const arch = DATA.archetypes.find((a) => a.id === latest.archetypeId);
      archLabel.textContent = arch ? `${arch.name}（最近测评：${latest.date}）` : `最近测评：${latest.date}`;
    } else {
      archLabel.textContent = "尚未完成自评（虚线为基准参考，点击右上角去自评）";
    }

    const dimBars = document.getElementById("overview-dim-bars");
    dimBars.innerHTML = "";
    DATA.dimensions.forEach((dim) => {
      const val = latest ? `${Number(latest.scores[dim.id]).toFixed(1)}` : "--";
      dimBars.appendChild(
        el("div", { className: "dim-mini-item" }, [
          el("span", { textContent: dim.name }),
          el("strong", { textContent: val })
        ])
      );
    });

    // 今日速签清单
    document.getElementById("today-date-label").textContent = `今日 ${getLocalDateStr()} · 轻点即完成`;
    const quickList = document.getElementById("overview-habits-list");
    quickList.innerHTML = "";
    state.habits.slice(0, 5).forEach((habit) => {
      const cb = el("input", { type: "checkbox" });
      cb.checked = doneIds.includes(habit.id);
      cb.addEventListener("change", () => toggleHabitToday(habit.id));
      quickList.appendChild(
        el("li", { className: "quick-habit-item" }, [
          el("label", null, [cb, el("span", { textContent: habit.title })])
        ])
      );
    });

    renderSafewordPills(document.getElementById("overview-safewords"));

    const latestBox = document.getElementById("overview-latest-journal");
    latestBox.innerHTML = "";
    if (state.journals.length === 0) {
      latestBox.appendChild(
        el("div", { className: "empty-state" }, [
          el("p", { textContent: "还没有复盘记录。每次约会、沟通或冲突后花 2 分钟沉淀一次，稳态曲线会清晰显现。" })
        ])
      );
    } else {
      latestBox.appendChild(createJournalCard(state.journals[0], true));
    }
  }

  function renderSmartFocusCard() {
    const stageEl = document.getElementById("focus-next-stage");
    const titleEl = document.getElementById("focus-next-title");
    const descEl = document.getElementById("focus-next-desc");
    const ctaBtn = document.getElementById("focus-next-cta");

    const latest = getLatestAssessment();
    const allLessons = getAllLessonsFlat();
    let targetLesson = null;

    if (latest) {
      const weakestDim = [...DATA.dimensions].sort((a, b) => latest.scores[a.id] - latest.scores[b.id])[0];
      targetLesson = allLessons.find((l) => l.dimId === weakestDim.id && !state.masteredLessons[l.id]);
    }
    if (!targetLesson) {
      targetLesson = allLessons.find((l) => !state.masteredLessons[l.id]);
    }

    const nextSim = getSimScenarios().find((s) => !state.simProgress[s.id]);

    if (targetLesson) {
      stageEl.textContent = `${targetLesson.stage} · ${getDimLabel(targetLesson.dimId)}`;
      titleEl.textContent = `精读：${targetLesson.title}`;
      descEl.textContent = `微任务：${targetLesson.action}`;
      ctaBtn.textContent = "展开本节修习 →";
      ctaBtn.onclick = () => jumpToLesson(targetLesson.id);
    } else if (nextSim) {
      stageEl.textContent = "实战模拟";
      titleEl.textContent = `挑战：${nextSim.title}`;
      descEl.textContent = "你已掌握全部 20 节理论指南，来情景演练场把稳态练成肌肉记忆。";
      ctaBtn.textContent = "进入演练场 →";
      ctaBtn.onclick = () => jumpToSim(nextSim.id);
    } else {
      stageEl.textContent = "高阶精进";
      titleEl.textContent = "保持每日微主导与双周复盘";
      descEl.textContent = "指南与演练副本已全部通关！继续坚持每日修行与定期月度红绿旗自检。";
      ctaBtn.textContent = "做一次健康自检 →";
      ctaBtn.onclick = () => {
        switchView("boundaries", () => activateTab(document.getElementById("btab-audit"), false));
      };
    }
  }

  function renderSafewordPills(container) {
    container.innerHTML = "";
    const items = [
      { cls: "is-green", label: "绿灯 · 继续", value: state.safewords.green || "绿灯" },
      { cls: "is-yellow", label: "黄灯 · 放慢确认", value: state.safewords.yellow || "黄灯" },
      { cls: "is-red", label: "红灯 · 立刻停止", value: state.safewords.red || "红灯" }
    ];
    items.forEach((it) => {
      container.appendChild(
        el("div", { className: `sw-pill ${it.cls}` }, [
          el("small", { textContent: it.label }),
          el("strong", { textContent: it.value })
        ])
      );
    });
  }

  // --------------------------------------------------------------------------
  // 渲染：2. 五维指南课程（含学练一键闭环 + 笔记筛选）
  // --------------------------------------------------------------------------

  function addLessonActionToHabits(lesson, dimId) {
    const shortTitle = lesson.title.split("：")[0].slice(0, 22);
    const exists = state.habits.some((h) => h.sourceLessonId === lesson.id || h.detail === lesson.action);
    if (exists) {
      showToast("该节微任务已在你的「每日修行」清单中");
      return;
    }
    state.habits.push({
      id: uid("h"),
      sourceLessonId: lesson.id,
      dim: dimId,
      title: `修习：${shortTitle}`,
      detail: lesson.action
    });
    saveState();
    renderNavPills();
    showToast("已将本节微任务加入「每日修行」清单");
  }

  function renderGuide() {
    const container = document.getElementById("guide-modules-container");
    container.innerHTML = "";

    const allMods = getGuideModules();
    const modules = guideDimFilter === "all"
      ? allMods
      : allMods.filter((m) => m.dimId === guideDimFilter);

    let totalRendered = 0;

    modules.forEach((mod) => {
      const visibleLessons = mod.lessons.filter((lesson) => {
        if (guideStateFilter === "unmastered") return !state.masteredLessons[lesson.id];
        if (guideStateFilter === "noted") return Boolean((state.lessonNotes[lesson.id] || "").trim());
        return true;
      });
      if (visibleLessons.length === 0) return;

      const doneInMod = mod.lessons.filter((l) => state.masteredLessons[l.id]).length;
      const section = el("section", {
        className: "card guide-module-card accordion",
        "aria-labelledby": `title-${mod.id}`
      });

      section.appendChild(
        el("div", { className: "module-meta" }, [
          el("span", { className: "tag-gold", textContent: `${mod.stage} · ${getDimLabel(mod.dimId)}` }),
          el("span", { className: "tag-neutral", textContent: `已掌握 ${doneInMod} / ${mod.lessons.length}` })
        ])
      );
      section.appendChild(el("h2", { id: `title-${mod.id}`, className: "card-title", textContent: mod.title }));
      section.appendChild(el("p", { className: "module-desc", textContent: mod.subtitle }));

      visibleLessons.forEach((lesson) => {
        totalRendered++;
        const isMastered = Boolean(state.masteredLessons[lesson.id]);
        const hasNote = Boolean((state.lessonNotes[lesson.id] || "").trim());
        const details = el("details", { dataset: { lessonId: lesson.id } });

        const summary = el("summary", null, [
          el("span", { className: "summary-title", textContent: lesson.title }),
          el("span", { className: "summary-meta" }, [
            el("span", { textContent: lesson.duration }),
            hasNote ? el("span", { className: "tag-gold", textContent: "有笔记" }) : null,
            isMastered ? el("span", { className: "tag-sage", textContent: "已掌握" }) : null
          ])
        ]);

        const masteredCb = el("input", { type: "checkbox" });
        masteredCb.checked = isMastered;
        masteredCb.addEventListener("change", () => {
          state.masteredLessons[lesson.id] = masteredCb.checked;
          saveState();
          renderNavPills();
          const metaSpan = summary.querySelector(".summary-meta");
          const existingBadge = metaSpan.querySelector(".tag-sage");
          if (masteredCb.checked && !existingBadge) {
            metaSpan.appendChild(el("span", { className: "tag-sage", textContent: "已掌握" }));
          } else if (!masteredCb.checked && existingBadge) {
            existingBadge.remove();
          }
          const modDone = mod.lessons.filter((l) => state.masteredLessons[l.id]).length;
          section.querySelector(".module-meta .tag-neutral").textContent = `已掌握 ${modDone} / ${mod.lessons.length}`;
          showToast(masteredCb.checked ? "已标记为掌握" : "已取消掌握标记");
        });

        const noteInput = el("textarea", {
          className: "lesson-note-input",
          placeholder: "写下你对这一节的个人体悟、伴侣性格特征或实战备忘（失焦自动保存）…"
        });
        noteInput.value = state.lessonNotes[lesson.id] || "";
        noteInput.addEventListener("change", () => {
          state.lessonNotes[lesson.id] = noteInput.value.trim();
          saveState();
          showToast("个人笔记已自动保存");
        });

        const addHabitBtn = el("button", {
          type: "button",
          className: "btn-ghost btn-sm",
          textContent: "+ 加入每日修行",
          onClick: () => addLessonActionToHabits(lesson, mod.dimId)
        });

        const body = el("div", { className: "lesson-body" }, [
          el("div", { className: "lesson-grid" }, [
            el("div", { className: "lesson-box" }, [
              el("h3", { textContent: "核心心法" }),
              el("p", { textContent: lesson.core })
            ]),
            el("div", { className: "lesson-box box-pitfall" }, [
              el("h3", { textContent: "常见误区 / 雷区" }),
              el("p", { textContent: lesson.pitfall })
            ]),
            el("div", { className: "lesson-box" }, [
              el("h3", { textContent: "示范沟通话术" }),
              el("p", { textContent: lesson.script })
            ]),
            el("div", { className: "lesson-box box-action" }, [
              el("h3", { textContent: "立即执行微任务" }),
              el("p", { textContent: lesson.action }),
              el("div", { className: "lesson-action-btn-row" }, [addHabitBtn])
            ])
          ]),
          el("div", { className: "lesson-personal-bar" }, [
            el("label", { className: "mastered-toggle" }, [
              masteredCb,
              el("span", { textContent: "我已内化本节心法并在实践中验证" })
            ]),
            noteInput
          ])
        ]);

        details.appendChild(summary);
        details.appendChild(body);
        section.appendChild(details);
      });

      container.appendChild(section);
    });

    if (totalRendered === 0) {
      container.appendChild(
        el("div", { className: "card empty-state", textContent: "当前筛选条件下暂无对应章节，切换筛选条件即可查看。" })
      );
    }

    syncGuideExpandButton();
  }

  function syncGuideExpandButton() {
    const btn = document.getElementById("toggle-all-lessons-btn");
    const items = document.querySelectorAll("#guide-modules-container details");
    const allOpen = items.length > 0 && Array.prototype.every.call(items, (d) => d.open);
    btn.setAttribute("aria-expanded", String(allOpen));
  }

  function jumpToLesson(lessonId) {
    guideDimFilter = "all";
    guideStateFilter = "all";
    document.querySelectorAll("#guide-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.dim === "all"));
    document.querySelectorAll("#guide-state-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.state === "all"));
    switchView("guide", () => {
      activateTab(document.getElementById("gtab-lessons"), false);
      const target = document.querySelector(`details[data-lesson-id="${CSS.escape(lessonId)}"]`);
      if (target) {
        target.open = true;
        syncGuideExpandButton();
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  // --------------------------------------------------------------------------
  // 渲染：2b. 核心术语学习词典与翻转闪卡自测台（32 词）
  // --------------------------------------------------------------------------

  function getGlossaryCatName(catId) {
    const c = (GLOSSARY_DATA?.categories || []).find((x) => x.id === catId);
    return c ? c.name : catId;
  }

  function getFilteredGlossaryTerms() {
    if (!GLOSSARY_DATA) return [];
    const kw = glossarySearchQuery.trim().toLowerCase();
    return GLOSSARY_DATA.terms.filter((t) => {
      if (glossaryCatFilter !== "all" && t.cat !== glossaryCatFilter) return false;
      const mastered = Boolean(state.masteredTerms[t.id]);
      if (glossaryStateFilter === "mastered" && !mastered) return false;
      if (glossaryStateFilter === "unmastered" && mastered) return false;
      if (kw) {
        const hay = `${t.term} ${t.cn} ${t.brief} ${t.onlineUsage} ${t.misconception} ${getGlossaryCatName(t.cat)}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function rebuildFlashDeck(shouldShuffle) {
    const ids = getFilteredGlossaryTerms().map((t) => t.id);
    flashDeckIds = shouldShuffle ? shuffleArray(ids) : ids;
    flashIndex = 0;
    flashFlipped = false;
  }

  function renderGlossary() {
    if (!GLOSSARY_DATA) return;
    const total = GLOSSARY_DATA.terms.length;
    const masteredCnt = GLOSSARY_DATA.terms.filter((t) => Boolean(state.masteredTerms[t.id])).length;
    const pct = total ? Math.round((masteredCnt / total) * 100) : 0;

    const pill = document.getElementById("glossary-progress-pill");
    const bar = document.getElementById("glossary-progress-bar");
    if (pill) pill.textContent = `已熟记 ${masteredCnt} / ${total}（${pct}%）`;
    if (bar) {
      bar.max = total;
      bar.value = masteredCnt;
    }

    const dictBtn = document.getElementById("glossary-mode-dict");
    const flashBtn = document.getElementById("glossary-mode-flash");
    const dictGrid = document.getElementById("glossary-cards-grid");
    const flashStage = document.getElementById("glossary-flashcard-stage");
    if (!dictGrid || !flashStage) return;

    const isFlash = glossaryMode === "flash";
    dictBtn?.classList.toggle("is-active", !isFlash);
    flashBtn?.classList.toggle("is-active", isFlash);
    dictGrid.hidden = isFlash;
    flashStage.hidden = !isFlash;

    const filtered = getFilteredGlossaryTerms();

    if (!isFlash) {
      dictGrid.innerHTML = "";
      if (filtered.length === 0) {
        dictGrid.appendChild(
          el("div", { className: "card empty-state", style: "grid-column:1 / -1;", textContent: "当前筛选条件下暂无匹配术语，试试清空关键词或切换分类。" })
        );
        return;
      }

      filtered.forEach((t) => {
        const isMastered = Boolean(state.masteredTerms[t.id]);
        const masterBtn = el("button", {
          type: "button",
          className: `btn-outline btn-sm preset-toggle-btn${isMastered ? " is-added" : ""}`,
          textContent: isMastered ? "✓ 已熟记" : "☆ 标为熟记",
          onClick: () => {
            state.masteredTerms[t.id] = !isMastered;
            saveState();
            renderGlossary();
            showToast(state.masteredTerms[t.id] ? `已熟记「${t.term}」` : `已取消熟记「${t.term}」`);
          }
        });

        dictGrid.appendChild(
          el("article", { className: `term-card${isMastered ? " is-mastered" : ""}`, id: `term-card-${t.id}` }, [
            el("div", { className: "term-card-head" }, [
              el("div", null, [
                el("h3", { className: "term-en", textContent: t.term }),
                el("span", { className: "term-phonetic", textContent: t.phonetic })
              ]),
              masterBtn
            ]),
            el("div", { className: "term-cn-row" }, [
              el("span", { className: "term-cn", textContent: t.cn }),
              el("span", { className: "tag-neutral", textContent: getGlossaryCatName(t.cat) })
            ]),
            el("p", { className: "term-brief", textContent: t.brief }),
            el("div", { className: "term-detail-blocks" }, [
              el("div", { className: "term-block" }, [
                el("strong", { textContent: isOnlineEdition() ? "跨国纯线上实战用法" : "亲密关系实战用法" }),
                t.onlineUsage
              ]),
              el("div", { className: "term-block is-warn" }, [
                el("strong", { textContent: "常见误解 / 避坑提醒" }),
                t.misconception
              ])
            ])
          ])
        );
      });
    } else {
      // 闪卡模式：确保牌组与当前筛选一致
      const validIds = new Set(filtered.map((t) => t.id));
      flashDeckIds = flashDeckIds.filter((id) => validIds.has(id));
      if (flashDeckIds.length === 0 && filtered.length > 0) {
        flashDeckIds = filtered.map((t) => t.id);
        flashIndex = 0;
        flashFlipped = false;
      }
      if (flashIndex >= flashDeckIds.length) flashIndex = 0;

      flashStage.innerHTML = "";
      if (flashDeckIds.length === 0) {
        flashStage.appendChild(
          el("div", { className: "empty-state", textContent: "当前筛选条件下没有可练习的术语卡片（若已全部熟记，可切回“全部”复习巩固）。" })
        );
        return;
      }

      const currentTerm = GLOSSARY_DATA.terms.find((t) => t.id === flashDeckIds[flashIndex]) || filtered[0];
      const isMastered = Boolean(state.masteredTerms[currentTerm.id]);

      flashStage.appendChild(
        el("div", { className: "flashcard-topbar" }, [
          el("span", { className: "tag-gold", textContent: `闪卡进度：第 ${flashIndex + 1} / ${flashDeckIds.length} 张` }),
          el("div", { style: "display:flex;gap:8px;align-items:center;" }, [
            isMastered ? el("span", { className: "tag-sage", textContent: "✓ 已熟记" }) : el("span", { className: "tag-neutral", textContent: "待熟记" }),
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "🔀 打乱抽卡",
              onClick: () => {
                rebuildFlashDeck(true);
                renderGlossary();
                showToast("已重新洗牌闪卡顺序");
              }
            })
          ])
        ])
      );

      const cardBtn = el("button", {
        type: "button",
        className: `flashcard-box ${flashFlipped ? "is-back" : "is-front"}`,
        "aria-label": flashFlipped ? "点击翻回术语正面" : "点击翻开查看中文释义与实战用法",
        onClick: () => {
          flashFlipped = !flashFlipped;
          renderGlossary();
        }
      });

      if (!flashFlipped) {
        cardBtn.appendChild(el("span", { className: "tag-neutral", textContent: getGlossaryCatName(currentTerm.cat) }));
        cardBtn.appendChild(el("h3", { className: "flashcard-front-term", textContent: currentTerm.term }));
        cardBtn.appendChild(el("span", { className: "term-phonetic", textContent: currentTerm.phonetic }));
        cardBtn.appendChild(el("p", { className: "flashcard-hint", textContent: "先在脑海里回忆它的含义与线上用法 · 点击卡片或按空格键翻面" }));
      } else {
        cardBtn.appendChild(
          el("div", { className: "term-cn-row" }, [
            el("span", { className: "tag-gold", textContent: currentTerm.term }),
            el("span", { className: "term-cn", textContent: currentTerm.cn }),
            el("span", { className: "tag-neutral", textContent: getGlossaryCatName(currentTerm.cat) })
          ])
        );
        cardBtn.appendChild(el("p", { className: "term-brief", style: "font-size:15px;", textContent: currentTerm.brief }));
        cardBtn.appendChild(
          el("div", { className: "term-block" }, [
            el("strong", { textContent: isOnlineEdition() ? "跨国纯线上实战用法" : "亲密关系实战用法" }),
            currentTerm.onlineUsage
          ])
        );
        cardBtn.appendChild(
          el("div", { className: "term-block is-warn" }, [
            el("strong", { textContent: "常见误解 / 避坑提醒" }),
            currentTerm.misconception
          ])
        );
      }

      flashStage.appendChild(cardBtn);

      flashStage.appendChild(
        el("div", { className: "flashcard-actions" }, [
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "← 上一张",
            onClick: () => {
              flashIndex = (flashIndex - 1 + flashDeckIds.length) % flashDeckIds.length;
              flashFlipped = false;
              renderGlossary();
            }
          }),
          el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;" }, [
            el("button", {
              type: "button",
              className: "btn-outline btn-sm",
              textContent: "还需巩固 → 下一张",
              onClick: () => {
                state.masteredTerms[currentTerm.id] = false;
                saveState();
                flashIndex = (flashIndex + 1) % flashDeckIds.length;
                flashFlipped = false;
                renderGlossary();
              }
            }),
            el("button", {
              type: "button",
              className: "btn-primary btn-sm",
              textContent: "✓ 已牢记 → 下一张",
              onClick: () => {
                state.masteredTerms[currentTerm.id] = true;
                saveState();
                if (glossaryStateFilter === "unmastered") {
                  flashDeckIds = flashDeckIds.filter((id) => id !== currentTerm.id);
                  if (flashIndex >= flashDeckIds.length) flashIndex = 0;
                } else {
                  flashIndex = (flashIndex + 1) % flashDeckIds.length;
                }
                flashFlipped = false;
                renderGlossary();
                showToast(`已熟记「${currentTerm.term}」`);
              }
            })
          ])
        ])
      );
    }
  }

  // --------------------------------------------------------------------------
  // 渲染：2c. 150 条男女两性博弈知识库（分类、检索、随机精读、内化与收藏）
  // --------------------------------------------------------------------------

  function getDynamicsCatMeta(catId) {
    if (!DYNAMICS_DATA) return { id: catId, name: "两性博弈", en: "" };
    return DYNAMICS_DATA.categories.find((c) => c.id === catId) || { id: catId, name: "两性博弈", en: "" };
  }

  function getFilteredDynamics() {
    if (!DYNAMICS_DATA || !Array.isArray(DYNAMICS_DATA.items)) return [];
    const q = (dynamicsSearchQuery || "").trim().toLowerCase();
    return DYNAMICS_DATA.items.filter((item) => {
      if (dynamicsCatFilter !== "all" && item.cat !== dynamicsCatFilter) return false;
      const isMastered = Boolean(state.masteredDynamics[item.id]);
      const isFav = Boolean(state.favoriteDynamics[item.id]);
      if (dynamicsStateFilter === "mastered" && !isMastered) return false;
      if (dynamicsStateFilter === "unmastered" && isMastered) return false;
      if (dynamicsStateFilter === "fav" && !isFav) return false;
      if (q) {
        const catMeta = getDynamicsCatMeta(item.cat);
        const hay = `${item.id} ${item.title} ${item.principle} ${item.signal} ${item.move} ${item.trap} ${catMeta.name} ${catMeta.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildDynamicsCopyText(item) {
    const catMeta = getDynamicsCatMeta(item.cat);
    return [
      `【${catMeta.name}】${item.title}`,
      `· 底层原理：${item.principle}`,
      `· 识别信号：${item.signal}`,
      `· 高位破局：${item.move}`,
      `· 翻车雷区：${item.trap}`
    ].join("\n");
  }

  function renderDynamics() {
    if (!DYNAMICS_DATA || !Array.isArray(DYNAMICS_DATA.items)) return;
    const grid = document.getElementById("dynamics-cards-grid");
    const spotlight = document.getElementById("dynamics-spotlight-display");
    if (!grid || !spotlight) return;

    const allItems = DYNAMICS_DATA.items;
    const total = allItems.length;
    const masteredCnt = allItems.filter((x) => state.masteredDynamics[x.id]).length;
    const favCnt = allItems.filter((x) => state.favoriteDynamics[x.id]).length;
    const pct = Math.round((masteredCnt / Math.max(1, total)) * 100);

    const progPill = document.getElementById("dynamics-progress-pill");
    if (progPill) progPill.textContent = `已内化 ${masteredCnt} / ${total}（${pct}%）`;
    const favPill = document.getElementById("dynamics-fav-pill");
    if (favPill) favPill.textContent = `已收藏 ${favCnt} 条`;
    const progBar = document.getElementById("dynamics-progress-bar");
    if (progBar) {
      progBar.max = total;
      progBar.value = masteredCnt;
    }

    const filtered = getFilteredDynamics();
    const countEl = document.getElementById("dynamics-result-count");
    if (countEl) {
      countEl.textContent = `当前展示 ${filtered.length} / ${total} 条两性博弈法则`;
    }

    // 1. 渲染顶部随机 / 精选精读台
    const spotItem = allItems.find((x) => x.id === dynamicsSpotlightId) || filtered[0] || allItems[0];
    if (spotItem) {
      dynamicsSpotlightId = spotItem.id;
      const spotIdx = allItems.findIndex((x) => x.id === spotItem.id) + 1;
      const spotCat = getDynamicsCatMeta(spotItem.cat);
      const spotMastered = Boolean(state.masteredDynamics[spotItem.id]);
      const spotFav = Boolean(state.favoriteDynamics[spotItem.id]);

      spotlight.innerHTML = "";
      spotlight.appendChild(
        el("div", { className: "dynamics-card-head" }, [
          el("div", { className: "dynamics-meta-left" }, [
            el("span", { className: "tag-gold", textContent: `精读聚焦 · #${String(spotIdx).padStart(3, "0")}` }),
            el("span", { className: "tag-neutral", textContent: spotCat.name })
          ]),
          el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
            el("button", {
              type: "button",
              className: `btn-ghost btn-sm${spotFav ? " is-active" : ""}`,
              textContent: spotFav ? "★ 已收藏" : "☆ 收藏",
              onClick: () => {
                state.favoriteDynamics[spotItem.id] = !spotFav;
                saveState();
                renderDynamics();
                showToast(state.favoriteDynamics[spotItem.id] ? "已收藏该条博弈法则" : "已取消收藏");
              }
            }),
            el("button", {
              type: "button",
              className: `btn-outline btn-sm preset-toggle-btn${spotMastered ? " is-added" : ""}`,
              textContent: spotMastered ? "✓ 已内化" : "标为已内化",
              onClick: () => {
                state.masteredDynamics[spotItem.id] = !spotMastered;
                saveState();
                renderDynamics();
                showToast(state.masteredDynamics[spotItem.id] ? "已标记为内化掌握" : "已取消内化标记");
              }
            }),
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "复制精要",
              onClick: () => copyPlainText(buildDynamicsCopyText(spotItem), "已复制本条两性博弈精要")
            })
          ])
        ])
      );
      spotlight.appendChild(el("h3", { className: "dynamics-title", style: "font-size:18px;", textContent: spotItem.title }));
      spotlight.appendChild(el("p", { className: "dynamics-principle", textContent: spotItem.principle }));
      spotlight.appendChild(
        el("div", { className: "dynamics-blocks" }, [
          el("div", { className: "dyn-block is-signal" }, [
            el("strong", { textContent: "常见场景 / 识别信号" }),
            spotItem.signal
          ]),
          el("div", { className: "dyn-block is-move" }, [
            el("strong", { textContent: "高位破局动作" }),
            spotItem.move
          ]),
          el("div", { className: "dyn-block is-trap" }, [
            el("strong", { textContent: "新手翻车雷区" }),
            spotItem.trap
          ])
        ])
      );
    }

    // 2. 渲染筛选后的知识卡片网格
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: "当前筛选条件下暂无匹配的博弈法则，试试清空搜索词或切回「全部」。"
        })
      );
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const idx = allItems.findIndex((x) => x.id === item.id) + 1;
      const catMeta = getDynamicsCatMeta(item.cat);
      const isMastered = Boolean(state.masteredDynamics[item.id]);
      const isFav = Boolean(state.favoriteDynamics[item.id]);

      frag.appendChild(
        el("article", { className: `dynamics-card${isMastered ? " is-mastered" : ""}`, id: `dyn-card-${item.id}` }, [
          el("div", { className: "dynamics-card-head" }, [
            el("div", { className: "dynamics-meta-left" }, [
              el("span", { className: "dynamics-num", textContent: `#${String(idx).padStart(3, "0")}` }),
              el("span", { className: "tag-neutral", textContent: catMeta.name })
            ]),
            el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
              el("button", {
                type: "button",
                className: "btn-ghost btn-sm",
                "aria-label": isFav ? "取消收藏" : "收藏本条",
                textContent: isFav ? "★" : "☆",
                onClick: () => {
                  state.favoriteDynamics[item.id] = !isFav;
                  saveState();
                  renderDynamics();
                  showToast(state.favoriteDynamics[item.id] ? "已加入收藏" : "已取消收藏");
                }
              }),
              el("button", {
                type: "button",
                className: `btn-outline btn-sm preset-toggle-btn${isMastered ? " is-added" : ""}`,
                textContent: isMastered ? "✓ 已内化" : "内化",
                onClick: () => {
                  state.masteredDynamics[item.id] = !isMastered;
                  saveState();
                  renderDynamics();
                  showToast(state.masteredDynamics[item.id] ? `已内化「${item.title.slice(0, 14)}…」` : "已取消内化标记");
                }
              })
            ])
          ]),
          el("h3", { className: "dynamics-title", textContent: item.title }),
          el("p", { className: "dynamics-principle", textContent: item.principle }),
          el("div", { className: "dynamics-blocks" }, [
            el("div", { className: "dyn-block is-signal" }, [
              el("strong", { textContent: "识别信号" }),
              item.signal
            ]),
            el("div", { className: "dyn-block is-move" }, [
              el("strong", { textContent: "高位破局" }),
              item.move
            ]),
            el("div", { className: "dyn-block is-trap" }, [
              el("strong", { textContent: "翻车雷区" }),
              item.trap
            ])
          ]),
          el("div", { className: "dynamics-actions" }, [
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "设为顶部精读",
              onClick: () => {
                dynamicsSpotlightId = item.id;
                renderDynamics();
                document.getElementById("dynamics-spotlight-display")?.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            }),
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "复制精要",
              onClick: () => copyPlainText(buildDynamicsCopyText(item), "已复制本条两性博弈精要")
            })
          ])
        ])
      );
    });
    grid.appendChild(frag);
  }

  // --------------------------------------------------------------------------
  // 渲染：3. 每日修行打卡 + 30 天节律热力图
  // --------------------------------------------------------------------------

  function toggleHabitToday(habitId) {
    const today = getLocalDateStr();
    if (!Array.isArray(state.habitLogs[today])) state.habitLogs[today] = [];
    const idx = state.habitLogs[today].indexOf(habitId);
    if (idx === -1) state.habitLogs[today].push(habitId);
    else state.habitLogs[today].splice(idx, 1);
    saveState();
    renderNavPills();
    if (activeView === "overview") renderOverview();
    if (activeView === "habits") renderHabits();
  }

  function renderHabits() {
    const today = getLocalDateStr();
    const todayIds = getTodayHabitDoneIds();
    const validDone = todayIds.filter((id) => state.habits.some((h) => h.id === id)).length;

    document.getElementById("habit-page-today").textContent = `${validDone} / ${state.habits.length}`;
    document.getElementById("habit-page-streak").textContent = `${computeHabitStreak()} 天`;
    document.getElementById("habit-page-month").textContent = `${compute30DayActiveDays()} 天`;

    // 渲染 30 天热力图（仅计入当前版本的有效打卡项）
    const hmGrid = document.getElementById("habit-heatmap-grid");
    hmGrid.innerHTML = "";
    const totalHabits = Math.max(1, state.habits.length);
    getLastNDates(30).forEach((day) => {
      const logs = getValidHabitLogsForDate(day.iso);
      const ratio = logs.length / totalHabits;
      let lv = "lv-0";
      if (ratio >= 0.99) lv = "lv-3";
      else if (ratio >= 0.5) lv = "lv-2";
      else if (logs.length > 0) lv = "lv-1";
      const cls = ["hm-cell", lv, day.iso === today ? "is-today" : ""].filter(Boolean).join(" ");
      hmGrid.appendChild(
        el("span", {
          className: cls,
          title: `${day.iso}：完成 ${logs.length} / ${state.habits.length} 项`,
          textContent: day.dayLabel
        })
      );
    });

    const last7 = getLastNDates(7);
    const listEl = document.getElementById("habits-full-list");
    listEl.innerHTML = "";

    if (state.habits.length === 0) {
      listEl.appendChild(el("div", { className: "empty-state", textContent: "今日修习清单暂无项目，可从下方「预设库」一键装填或自定义添加。" }));
      renderHabitPresets();
      return;
    }

    state.habits.forEach((habit) => {
      const cb = el("input", { type: "checkbox" });
      cb.checked = todayIds.includes(habit.id);
      cb.addEventListener("change", () => toggleHabitToday(habit.id));

      const dots = el("div", { className: "habit-week-dots", title: "近 7 天打卡记录" });
      last7.forEach((day) => {
        const doneOnDay = Array.isArray(state.habitLogs[day.iso]) && state.habitLogs[day.iso].includes(habit.id);
        const cls = ["week-dot", doneOnDay ? "is-done" : "", day.iso === today ? "is-today" : ""].filter(Boolean).join(" ");
        dots.appendChild(el("span", { className: cls, title: day.iso, textContent: doneOnDay ? "✓" : day.dayLabel }));
      });

      const delBtn = el("button", {
        type: "button",
        className: "btn-ghost btn-sm",
        textContent: "移除",
        onClick: () => {
          state.habits = state.habits.filter((h) => h.id !== habit.id);
          saveState();
          renderNavPills();
          renderHabits();
          showToast("已移除该修行项");
        }
      });

      listEl.appendChild(
        el("div", { className: "habit-row" }, [
          el("label", { className: "habit-check-wrap" }, [
            cb,
            el("div", null, [
              el("div", { className: "habit-title-line" }, [
                el("strong", { textContent: habit.title }),
                el("span", { className: "tag-gold", textContent: getDimLabel(habit.dim) })
              ]),
              habit.detail ? el("p", { className: "habit-detail-text", textContent: habit.detail }) : null
            ])
          ]),
          dots,
          delBtn
        ])
      );
    });

    renderHabitPresets();
  }

  function findHabitMatchForPreset(preset) {
    return state.habits.find(
      (h) => h.sourcePresetId === preset.id || h.title.trim() === preset.title.trim()
    );
  }

  function getPackName(packId) {
    const p = (getHabitPresetPacks() || []).find((x) => x.id === packId);
    return p ? p.name : "日常微主导";
  }

  function renderHabitPresets() {
    const grid = document.getElementById("habit-presets-grid");
    const descEl = document.getElementById("habit-pack-desc");
    const titleEl = document.getElementById("habit-presets-title");
    const filterBar = document.getElementById("habit-pack-filter-bar");
    const applyBtn = document.getElementById("apply-habit-pack-btn");
    const allPacks = getHabitPresetPacks() || [];
    const allPresets = getHabitPresets() || [];
    if (!grid || !allPresets.length) return;

    if (habitPackFilter !== "all" && !allPacks.some((p) => p.id === habitPackFilter)) {
      habitPackFilter = "all";
    }

    if (titleEl) {
      titleEl.textContent = isOnlineEdition()
        ? `纯线上跨国修习预设库（${allPresets.length} 项 · ${allPacks.length} 大线上套装）`
        : `日常微主导修习预设库（${allPresets.length} 项 · ${allPacks.length} 大全场景套装）`;
    }

    // 动态渲染当前版本的套装筛选胶囊
    if (filterBar) {
      filterBar.innerHTML = "";
      filterBar.appendChild(
        el("button", {
          type: "button",
          className: `chip${habitPackFilter === "all" ? " is-active" : ""}`,
          dataset: { pack: "all" },
          textContent: `全部预设 (${allPresets.length})`,
          onClick: () => {
            habitPackFilter = "all";
            renderHabitPresets();
          }
        })
      );
      allPacks.forEach((pk) => {
        const cnt = allPresets.filter((p) => p.pack === pk.id).length;
        filterBar.appendChild(
          el("button", {
            type: "button",
            className: `chip${habitPackFilter === pk.id ? " is-active" : ""}`,
            dataset: { pack: pk.id },
            textContent: `${pk.name} (${cnt})`,
            onClick: () => {
              habitPackFilter = pk.id;
              renderHabitPresets();
            }
          })
        );
      });
    }

    const filtered = habitPackFilter === "all"
      ? allPresets
      : allPresets.filter((p) => p.pack === habitPackFilter);

    if (habitPackFilter === "all") {
      descEl.textContent = isOnlineEdition()
        ? `纯线上跨国版共收录 ${allPresets.length} 项零线下修习预设（文字 / 语音 / 连麦 / 跨时区），点击任意场景套装可一键批量加入。`
        : `全场景版共收录 ${allPresets.length} 项日常微主导修习预设，点击任意场景套装可一键批量加入，或按需单条勾选。`;
      applyBtn.hidden = true;
    } else {
      const packMeta = allPacks.find((x) => x.id === habitPackFilter);
      descEl.textContent = packMeta ? `${packMeta.name}：${packMeta.desc}` : "";
      const missingInPack = filtered.filter((p) => !findHabitMatchForPreset(p));
      applyBtn.hidden = false;
      applyBtn.disabled = missingInPack.length === 0;
      applyBtn.textContent = missingInPack.length > 0
        ? `+ 一键加入本套装 (${missingInPack.length} 项)`
        : "✓ 本套装已全部加入";
    }

    grid.innerHTML = "";
    filtered.forEach((preset) => {
      const existing = findHabitMatchForPreset(preset);
      const isAdded = Boolean(existing);

      const toggleBtn = el("button", {
        type: "button",
        className: `btn-outline btn-sm preset-toggle-btn${isAdded ? " is-added" : ""}`,
        textContent: isAdded ? "✓ 已在清单" : "+ 加入清单",
        onClick: () => {
          if (isAdded) {
            state.habits = state.habits.filter((h) => h.id !== existing.id);
            saveState();
            renderNavPills();
            renderHabits();
            showToast(`已从今日清单移出「${preset.title}」`);
          } else {
            state.habits.push({
              id: uid("h"),
              sourcePresetId: preset.id,
              dim: preset.dim,
              title: preset.title,
              detail: preset.detail
            });
            saveState();
            renderNavPills();
            renderHabits();
            showToast(`已将「${preset.title}」加入今日修行清单`);
          }
        }
      });

      grid.appendChild(
        el("article", { className: `preset-card${isAdded ? " is-added" : ""}` }, [
          el("div", { className: "preset-card-top" }, [
            el("h3", { className: "preset-card-title", textContent: preset.title }),
            toggleBtn
          ]),
          el("div", { className: "preset-card-badges" }, [
            el("span", { className: "tag-gold", textContent: getDimLabel(preset.dim) }),
            el("span", { className: "tag-neutral", textContent: getPackName(preset.pack) })
          ]),
          el("p", { className: "preset-card-detail", textContent: preset.detail })
        ])
      );
    });
  }

  // --------------------------------------------------------------------------
  // 渲染：4. 边界协议 + 伴侣安心画像 + 绿旗红旗月度自检
  // --------------------------------------------------------------------------

  function renderBoundaries() {
    document.getElementById("sw-green-input").value = state.safewords.green || "";
    document.getElementById("sw-yellow-input").value = state.safewords.yellow || "";
    document.getElementById("sw-red-input").value = state.safewords.red || "";

    // 同步伴侣安心画像表单
    const pm = state.partnerMemo || {};
    document.getElementById("pm-nickname").value = pm.nickname || "";
    document.getElementById("pm-love-lang").value = pm.loveLang || "";
    document.getElementById("pm-calm").value = pm.calm || "";
    document.getElementById("pm-aftercare").value = pm.aftercare || "";
    document.getElementById("pm-stress").value = pm.stress || "";
    document.getElementById("pm-triggers").value = pm.triggers || "";

    const container = document.getElementById("boundaries-container");
    container.innerHTML = "";

    const filtered = boundaryStatusFilter === "all"
      ? state.boundaries
      : state.boundaries.filter((b) => b.status === boundaryStatusFilter);

    if (filtered.length === 0) {
      container.appendChild(el("div", { className: "card empty-state", textContent: "该状态下暂无条款。" }));
    } else {
      const groups = new Map();
      filtered.forEach((b) => {
        const cat = b.category || "自定义约定";
        if (!groups.has(cat)) groups.set(cat, []);
        groups.get(cat).push(b);
      });

      const statusOptions = [
        { val: "yes", label: "共识 Yes" },
        { val: "maybe", label: "探讨 Maybe" },
        { val: "no", label: "红线 No" },
        { val: "unset", label: "未定" }
      ];

      groups.forEach((items, category) => {
        const card = el("section", { className: "card boundary-group-card" }, [
          el("h2", null, [
            el("span", { textContent: category }),
            el("span", { className: "tag-neutral", textContent: `${items.length} 条` })
          ])
        ]);

        items.forEach((item) => {
          const seg = el("div", { className: "status-segmented", role: "group", "aria-label": `${item.title} 状态` });
          statusOptions.forEach((opt) => {
            seg.appendChild(
              el("button", {
                type: "button",
                className: `seg-btn${item.status === opt.val ? " is-active" : ""}`,
                dataset: { val: opt.val },
                textContent: opt.label,
                onClick: () => {
                  item.status = opt.val;
                  saveState();
                  renderBoundaries();
                }
              })
            );
          });

          const noteInput = el("input", {
            type: "text",
            className: "boundary-note-input",
            placeholder: "添加个人备注、前提条件或沟通提醒…"
          });
          noteInput.value = item.note || "";
          noteInput.addEventListener("change", () => {
            item.note = noteInput.value.trim();
            saveState();
            showToast("边界备注已保存");
          });

          const delBtn = el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "删除",
            onClick: () => {
              state.boundaries = state.boundaries.filter((x) => x.id !== item.id);
              saveState();
              renderBoundaries();
              showToast("已删除该边界条款");
            }
          });

          card.appendChild(
            el("div", { className: "boundary-item" }, [
              el("div", { className: "boundary-top" }, [
                el("span", { className: "boundary-title", textContent: item.title }),
                seg
              ]),
              el("div", { className: "boundary-bottom" }, [noteInput, delBtn])
            ])
          );
        });

        container.appendChild(card);
      });
    }

    renderHealthAudit();
    renderPersonalities();
    renderFriendsToLovers();
  }

  function recordRecentCopy(rawText) {
    const clean = String(rawText || "").trim();
    if (!clean || clean.length < 4) return;
    const clipped = clean.length > 260 ? `${clean.slice(0, 257)}…` : clean;
    const prev = Array.isArray(state.recentCopies) ? state.recentCopies : [];
    const next = [clipped, ...prev.filter((x) => x !== clipped)].slice(0, 5);
    state.recentCopies = next;
    saveState();
  }

  function copyPlainText(text, successMsg) {
    recordRecentCopy(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg || "已复制到剪贴板"),
        () => fallbackCopyText(text)
      );
    } else {
      fallbackCopyText(text);
    }
  }

  function renderFriendsToLovers() {
    const ft = getFriendsToLovers();
    if (!ft) return;
    const stepper = document.getElementById("transition-stage-stepper");
    const detailBox = document.getElementById("transition-stage-detail");
    const verdictBanner = document.getElementById("transition-verdict-banner");
    const sigGrid = document.getElementById("transition-signals-grid");
    const scriptsGrid = document.getElementById("transition-scripts-grid");
    if (!stepper || !detailBox || !sigGrid) return;

    // 1. 总体里程碑进度
    const totalTasks = ft.stages.reduce((acc, s) => acc + s.tasks.length, 0);
    const doneTasks = ft.stages.reduce(
      (acc, s) => acc + s.tasks.filter((t) => Boolean(state.transitionTasks[t.id])).length,
      0
    );
    document.getElementById("transition-progress-text").textContent = `过渡里程碑进度 ${doneTasks} / ${totalTasks}（${Math.round((doneTasks / Math.max(1, totalTasks)) * 100)}%）`;
    const bar = document.getElementById("transition-progress-bar");
    bar.max = totalTasks;
    bar.value = doneTasks;

    // 2. 五阶横排步骤条
    const activeStage = ft.stages.find((s) => s.id === state.transitionStage) || ft.stages[0];
    stepper.innerHTML = "";
    ft.stages.forEach((st) => {
      const stDone = st.tasks.filter((t) => Boolean(state.transitionTasks[t.id])).length;
      const isComplete = stDone === st.tasks.length;
      const isActive = st.id === activeStage.id;
      stepper.appendChild(
        el("button", {
          type: "button",
          className: `stage-step-btn${isActive ? " is-active" : ""}${isComplete ? " is-complete" : ""}`,
          onClick: () => {
            state.transitionStage = st.id;
            saveState();
            renderFriendsToLovers();
          }
        }, [
          el("div", { className: "stage-step-top" }, [
            el("span", { textContent: `STAGE ${st.step}` }),
            el("span", { textContent: isComplete ? "✓ 完成" : `${stDone}/${st.tasks.length}` })
          ]),
          el("span", { className: "stage-step-name", textContent: st.name })
        ])
      );
    });

    // 3. 当前选中阶段详情与打卡任务
    detailBox.innerHTML = "";
    const taskList = el("div", { className: "transition-task-list" });
    activeStage.tasks.forEach((t) => {
      const cb = el("input", { type: "checkbox" });
      cb.checked = Boolean(state.transitionTasks[t.id]);
      cb.addEventListener("change", () => {
        state.transitionTasks[t.id] = cb.checked;
        saveState();
        renderFriendsToLovers();
      });
      taskList.appendChild(
        el("label", { className: "transition-task-item" }, [
          cb,
          el("span", { textContent: t.text })
        ])
      );
    });

    detailBox.appendChild(el("span", { className: "tag-gold", textContent: `当前聚焦 · STAGE ${activeStage.step}` }));
    detailBox.appendChild(el("h3", { style: "margin-top:6px;", textContent: activeStage.name }));
    detailBox.appendChild(el("p", { className: "card-sub", style: "margin:2px 0 0;", textContent: `阶段目标：${activeStage.goal}` }));
    detailBox.appendChild(taskList);

    // 4. 绿/黄/红灯升温信号雷达与窗口期诊断
    let greenCnt = 0;
    let yellowCnt = 0;
    let redCnt = 0;

    const cols = {
      green: el("div", { className: "signal-col" }, [
        el("h3", { className: "signal-col-title is-green", textContent: "● 强烈绿灯（升温意愿清晰）" })
      ]),
      yellow: el("div", { className: "signal-col" }, [
        el("h3", { className: "signal-col-title is-yellow", textContent: "● 观望黄灯（需稳住节奏）" })
      ]),
      red: el("div", { className: "signal-col" }, [
        el("h3", { className: "signal-col-title is-red", textContent: "● 明确红灯（立刻体面止损）" })
      ])
    };

    ft.signals.forEach((sig) => {
      const checked = Boolean(state.transitionSignals[sig.id]);
      if (checked) {
        if (sig.level === "green") greenCnt++;
        else if (sig.level === "yellow") yellowCnt++;
        else if (sig.level === "red") redCnt++;
      }
      const cb = el("input", { type: "checkbox" });
      cb.checked = checked;
      cb.addEventListener("change", () => {
        state.transitionSignals[sig.id] = cb.checked;
        saveState();
        renderFriendsToLovers();
      });
      cols[sig.level].appendChild(
        el("label", { className: "audit-item" }, [
          cb,
          el("span", { textContent: sig.text })
        ])
      );
    });

    sigGrid.innerHTML = "";
    sigGrid.appendChild(cols.green);
    sigGrid.appendChild(cols.yellow);
    sigGrid.appendChild(cols.red);

    verdictBanner.innerHTML = "";
    if (redCnt > 0) {
      verdictBanner.className = "audit-banner is-warn";
      verdictBanner.appendChild(
        el("div", null, [
          el("strong", { textContent: `边界红灯预警（检测到 ${redCnt} 项拒绝/退缩信号）· 请立刻体面降温止损` }),
          el("p", { className: "card-sub", textContent: "真正的主导者从不强推没有双向意愿的关系。立刻停止加码邀约与情绪兜底，退回体面舒服的朋友距离，守住自身高价值与风度。" })
        ])
      );
      verdictBanner.appendChild(el("span", { className: "tag-burgundy", textContent: `绿 ${greenCnt} · 黄 ${yellowCnt} · 红 ${redCnt}` }));
    } else if (greenCnt >= 4 && yellowCnt <= 1) {
      verdictBanner.className = "audit-banner is-healthy";
      verdictBanner.appendChild(
        el("div", null, [
          el("strong", { textContent: `升温窗口极佳（${greenCnt} 项绿灯 · 0 红灯）· 可稳步进入 Stage 04 笃定定调` }),
          el("p", { className: "card-sub", textContent: "双向吸引与安全感均已成熟！选一个轻松愉悦的一对一线下收尾时刻，用下方“引领式定调”话术坦荡亮明心意。" })
        ])
      );
      verdictBanner.appendChild(el("span", { className: "tag-sage", textContent: `绿 ${greenCnt} · 黄 ${yellowCnt} · 红 0` }));
    } else if (greenCnt >= 2) {
      verdictBanner.className = "audit-banner";
      verdictBanner.appendChild(
        el("div", null, [
          el("strong", { textContent: `暧昧蓄势期（${greenCnt} 项绿灯 · ${yellowCnt} 项观望）· 继续策展专属独处与微距校准` }),
          el("p", { className: "card-sub", textContent: "好感已经萌芽，但无需操之过急。保持从容节奏，再安排 1–2 次高质量二人独处并观察微距反馈即可自然成熟。" })
        ])
      );
      verdictBanner.appendChild(el("span", { className: "tag-gold", textContent: `绿 ${greenCnt} · 黄 ${yellowCnt} · 红 0` }));
    } else {
      verdictBanner.className = "audit-banner";
      verdictBanner.appendChild(
        el("div", null, [
          el("strong", { textContent: "升温信号评估雷达 · 待观察" }),
          el("p", { className: "card-sub", textContent: "请在 1–2 次自然相处后，如实勾选下方观察到的真实反馈，系统将即时给出最佳推进建议。" })
        ])
      );
      verdictBanner.appendChild(el("span", { className: "tag-neutral", textContent: `绿 ${greenCnt} · 黄 ${yellowCnt} · 红 ${redCnt}` }));
    }

    // 5. 4 大高频过渡话术卡片（随版本切换即时更新）
    if (scriptsGrid) {
      scriptsGrid.innerHTML = "";
      ft.scripts.forEach((sc) => {
        scriptsGrid.appendChild(
          el("article", { className: "trans-script-card" }, [
            el("div", { className: "trans-script-head" }, [
              el("span", { className: "tag-gold", textContent: sc.tag }),
              el("button", {
                type: "button",
                className: "btn-ghost btn-sm",
                textContent: "复制话术",
                onClick: () => copyPlainText(sc.say, `已复制「${sc.tag}」示范话术`)
              })
            ]),
            el("h3", { className: "trans-script-title", textContent: sc.title }),
            el("p", { className: "trans-script-quote", textContent: sc.say }),
            el("p", { className: "trans-script-tip", textContent: `心法拆解：${sc.tip}` })
          ])
        );
      });
    }
  }

  function appendUniqueMemoLine(currentText, prefix, addition) {
    const clean = (currentText || "").trim();
    const line = `${prefix}：${addition}`;
    if (clean.includes(addition)) return clean;
    return clean ? `${clean}\n${line}` : line;
  }

  function syncPersonalityToPartnerMemo(strategyList) {
    if (!Array.isArray(strategyList) || strategyList.length === 0) return;
    strategyList.forEach((ps) => {
      const shortName = ps.name.split(" · ")[0];
      state.partnerMemo.calm = appendUniqueMemoLine(state.partnerMemo.calm, shortName, ps.memoCalm);
      state.partnerMemo.aftercare = appendUniqueMemoLine(state.partnerMemo.aftercare, shortName, ps.aftercare);
      state.partnerMemo.triggers = appendUniqueMemoLine(state.partnerMemo.triggers, shortName, ps.memoTriggers);
    });
    saveState();
    renderBoundaries();
    showToast(`已将 ${strategyList.length} 类性格的安心开关、Aftercare 与避雷区同步至「伴侣安心画像卡」`);
  }

  function renderPersonalities() {
    const list = DATA.personalityStrategies || [];
    const compositeBox = document.getElementById("personality-composite-card");
    const container = document.getElementById("personality-cards-container");
    if (!compositeBox || !container) return;

    const pinnedSet = new Set(state.pinnedPersonalities);
    const pinnedItems = list.filter((p) => pinnedSet.has(p.id));

    // 渲染顶部复合性格综合速查卡
    if (pinnedItems.length > 0) {
      compositeBox.hidden = false;
      compositeBox.innerHTML = "";

      const chips = el("div", { className: "composite-chips" });
      pinnedItems.forEach((p) => {
        chips.appendChild(
          el("button", {
            type: "button",
            className: "chip is-active",
            title: "点击取消标记",
            textContent: `★ ${p.name.split(" · ")[0]} ✕`,
            onClick: () => {
              state.pinnedPersonalities = state.pinnedPersonalities.filter((id) => id !== p.id);
              saveState();
              renderPersonalities();
            }
          })
        );
      });

      const calmUl = el("ul", { className: "measures-list" });
      const tabooUl = el("ul", { className: "measures-list" });
      pinnedItems.forEach((p) => {
        const short = p.name.split(" · ")[0];
        calmUl.appendChild(el("li", { textContent: `【${short}】${p.memoCalm}` }));
        tabooUl.appendChild(el("li", { textContent: `【${short}】${p.taboo}` }));
      });

      compositeBox.appendChild(
        el("div", { className: "card-head", style: "margin-bottom:4px;" }, [
          el("div", null, [
            el("h2", { id: "composite-title", className: "card-title", textContent: `当前对象的复合性格速查（已选 ${pinnedItems.length} 项）` }),
            el("p", { className: "card-sub", textContent: "已自动汇总你标记的性格特质，形成专属日常主导与避雷备忘。" })
          ]),
          el("button", {
            type: "button",
            className: "btn-primary btn-sm",
            textContent: "一键同步至伴侣安心画像",
            onClick: () => syncPersonalityToPartnerMemo(pinnedItems)
          })
        ])
      );
      compositeBox.appendChild(chips);
      compositeBox.appendChild(
        el("div", { className: "composite-grid" }, [
          el("div", { className: "lesson-box box-action" }, [
            el("h3", { textContent: "核心切入与安抚要点" }),
            calmUl
          ]),
          el("div", { className: "lesson-box box-pitfall" }, [
            el("h3", { textContent: "叠加绝对禁忌雷区" }),
            tabooUl
          ])
        ])
      );
    } else {
      compositeBox.hidden = true;
    }

    // 渲染性格策略卡片列表
    container.innerHTML = "";
    const filtered = list.filter((p) => {
      if (personalityTagFilter === "all") return true;
      if (personalityTagFilter === "pinned") return pinnedSet.has(p.id);
      return Array.isArray(p.tags) && p.tags.includes(personalityTagFilter);
    });

    if (filtered.length === 0) {
      container.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: personalityTagFilter === "pinned"
            ? "尚未标记任何适配特质，点击下方任意性格卡片右上角的「☆ 标记适配」即可组合收藏。"
            : "该特征标签下暂无性格策略。"
        })
      );
      return;
    }

    filtered.forEach((ps) => {
      const isPinned = pinnedSet.has(ps.id);
      const pinBtn = el("button", {
        type: "button",
        className: `btn-outline btn-sm pin-trait-btn${isPinned ? " is-pinned" : ""}`,
        textContent: isPinned ? "★ 已标记" : "☆ 标记适配",
        onClick: () => {
          if (pinnedSet.has(ps.id)) {
            state.pinnedPersonalities = state.pinnedPersonalities.filter((id) => id !== ps.id);
          } else {
            state.pinnedPersonalities.push(ps.id);
          }
          saveState();
          renderPersonalities();
          showToast(isPinned ? "已取消性格适配标记" : `已将「${ps.name.split(" · ")[0]}」加入复合适配速查`);
        }
      });

      const tagsRow = el("div", { className: "personality-tags" });
      ps.tags.forEach((t) => tagsRow.appendChild(el("span", { className: "tag-neutral", textContent: t })));

      const ol = el("ol", { className: "measures-list" });
      ps.measures.forEach((m) => ol.appendChild(el("li", { textContent: m })));

      const details = el("details", { className: "personality-details", dataset: { personalityId: ps.id } }, [
        el("summary", null, [
          el("span", { className: "summary-title", textContent: "展开具体应对措施、话术与雷区" })
        ]),
        el("div", { className: "personality-details-body" }, [
          el("div", { className: "lesson-box" }, [
            el("h3", { textContent: "核心主导措施（4步落地）" }),
            ol
          ]),
          el("div", { className: "lesson-box box-action" }, [
            el("h3", { textContent: "专属破冰与控场示范话术" }),
            el("p", { textContent: ps.script })
          ]),
          el("div", { className: "lesson-box" }, [
            el("h3", { textContent: "专属 Aftercare 与冲突降温法" }),
            el("p", { textContent: ps.aftercare })
          ]),
          el("div", { className: "lesson-box box-pitfall" }, [
            el("h3", { textContent: "绝对禁忌雷区" }),
            el("p", { textContent: ps.taboo })
          ]),
          el("div", { className: "personality-footer-actions" }, [
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "→ 同步至伴侣安心画像",
              onClick: () => syncPersonalityToPartnerMemo([ps])
            })
          ])
        ])
      ]);

      container.appendChild(
        el("article", { className: `personality-card${isPinned ? " is-pinned" : ""}` }, [
          el("div", { className: "personality-card-head" }, [
            el("div", null, [
              el("span", { className: "personality-en", textContent: ps.en }),
              el("h3", { className: "personality-name", textContent: ps.name })
            ]),
            pinBtn
          ]),
          tagsRow,
          el("div", { className: "personality-summary-box" }, [
            el("p", null, [el("strong", { textContent: "识别信号：" }), ps.signals]),
            el("p", null, [el("strong", { textContent: "核心需求：" }), ps.coreNeed])
          ]),
          details
        ])
      );
    });
  }

  function renderHealthAudit() {
    const greenList = document.getElementById("audit-green-list");
    const redList = document.getElementById("audit-red-list");
    const banner = document.getElementById("audit-score-banner");
    const presBox = document.getElementById("audit-prescriptions");

    greenList.innerHTML = "";
    redList.innerHTML = "";

    let greenChecked = 0;
    const redTriggered = [];

    DATA.healthAuditItems.forEach((item) => {
      const isChecked = Boolean(state.healthAudit[item.id]);
      if (item.type === "green" && isChecked) greenChecked++;
      if (item.type === "red" && isChecked) redTriggered.push(item);

      const cb = el("input", { type: "checkbox" });
      cb.checked = isChecked;
      cb.addEventListener("change", () => {
        state.healthAudit[item.id] = cb.checked;
        saveState();
        renderHealthAudit();
      });

      const row = el("label", { className: "audit-item" }, [
        cb,
        el("span", { textContent: item.text })
      ]);

      if (item.type === "green") greenList.appendChild(row);
      else redList.appendChild(row);
    });

    banner.innerHTML = "";
    if (redTriggered.length > 0) {
      banner.className = "audit-banner is-warn";
      banner.appendChild(
        el("div", null, [
          el("strong", { textContent: `检测到 ${redTriggered.length} 项控制欲/越界预警信号` }),
          el("p", { className: "card-sub", textContent: "能诚实勾选本身就是极高的自我觉察。请立刻参照下方纠偏处方温和调整。" })
        ])
      );
      banner.appendChild(el("span", { className: "tag-burgundy", textContent: `绿旗 ${greenChecked}/6 · 红旗 ${redTriggered.length}/6` }));
    } else if (greenChecked >= 4) {
      banner.className = "audit-banner is-healthy";
      banner.appendChild(
        el("div", null, [
          el("strong", { textContent: "健康主导状态极佳 · 零操控红旗" }),
          el("p", { className: "card-sub", textContent: "你的引领正建立在稳固的安全感、知情同意与边界敬畏之上，继续保持！" })
        ])
      );
      banner.appendChild(el("span", { className: "tag-sage", textContent: `绿旗 ${greenChecked}/6 · 红旗 0/6` }));
    } else {
      banner.className = "audit-banner";
      banner.appendChild(
        el("div", null, [
          el("strong", { textContent: "月度反操控自检仪" }),
          el("p", { className: "card-sub", textContent: "如实勾选过去 30 天符合你真实表现的条目，系统会实时给出健康评估。" })
        ])
      );
      banner.appendChild(el("span", { className: "tag-neutral", textContent: `绿旗 ${greenChecked}/6 · 红旗 0/6` }));
    }

    if (redTriggered.length > 0) {
      presBox.hidden = false;
      presBox.innerHTML = "";
      presBox.appendChild(el("h3", { textContent: "温和自我纠偏处方（建议立刻执行）" }));
      const ul = el("ul");
      redTriggered.forEach((it) => ul.appendChild(el("li", { textContent: it.fix })));
      presBox.appendChild(ul);
    } else {
      presBox.hidden = true;
    }
  }

  function copyPartnerProposal() {
    const yesItems = state.boundaries.filter((b) => b.status === "yes");
    const maybeItems = state.boundaries.filter((b) => b.status === "maybe");
    const noItems = state.boundaries.filter((b) => b.status === "no");

    const lines = [
      "【我们的关系节奏与安全边界小约定】",
      "",
      "一、专属安全词（随时无条件生效）",
      `- 绿灯（状态很好，可继续）：${state.safewords.green}`,
      `- 黄灯（放慢一点，确认感受）：${state.safewords.yellow}`,
      `- 红灯（立刻暂停，直接安抚）：${state.safewords.red}`,
      ""
    ];
    if (yesItems.length) {
      lines.push("二、我希望认真落实的安心约定（Yes）");
      yesItems.forEach((b, i) => lines.push(`${i + 1}. ${b.title}${b.note ? `（${b.note}）` : ""}`));
      lines.push("");
    }
    if (maybeItems.length) {
      lines.push("三、想和你轻松探讨看看的互动想法（Maybe，完全以你的意愿为准）");
      maybeItems.forEach((b, i) => lines.push(`${i + 1}. ${b.title}${b.note ? `（${b.note}）` : ""}`));
      lines.push("");
    }
    if (noItems.length) {
      lines.push("四、我给自己定下的绝对红线（No，绝不触碰）");
      noItems.forEach((b, i) => lines.push(`${i + 1}. ${b.title}`));
    }

    const text = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("已复制伴侣沟通提案到剪贴板"),
        () => fallbackCopyText(text)
      );
    } else {
      fallbackCopyText(text);
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("已复制伴侣沟通提案到剪贴板");
    } catch (e) {
      showToast("复制失败，请手动复制或导出 Markdown");
    }
    ta.remove();
  }

  // --------------------------------------------------------------------------
  // 渲染：5. 复盘日志（编辑 + 双曲线趋势图 + 搜索 + Markdown 导出）
  // --------------------------------------------------------------------------

  function createJournalCard(entry, isCompact) {
    const card = el("article", { className: "card journal-card", dataset: { journalId: entry.id } });

    const rightControls = [
      el("span", { textContent: `稳态 ${entry.stability}/10` }),
      el("span", { textContent: `电量 ${entry.energy}/10` })
    ];

    if (!isCompact) {
      rightControls.push(
        el("button", {
          type: "button",
          className: "btn-ghost btn-sm",
          textContent: "编辑",
          onClick: () => openJournalDialog(entry)
        })
      );
      rightControls.push(
        el("button", {
          type: "button",
          className: "btn-ghost btn-sm",
          textContent: "删除",
          onClick: () => {
            state.journals = state.journals.filter((j) => j.id !== entry.id);
            saveState();
            renderNavPills();
            renderJournals();
            showToast("已删除该条复盘记录");
          }
        })
      );
    }

    card.appendChild(
      el("div", { className: "journal-meta-row" }, [
        el("div", { style: "display:flex;gap:8px;align-items:center;" }, [
          el("span", { className: "tag-gold", textContent: entry.tag || "日常引领" }),
          el("span", { className: "card-sub", style: "margin:0;", textContent: entry.date })
        ]),
        el("div", { className: "journal-scores" }, rightControls)
      ])
    );

    card.appendChild(el("h3", { className: "journal-title", textContent: entry.title }));

    const sections = el("div", { className: "journal-sections" });
    if (entry.highlight) {
      sections.appendChild(
        el("div", { className: "journal-block" }, [
          el("h3", { textContent: "做得好的瞬间 / 正向反馈" }),
          el("p", { textContent: entry.highlight })
        ])
      );
    }
    if (entry.reflect) {
      sections.appendChild(
        el("div", { className: "journal-block" }, [
          el("h3", { textContent: "焦虑/控制欲觉察 & 下次微调" }),
          el("p", { textContent: entry.reflect })
        ])
      );
    }
    if (sections.children.length > 0) card.appendChild(sections);

    if (Array.isArray(entry.aftercare) && entry.aftercare.length > 0) {
      const tags = el("div", { className: "aftercare-tags" });
      entry.aftercare.forEach((ac) => tags.appendChild(el("span", { className: "tag-sage", textContent: `✓ ${ac}` })));
      card.appendChild(tags);
    }

    return card;
  }

  function renderJournals() {
    // 趋势图
    const trendWrap = document.getElementById("journal-trend-wrap");
    const insightEl = document.getElementById("trend-insight-text");
    trendWrap.innerHTML = "";
    if (state.journals.length >= 2) {
      trendWrap.appendChild(buildJournalTrendSVG(state.journals));
      const recent = state.journals.slice(0, 10);
      const lowEnergy = recent.filter((j) => Number(j.energy) <= 5);
      const avgStab = (recent.reduce((s, j) => s + Number(j.stability), 0) / recent.length).toFixed(1);
      if (lowEnergy.length > 0) {
        const lowStab = (lowEnergy.reduce((s, j) => s + Number(j.stability), 0) / lowEnergy.length).toFixed(1);
        insightEl.textContent = `近 ${recent.length} 篇平均稳态 ${avgStab} 分；当自身电量 ≤5 分时稳态均值 ${lowStab} 分——疲惫时记得先充电再引领。`;
      } else {
        insightEl.textContent = `近 ${recent.length} 篇平均稳态 ${avgStab} 分，整体能量与情绪状态非常稳健！`;
      }
    } else {
      insightEl.textContent = "记录 2 篇以上复盘后，将自动绘制情绪稳态与自身电量的双曲线关联趋势。";
      trendWrap.appendChild(el("div", { className: "empty-state", style: "padding:18px;", textContent: "暂无足够数据绘制趋势图（当前 " + state.journals.length + " / 2 篇）" }));
    }

    const container = document.getElementById("journal-list-container");
    container.innerHTML = "";
    const kw = journalSearchQuery.trim().toLowerCase();

    const list = state.journals.filter((j) => {
      const tagOk = journalTagFilter === "all" || j.tag === journalTagFilter;
      if (!tagOk) return false;
      if (!kw) return true;
      const hay = `${j.title} ${j.highlight} ${j.reflect} ${j.date} ${j.tag}`.toLowerCase();
      return hay.includes(kw);
    });

    if (list.length === 0) {
      container.appendChild(
        el("div", { className: "card empty-state" }, [
          el("p", { textContent: "当前筛选条件下暂无复盘日志。点击右上角“+ 写一篇新复盘”记录成长轨迹。" })
        ])
      );
      return;
    }

    list.forEach((entry) => container.appendChild(createJournalCard(entry, false)));
  }

  function openJournalDialog(editEntry) {
    const dlg = document.getElementById("journal-dialog");
    const form = document.getElementById("journal-form");
    form.reset();

    const isEdit = Boolean(editEntry && editEntry.id);
    document.getElementById("journal-dialog-title").textContent = isEdit ? "编辑复盘日志" : "记录一次实战与情绪复盘";
    document.getElementById("j-submit-btn").textContent = isEdit ? "更新复盘记录" : "保存复盘记录";
    document.getElementById("j-edit-id").value = isEdit ? editEntry.id : "";

    document.getElementById("j-date").value = isEdit ? editEntry.date : getLocalDateStr();
    document.getElementById("j-tag").value = isEdit ? editEntry.tag : "日常引领";
    document.getElementById("j-title").value = isEdit ? editEntry.title : "";
    document.getElementById("j-stability").value = isEdit ? String(editEntry.stability) : "8";
    document.getElementById("j-stability-val").textContent = isEdit ? String(editEntry.stability) : "8";
    document.getElementById("j-energy").value = isEdit ? String(editEntry.energy) : "7";
    document.getElementById("j-energy-val").textContent = isEdit ? String(editEntry.energy) : "7";
    document.getElementById("j-highlight").value = isEdit ? (editEntry.highlight || "") : "";
    document.getElementById("j-reflect").value = isEdit ? (editEntry.reflect || "") : "";

    const selectedAC = new Set(isEdit && Array.isArray(editEntry.aftercare) ? editEntry.aftercare : []);
    const boxes = document.getElementById("j-aftercare-boxes");
    boxes.innerHTML = "";
    getAftercareChecklist().forEach((text, i) => {
      const cb = el("input", { type: "checkbox", name: "aftercare", value: text, id: `ac-box-${i}` });
      cb.checked = selectedAC.has(text);
      boxes.appendChild(
        el("label", { className: "checkbox-label", for: `ac-box-${i}` }, [
          cb,
          el("span", { textContent: text })
        ])
      );
    });

    dlg.showModal();
  }

  // 导出优雅的 Markdown 成长档案（兼容 Obsidian / Notion）
  function exportMarkdownReport() {
    const today = getLocalDateStr();
    const topTier = getHighestCertifiedTier();
    const lines = [
      `# Cadence · 个人主导力修习与成长档案`,
      ``,
      `> 导出日期：${today} ｜ 当前版本：${isOnlineEdition() ? "纯线上·异国版" : "全场景·含线下版"} ｜ 当前段位：${topTier ? topTier.name : "未定级"} ｜ 指南掌握：${getMasteredCount()}/${getTotalLessonsCount()} ｜ 情景通关：${getCompletedSimsCount()}/${getSimScenarios().length} ｜ 累计复盘：${state.journals.length} 篇`,
      ``,
      `## 一、当前安全词与伴侣安心画像`,
      `- **绿灯（继续）**：${state.safewords.green}`,
      `- **黄灯（放慢确认）**：${state.safewords.yellow}`,
      `- **红灯（立刻停止）**：${state.safewords.red}`,
      ``
    ];

    const pm = state.partnerMemo || {};
    const pmFields = [
      ["私密爱称", pm.nickname],
      ["爱的语言与依恋", pm.loveLang],
      ["瞬间安心开关", pm.calm],
      ["专属 Aftercare 偏好", pm.aftercare],
      ["疲惫/低谷预警信号", pm.stress],
      ["绝对避雷区", pm.triggers]
    ].filter(([, v]) => v && v.trim());

    if (pmFields.length) {
      lines.push(`### 伴侣安心画像`);
      pmFields.forEach(([k, v]) => lines.push(`- **${k}**：${v.trim()}`));
      lines.push(``);
    }

    const latest = getLatestAssessment();
    if (latest) {
      const arch = DATA.archetypes.find((a) => a.id === latest.archetypeId);
      lines.push(`## 二、最新五维主导力自评（${latest.date}）`);
      lines.push(`- **当前原型**：${arch ? arch.name : "综合画像"}（均分 ${latest.totalAvg} / 5）`);
      DATA.dimensions.forEach((d) => lines.push(`- ${d.name}：${latest.scores[d.id]} / 5.0`));
      lines.push(``);
    }

    lines.push(`## 三、边界与互动协议清单`);
    [
      ["yes", "已共识 (Yes)"],
      ["maybe", "待探讨 (Maybe)"],
      ["no", "硬边界 (No)"]
    ].forEach(([st, label]) => {
      const items = state.boundaries.filter((b) => b.status === st);
      if (!items.length) return;
      lines.push(`### ${label}`);
      items.forEach((b) => lines.push(`- [${b.category}] ${b.title}${b.note ? ` —— ${b.note}` : ""}`));
      lines.push(``);
    });

    const notedLessons = getAllLessonsFlat().filter((l) => (state.lessonNotes[l.id] || "").trim());
    if (notedLessons.length) {
      lines.push(`## 四、五维指南个人内化笔记`);
      notedLessons.forEach((l) => {
        lines.push(`### ${l.stage} · ${l.title}`);
        lines.push(state.lessonNotes[l.id].trim());
        lines.push(``);
      });
    }

    if (state.journals.length) {
      lines.push(`## 五、实战与情绪复盘日志`);
      state.journals.forEach((j) => {
        lines.push(`### ${j.date} · [${j.tag}] ${j.title}`);
        lines.push(`- 情绪稳态：${j.stability}/10 ｜ 自身电量：${j.energy}/10`);
        if (j.highlight) lines.push(`- **高光与反馈**：${j.highlight}`);
        if (j.reflect) lines.push(`- **觉察与微调**：${j.reflect}`);
        if (j.aftercare && j.aftercare.length) lines.push(`- **Aftercare 已核验**：${j.aftercare.join("；")}`);
        lines.push(``);
      });
    }

    downloadTextFile(
      `cadence-growth-archive-${today}.md`,
      "text/markdown;charset=utf-8",
      lines.join("\n"),
      "已导出 Markdown 个人成长档案"
    );
  }

  // --------------------------------------------------------------------------
  // 渲染：6. 情景对话实战模拟器 + 五维自评 + 高情商话术锦囊
  // --------------------------------------------------------------------------

  function jumpToSim(simId) {
    activeSimId = simId;
    simRun = { roundIndex: 0, choices: [] };
    switchView("toolkit", () => {
      activateTab(document.getElementById("tab-simulator"), false);
      renderSimulator();
    });
  }

  function renderSimulator() {
    const listBox = document.getElementById("sim-scenario-list");
    const stageBox = document.getElementById("sim-stage-container");
    listBox.innerHTML = "";
    stageBox.innerHTML = "";

    const scenarios = getSimScenarios();
    scenarios.forEach((sc) => {
      const rec = state.simProgress[sc.id];
      const badge = rec
        ? el("span", { className: "tag-sage", textContent: `最佳 ${Math.round((rec.bestScore / rec.maxScore) * 100)}%` })
        : el("span", { className: "tag-neutral", textContent: "未演练" });

      listBox.appendChild(
        el("button", {
          type: "button",
          className: `sim-item-btn${sc.id === activeSimId ? " is-active" : ""}`,
          onClick: () => {
            activeSimId = sc.id;
            simRun = { roundIndex: 0, choices: [] };
            renderSimulator();
          }
        }, [
          el("div", { className: "sim-item-top" }, [
            el("span", { className: "tag-gold", textContent: getDimLabel(sc.dim) }),
            badge
          ]),
          el("span", { className: "sim-item-title", textContent: sc.title })
        ])
      );
    });

    const scenario = scenarios.find((s) => s.id === activeSimId) || scenarios[0];
    const currentRound = scenario.rounds[simRun.roundIndex];
    const chosenOpt = simRun.choices[simRun.roundIndex] || null;
    const isLastRound = simRun.roundIndex >= scenario.rounds.length - 1;

    stageBox.appendChild(
      el("div", { className: "card-head" }, [
        el("div", null, [
          el("span", { className: "tag-gold", textContent: `${getDimLabel(scenario.dim)} · 第 ${simRun.roundIndex + 1} / ${scenario.rounds.length} 轮` }),
          el("h2", { className: "card-title", style: "margin-top:6px;", textContent: scenario.title })
        ]),
        el("button", {
          type: "button",
          className: "btn-ghost btn-sm",
          textContent: "重新演练",
          onClick: () => {
            simRun = { roundIndex: 0, choices: [] };
            renderSimulator();
          }
        })
      ])
    );

    stageBox.appendChild(el("div", { className: "sim-brief-box", textContent: `场景设定：${scenario.brief}` }));
    stageBox.appendChild(el("p", { className: "sim-round-prompt", textContent: currentRound.prompt }));

    const optsWrap = el("div", { className: "sim-options" });
    currentRound.options.forEach((opt) => {
      const isChosen = chosenOpt && chosenOpt.label === opt.label;
      const btn = el("button", {
        type: "button",
        className: `sim-opt-btn${isChosen ? " is-chosen" : ""}`,
        onClick: () => {
          simRun.choices[simRun.roundIndex] = opt;
          // 如果是最后一轮，立即计算并持久化本副本最佳成绩
          if (isLastRound) {
            const total = simRun.choices.reduce((acc, c) => acc + c.scores.stability + c.scores.boundary + c.scores.empathy, 0);
            const max = scenario.rounds.length * 15;
            const prev = state.simProgress[scenario.id];
            if (!prev || total >= prev.bestScore) {
              state.simProgress[scenario.id] = { bestScore: total, maxScore: max, completedAt: getLocalDateStr() };
              saveState();
              renderNavPills();
            }
          }
          renderSimulator();
        }
      }, [
        el("span", { className: "sim-opt-letter", textContent: `${opt.label}.` }),
        el("span", { textContent: opt.text })
      ]);
      if (chosenOpt) btn.disabled = true;
      optsWrap.appendChild(btn);
    });
    stageBox.appendChild(optsWrap);

    // 做出选择后展示即时心理反馈与三维评分
    if (chosenOpt) {
      const avg = (chosenOpt.scores.stability + chosenOpt.scores.boundary + chosenOpt.scores.empathy) / 3;
      const styleTagCls = avg >= 4 ? "tag-sage" : avg >= 2.5 ? "tag-gold" : "tag-burgundy";

      const fbCard = el("div", { className: "sim-feedback-card" }, [
        el("div", { className: "sim-score-strip" }, [
          el("span", { className: styleTagCls, textContent: `应对模式：${chosenOpt.style}` }),
          el("span", { className: "tag-neutral", textContent: `稳态 ${chosenOpt.scores.stability}/5` }),
          el("span", { className: "tag-neutral", textContent: `边界 ${chosenOpt.scores.boundary}/5` }),
          el("span", { className: "tag-neutral", textContent: `共情 ${chosenOpt.scores.empathy}/5` })
        ]),
        el("p", { className: "sim-reaction", textContent: `伴侣即时反应：${chosenOpt.partnerReaction}` }),
        el("p", { className: "sim-mentor-note", textContent: `导师拆解：${chosenOpt.feedback}` })
      ]);

      if (!isLastRound) {
        fbCard.appendChild(
          el("div", { style: "display:flex;justify-content:flex-end;gap:10px;" }, [
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "重选本轮",
              onClick: () => {
                simRun.choices[simRun.roundIndex] = null;
                renderSimulator();
              }
            }),
            el("button", {
              type: "button",
              className: "btn-primary btn-sm",
              textContent: "进入下一轮 →",
              onClick: () => {
                simRun.roundIndex++;
                renderSimulator();
              }
            })
          ])
        );
      }
      stageBox.appendChild(fbCard);

      if (isLastRound) {
        const total = simRun.choices.reduce((acc, c) => acc + c.scores.stability + c.scores.boundary + c.scores.empathy, 0);
        const max = scenario.rounds.length * 15;
        const pct = Math.round((total / max) * 100);
        const nextIdx = (scenarios.findIndex((s) => s.id === scenario.id) + 1) % scenarios.length;
        const nextSc = scenarios[nextIdx];

        stageBox.appendChild(
          el("div", { className: "sim-summary-box" }, [
            el("strong", { textContent: `本副本演练完成 · 综合表现 ${pct}%（${total} / ${max} 分）` }),
            el("p", {
              className: "card-sub",
              style: "margin:6px 0 12px;",
              textContent: pct >= 85
                ? "你展现了极佳的情绪稳态、边界敬畏与承托能力！建议点“重新演练”看看其他选项的负面连锁反应。"
                : "演练的意义正是低成本试错！点击“重新演练”换一种更稳态与共情的回应体验伴侣心理的截然不同。"
            }),
            el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;" }, [
              el("button", {
                type: "button",
                className: "btn-outline btn-sm",
                textContent: "重新演练本副本",
                onClick: () => {
                  simRun = { roundIndex: 0, choices: [] };
                  renderSimulator();
                }
              }),
              el("button", {
                type: "button",
                className: "btn-primary btn-sm",
                textContent: `挑战下一副本：${nextSc.title.slice(0, 14)}… →`,
                onClick: () => {
                  activeSimId = nextSc.id;
                  simRun = { roundIndex: 0, choices: [] };
                  renderSimulator();
                }
              })
            ])
          ])
        );
      }
    }
  }

  function getAssessmentMode() {
    return state.assessmentDraft && state.assessmentDraft.mode === "core" ? "core" : "full";
  }

  function getActiveAssessmentQuestions() {
    if (!ASSESSMENT_DATA || !Array.isArray(ASSESSMENT_DATA.questions)) {
      return DATA.assessmentQuestions.map((q) => ({ ...q, facet: q.dim, reverse: false, weight: 1, core: true }));
    }
    return getAssessmentMode() === "core"
      ? ASSESSMENT_DATA.questions.filter((q) => q.core)
      : ASSESSMENT_DATA.questions;
  }

  function getFacetMeta(facetId) {
    if (!ASSESSMENT_DATA || !Array.isArray(ASSESSMENT_DATA.facets)) return null;
    return ASSESSMENT_DATA.facets.find((f) => f.id === facetId) || null;
  }

  function executeAssessmentJump(jumpAction) {
    if (jumpAction === "crossborder-rescue") {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-rescue"), false);
        renderReplyRescues();
      });
    } else if (jumpAction === "crossborder-games") {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-games"), false);
        renderGamesAndScripts();
      });
    } else if (jumpAction === "crossborder-voice") {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-voice"), false);
      });
    } else if (jumpAction === "guide-mindset") {
      guideDimFilter = "mindset";
      document.querySelectorAll("#guide-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.dim === "mindset"));
      switchView("guide", () => {
        activateTab(document.getElementById("gtab-lessons"), false);
        renderGuide();
      });
    } else if (jumpAction === "boundaries-audit") {
      switchView("boundaries", () => activateTab(document.getElementById("btab-audit"), false));
    } else if (jumpAction === "boundaries-partner") {
      switchView("boundaries", () => activateTab(document.getElementById("btab-partner"), false));
    } else if (jumpAction === "toolkit-sim") {
      activateTab(document.getElementById("tab-simulator"), false);
    } else if (jumpAction === "journal") {
      switchView("journal");
    } else if (jumpAction === "sos") {
      document.getElementById("open-sos-btn")?.click();
    }
  }

  function buildAssessmentFormOnce(forceRebuild) {
    const container = document.getElementById("assessment-questions-list");
    if (!container) return;
    const mode = getAssessmentMode();
    if (!forceRebuild && container.dataset.builtMode === mode && container.children.length > 0) {
      updateQuizProgressText();
      return;
    }

    container.dataset.builtMode = mode;
    container.innerHTML = "";
    if (!state.assessmentDraft || typeof state.assessmentDraft !== "object") {
      state.assessmentDraft = { mode, answers: {} };
    }

    const questions = getActiveAssessmentQuestions();
    const scaleLabels = ASSESSMENT_DATA
      ? ASSESSMENT_DATA.scaleLabels
      : [1, 2, 3, 4, 5, 6, 7].map((v) => ({ val: v, short: `${v} 分`, desc: "" }));

    document.getElementById("quiz-mode-full")?.classList.toggle("is-active", mode === "full");
    document.getElementById("quiz-mode-core")?.classList.toggle("is-active", mode === "core");
    const modeDesc = document.getElementById("quiz-mode-desc");
    if (modeDesc) {
      modeDesc.textContent = mode === "full"
        ? "深度全测 40 题（每维 2 个子切面 × 4 题，含 15 道隐蔽反向行为回溯题与加权计分），自动结合本机复盘与红旗记录交叉校准。"
        : "快速精测 20 题（精选核心高权重题，每维均含 1 道反向校验题与双子切面），适合每隔 2–4 周快速复测追踪趋势。";
    }

    const savedAnswers = state.assessmentDraft.answers || {};
    const frag = document.createDocumentFragment();

    questions.forEach((q, idx) => {
      const facetMeta = getFacetMeta(q.facet);
      const scale = el("div", { className: "likert-scale is-scale-7", role: "radiogroup", "aria-label": q.text });
      scaleLabels.forEach((opt) => {
        const isChecked = String(savedAnswers[q.id] || "") === String(opt.val);
        const input = el("input", {
          type: "radio",
          className: "visually-hidden",
          name: q.id,
          value: String(opt.val)
        });
        if (isChecked) input.checked = true;
        input.addEventListener("change", () => {
          if (!state.assessmentDraft || typeof state.assessmentDraft !== "object") {
            state.assessmentDraft = { mode: getAssessmentMode(), answers: {} };
          }
          state.assessmentDraft.answers[q.id] = Number(opt.val);
          saveState();
          const card = input.closest(".quiz-item");
          if (card) card.classList.remove("is-unanswered-flash");
          updateQuizProgressText();
        });
        const shortWord = opt.short.replace(/^\d+\s*/, "");
        scale.appendChild(
          el("label", { className: "likert-option is-scale-7", title: opt.desc }, [
            input,
            el("strong", { textContent: String(opt.val) }),
            el("small", { textContent: shortWord })
          ])
        );
      });

      const badges = [
        el("span", { className: "tag-neutral", textContent: facetMeta ? `${getDimLabel(q.dim)} · ${facetMeta.name}` : getDimLabel(q.dim) })
      ];
      if (q.reverse) {
        badges.push(el("span", { className: "tag-gold", textContent: "行为回溯" }));
      } else if (q.weight >= 1.35) {
        badges.push(el("span", { className: "tag-sage", textContent: "高权重" }));
      }

      frag.appendChild(
        el("div", { className: `quiz-item${q.reverse ? " is-reverse-item" : ""}`, id: `quiz-item-${q.id}` }, [
          el("div", { className: "quiz-q-head" }, [
            el("span", { className: "quiz-q-text", textContent: `${idx + 1}. ${q.text}` }),
            el("div", { className: "quiz-q-badges" }, badges)
          ]),
          scale
        ])
      );
    });

    container.appendChild(frag);
    updateQuizProgressText();
  }

  function updateQuizProgressText() {
    const questions = getActiveAssessmentQuestions();
    const total = questions.length;
    const answered = questions.filter((q) => {
      return Boolean(document.querySelector(`#assessment-form input[name="${q.id}"]:checked`));
    }).length;
    const txt = document.getElementById("quiz-progress-text");
    if (txt) txt.textContent = `已作答 ${answered} / ${total} 题（${Math.round((answered / Math.max(1, total)) * 100)}%）`;
    const bar = document.getElementById("quiz-progress-bar");
    if (bar) {
      bar.max = total;
      bar.value = answered;
    }
    const jumpBtn = document.getElementById("quiz-jump-unanswered-btn");
    if (jumpBtn) jumpBtn.hidden = answered === 0 || answered === total;
  }

  // 心理测量级高精度自评计分 + 正反向信度检测 + 本机实战行为交叉校准
  function evaluatePrecisionAssessment(questions, rawAnswers) {
    const dimWeightedSum = {};
    const dimWeightTotal = {};
    const dimPosVals = {};
    const dimRevAdjVals = {};
    const facetWeightedSum = {};
    const facetWeightTotal = {};

    DATA.dimensions.forEach((d) => {
      dimWeightedSum[d.id] = 0;
      dimWeightTotal[d.id] = 0;
      dimPosVals[d.id] = [];
      dimRevAdjVals[d.id] = [];
    });

    const rawList = [];
    const adjList = [];
    let posCount = 0;
    let posTopCount = 0;
    let revRawSum = 0;
    let revCount = 0;

    questions.forEach((q) => {
      const raw = Number(rawAnswers[q.id]);
      const adj = q.reverse ? (8 - raw) : raw;
      const w = Number(q.weight || 1);
      rawList.push(raw);
      adjList.push(adj);

      if (q.reverse) {
        revCount += 1;
        revRawSum += raw;
        dimRevAdjVals[q.dim].push(adj);
      } else {
        posCount += 1;
        if (raw === 7) posTopCount += 1;
        dimPosVals[q.dim].push(adj);
      }

      dimWeightedSum[q.dim] += adj * w;
      dimWeightTotal[q.dim] += w;

      if (q.facet) {
        facetWeightedSum[q.facet] = (facetWeightedSum[q.facet] || 0) + adj * w;
        facetWeightTotal[q.facet] = (facetWeightTotal[q.facet] || 0) + w;
      }
    });

    const scores = {};
    const scores100 = {};
    const rawDim7 = {};
    DATA.dimensions.forEach((d) => {
      const avg7 = dimWeightTotal[d.id] ? (dimWeightedSum[d.id] / dimWeightTotal[d.id]) : 4;
      rawDim7[d.id] = avg7;
      scores100[d.id] = Number((((avg7 - 1) / 6) * 100).toFixed(1));
      scores[d.id] = Number((1 + ((avg7 - 1) / 6) * 4).toFixed(2));
    });

    const facetScores = {};
    if (ASSESSMENT_DATA && Array.isArray(ASSESSMENT_DATA.facets)) {
      ASSESSMENT_DATA.facets.forEach((f) => {
        if (facetWeightTotal[f.id]) {
          const avg7 = facetWeightedSum[f.id] / facetWeightTotal[f.id];
          facetScores[f.id] = Number((((avg7 - 1) / 6) * 100).toFixed(1));
        }
      });
    }

    const dimValues100 = DATA.dimensions.map((d) => scores100[d.id]);
    const total100 = Number((dimValues100.reduce((a, b) => a + b, 0) / dimValues100.length).toFixed(1));
    const totalAvg = Number((1 + (total100 / 100) * 4).toFixed(2));
    const variance100 = dimValues100.reduce((acc, v) => acc + Math.pow(v - total100, 2), 0) / dimValues100.length;
    const std100 = Math.sqrt(variance100);
    const balanceIdx = Math.max(0, Math.min(100, Math.round(100 - std100 * 2.1)));

    // 排序确定主原型与次原型（按未四舍五入精确加权均分，最大程度减少并列）
    const rankedDims = [...DATA.dimensions].sort((a, b) => rawDim7[b.id] - rawDim7[a.id]);
    const primaryArch = DATA.archetypes.find((a) => a.keyDim === rankedDims[0].id) || DATA.archetypes[0];
    const secondaryArch = DATA.archetypes.find((a) => a.keyDim === rankedDims[1].id) || DATA.archetypes[1];

    // 1. 信度与作答效度校验
    const rawMean = rawList.reduce((a, b) => a + b, 0) / Math.max(1, rawList.length);
    const rawSD = Math.sqrt(rawList.reduce((acc, v) => acc + Math.pow(v - rawMean, 2), 0) / Math.max(1, rawList.length));
    const revRawAvg = revCount ? revRawSum / revCount : 1;

    let validityScore = 100;
    const validityNotes = [];

    if (rawSD < 0.55) {
      validityScore -= 32;
      validityNotes.push("作答离散度偏低（多数题目点了相同分值），容易掩盖真实长短板，建议结合具体近期事件拉开区分度。");
    }
    if (posCount > 0 && (posTopCount / posCount) >= 0.85 && revRawAvg >= 2.8) {
      validityScore -= 20;
      validityNotes.push("正向题几乎全选最高分，但反向行为回溯题仍有明显发生频率，提示存在一定「理想化自评偏差」。");
    } else if (adjList.filter((v) => v === 7).length / Math.max(1, adjList.length) >= 0.9) {
      validityScore -= 16;
      validityNotes.push("超过 90% 题目达到满格，建议回想最近一次情绪焦躁或沟通卡壳的场景，以更谦逊的尺度复测。");
    }

    DATA.dimensions.forEach((d) => {
      if (dimPosVals[d.id].length && dimRevAdjVals[d.id].length) {
        const pMean = dimPosVals[d.id].reduce((a, b) => a + b, 0) / dimPosVals[d.id].length;
        const rMean = dimRevAdjVals[d.id].reduce((a, b) => a + b, 0) / dimRevAdjVals[d.id].length;
        const gap = pMean - rMean;
        if (gap >= 1.5) {
          validityScore -= 9;
          validityNotes.push(`【${d.name}】知行落差：正向认同 ${pMean.toFixed(1)}/7，但高压反向回溯仅 ${rMean.toFixed(1)}/7（懂道理，遇压力时仍易波动）。`);
        } else if (gap <= -1.8) {
          validityScore -= 6;
          validityNotes.push(`【${d.name}】自我评估偏苛刻：反向行为表现稳健（${rMean.toFixed(1)}/7），但正向自评较保守（${pMean.toFixed(1)}/7）。`);
        }
      }
    });

    validityScore = Math.max(40, Math.min(100, Math.round(validityScore)));
    const validityGrade = validityScore >= 82 ? "A" : validityScore >= 65 ? "B" : "C";
    if (!validityNotes.length) {
      validityNotes.push("正反向题目高度自洽，离散度健康，本次自评真实度与参考精度极高。");
    }

    // 2. 本机实战行为交叉校准（复盘日志稳态 / 绿红旗体检 / 段位考试）
    const calibrationNotes = [];
    const recentJournals = Array.isArray(state.journals) ? state.journals.slice(0, 10) : [];
    if (recentJournals.length >= 2) {
      const avgStab10 = recentJournals.reduce((a, j) => a + Number(j.stability || 7), 0) / recentJournals.length;
      const journalMindset100 = Number((avgStab10 * 10).toFixed(1));
      const diff = scores100.mindset - journalMindset100;
      if (Math.abs(diff) <= 12) {
        calibrationNotes.push(`复盘校准一致：近 ${recentJournals.length} 篇复盘稳态均分 ${avgStab10.toFixed(1)}/10（折合 ${journalMindset100} 分），与自评情绪稳态（${scores100.mindset}）高度吻合。`);
      } else if (diff > 12) {
        calibrationNotes.push(`复盘校准提醒：近 ${recentJournals.length} 篇复盘稳态均分 ${avgStab10.toFixed(1)}/10（折合 ${journalMindset100} 分），低于本次自评（${scores100.mindset}），实操稳态仍有提升空间。`);
      } else {
        calibrationNotes.push(`复盘校准亮点：你在真实复盘中的稳态均分达到 ${avgStab10.toFixed(1)}/10，实际表现比你自评的更稳健！`);
      }
    } else {
      calibrationNotes.push("待激活复盘校准：在「复盘日志」记录 2 篇以上实战复盘后，下次自评将自动比对你的真实稳态曲线。");
    }

    const redFlags = Object.keys(state.healthAudit || {}).filter((k) => k.startsWith("rf-") && state.healthAudit[k]).length;
    if (redFlags > 0) {
      calibrationNotes.push(`红旗体检校准：你当前在反操控体检中勾选了 ${redFlags} 项红旗预警，建议重点复盘「伦理与边界」真实执行细节。`);
    }

    const highestTier = getHighestCertifiedTier();
    if (highestTier) {
      calibrationNotes.push(`考级认知印证：你已通过段位认证【${highestTier.name}】，可结合本次 10 子切面短板针对性查漏补缺。`);
    }

    return {
      version: 2,
      mode: getAssessmentMode(),
      questionCount: questions.length,
      scores,
      scores100,
      facetScores,
      totalAvg,
      total100,
      balanceIdx,
      archetypeId: primaryArch.id,
      secondaryArchetypeId: secondaryArch.id,
      validity: {
        score: validityScore,
        grade: validityGrade,
        notes: validityNotes
      },
      calibration: calibrationNotes
    };
  }

  function renderAssessmentResultAndHistory() {
    const banner = document.getElementById("assessment-result-banner");
    const latest = getLatestAssessment();
    const prev = state.assessments.length > 1 ? state.assessments[1] : null;

    if (latest) {
      banner.hidden = false;
      banner.innerHTML = "";
      const arch = DATA.archetypes.find((a) => a.id === latest.archetypeId) || DATA.archetypes[0];
      const secArch = latest.secondaryArchetypeId
        ? DATA.archetypes.find((a) => a.id === latest.secondaryArchetypeId)
        : null;
      const isV2 = latest.version === 2 && latest.scores100;
      const total100 = isV2 ? Number(latest.total100) : Number((((Number(latest.totalAvg) - 1) / 4) * 100).toFixed(1));
      const prev100 = prev
        ? (prev.version === 2 && prev.total100 !== undefined ? Number(prev.total100) : Number((((Number(prev.totalAvg) - 1) / 4) * 100).toFixed(1)))
        : null;
      const delta100 = prev100 !== null ? Number((total100 - prev100).toFixed(1)) : null;

      const weakest = [...DATA.dimensions].sort((a, b) => latest.scores[a.id] - latest.scores[b.id])[0];

      // 1. 顶部 4 格高精度指标带
      const gradeMap = { A: "高信度 A 级", B: "较可信 B 级", C: "建议复核 C 级" };
      const valGrade = latest.validity ? (gradeMap[latest.validity.grade] || "已校验") : "经典版";
      const valSub = latest.validity ? `一致性效度 ${latest.validity.score}%` : "升级 40 题开启效度校验";

      const kpiStrip = el("div", { className: "assess-kpi-strip" }, [
        el("div", { className: "assess-kpi-box" }, [
          el("span", { className: "assess-kpi-label", textContent: "综合精确得分（百分制）" }),
          el("strong", { className: "assess-kpi-val", textContent: `${total100.toFixed(1)}` }),
          el("span", {
            className: `assess-kpi-sub${delta100 > 0 ? " assess-delta-up" : delta100 < 0 ? " assess-delta-down" : ""}`,
            textContent: delta100 === null ? "首次基准建档" : (delta100 >= 0 ? `较上次 ↑ +${delta100.toFixed(1)} 分` : `较上次 ↓ ${delta100.toFixed(1)} 分`)
          })
        ]),
        el("div", { className: "assess-kpi-box" }, [
          el("span", { className: "assess-kpi-label", textContent: "五分制加权均分" }),
          el("strong", { className: "assess-kpi-val", textContent: `${Number(latest.totalAvg).toFixed(2)} / 5` }),
          el("span", { className: "assess-kpi-sub", textContent: latest.mode === "full" ? "深度 40 题 · 7 级锚定" : (latest.mode === "core" ? "快测 20 题 · 7 级锚定" : "经典 20 题") })
        ]),
        el("div", { className: "assess-kpi-box" }, [
          el("span", { className: "assess-kpi-label", textContent: "五维均衡度指数" }),
          el("strong", { className: "assess-kpi-val", textContent: `${latest.balanceIdx !== undefined ? latest.balanceIdx : 85}%` }),
          el("span", { className: "assess-kpi-sub", textContent: `短板维：${weakest.name}` })
        ]),
        el("div", { className: "assess-kpi-box" }, [
          el("span", { className: "assess-kpi-label", textContent: "作答信度评级" }),
          el("strong", { className: "assess-kpi-val", textContent: valGrade }),
          el("span", { className: "assess-kpi-sub", textContent: valSub })
        ])
      ]);

      // 2. 双层雷达图（本次实线 vs 上次虚线） + 主/次原型画像
      const leftRadar = el("div", { className: "radar-wrap" });
      leftRadar.appendChild(buildRadarSVG(latest.scores, prev ? prev.scores : null));
      if (prev) {
        leftRadar.appendChild(
          el("div", { className: "radar-legend-row" }, [
            el("span", { textContent: "━ 本次实测" }),
            el("span", { style: "color:var(--brand-gold);", textContent: "┄ 上次基线" })
          ])
        );
      }

      const rightInfo = el("div", null, [
        el("div", { style: "display:flex;gap:6px;flex-wrap:wrap;align-items:center;" }, [
          el("span", { className: "tag-burgundy", textContent: `最新高精度画像 · ${latest.date}` }),
          secArch && secArch.id !== arch.id
            ? el("span", { className: "tag-gold", textContent: `次原型：${secArch.name.split(" · ")[0]}` })
            : null
        ]),
        el("h2", { className: "view-title", style: "font-size:21px;margin:8px 0 6px;", textContent: arch.name }),
        el("p", { className: "card-sub", style: "margin:0 0 10px;", textContent: arch.tagline }),
        el("p", { style: "margin:0 0 8px;font-size:calc(13.2px * var(--ts));", textContent: `核心优势：${arch.strengths}` }),
        el("p", { style: "margin:0 0 10px;font-size:calc(13.2px * var(--ts));color:var(--brand-gold);", textContent: `成长提醒：${arch.watchout}` }),
        el("p", {
          style: "margin:0;font-size:calc(12.8px * var(--ts));color:var(--text-secondary);",
          textContent: `五维明细：${DATA.dimensions.map((d) => {
            const v100 = isV2 ? latest.scores100[d.id] : Number((((latest.scores[d.id] - 1) / 4) * 100).toFixed(1));
            return `${d.name} ${v100.toFixed(1)}`;
          }).join(" · ")}`
        })
      ]);

      const stackNodes = [
        kpiStrip,
        el("div", { className: "result-grid" }, [leftRadar, rightInfo])
      ];

      // 3. 信度自洽校验 + 本机实战行为交叉校准
      if (latest.validity || (latest.calibration && latest.calibration.length)) {
        const vGrade = latest.validity ? latest.validity.grade : "A";
        const boxCls = `assess-validity-box${vGrade === "C" ? " is-alert" : vGrade === "B" ? " is-warn" : ""}`;
        const notes = [
          ...(latest.validity ? latest.validity.notes : []),
          ...(latest.calibration || [])
        ];
        stackNodes.push(
          el("div", { className: boxCls }, [
            el("strong", { style: "color:var(--text-primary);", textContent: "精准度校验 · 正反向一致性与本机实战行为交叉校准" }),
            el("ul", { className: "assess-validity-list" }, notes.map((n) => el("li", { textContent: n })))
          ])
        );
      }

      // 4. 10 大二级子切面精细剖面 + Top 2 精准 14 天修习处方
      if (latest.facetScores && ASSESSMENT_DATA && Array.isArray(ASSESSMENT_DATA.facets)) {
        const facetRows = ASSESSMENT_DATA.facets
          .filter((f) => latest.facetScores[f.id] !== undefined)
          .map((f) => ({ meta: f, score: Number(latest.facetScores[f.id]) }));

        if (facetRows.length) {
          stackNodes.push(
            el("div", null, [
              el("h3", { className: "assess-section-title", textContent: "10 大二级子能力剖面（0–100.0 精度）" }),
              el(
                "div",
                { className: "assess-facets-grid" },
                facetRows.map(({ meta, score }) => {
                  const lvlCls = score >= 80 ? "" : score >= 62 ? " is-mid" : " is-low";
                  const badgeTxt = score >= 80 ? "核心优势" : score >= 62 ? "稳步进阶" : "优先补强";
                  const badgeCls = score >= 80 ? "tag-sage" : score >= 62 ? "tag-gold" : "tag-burgundy";
                  return el("div", { className: "assess-facet-card" }, [
                    el("div", { className: "assess-facet-top" }, [
                      el("span", { className: "assess-facet-name", textContent: `${getDimLabel(meta.dim)} · ${meta.name}` }),
                      el("div", { style: "display:flex;align-items:center;gap:6px;" }, [
                        el("span", { className: badgeCls, textContent: badgeTxt }),
                        el("span", { className: "assess-facet-score", textContent: score.toFixed(1) })
                      ])
                    ]),
                    el("div", { className: "assess-facet-bar-bg" }, [
                      el("div", { className: `assess-facet-bar-fill${lvlCls}`, style: `width:${Math.max(4, Math.min(100, score))}%` })
                    ]),
                    el("span", { className: "card-sub", style: "margin:0;font-size:calc(11.5px * var(--ts));", textContent: meta.desc })
                  ]);
                })
              )
            ])
          );

          const bottomTwo = [...facetRows].sort((a, b) => a.score - b.score).slice(0, 2);
          stackNodes.push(
            el("div", null, [
              el("h3", { className: "assess-section-title", textContent: "未来 14 天精准补强处方（锁定最薄弱 2 个子切面）" }),
              el(
                "div",
                { className: "assess-rx-grid" },
                bottomTwo.map(({ meta, score }, i) =>
                  el("div", { className: "assess-rx-card" }, [
                    el("div", { className: "assess-facet-top" }, [
                      el("span", { className: "tag-burgundy", textContent: `优先修习 #${i + 1} · ${meta.name}` }),
                      el("span", { className: "assess-facet-score", textContent: `${score.toFixed(1)} 分` })
                    ]),
                    el("p", { style: "margin:0;font-size:calc(12.5px * var(--ts));line-height:1.55;color:var(--text-secondary);", textContent: meta.actionTip }),
                    el("div", { style: "margin-top:auto;padding-top:4px;" }, [
                      el("button", {
                        type: "button",
                        className: "btn-outline btn-sm",
                        textContent: meta.jumpLabel,
                        onClick: () => executeAssessmentJump(meta.jumpAction)
                      })
                    ])
                  ])
                )
              )
            ])
          );
        }
      }

      banner.appendChild(el("div", { className: "assess-report-stack" }, stackNodes));
    } else {
      banner.hidden = true;
    }

    const histBox = document.getElementById("assessment-history-list");
    histBox.innerHTML = "";
    if (state.assessments.length === 0) {
      histBox.appendChild(el("div", { className: "empty-state", textContent: "完成上方高精度自评后，系统会自动留存你的成长基线并在下次复测时绘制双层对比雷达图。" }));
      return;
    }

    state.assessments.forEach((rec, idx) => {
      const arch = DATA.archetypes.find((a) => a.id === rec.archetypeId);
      const isV2 = rec.version === 2 && rec.scores100;
      const cur100 = isV2 ? Number(rec.total100) : Number((((Number(rec.totalAvg) - 1) / 4) * 100).toFixed(1));
      const older = state.assessments[idx + 1];
      const older100 = older
        ? (older.version === 2 && older.total100 !== undefined ? Number(older.total100) : Number((((Number(older.totalAvg) - 1) / 4) * 100).toFixed(1)))
        : null;
      const diffTxt = older100 !== null
        ? (cur100 >= older100 ? ` · ↑+${(cur100 - older100).toFixed(1)}` : ` · ↓${(cur100 - older100).toFixed(1)}`)
        : "";
      const scoresSummary = DATA.dimensions.map((d) => {
        const val = isV2 ? `${Number(rec.scores100[d.id]).toFixed(1)}` : `${Number(rec.scores[d.id]).toFixed(1)}/5`;
        return `${d.name} ${val}`;
      }).join(" · ");
      const modeTag = rec.mode === "full" ? "深度40题" : (rec.mode === "core" ? "快测20题" : "经典20题");
      const valTag = rec.validity ? `信度${rec.validity.grade}级` : null;

      histBox.appendChild(
        el("div", { className: "history-row" }, [
          el("div", { style: "min-width:0;" }, [
            el("div", { style: "display:flex;align-items:center;gap:6px;flex-wrap:wrap;" }, [
              el("strong", { textContent: `${rec.date} · ${arch ? arch.name : "综合画像"}` }),
              el("span", { className: "tag-neutral", textContent: modeTag }),
              valTag ? el("span", { className: rec.validity.grade === "A" ? "tag-sage" : "tag-gold", textContent: valTag }) : null
            ]),
            el("p", { className: "card-sub", style: "margin:3px 0 0;", textContent: scoresSummary })
          ]),
          el("div", { style: "display:flex;align-items:center;gap:6px;flex-shrink:0;" }, [
            el("span", { className: "tag-gold", textContent: `${cur100.toFixed(1)} 分${diffTxt}` }),
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "删除",
              onClick: () => {
                state.assessments = state.assessments.filter((x) => x.id !== rec.id);
                saveState();
                renderAssessmentResultAndHistory();
                renderOverview();
                showToast("已删除该条自评记录");
              }
            })
          ])
        ])
      );
    });
  }

  function renderPlaybooksOnce() {
    const container = document.getElementById("playbooks-container");
    if (container.children.length > 0) return;

    DATA.playbooks.forEach((pb) => {
      const details = el("details", { dataset: { playbookId: pb.id } });
      const badgeCls = pb.severity === "high" ? "tag-burgundy" : "tag-gold";
      details.appendChild(
        el("summary", null, [
          el("span", { className: "summary-title", textContent: pb.title }),
          el("span", { className: badgeCls, textContent: pb.tag })
        ])
      );

      const ol = el("ol", { className: "playbook-steps" });
      pb.steps.forEach((s) => ol.appendChild(el("li", { textContent: s })));

      details.appendChild(
        el("div", { className: "playbook-body" }, [
          el("div", { className: "mantra-banner", textContent: `稳态口诀：${pb.mantra}` }),
          el("div", { className: "lesson-grid" }, [
            el("div", { className: "lesson-box box-action" }, [
              el("h3", { textContent: "推荐高情商原话" }),
              el("p", { textContent: pb.doSay })
            ]),
            el("div", { className: "lesson-box box-pitfall" }, [
              el("h3", { textContent: "禁忌雷区（绝对别说）" }),
              el("p", { textContent: pb.dontSay })
            ])
          ]),
          el("h3", { style: "margin:14px 0 4px;font-size:13px;color:var(--brand-gold);", textContent: "现场执行步骤" }),
          ol
        ])
      );

      container.appendChild(details);
    });
  }

  function syncPlaybookExpandButton() {
    const btn = document.getElementById("toggle-all-playbooks-btn");
    const items = document.querySelectorAll("#playbooks-container details");
    const allOpen = items.length > 0 && Array.prototype.every.call(items, (d) => d.open);
    btn.setAttribute("aria-expanded", String(allOpen));
  }

  // --------------------------------------------------------------------------
  // 渲染：7. 主导力五段位认证考试引擎（入门 / 中级 / 高级 / 特级 / 神级 · 50 题）
  // --------------------------------------------------------------------------

  function getHighestCertifiedTier() {
    if (!EXAM_DATA) return null;
    for (let i = EXAM_DATA.tiers.length - 1; i >= 0; i--) {
      const t = EXAM_DATA.tiers[i];
      if (state.examTierBest[t.id] && state.examTierBest[t.id].passed) return t;
    }
    return null;
  }

  function getTierMeta(tierId) {
    return EXAM_DATA.tiers.find((t) => t.id === tierId) || EXAM_DATA.tiers[0];
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  }

  function formatQuestionType(type) {
    if (type === "single") return "单选题";
    if (type === "multiple") return "多选题";
    return "判断题";
  }

  function formatAnswerDisplay(q, ans) {
    if (ans === undefined || ans === null || (Array.isArray(ans) && ans.length === 0)) {
      return "未作答";
    }
    if (q.type === "boolean") {
      return ans === "T" ? "✓ 正确" : "✕ 错误";
    }
    if (Array.isArray(ans)) {
      return ans.slice().sort().join("、");
    }
    return String(ans);
  }

  function isQuestionAnswered(q, ans) {
    if (q.type === "multiple") return Array.isArray(ans) && ans.length > 0;
    return typeof ans === "string" && ans.length > 0;
  }

  function isAnswerCorrect(q, ans) {
    if (!isQuestionAnswered(q, ans)) return false;
    if (q.type === "multiple") {
      const a = ans.slice().sort();
      const b = q.answer.slice().sort();
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    return ans === q.answer;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function stopExamTimer() {
    if (examTimerInterval) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
    }
  }

  function renderExamView() {
    if (!EXAM_DATA) return;
    const topTier = getHighestCertifiedTier();
    document.getElementById("exam-current-rank-badge").textContent = topTier
      ? `当前认证段位：${topTier.name}（${topTier.badge}）`
      : "当前认证段位：未定级";

    const lobbyEl = document.getElementById("exam-lobby");
    const runnerEl = document.getElementById("exam-runner");
    const resultEl = document.getElementById("exam-result");

    if (examSession) {
      lobbyEl.hidden = true;
      runnerEl.hidden = false;
      resultEl.hidden = true;
    } else if (examLastResult) {
      lobbyEl.hidden = true;
      runnerEl.hidden = true;
      resultEl.hidden = false;
      renderExamResult();
    } else {
      lobbyEl.hidden = false;
      runnerEl.hidden = true;
      resultEl.hidden = true;
      renderExamLobby();
    }
  }

  function renderExamLobby() {
    const passedCount = EXAM_DATA.tiers.filter((t) => state.examTierBest[t.id]?.passed).length;
    document.getElementById("exam-stat-tiers").textContent = `${passedCount} / ${EXAM_DATA.tiers.length}`;
    document.getElementById("exam-stat-attempts").textContent = `${state.examHistory.length} 次`;

    const wrongCount = state.examWrongIds.filter((id) => EXAM_DATA.questions.some((q) => q.id === id)).length;
    document.getElementById("exam-stat-wrongs").textContent = `${wrongCount} 题`;
    const wrongBtn = document.getElementById("start-wrong-review-btn");
    wrongBtn.textContent = `重刷错题本 (${wrongCount} 题)`;
    wrongBtn.disabled = wrongCount === 0;

    // 渲染 5 大段位卡片
    const grid = document.getElementById("exam-tiers-grid");
    grid.innerHTML = "";
    EXAM_DATA.tiers.forEach((tier) => {
      const best = state.examTierBest[tier.id];
      const passed = Boolean(best && best.passed);
      const isAce = Boolean(best && best.bestPct >= 95);
      const statusBadge = isAce
        ? el("span", { className: "tag-gold", textContent: "卓越金章" })
        : passed
          ? el("span", { className: "tag-sage", textContent: "已认证" })
          : best
            ? el("span", { className: "tag-burgundy", textContent: "待通关" })
            : el("span", { className: "tag-neutral", textContent: "未挑战" });

      const bestText = best
        ? `最高 ${best.bestScore}/${best.maxScore}（${best.bestPct}%）`
        : `通关线：≥ ${tier.passRate}%`;

      const tierQs = EXAM_DATA.questions.filter((q) => q.tier === tier.id);
      const sCnt = tierQs.filter((q) => q.type === "single").length;
      const mCnt = tierQs.filter((q) => q.type === "multiple").length;
      const bCnt = tierQs.filter((q) => q.type === "boolean").length;

      grid.appendChild(
        el("article", { className: `exam-tier-card ${tier.colorClass}${passed ? " is-passed" : ""}` }, [
          el("span", { className: "exam-tier-code", textContent: tier.badge }),
          el("div", { className: "exam-tier-head" }, [
            el("h2", { className: "exam-tier-name", textContent: tier.name }),
            statusBadge
          ]),
          el("p", { className: "exam-tier-tagline", textContent: tier.tagline }),
          el("div", { className: "exam-tier-meta" }, [
            el("span", { textContent: `${tierQs.length} 题 · ${sCnt}单选 / ${mCnt}多选 / ${bCnt}判断` }),
            el("span", { className: "exam-tier-best", textContent: bestText })
          ]),
          el("button", {
            type: "button",
            className: tier.id === "mythic" ? "btn-primary btn-sm" : "btn-outline btn-sm",
            textContent: best ? "再次挑战" : `挑战${tier.name}`,
            onClick: () => startExam("tier", tier.id)
          })
        ])
      );
    });

    // 历史记录
    const histBox = document.getElementById("exam-history-list");
    histBox.innerHTML = "";
    if (state.examHistory.length === 0) {
      histBox.appendChild(el("div", { className: "empty-state", textContent: `暂无考试记录。建议从【入门级】循序渐进，或直接挑战 ${EXAM_DATA.questions.length} 题综合大考。` }));
      return;
    }

    state.examHistory.forEach((rec) => {
      histBox.appendChild(
        el("div", { className: "history-row" }, [
          el("div", null, [
            el("strong", { textContent: `${rec.date} · ${rec.modeLabel}` }),
            el("p", {
              className: "card-sub",
              style: "margin:3px 0 0;",
              textContent: `得分 ${rec.score} / ${rec.maxScore}（正确率 ${rec.pct}%）· 用时 ${formatDuration(rec.durationSec)}`
            })
          ]),
          el("span", {
            className: rec.passed ? "tag-sage" : "tag-burgundy",
            textContent: rec.passed ? "✓ 通过认证" : "继续精进"
          })
        ])
      );
    });
  }

  function startExam(mode, tierId) {
    stopExamTimer();
    const shouldShuffle = Boolean(document.getElementById("exam-shuffle-checkbox")?.checked);
    let pool = [];
    let label = "";
    let badgeText = "";
    let passRate = 80;

    if (mode === "tier") {
      const tier = getTierMeta(tierId);
      pool = EXAM_DATA.questions.filter((q) => q.tier === tier.id);
      label = `${tier.name}段位认证考（${pool.length} 题）`;
      badgeText = tier.badge;
      passRate = tier.passRate;
    } else if (mode === "full") {
      pool = EXAM_DATA.questions.slice();
      label = `全段位 ${pool.length} 题宗师综合大考`;
      badgeText = `ALL TIERS · ${pool.length} QUESTIONS`;
      passRate = 80;
    } else if (mode === "wrong") {
      const wrongSet = new Set(state.examWrongIds);
      pool = EXAM_DATA.questions.filter((q) => wrongSet.has(q.id));
      if (pool.length === 0) {
        showToast("错题本为空，太棒了！");
        return;
      }
      label = `个人错题本专项重刷（${pool.length} 题）`;
      badgeText = "MISTAKE REVIEW";
      passRate = 80;
    }

    const questions = shouldShuffle ? shuffleArray(pool) : pool;

    examLastResult = null;
    examSession = {
      mode,
      tierId: tierId || null,
      label,
      badgeText,
      passRate,
      questions,
      answers: {},
      startedAt: Date.now(),
      elapsedSec: 0
    };

    renderExamView();
    renderExamRunner();

    document.getElementById("exam-run-timer").textContent = "00:00";
    examTimerInterval = setInterval(() => {
      if (!examSession) {
        stopExamTimer();
        return;
      }
      examSession.elapsedSec = Math.floor((Date.now() - examSession.startedAt) / 1000);
      document.getElementById("exam-run-timer").textContent = formatDuration(examSession.elapsedSec);
    }, 1000);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderExamRunner() {
    if (!examSession) return;
    document.getElementById("exam-run-badge").textContent = examSession.badgeText;
    document.getElementById("exam-run-title").textContent = examSession.label;

    const sheet = document.getElementById("exam-sheet-grid");
    const container = document.getElementById("exam-questions-container");
    sheet.innerHTML = "";
    container.innerHTML = "";

    examSession.questions.forEach((q, idx) => {
      const qNum = idx + 1;
      const tierMeta = getTierMeta(q.tier);

      // 答题卡方格按钮
      sheet.appendChild(
        el("button", {
          type: "button",
          className: "sheet-dot",
          dataset: { qid: q.id },
          title: `跳至第 ${qNum} 题（${tierMeta.name}·${formatQuestionType(q.type)}）`,
          textContent: String(qNum),
          onClick: () => {
            const target = document.getElementById(`exam-q-${q.id}`);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        })
      );

      // 考题 fieldset
      const typeCls = q.type === "multiple" ? "tag-burgundy" : q.type === "boolean" ? "tag-sage" : "tag-gold";
      const typeLabel = q.type === "multiple" ? "多选题 · 漏选错选不得分" : formatQuestionType(q.type);

      const optsWrap = el("div", {
        className: `exam-options-list${q.type === "boolean" ? " is-boolean" : ""}`
      });

      q.options.forEach((opt) => {
        const inputType = q.type === "multiple" ? "checkbox" : "radio";
        const inp = el("input", {
          type: inputType,
          name: `exam_${q.id}`,
          value: opt.key
        });

        inp.addEventListener("change", () => {
          if (q.type === "multiple") {
            const checkedVals = Array.from(
              document.querySelectorAll(`#exam-q-${CSS.escape(q.id)} input[name="exam_${CSS.escape(q.id)}"]:checked`)
            ).map((n) => n.value);
            examSession.answers[q.id] = checkedVals;
          } else {
            examSession.answers[q.id] = opt.key;
          }
          document.getElementById(`exam-q-${q.id}`)?.classList.remove("is-missing-focus");
          updateExamProgressUI();
        });

        optsWrap.appendChild(
          el("label", { className: "exam-opt-label" }, [
            inp,
            q.type === "boolean"
              ? el("span", { style: "font-weight:600;", textContent: opt.key === "T" ? "✓ 正确" : "✕ 错误" })
              : el("span", null, [
                  el("span", { className: "exam-opt-key", textContent: `${opt.key}. ` }),
                  opt.text
                ])
          ])
        );
      });

      const fieldset = el("fieldset", { className: "exam-q-card", id: `exam-q-${q.id}` }, [
        el("div", { className: "exam-q-header" }, [
          el("div", { className: "exam-q-badges" }, [
            el("span", { className: "exam-q-num", textContent: `第 ${qNum} 题` }),
            el("span", { className: "tag-neutral", textContent: tierMeta.name }),
            el("span", { className: typeCls, textContent: typeLabel })
          ]),
          el("span", { className: "tag-neutral", textContent: q.dim })
        ]),
        el("legend", { className: "exam-q-stem", textContent: q.stem }),
        optsWrap
      ]);

      container.appendChild(fieldset);
    });

    updateExamProgressUI();
  }

  function updateExamProgressUI(highlightMissing) {
    if (!examSession) return;
    const total = examSession.questions.length;
    let answeredCount = 0;
    const missingIds = [];

    examSession.questions.forEach((q) => {
      const done = isQuestionAnswered(q, examSession.answers[q.id]);
      if (done) answeredCount++;
      else missingIds.push(q.id);

      const dot = document.querySelector(`#exam-sheet-grid .sheet-dot[data-qid="${CSS.escape(q.id)}"]`);
      if (dot) {
        dot.classList.toggle("is-answered", done);
        if (highlightMissing) {
          dot.classList.toggle("is-missing", !done);
        } else if (done) {
          dot.classList.remove("is-missing");
        }
      }
      if (highlightMissing && !done) {
        document.getElementById(`exam-q-${q.id}`)?.classList.add("is-missing-focus");
      }
    });

    document.getElementById("exam-run-progress-text").textContent = `已答 ${answeredCount} / ${total}`;
    const prog = document.getElementById("exam-run-progress");
    prog.max = Math.max(1, total);
    prog.value = answeredCount;

    const hintEl = document.getElementById("exam-unanswered-hint");
    const jumpBtn = document.getElementById("jump-first-unanswered-btn");
    if (missingIds.length === 0) {
      hintEl.textContent = `全部 ${total} 题已作答完毕，可以交卷阅卷！`;
      jumpBtn.hidden = true;
    } else {
      hintEl.textContent = `还有 ${missingIds.length} 题未作答（已完成 ${answeredCount} / ${total}）`;
      jumpBtn.hidden = false;
      jumpBtn.onclick = () => {
        const firstEl = document.getElementById(`exam-q-${missingIds[0]}`);
        if (firstEl) firstEl.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }
    return missingIds;
  }

  function gradeExam() {
    if (!examSession) return;
    const missingIds = updateExamProgressUI(true);
    if (missingIds.length > 0) {
      const ok = window.confirm(`你还有 ${missingIds.length} 道题尚未作答（答题卡已标红提示）。确定直接交卷吗？`);
      if (!ok) {
        const firstEl = document.getElementById(`exam-q-${missingIds[0]}`);
        if (firstEl) firstEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }

    stopExamTimer();
    const durationSec = Math.max(1, Math.floor((Date.now() - examSession.startedAt) / 1000));
    const total = examSession.questions.length;
    const pointsPerQ = 5;
    const maxScore = total * pointsPerQ;
    let correctCount = 0;

    const wrongSet = new Set(state.examWrongIds);
    const items = [];
    const tierStats = {};
    const typeStats = {
      single: { label: "单选题", correct: 0, total: 0 },
      multiple: { label: "多选题", correct: 0, total: 0 },
      boolean: { label: "判断题", correct: 0, total: 0 }
    };

    EXAM_DATA.tiers.forEach((t) => {
      tierStats[t.id] = { id: t.id, name: t.name, passRate: t.passRate, correct: 0, total: 0 };
    });

    examSession.questions.forEach((q, idx) => {
      const userAns = examSession.answers[q.id];
      const ok = isAnswerCorrect(q, userAns);
      if (ok) {
        correctCount++;
        wrongSet.delete(q.id);
      } else {
        wrongSet.add(q.id);
      }

      if (tierStats[q.tier]) {
        tierStats[q.tier].total++;
        if (ok) tierStats[q.tier].correct++;
      }
      if (typeStats[q.type]) {
        typeStats[q.type].total++;
        if (ok) typeStats[q.type].correct++;
      }

      items.push({ index: idx + 1, q, userAns, isCorrect: ok });
    });

    const score = correctCount * pointsPerQ;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    const passed = pct >= examSession.passRate;

    // 同步错题本
    state.examWrongIds = Array.from(wrongSet);

    // 更新段位认证最高分（单段位考试或 100 题综合大考中，满额完成对应段位全部题目即可独立触发认证）
    const today = getLocalDateStr();
    Object.values(tierStats).forEach((ts) => {
      const expectedTierTotal = EXAM_DATA.questions.filter((q) => q.tier === ts.id).length;
      if (expectedTierTotal > 0 && ts.total === expectedTierTotal) {
        const tPct = Math.round((ts.correct / ts.total) * 100);
        const tMaxScore = expectedTierTotal * pointsPerQ;
        const tScore = ts.correct * pointsPerQ;
        const tPassed = tPct >= ts.passRate;
        const prev = state.examTierBest[ts.id];
        if (!prev || tPct > prev.bestPct || (tPassed && !prev.passed)) {
          state.examTierBest[ts.id] = {
            bestPct: prev ? Math.max(prev.bestPct, tPct) : tPct,
            bestScore: prev ? Math.max(prev.bestScore, tScore) : tScore,
            maxScore: tMaxScore,
            passed: Boolean((prev && prev.passed) || tPassed),
            date: today
          };
        }
      }
    });

    // 写入历史档案（最多保留 15 条）
    state.examHistory.unshift({
      id: uid("ex"),
      date: today,
      modeLabel: examSession.label,
      score,
      maxScore,
      pct,
      durationSec,
      passed
    });
    if (state.examHistory.length > 15) state.examHistory = state.examHistory.slice(0, 15);

    saveState();

    examLastResult = {
      mode: examSession.mode,
      tierId: examSession.tierId,
      label: examSession.label,
      passRate: examSession.passRate,
      pointsPerQ,
      score,
      maxScore,
      correctCount,
      total,
      pct,
      passed,
      durationSec,
      items,
      tierStats,
      typeStats
    };
    examSession = null;
    examReviewFilterMode = "all";

    renderNavPills();
    renderExamView();
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(passed ? `阅卷完成：${score}/${maxScore} 分，恭喜通过认证！` : `阅卷完成：${score}/${maxScore} 分，错题已记入错题本`);
  }

  function renderExamResult() {
    if (!examLastResult) return;
    const r = examLastResult;
    const wrongCount = r.total - r.correctCount;

    const hero = document.getElementById("exam-result-hero");
    hero.className = `card exam-result-hero${r.passed ? "" : " is-fail"}`;
    hero.innerHTML = "";

    let headline = "";
    let desc = "";
    if (r.mode === "tier") {
      const tier = getTierMeta(r.tierId);
      headline = r.passed
        ? `恭喜达成【${tier.name}】段位认证！`
        : `【${tier.name}】尚差一点火候（通关线 ${r.passRate}%）`;
      desc = r.passed
        ? `你在本次 ${r.label} 中答对 ${r.correctCount}/${r.total} 题，用时 ${formatDuration(r.durationSec)}。徽章已点亮！`
        : `你在本次考试答对 ${r.correctCount}/${r.total} 题，用时 ${formatDuration(r.durationSec)}。建议重点研读下方 ${wrongCount} 道错题解析后再战。`;
    } else if (r.mode === "full") {
      const topTier = getHighestCertifiedTier();
      headline = r.passed
        ? `${r.total} 题宗师大考通关 · 综合正确率 ${r.pct}%`
        : `${r.total} 题综合大考完成 · 综合正确率 ${r.pct}%`;
      desc = `答对 ${r.correctCount} / ${r.total} 题，用时 ${formatDuration(r.durationSec)}。各段位达标成绩已自动同步至段位勋章（当前最高认证：${topTier ? topTier.name : "未定级"}）。`;
    } else {
      headline = wrongCount === 0 ? "本轮错题全部清零！" : `错题专项复盘完成（消灭 ${r.correctCount} 题）`;
      desc = `本次共重刷 ${r.total} 道错题，答对 ${r.correctCount} 题已自动移出错题本，剩余 ${wrongCount} 题保留巩固。`;
    }

    const actions = [
      el("button", {
        type: "button",
        className: "btn-primary btn-sm",
        textContent: "返回考试大厅",
        onClick: () => {
          examLastResult = null;
          renderExamView();
        }
      }),
      el("button", {
        type: "button",
        className: "btn-outline btn-sm",
        textContent: "再考一次",
        onClick: () => startExam(r.mode, r.tierId)
      })
    ];

    if (state.examWrongIds.length > 0) {
      actions.push(
        el("button", {
          type: "button",
          className: "btn-ghost btn-sm",
          textContent: `重刷错题本 (${state.examWrongIds.length} 题)`,
          onClick: () => startExam("wrong", null)
        })
      );
    }

    hero.appendChild(
      el("div", { style: "flex:1;min-width:260px;" }, [
        el("span", { className: r.passed ? "tag-sage" : "tag-burgundy", textContent: r.passed ? "✓ CERTIFICATION PASSED" : "KEEP PRACTICING" }),
        el("h2", { className: "view-title", style: "font-size:23px;margin:8px 0 6px;", textContent: headline }),
        el("p", { className: "card-sub", style: "margin:0;", textContent: desc }),
        el("div", { className: "exam-result-actions" }, actions)
      ])
    );

    hero.appendChild(
      el("div", { className: "exam-score-circle" }, [
        el("div", { className: "exam-score-big", textContent: `${r.pct}%` }),
        el("div", { className: "exam-score-sub", textContent: `${r.score} / ${r.maxScore} 分 · ${formatDuration(r.durationSec)}` })
      ])
    );

    // 诊断拆解条
    const bdTitle = document.getElementById("exam-breakdown-title");
    const bdBox = document.getElementById("exam-breakdown-bars");
    bdBox.innerHTML = "";

    const rows = r.mode === "tier"
      ? Object.values(r.typeStats).filter((x) => x.total > 0).map((x) => ({
          label: x.label,
          correct: x.correct,
          total: x.total
        }))
      : Object.values(r.tierStats).filter((x) => x.total > 0).map((x) => ({
          label: x.name,
          correct: x.correct,
          total: x.total
        }));

    bdTitle.textContent = r.mode === "tier" ? "三大题型正确率诊断" : "五段位分项得分诊断";
    rows.forEach((row) => {
      const p = Math.round((row.correct / row.total) * 100);
      const prog = el("progress", { className: "brand-progress", max: row.total, value: row.correct });
      bdBox.appendChild(
        el("div", { className: "breakdown-item" }, [
          el("div", { className: "breakdown-top" }, [
            el("strong", { textContent: row.label }),
            el("span", { className: "kpi-delta", textContent: `${row.correct}/${row.total} (${p}%)` })
          ]),
          prog
        ])
      );
    });

    // 筛选按钮同步
    document.querySelectorAll("#exam-review-filter .chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.mode === examReviewFilterMode);
      if (c.dataset.mode === "wrong") c.textContent = `只看错题 (${wrongCount})`;
      else c.textContent = `全部解析 (${r.total})`;
    });

    renderExamReviewList();
  }

  function renderExamReviewList() {
    if (!examLastResult) return;
    const listBox = document.getElementById("exam-review-list");
    listBox.innerHTML = "";

    const items = examReviewFilterMode === "wrong"
      ? examLastResult.items.filter((it) => !it.isCorrect)
      : examLastResult.items;

    if (items.length === 0) {
      listBox.appendChild(el("div", { className: "empty-state", textContent: "本次考试零失误，全部作答正确！" }));
      return;
    }

    items.forEach(({ index, q, userAns, isCorrect }) => {
      const tierMeta = getTierMeta(q.tier);
      listBox.appendChild(
        el("article", { className: `review-card${isCorrect ? "" : " is-wrong"}` }, [
          el("div", { className: "exam-q-header" }, [
            el("div", { className: "exam-q-badges" }, [
              el("span", { className: "exam-q-num", textContent: `第 ${index} 题` }),
              el("span", { className: "tag-neutral", textContent: `${tierMeta.name} · ${formatQuestionType(q.type)}` }),
              el("span", { className: "tag-gold", textContent: q.dim })
            ]),
            el("span", {
              className: isCorrect ? "tag-sage" : "tag-burgundy",
              textContent: isCorrect ? `✓ 回答正确 (+${examLastResult.pointsPerQ || 5})` : "✕ 回答有误"
            })
          ]),
          el("p", { className: "exam-q-stem", style: "margin-bottom:8px;", textContent: q.stem }),
          el("div", { className: "review-answer-row" }, [
            el("span", { className: isCorrect ? "tag-sage" : "tag-burgundy", textContent: `你的作答：${formatAnswerDisplay(q, userAns)}` }),
            el("span", { className: "tag-neutral", textContent: `标准答案：${formatAnswerDisplay(q, q.answer)}` })
          ]),
          el("p", { className: "review-explain", textContent: `解析：${q.explanation}` })
        ])
      );
    });
  }

  // --------------------------------------------------------------------------
  // 渲染：8. 跨国纯线上专属工具（默认：中国 Asia/Shanghai ⇄ 叙利亚 Asia/Damascus）
  // --------------------------------------------------------------------------

  function getTzMeta(tzId) {
    const list = CB_DATA ? CB_DATA.timezones : [];
    return list.find((t) => t.id === tzId) || { id: tzId, label: tzId, short: tzId.split("/").pop() };
  }

  function getPartsInTz(dateObj, tzId) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tzId,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(dateObj);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour: Number(map.hour),
      minute: Number(map.minute),
      second: Number(map.second),
      hhmm: `${map.hour}:${map.minute}`,
      hhmmss: `${map.hour}:${map.minute}:${map.second}`
    };
  }

  function getTzOffsetHours(dateObj, tzId) {
    const p = getPartsInTz(dateObj, tzId);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return Math.round((asUtc - dateObj.getTime()) / 60000) / 60;
  }

  function classifyCrossBorderWindow(hostHour, partnerHour) {
    if (partnerHour < 7 || partnerHour >= 23) {
      return {
        cls: "is-sleep-win",
        badgeCls: "tag-neutral",
        label: "对方睡眠静音期",
        tip: "对方当地正值深夜/凌晨，建议发异步早安语音留言，请勿直接拨打语音。"
      };
    }
    if (hostHour >= 19 && hostHour <= 23 && partnerHour >= 13 && partnerHour <= 22) {
      return {
        cls: "is-gold-win",
        badgeCls: "tag-sage",
        label: "● 黄金深度连麦窗",
        tip: "双方清醒且无需熬夜的最佳重合时段！适合 1v1 同步看片、语音深聊与升温定调。"
      };
    }
    if (hostHour >= 12 && hostHour <= 15 && partnerHour >= 7 && partnerHour <= 11) {
      return {
        cls: "is-morning-win",
        badgeCls: "tag-gold",
        label: "● 午间/早安轻量窗",
        tip: "你午休、对方刚起床吃早饭，最适合发 20 秒低沉早安语音信箱或交换窗外光影照。"
      };
    }
    if (hostHour < 7) {
      return {
        cls: "is-sleep-win",
        badgeCls: "tag-neutral",
        label: "我方睡眠休整期",
        tip: "你这边正值凌晨，主导者切忌长期熬夜透支电量，安心休息后再稳态联系。"
      };
    }
    return {
      cls: "",
      badgeCls: "tag-gold",
      label: "自由异步互动窗",
      tip: "对方白天清醒活跃，适合穿插简短笃定文字、音乐盲盒或预约晚间专属连麦。"
    };
  }

  // 使用现代 Temporal.ZonedDateTime（并保留离线 Intl 降级）将我方日期时间精准换算到对方时区
  function convertHostScheduleToPartner(dateStr, timeStr, hostTz, partnerTz) {
    if (!dateStr || !timeStr) return null;
    if (typeof window.Temporal !== "undefined" && window.Temporal.ZonedDateTime) {
      const isoZoned = `${dateStr}T${timeStr}[${hostTz}]`;
      let hasDstConflict = false;
      try {
        window.Temporal.ZonedDateTime.from(isoZoned, { disambiguation: "reject" });
      } catch (e) {
        if (e instanceof RangeError) hasDstConflict = true;
      }
      const hostZdt = window.Temporal.ZonedDateTime.from(isoZoned, { disambiguation: "compatible" });
      const partnerZdt = hostZdt.withTimeZone(partnerTz);
      return {
        hasDstConflict,
        hostZh: hostZdt.toLocaleString("zh-CN", { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }),
        partnerZh: partnerZdt.toLocaleString("zh-CN", { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }),
        hostEn: hostZdt.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
        partnerEn: partnerZdt.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
        hostHour: hostZdt.hour,
        partnerHour: partnerZdt.hour
      };
    }

    // 离线 / Safari 降级方案：通过 IANA Intl 偏移计算精准换算
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = timeStr.split(":").map(Number);
    const approxUtc = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
    const hostOffH = getTzOffsetHours(approxUtc, hostTz);
    const exactDate = new Date(approxUtc.getTime() - hostOffH * 3600000);
    const fmtZh = (tz) => new Intl.DateTimeFormat("zh-CN", { timeZone: tz, month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(exactDate);
    const fmtEn = (tz) => new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(exactDate);
    return {
      hasDstConflict: false,
      hostZh: fmtZh(hostTz),
      partnerZh: fmtZh(partnerTz),
      hostEn: fmtEn(hostTz),
      partnerEn: fmtEn(partnerTz),
      hostHour: getPartsInTz(exactDate, hostTz).hour,
      partnerHour: getPartsInTz(exactDate, partnerTz).hour
    };
  }

  function updateLiveDualClocks() {
    if (!CB_DATA) return;
    const now = new Date();
    const hostTz = state.hostTz || CB_DATA.defaultHostTz;
    const partnerTz = state.partnerTz || CB_DATA.defaultPartnerTz;
    const hostMeta = getTzMeta(hostTz);
    const partnerMeta = getTzMeta(partnerTz);

    const hp = getPartsInTz(now, hostTz);
    const pp = getPartsInTz(now, partnerTz);
    const diff = getTzOffsetHours(now, partnerTz) - getTzOffsetHours(now, hostTz);
    const diffStr = diff === 0 ? "无时差" : `时差 ${diff > 0 ? "+" : ""}${diff}h`;
    const win = classifyCrossBorderWindow(hp.hour, pp.hour);

    // 1. 侧边栏与手机顶部栏常驻对方实时角标
    const shortClockStr = `${partnerMeta.short.slice(0, 1)} ${pp.hhmm}`;
    const navPill = document.getElementById("nav-cb-pill");
    if (navPill) navPill.textContent = shortClockStr;
    const mobileCbTime = document.getElementById("mobile-cb-time");
    if (mobileCbTime) mobileCbTime.textContent = shortClockStr;

    // 2. 总览页紧凑双时钟状态条
    const setTxt = (id, t) => { const n = document.getElementById(id); if (n) n.textContent = t; };
    setTxt("ov-host-loc", hostMeta.short);
    setTxt("ov-host-time", hp.hhmm);
    setTxt("ov-tz-diff", diffStr);
    setTxt("ov-partner-loc", partnerMeta.short);
    setTxt("ov-partner-time", pp.hhmm);
    const ovBadge = document.getElementById("ov-window-badge");
    if (ovBadge) {
      ovBadge.className = win.badgeCls;
      ovBadge.textContent = win.label;
    }
    setTxt("ov-window-tip", win.tip);

    // 3. 跨国工具页大时钟与状态
    setTxt("cb-host-big-time", hp.hhmmss);
    setTxt("cb-partner-big-time", pp.hhmmss);
    const dateFmt = (tz) => new Intl.DateTimeFormat("zh-CN", { timeZone: tz, year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(now);
    setTxt("cb-host-date-text", dateFmt(hostTz));
    setTxt("cb-partner-date-text", `${dateFmt(partnerTz)} · ${diffStr}`);
    setTxt("cb-current-advice", `此刻判定【${win.label}】：${win.tip}`);

    const livePill = document.getElementById("cb-live-status-pill");
    if (livePill) {
      livePill.className = win.badgeCls;
      livePill.textContent = `${hostMeta.short} ${hp.hhmm} ⇄ ${partnerMeta.short} ${pp.hhmm} · ${win.label}`;
    }

    // 每小时或切换时区时重绘 24 小时对齐时间轴
    const hourKey = `${hostTz}|${partnerTz}|${hp.hour}`;
    if (hourKey !== cbLastTimelineHourKey) {
      cbLastTimelineHourKey = hourKey;
      renderCrossBorderTimeline(now, hostTz, partnerTz, hp.hour);
    }
  }

  function renderCrossBorderTimeline(nowDate, hostTz, partnerTz, currentHostHour) {
    const grid = document.getElementById("cb-timeline-grid");
    if (!grid) return;
    const hostMeta = getTzMeta(hostTz);
    const partnerMeta = getTzMeta(partnerTz);
    const diffHours = Math.round(getTzOffsetHours(nowDate, partnerTz) - getTzOffsetHours(nowDate, hostTz));

    grid.innerHTML = "";
    for (let h = 0; h < 24; h++) {
      const pH = ((h + diffHours) % 24 + 24) % 24;
      const win = classifyCrossBorderWindow(h, pH);
      const isNow = h === currentHostHour;
      const cls = ["tl-slot", win.cls, isNow ? "is-now" : ""].filter(Boolean).join(" ");
      grid.appendChild(
        el("div", {
          className: cls,
          title: `${hostMeta.short} ${String(h).padStart(2, "0")}:00 = ${partnerMeta.short} ${String(pH).padStart(2, "0")}:00（${win.label}）`
        }, [
          el("span", { className: "tl-host", textContent: `${String(h).padStart(2, "0")}:00` }),
          el("span", { className: "tl-partner", textContent: `${partnerMeta.short.slice(0, 1)} ${String(pH).padStart(2, "0")}:00` })
        ])
      );
    }
  }

  function renderSchedulerOutput() {
    const out = document.getElementById("cb-sched-output");
    if (!out || !CB_DATA) return;
    const dateVal = document.getElementById("cb-sched-date")?.value;
    const timeVal = document.getElementById("cb-sched-time")?.value;
    const topicVal = (document.getElementById("cb-sched-topic")?.value || "语音慢聊").trim();
    const hostTz = state.hostTz || CB_DATA.defaultHostTz;
    const partnerTz = state.partnerTz || CB_DATA.defaultPartnerTz;
    const hostMeta = getTzMeta(hostTz);
    const partnerMeta = getTzMeta(partnerTz);

    const res = convertHostScheduleToPartner(dateVal, timeVal, hostTz, partnerTz);
    out.innerHTML = "";
    if (!res) {
      out.appendChild(el("p", { className: "card-sub", textContent: "请选择我方日期与时间以自动换算。" }));
      return;
    }

    const win = classifyCrossBorderWindow(res.hostHour, res.partnerHour);
    const zhLine = `约个专属时间吧：${partnerMeta.short}时间 ${res.partnerZh}（我这边 ${res.hostZh}），一起「${topicVal}」。安排我都提前备好，你舒服上线就行。`;
    const enLine = `Let's set a private time for us: ${res.partnerEn} your time (${res.hostEn} mine) for "${topicVal}". I'll have everything ready—just show up and unwind.`;

    out.appendChild(
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;" }, [
        el("strong", { textContent: `${hostMeta.short} ${res.hostZh}  ⇄  ${partnerMeta.short} ${res.partnerZh}` }),
        el("span", { className: win.badgeCls, textContent: win.label })
      ])
    );

    if (res.hasDstConflict) {
      out.appendChild(el("p", { className: "pin-error", style: "text-align:left;", textContent: "提示：所选时段恰好处于夏令时切换跳变/重叠边界，系统已自动按兼容规则解析。" }));
    }

    out.appendChild(
      el("div", { className: "cb-sched-lines" }, [
        el("div", { className: "lesson-box box-action" }, [
          el("h3", { textContent: "中文双时区确认文案" }),
          el("p", { textContent: zhLine }),
          el("div", { className: "lesson-action-btn-row" }, [
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(zhLine, "已复制中文预约文案") })
          ])
        ]),
        el("div", { className: "lesson-box" }, [
          el("h3", { textContent: "English Time-Zone Invite" }),
          el("p", { textContent: enLine }),
          el("div", { className: "lesson-action-btn-row" }, [
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "Copy English", onClick: () => copyPlainText(enLine, "已复制英文预约文案") })
          ])
        ])
      ])
    );
  }

  function getQCardLevelClass(level) {
    if (level === "灵魂深度" || level === "中叙跨国与未来") return "tag-burgundy";
    if (level === "微妙心动") return "tag-gold";
    return "tag-sage";
  }

  function renderCrossBorderDatesAndCards() {
    if (!CB_DATA) return;

    const allQCards = CB_DATA.questionCards || [];
    const totalQ = allQCards.length;
    const discussedCount = allQCards.filter((q) => Boolean(state.discussedQCards[q.id])).length;

    // 同步对话卡顶部计数与筛选 chip 数量
    const discPill = document.getElementById("cb-qcard-discussed-pill");
    if (discPill) discPill.textContent = `已聊过 ${discussedCount} / ${totalQ}`;

    document.querySelectorAll("#cb-qcard-filter .chip").forEach((chip) => {
      const lv = chip.dataset.qlevel;
      if (lv === "all") {
        chip.textContent = `全部 (${totalQ})`;
      } else {
        const cnt = allQCards.filter((q) => q.level === lv).length;
        chip.textContent = `${lv} (${cnt})`;
      }
    });

    // 1. 深度对话抽卡展示
    const qDisplay = document.getElementById("cb-qcard-display");
    if (qDisplay) {
      const pool = cbQLevelFilter === "all"
        ? allQCards
        : allQCards.filter((q) => q.level === cbQLevelFilter);
      const card = pool.find((q) => q.id === cbCurrentQCardId) || pool[0];
      if (card) {
        cbCurrentQCardId = card.id;
        const cardIdx = allQCards.findIndex((q) => q.id === card.id) + 1;
        const isDiscussed = Boolean(state.discussedQCards[card.id]);
        qDisplay.innerHTML = "";
        qDisplay.appendChild(
          el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" }, [
            el("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap;" }, [
              el("span", { className: "tag-neutral", textContent: `#${String(cardIdx).padStart(3, "0")}` }),
              el("span", { className: getQCardLevelClass(card.level), textContent: `深度档位 · ${card.level}` }),
              isDiscussed ? el("span", { className: "tag-sage", textContent: "✓ 已聊过" }) : null
            ]),
            el("span", { className: "tag-neutral", textContent: "低网速文字 / 语音皆宜" })
          ])
        );
        qDisplay.appendChild(el("p", { className: "cb-qcard-zh", textContent: card.zh }));
        qDisplay.appendChild(el("p", { className: "cb-qcard-en", textContent: card.en }));
        qDisplay.appendChild(
          el("div", { className: "cb-qcard-actions" }, [
            createSpeakBtn(card.en, "🔊 朗读英文", "btn-outline btn-sm"),
            el("button", { type: "button", className: "btn-outline btn-sm", textContent: "复制中文问题", onClick: () => copyPlainText(card.zh, "已复制中文深度问题") }),
            el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy English", onClick: () => copyPlainText(card.en, "已复制英文深度问题") }),
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制双语", onClick: () => copyPlainText(`${card.zh}\n${card.en}`, "已复制中英双语问题") }),
            el("button", {
              type: "button",
              className: `btn-outline btn-sm preset-toggle-btn${isDiscussed ? " is-added" : ""}`,
              textContent: isDiscussed ? "✓ 已聊过（取消）" : "☆ 标为已聊过",
              onClick: () => {
                state.discussedQCards[card.id] = !isDiscussed;
                saveState();
                renderCrossBorderDatesAndCards();
                showToast(state.discussedQCards[card.id] ? "已记入“已聊过”，下次抽卡会优先抽新题" : "已取消“已聊过”标记");
              }
            })
          ])
        );
      }
    }

    // 1b. 可折叠：全部 100 题检索浏览列表
    const toggleListBtn = document.getElementById("cb-toggle-all-qcards-btn");
    const listWrap = document.getElementById("cb-qcard-list-wrap");
    if (toggleListBtn) {
      toggleListBtn.setAttribute("aria-expanded", String(cbShowAllQCards));
      toggleListBtn.textContent = cbShowAllQCards ? "收起全部列表" : `浏览全部 ${totalQ} 题`;
    }
    if (listWrap) {
      listWrap.hidden = !cbShowAllQCards;
      if (cbShowAllQCards) {
        const allListBox = document.getElementById("cb-qcard-all-list");
        if (allListBox) {
          const kw = cbQListSearch.trim().toLowerCase();
          const filteredQ = allQCards.filter((q) => {
            if (cbQLevelFilter !== "all" && q.level !== cbQLevelFilter) return false;
            const d = Boolean(state.discussedQCards[q.id]);
            if (cbQListState === "discussed" && !d) return false;
            if (cbQListState === "undiscussed" && d) return false;
            if (kw && !`${q.zh} ${q.en} ${q.level}`.toLowerCase().includes(kw)) return false;
            return true;
          });

          allListBox.innerHTML = "";
          if (filteredQ.length === 0) {
            allListBox.appendChild(el("div", { className: "empty-state", textContent: "当前筛选条件下暂无匹配问题卡，试试清空搜索词或切换分类。" }));
          } else {
            filteredQ.forEach((q) => {
              const num = allQCards.findIndex((item) => item.id === q.id) + 1;
              const isDisc = Boolean(state.discussedQCards[q.id]);
              const isCur = q.id === cbCurrentQCardId;
              allListBox.appendChild(
                el("div", { className: `cb-qrow${isDisc ? " is-discussed" : ""}${isCur ? " is-current" : ""}` }, [
                  el("div", { className: "cb-qrow-main" }, [
                    el("div", { className: "cb-qrow-meta" }, [
                      el("span", { className: "cb-qrow-num", textContent: `#${String(num).padStart(3, "0")}` }),
                      el("span", { className: getQCardLevelClass(q.level), textContent: q.level }),
                      isDisc ? el("span", { className: "tag-sage", textContent: "✓ 已聊过" }) : null
                    ]),
                    el("p", { className: "cb-qrow-zh", textContent: q.zh }),
                    el("p", { className: "cb-qrow-en", textContent: q.en })
                  ]),
                  el("div", { className: "cb-qrow-actions" }, [
                    createSpeakBtn(q.en, "🔊"),
                    el("button", {
                      type: "button",
                      className: "btn-ghost btn-sm",
                      textContent: "放上抽卡台",
                      onClick: () => {
                        cbCurrentQCardId = q.id;
                        renderCrossBorderDatesAndCards();
                        document.getElementById("cb-qcard-display")?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                    }),
                    el("button", {
                      type: "button",
                      className: "btn-ghost btn-sm",
                      textContent: "复制双语",
                      onClick: () => copyPlainText(`${q.zh}\n${q.en}`, `已复制第 #${String(num).padStart(3, "0")} 题双语内容`)
                    }),
                    el("button", {
                      type: "button",
                      className: `btn-outline btn-sm preset-toggle-btn${isDisc ? " is-added" : ""}`,
                      textContent: isDisc ? "✓ 已聊" : "☆ 标已聊",
                      onClick: () => {
                        state.discussedQCards[q.id] = !isDisc;
                        saveState();
                        renderCrossBorderDatesAndCards();
                      }
                    })
                  ])
                ])
              );
            });
          }
        }
      }
    }

    // 2. 30 套线上约会策展库
    const allDates = CB_DATA.onlineDates || [];
    const doneDatesCount = allDates.filter((d) => Boolean(state.completedDates[d.id])).length;
    const datesDonePill = document.getElementById("cb-dates-done-pill");
    if (datesDonePill) datesDonePill.textContent = `已体验 ${doneDatesCount} / ${allDates.length}`;

    document.querySelectorAll("#cb-date-filter .chip").forEach((chip) => {
      const m = chip.dataset.dmood;
      if (m === "all") {
        chip.textContent = `全部方案 (${allDates.length})`;
      } else if (m === "lowBandwidth") {
        const cnt = allDates.filter((d) => Boolean(d.lowBandwidth)).length;
        chip.textContent = `低网速友好 (${cnt})`;
      } else {
        const cnt = allDates.filter((d) => d.mood === m).length;
        chip.textContent = `${m} (${cnt})`;
      }
    });

    const dGrid = document.getElementById("cb-dates-grid");
    if (dGrid) {
      document.getElementById("cb-lang-zh")?.classList.toggle("is-active", cbDateLang === "zh");
      document.getElementById("cb-lang-en")?.classList.toggle("is-active", cbDateLang === "en");

      const list = allDates.filter((d) => {
        if (cbDateMoodFilter === "all") return true;
        if (cbDateMoodFilter === "lowBandwidth") return Boolean(d.lowBandwidth);
        return d.mood === cbDateMoodFilter;
      });

      dGrid.innerHTML = "";
      list.forEach((d) => {
        const inviteText = cbDateLang === "en" ? d.enInvite : d.zhInvite;
        const isPicked = d.id === cbPickedDateId;
        const isDone = Boolean(state.completedDates[d.id]);
        dGrid.appendChild(
          el("article", { className: `cb-date-card${isPicked ? " is-picked" : ""}${isDone ? " is-done" : ""}`, id: `cb-date-${d.id}` }, [
            el("div", { className: "cb-date-head" }, [
              el("h3", { className: "cb-date-title", textContent: d.title }),
              el("div", { className: "cb-date-head-actions" }, [
                el("button", {
                  type: "button",
                  className: `btn-outline btn-sm preset-toggle-btn${isDone ? " is-added" : ""}`,
                  textContent: isDone ? "✓ 已体验" : "☆ 打卡",
                  onClick: () => {
                    state.completedDates[d.id] = !isDone;
                    saveState();
                    renderCrossBorderDatesAndCards();
                    showToast(state.completedDates[d.id] ? `已打卡体验「${d.title}」` : `已取消「${d.title}」打卡`);
                  }
                }),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm preset-toggle-btn",
                  textContent: cbDateLang === "en" ? "Copy EN" : "复制邀约",
                  onClick: () => copyPlainText(inviteText, `已复制「${d.title}」邀约文案`)
                }),
                d.inviteEn ? createSpeakBtn(d.inviteEn, "🔊") : null
              ])
            ]),
            el("div", { className: "preset-card-badges" }, [
              el("span", { className: d.mood === "低网速友好" ? "tag-sage" : "tag-gold", textContent: d.mood }),
              el("span", { className: "tag-neutral", textContent: d.duration }),
              d.lowBandwidth && d.mood !== "低网速友好" ? el("span", { className: "tag-sage", textContent: "低网速友好" }) : null
            ]),
            el("p", { className: "preset-card-detail", textContent: d.desc }),
            el("p", { className: "trans-script-quote", textContent: inviteText })
          ])
        );
      });
    }
  }

  function renderVoicePracticeScript() {
    if (!CB_DATA) return;
    const box = document.getElementById("vs-script-box");
    if (!box) return;
    document.getElementById("vs-lang-zh")?.classList.toggle("is-active", cbVoiceLang === "zh");
    document.getElementById("vs-lang-en")?.classList.toggle("is-active", cbVoiceLang === "en");

    const total = CB_DATA.voiceScripts.length;
    const curIdx = cbVoiceScriptIdx % total;
    const sc = CB_DATA.voiceScripts[curIdx];
    box.innerHTML = "";
    box.appendChild(
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" }, [
        el("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap;" }, [
          el("span", { className: "tag-gold", textContent: sc.tag }),
          el("span", { className: "tag-neutral", textContent: `第 ${curIdx + 1} / ${total} 句` })
        ]),
        el("span", { className: "field-hint", textContent: `声线提示：${sc.cue}` })
      ])
    );
    box.appendChild(el("p", { className: "vs-script-text", textContent: cbVoiceLang === "en" ? sc.en : sc.zh }));
    if (sc.en) {
      box.appendChild(
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;" }, [
          createSpeakBtn(sc.en, "🔊 听英文声线示范", "btn-outline btn-sm"),
          el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(sc.en, "已复制本句英文示范") })
        ])
      );
    }
  }

  // 4-2-6 情绪急刹稳态呼吸机
  function stopBreather() {
    if (breatherTimer) {
      clearInterval(breatherTimer);
      breatherTimer = null;
    }
    const orb = document.getElementById("breather-orb");
    if (orb) orb.className = "breather-orb";
    const ph = document.getElementById("breather-phase");
    const cnt = document.getElementById("breather-count");
    const rt = document.getElementById("breather-round-text");
    const startBtn = document.getElementById("breather-start-btn");
    const stopBtn = document.getElementById("breather-stop-btn");
    if (ph) ph.textContent = "准备就绪";
    if (cnt) cnt.textContent = "4-2-6";
    if (rt) rt.textContent = "吸气 4 秒 → 屏息 2 秒 → 慢呼 6 秒（3 轮共 36 秒）";
    if (startBtn) startBtn.hidden = false;
    if (stopBtn) stopBtn.hidden = true;
  }

  function startBreather() {
    stopBreather();
    const steps = [
      { phase: "鼻腔慢吸气", cls: "is-inhale", sec: 4 },
      { phase: "平稳屏息", cls: "is-hold", sec: 2 },
      { phase: "缓缓深呼气", cls: "is-exhale", sec: 6 }
    ];
    let round = 1;
    const maxRounds = 3;
    let stepIdx = 0;
    let left = steps[0].sec;

    const orb = document.getElementById("breather-orb");
    const ph = document.getElementById("breather-phase");
    const cnt = document.getElementById("breather-count");
    const rt = document.getElementById("breather-round-text");
    document.getElementById("breather-start-btn").hidden = true;
    document.getElementById("breather-stop-btn").hidden = false;

    function paint() {
      const st = steps[stepIdx];
      orb.className = `breather-orb ${st.cls}`;
      ph.textContent = st.phase;
      cnt.textContent = `${left}s`;
      rt.textContent = `第 ${round} / ${maxRounds} 轮 · 放缓心率，松开肩膀与下颌`;
    }
    paint();

    breatherTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        stepIdx++;
        if (stepIdx >= steps.length) {
          stepIdx = 0;
          round++;
          if (round > maxRounds) {
            stopBreather();
            showToast("3 轮 4-2-6 稳态呼吸完成，现在可以沉稳笃定地回复了");
            return;
          }
        }
        left = steps[stepIdx].sec;
      }
      paint();
    }, 1000);
  }

  // 纯离线本地麦克风试录与销毁（零上传）
  function cleanupVoiceRecordingStream() {
    if (recTimerInterval) { clearInterval(recTimerInterval); recTimerInterval = null; }
    if (recAnimFrame) { cancelAnimationFrame(recAnimFrame); recAnimFrame = null; }
    if (recStream) {
      recStream.getTracks().forEach((tr) => tr.stop());
      recStream = null;
    }
    if (recAudioCtx) {
      try { recAudioCtx.close(); } catch (e) {}
      recAudioCtx = null;
    }
    const meterWrap = document.getElementById("voice-meter-wrap");
    if (meterWrap) meterWrap.hidden = true;
    const fill = document.getElementById("voice-meter-fill");
    if (fill) fill.style.width = "0%";
  }

  function destroyLocalAudioBlob() {
    if (recBlobUrl) {
      URL.revokeObjectURL(recBlobUrl);
      recBlobUrl = null;
    }
    const player = document.getElementById("voice-audio-player");
    if (player) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
    const wrap = document.getElementById("voice-playback-wrap");
    if (wrap) wrap.hidden = true;
    const clearBtn = document.getElementById("voice-clear-btn");
    if (clearBtn) clearBtn.hidden = true;
    const timer = document.getElementById("voice-rec-timer");
    if (timer) timer.textContent = "00:00";
  }

  async function toggleLocalVoiceRecord() {
    const recBtn = document.getElementById("voice-rec-btn");
    const errEl = document.getElementById("voice-rec-error");
    errEl.hidden = true;

    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === "undefined") {
      errEl.textContent = "当前浏览器不支持本地麦克风录音（若直接双击 file:// 打开受限，可通过本地 http://127.0.0.1:4173 访问使用录音回听）。";
      errEl.hidden = false;
      return;
    }

    try {
      destroyLocalAudioBlob();
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      mediaRecorder = new MediaRecorder(recStream);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        cleanupVoiceRecordingStream();
        recBtn.textContent = "🎙 开始试录（最多 30 秒）";
        if (recChunks.length > 0) {
          const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          recBlobUrl = URL.createObjectURL(blob);
          const player = document.getElementById("voice-audio-player");
          player.src = recBlobUrl;
          document.getElementById("voice-playback-wrap").hidden = false;
          document.getElementById("voice-clear-btn").hidden = false;
          showToast("试录完成！可立即回听声线节奏（纯本地内存，不上传）");
        }
        mediaRecorder = null;
      };

      // 实时音量条
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        recAudioCtx = new AudioCtx();
        const src = recAudioCtx.createMediaStreamSource(recStream);
        const analyser = recAudioCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        document.getElementById("voice-meter-wrap").hidden = false;
        const fill = document.getElementById("voice-meter-fill");
        const tickMeter = () => {
          if (!recAudioCtx) return;
          analyser.getByteFrequencyData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i];
          const pct = Math.min(100, Math.round((sum / buf.length) * 1.8));
          fill.style.width = `${pct}%`;
          recAnimFrame = requestAnimationFrame(tickMeter);
        };
        tickMeter();
      }

      mediaRecorder.start();
      recBtn.textContent = "■ 停止试录并回听";
      let sec = 0;
      document.getElementById("voice-rec-timer").textContent = "00:00";
      recTimerInterval = setInterval(() => {
        sec++;
        document.getElementById("voice-rec-timer").textContent = formatDuration(sec);
        if (sec >= 30 && mediaRecorder && mediaRecorder.state === "recording") {
          mediaRecorder.stop();
        }
      }, 1000);
    } catch (err) {
      cleanupVoiceRecordingStream();
      errEl.textContent = "无法启动麦克风：请检查浏览器麦克风权限或是否连接了音频输入设备。";
      errEl.hidden = false;
    }
  }

  // --------------------------------------------------------------------------
  // 渲染：8b. 调戏撩拨与主导者轻 S 气场语录库（100 句中英双语）
  // --------------------------------------------------------------------------

  function getSpicyCatMeta(catId) {
    const list = SPICY_DATA ? SPICY_DATA.categories : [];
    return list.find((c) => c.id === catId) || { id: catId, name: catId, en: "" };
  }

  function getSpicyCatTagCls(catId) {
    if (catId === "edgy") return "tag-burgundy";
    if (catId === "firm" || catId === "brat") return "tag-gold";
    return "tag-sage";
  }

  function formatSpiceLabel(spice) {
    if (spice === 3) return "🌶️🌶️🌶️ 微辣侵略";
    if (spice === 2) return "🌶️🌶️ 轻 S 压迫";
    return "🌶️ 微甜撩拨";
  }

  function getFilteredSpicyLines() {
    if (!SPICY_DATA) return [];
    const kw = spicySearchQuery.trim().toLowerCase();
    return SPICY_DATA.lines.filter((item) => {
      if (spicyCatFilter !== "all" && item.cat !== spicyCatFilter) return false;
      if (spicySpiceFilter === "fav") {
        if (!state.favoriteSpicyLines[item.id]) return false;
      } else if (spicySpiceFilter !== "all" && String(item.spice) !== spicySpiceFilter) {
        return false;
      }
      if (kw) {
        const catMeta = getSpicyCatMeta(item.cat);
        const hay = `${item.zh} ${item.en} ${item.cue} ${catMeta.name} ${catMeta.en}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function renderSpicyLines() {
    if (!SPICY_DATA) return;
    const allLines = SPICY_DATA.lines || [];
    const favCount = allLines.filter((l) => Boolean(state.favoriteSpicyLines[l.id])).length;

    const favPill = document.getElementById("spicy-fav-pill");
    if (favPill) favPill.textContent = `已收藏 ${favCount} 句`;

    // 同步风格分类 chip 数量
    document.querySelectorAll("#spicy-cat-filter .chip").forEach((chip) => {
      const cat = chip.dataset.scat;
      if (cat === "all") {
        chip.textContent = `全部风格 (${allLines.length})`;
      } else {
        const meta = getSpicyCatMeta(cat);
        const cnt = allLines.filter((l) => l.cat === cat).length;
        chip.textContent = `${meta.name} (${cnt})`;
      }
    });

    // 同步辣度与收藏 chip 数量
    const s1 = allLines.filter((l) => l.spice === 1).length;
    const s2 = allLines.filter((l) => l.spice === 2).length;
    const s3 = allLines.filter((l) => l.spice === 3).length;
    document.querySelectorAll("#spicy-spice-filter .chip").forEach((chip) => {
      const sp = chip.dataset.sspice;
      if (sp === "all") chip.textContent = `全部辣度 (${allLines.length})`;
      else if (sp === "1") chip.textContent = `🌶️ 微甜撩拨 (${s1})`;
      else if (sp === "2") chip.textContent = `🌶️🌶️ 轻 S 压迫 (${s2})`;
      else if (sp === "3") chip.textContent = `🌶️🌶️🌶️ 微辣侵略 (${s3})`;
      else if (sp === "fav") chip.textContent = `⭐ 我的收藏 (${favCount})`;
    });

    const filtered = getFilteredSpicyLines();

    const resPill = document.getElementById("spicy-result-pill");
    if (resPill) resPill.textContent = `当前 ${filtered.length} / ${allLines.length} 句`;

    // 1. 顶部抽句精选展示台
    const spotBox = document.getElementById("spicy-spotlight-display");
    if (spotBox) {
      const activePool = filtered.length ? filtered : allLines;
      const cur = activePool.find((l) => l.id === spicyCurrentId) || activePool[0];
      if (cur) {
        spicyCurrentId = cur.id;
        const idx = allLines.findIndex((l) => l.id === cur.id) + 1;
        const catMeta = getSpicyCatMeta(cur.cat);
        const isFav = Boolean(state.favoriteSpicyLines[cur.id]);
        spotBox.innerHTML = "";
        spotBox.appendChild(
          el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" }, [
            el("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap;" }, [
              el("span", { className: "tag-neutral", textContent: `#${String(idx).padStart(3, "0")}` }),
              el("span", { className: getSpicyCatTagCls(cur.cat), textContent: `${catMeta.name} · ${catMeta.en}` }),
              el("span", { className: cur.spice === 3 ? "tag-burgundy" : "tag-gold", textContent: formatSpiceLabel(cur.spice) })
            ]),
            cur.spice >= 2
              ? el("span", { className: "tag-burgundy", textContent: "需共识绿灯" })
              : el("span", { className: "tag-sage", textContent: "日常安全撩拨" })
          ])
        );
        spotBox.appendChild(el("p", { className: "cb-qcard-zh", textContent: cur.zh }));
        spotBox.appendChild(el("p", { className: "cb-qcard-en", textContent: cur.en }));
        spotBox.appendChild(el("p", { className: "spicy-line-cue", textContent: `声线 / 时机提示：${cur.cue}` }));
        spotBox.appendChild(
          el("div", { className: "cb-qcard-actions" }, [
            createSpeakBtn(cur.en, "🔊 朗读英文", "btn-outline btn-sm"),
            el("button", { type: "button", className: "btn-outline btn-sm", textContent: "复制中文", onClick: () => copyPlainText(cur.zh, "已复制中文语录") }),
            el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy English", onClick: () => copyPlainText(cur.en, "已复制英文语录") }),
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制双语", onClick: () => copyPlainText(`${cur.zh}\n${cur.en}`, "已复制中英双语语录") }),
            el("button", {
              type: "button",
              className: `btn-outline btn-sm preset-toggle-btn${isFav ? " is-added" : ""}`,
              textContent: isFav ? "★ 已收藏" : "☆ 收藏常用",
              onClick: () => {
                state.favoriteSpicyLines[cur.id] = !isFav;
                saveState();
                renderSpicyLines();
                showToast(state.favoriteSpicyLines[cur.id] ? "已收入「我的收藏」" : "已取消收藏");
              }
            })
          ])
        );
      }
    }

    // 2. 100 句语录卡片网格
    const grid = document.getElementById("spicy-lines-grid");
    if (!grid) return;
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: spicySpiceFilter === "fav"
            ? "还没有收藏的常用句，点击任意卡片右上角「☆ 收藏」即可快速沉淀你的专属语录。"
            : "当前筛选条件下暂无匹配语录，试试清空关键词或切换风格与辣度。"
        })
      );
      return;
    }

    filtered.forEach((item) => {
      const idx = allLines.findIndex((l) => l.id === item.id) + 1;
      const catMeta = getSpicyCatMeta(item.cat);
      const isFav = Boolean(state.favoriteSpicyLines[item.id]);
      const isCur = item.id === spicyCurrentId;

      grid.appendChild(
        el("article", {
          className: `spicy-line-card${isFav ? " is-fav" : ""}${isCur ? " is-current" : ""}`,
          id: `spicy-card-${item.id}`
        }, [
          el("div", { className: "spicy-line-head" }, [
            el("div", { className: "spicy-line-badges" }, [
              el("span", { className: "cb-qrow-num", textContent: `#${String(idx).padStart(3, "0")}` }),
              el("span", { className: getSpicyCatTagCls(item.cat), textContent: catMeta.name }),
              el("span", { className: item.spice === 3 ? "tag-burgundy" : "tag-neutral", textContent: formatSpiceLabel(item.spice) })
            ]),
            el("button", {
              type: "button",
              className: `btn-outline btn-sm preset-toggle-btn${isFav ? " is-added" : ""}`,
              textContent: isFav ? "★ 已藏" : "☆ 收藏",
              onClick: () => {
                state.favoriteSpicyLines[item.id] = !isFav;
                saveState();
                renderSpicyLines();
                showToast(state.favoriteSpicyLines[item.id] ? "已收藏该句语录" : "已取消收藏");
              }
            })
          ]),
          el("p", { className: "spicy-line-zh", textContent: item.zh }),
          el("p", { className: "spicy-line-en", textContent: item.en }),
          el("p", { className: "spicy-line-cue", textContent: item.cue }),
          el("div", { className: "spicy-line-actions" }, [
            createSpeakBtn(item.en, "🔊 朗读"),
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.zh, "已复制中文语录") }),
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制英文语录") }),
            el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制双语", onClick: () => copyPlainText(`${item.zh}\n${item.en}`, "已复制中英双语语录") }),
            el("button", {
              type: "button",
              className: "btn-ghost btn-sm",
              textContent: "放上抽句台",
              onClick: () => {
                spicyCurrentId = item.id;
                renderSpicyLines();
                document.getElementById("spicy-spotlight-display")?.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            })
          ])
        ])
      );
    });
  }

  function renderCrossBorderStudio() {
    if (!CB_DATA) return;

    // 填充时区下拉框（仅首次填充）
    const hostSel = document.getElementById("cb-host-tz-select");
    const partSel = document.getElementById("cb-partner-tz-select");
    if (hostSel && hostSel.options.length === 0) {
      CB_DATA.timezones.forEach((tz) => {
        hostSel.appendChild(el("option", { value: tz.id, textContent: tz.label }));
        partSel.appendChild(el("option", { value: tz.id, textContent: tz.label }));
      });
    }
    if (hostSel) hostSel.value = state.hostTz || CB_DATA.defaultHostTz;
    if (partSel) partSel.value = state.partnerTz || CB_DATA.defaultPartnerTz;

    // 初始化预约日期为今天
    const schedDate = document.getElementById("cb-sched-date");
    if (schedDate && !schedDate.value) schedDate.value = getLocalDateStr();

    // 填充中叙跨国锦囊（仅首次）
    const tipsGrid = document.getElementById("cb-syria-tips-grid");
    if (tipsGrid && tipsGrid.children.length === 0) {
      CB_DATA.syriaTips.forEach((t) => {
        tipsGrid.appendChild(
          el("div", { className: "lesson-box" }, [
            el("h3", { textContent: t.title }),
            el("p", { textContent: t.detail })
          ])
        );
      });
    }

    cbLastTimelineHourKey = "";
    updateLiveDualClocks();
    renderSchedulerOutput();
    const activeCbTab = document.querySelector('#view-crossborder .tablist > [role="tab"][aria-selected="true"]');
    if (activeCbTab && activeCbTab.id && activeCbTab.id !== "cbtab-clock") {
      ensureTabRendered(activeCbTab.id, true);
    }
  }

  // --------------------------------------------------------------------------
  // 渲染：8b. 100 场景跨国实战高情商回复急救库（中英双语 + 双风格一键复制）
  // --------------------------------------------------------------------------

  function getRescueCatMeta(catId) {
    if (!RESCUE_DATA) return { id: catId, name: "回复急救", en: "" };
    return RESCUE_DATA.categories.find((c) => c.id === catId) || { id: catId, name: "回复急救", en: "" };
  }

  function getFilteredRescues() {
    if (!RESCUE_DATA || !Array.isArray(RESCUE_DATA.items)) return [];
    const q = (rescueSearchQuery || "").trim().toLowerCase();
    return RESCUE_DATA.items.filter((item) => {
      if (rescueCatFilter !== "all" && item.cat !== rescueCatFilter) return false;
      if (rescueFavOnly && !state.favoriteRescues[item.id]) return false;
      if (q) {
        const catMeta = getRescueCatMeta(item.cat);
        const hay = `${item.id} ${item.sheSaysZh} ${item.sheSaysEn} ${item.subtext} ${item.avoid} ${item.replyCalmZh} ${item.replyCalmEn} ${item.replyBoldZh} ${item.replyBoldEn} ${catMeta.name} ${catMeta.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildRescueReplyOption(label, isBold, zhText, enText) {
    const showZh = rescueDisplayLang === "both" || rescueDisplayLang === "zh";
    const showEn = rescueDisplayLang === "both" || rescueDisplayLang === "en";
    return el("div", { className: `rescue-reply-box${isBold ? " is-bold" : ""}` }, [
      el("div", { className: "rescue-reply-head" }, [
        el("span", { className: isBold ? "tag-burgundy" : "tag-sage", textContent: label }),
        el("div", { className: "rescue-copy-row" }, [
          createSpeakBtn(enText, "🔊"),
          el("button", {
            type: "button",
            className: "btn-outline btn-sm",
            textContent: "Copy EN",
            onClick: () => copyPlainText(enText, `已复制英文回复（${label}）`)
          }),
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "复制中文",
            onClick: () => copyPlainText(zhText, `已复制中文回复（${label}）`)
          }),
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "双语",
            onClick: () => copyPlainText(`${enText}\n${zhText}`, `已复制中英双语回复（${label}）`)
          })
        ])
      ]),
      showZh ? el("p", { className: "rescue-reply-zh", textContent: zhText }) : null,
      showEn ? el("p", { className: "rescue-reply-en", textContent: enText }) : null
    ]);
  }

  function renderReplyRescues() {
    if (!RESCUE_DATA || !Array.isArray(RESCUE_DATA.items)) return;
    const grid = document.getElementById("rescue-cards-grid");
    const spotlight = document.getElementById("rescue-spotlight-display");
    if (!grid || !spotlight) return;

    const allItems = RESCUE_DATA.items;
    const total = allItems.length;
    const favCnt = allItems.filter((x) => state.favoriteRescues[x.id]).length;
    const filtered = getFilteredRescues();

    const resPill = document.getElementById("rescue-result-pill");
    if (resPill) resPill.textContent = `当前 ${filtered.length} / ${total} 场景`;
    const favPill = document.getElementById("rescue-fav-pill");
    if (favPill) favPill.textContent = `已收藏 ${favCnt} 个`;

    document.getElementById("rescue-lang-both")?.classList.toggle("is-active", rescueDisplayLang === "both");
    document.getElementById("rescue-lang-en")?.classList.toggle("is-active", rescueDisplayLang === "en");
    document.getElementById("rescue-lang-zh")?.classList.toggle("is-active", rescueDisplayLang === "zh");

    // 1. 顶部救急聚焦台
    const spot = allItems.find((x) => x.id === rescueSpotlightId) || filtered[0] || allItems[0];
    if (spot) {
      rescueSpotlightId = spot.id;
      const spotIdx = allItems.findIndex((x) => x.id === spot.id) + 1;
      const spotCat = getRescueCatMeta(spot.cat);
      const spotFav = Boolean(state.favoriteRescues[spot.id]);

      spotlight.innerHTML = "";
      spotlight.appendChild(
        el("div", { className: "dynamics-card-head" }, [
          el("div", { className: "dynamics-meta-left" }, [
            el("span", { className: "tag-gold", textContent: `⚡ 急救台 · #${String(spotIdx).padStart(3, "0")}` }),
            el("span", { className: "tag-neutral", textContent: spotCat.name })
          ]),
          el("button", {
            type: "button",
            className: `btn-outline btn-sm preset-toggle-btn${spotFav ? " is-added" : ""}`,
            textContent: spotFav ? "★ 已收藏" : "☆ 收藏常用",
            onClick: () => {
              state.favoriteRescues[spot.id] = !spotFav;
              saveState();
              renderReplyRescues();
              showToast(state.favoriteRescues[spot.id] ? "已收入急救库收藏" : "已取消收藏");
            }
          })
        ])
      );
      spotlight.appendChild(
        el("div", { className: "rescue-she-box" }, [
          el("span", { className: "rescue-she-label", textContent: "她发来 / 现场触发" }),
          el("p", { className: "rescue-she-zh", textContent: spot.sheSaysZh }),
          el("p", { className: "rescue-she-en", textContent: spot.sheSaysEn })
        ])
      );
      spotlight.appendChild(
        el("div", { className: "rescue-meta-notes" }, [
          el("p", null, [el("strong", { textContent: "潜台词透视：" }), spot.subtext]),
          el("p", { className: "rescue-avoid" }, [el("strong", { textContent: "千万别这样回：" }), spot.avoid])
        ])
      );
      spotlight.appendChild(
        el("div", { className: "rescue-replies-duo" }, [
          buildRescueReplyOption("版本 A · 稳重温柔", false, spot.replyCalmZh, spot.replyCalmEn),
          buildRescueReplyOption("版本 B · 轻撩高位", true, spot.replyBoldZh, spot.replyBoldEn)
        ])
      );
    }

    // 2. 100 场景网格卡片
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: rescueFavOnly
            ? "还没有收藏的急救场景，点击任意卡片右上角「☆ 收藏」即可随时秒查。"
            : "当前搜索条件下暂无匹配场景，试试换个关键词（如：已读、自拍、很忙、吃醋、太远）。"
        })
      );
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const idx = allItems.findIndex((x) => x.id === item.id) + 1;
      const catMeta = getRescueCatMeta(item.cat);
      const isFav = Boolean(state.favoriteRescues[item.id]);

      frag.appendChild(
        el("article", { className: `rescue-card${isFav ? " is-fav" : ""}`, id: `rescue-card-${item.id}` }, [
          el("div", { className: "dynamics-card-head" }, [
            el("div", { className: "dynamics-meta-left" }, [
              el("span", { className: "dynamics-num", textContent: `#${String(idx).padStart(3, "0")}` }),
              el("span", { className: "tag-neutral", textContent: catMeta.name })
            ]),
            el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
              el("button", {
                type: "button",
                className: "btn-ghost btn-sm",
                textContent: "放上急救台",
                onClick: () => {
                  rescueSpotlightId = item.id;
                  renderReplyRescues();
                  document.getElementById("rescue-spotlight-display")?.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              }),
              el("button", {
                type: "button",
                className: `btn-outline btn-sm preset-toggle-btn${isFav ? " is-added" : ""}`,
                textContent: isFav ? "★ 已藏" : "☆ 收藏",
                onClick: () => {
                  state.favoriteRescues[item.id] = !isFav;
                  saveState();
                  renderReplyRescues();
                  showToast(state.favoriteRescues[item.id] ? "已收藏该急救场景" : "已取消收藏");
                }
              })
            ])
          ]),
          el("div", { className: "rescue-she-box" }, [
            el("span", { className: "rescue-she-label", textContent: "她发来 / 场景" }),
            el("p", { className: "rescue-she-zh", textContent: item.sheSaysZh }),
            el("p", { className: "rescue-she-en", textContent: item.sheSaysEn })
          ]),
          el("div", { className: "rescue-meta-notes" }, [
            el("p", null, [el("strong", { textContent: "潜台词：" }), item.subtext]),
            el("p", { className: "rescue-avoid" }, [el("strong", { textContent: "避坑：" }), item.avoid])
          ]),
          el("div", { className: "rescue-replies-duo" }, [
            buildRescueReplyOption("稳重温柔", false, item.replyCalmZh, item.replyCalmEn),
            buildRescueReplyOption("轻撩高位", true, item.replyBoldZh, item.replyBoldEn)
          ])
        ])
      );
    });
    grid.appendChild(frag);
  }

  // --------------------------------------------------------------------------
  // 渲染：8c. 30 套中英双语线上升温小游戏 + 10 套四幕沉浸式互动剧本
  // --------------------------------------------------------------------------

  function getGameCatName(catId) {
    if (!GAMES_DATA) return "线上升温";
    const found = GAMES_DATA.gameCategories.find((c) => c.id === catId);
    return found ? found.name : "线上升温";
  }

  function formatGameSpice(lv) {
    if (lv === 3) return "🌶️🌶️🌶️ 轻主导张力";
    if (lv === 2) return "🌶️🌶️ 暧昧升温";
    return "🌶️ 轻松破冰";
  }

  function buildFullScriptCopyText(sc) {
    const lines = [`【沉浸互动剧本】${sc.title}（${sc.vibe}）`, `场景设定：${sc.setup}`, ""];
    sc.acts.forEach((act) => {
      lines.push(`▸ ${act.stage}`);
      lines.push(`EN: ${act.en}`);
      lines.push(`中文: ${act.zh}`);
      lines.push("");
    });
    return lines.join("\n").trim();
  }

  function getFilteredGamesOrScripts() {
    if (!GAMES_DATA) return [];
    const q = (gamesSearchQuery || "").trim().toLowerCase();
    const list = gamesMode === "scripts" ? GAMES_DATA.scripts : GAMES_DATA.games;
    return list.filter((item) => {
      if (gamesMode === "games" && gamesCatFilter !== "all" && item.cat !== gamesCatFilter) return false;
      const isPlayed = Boolean(state.playedGames[item.id]);
      const isFav = Boolean(state.favoriteGames[item.id]);
      if (gamesStateFilter === "unplayed" && isPlayed) return false;
      if (gamesStateFilter === "fav" && !isFav) return false;
      if (q) {
        const hay = gamesMode === "scripts"
          ? `${item.title} ${item.vibe} ${item.setup} ${item.acts.map((a) => `${a.stage} ${a.zh} ${a.en}`).join(" ")} 剧本`.toLowerCase()
          : `${item.title} ${item.mode} ${item.rules} ${item.inviteZh} ${item.inviteEn} ${item.rewardZh} ${item.rewardEn} ${item.tip} ${getGameCatName(item.cat)} 游戏`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderGameCardContent(item, idx, isSpotlight) {
    const isPlayed = Boolean(state.playedGames[item.id]);
    const isFav = Boolean(state.favoriteGames[item.id]);
    return [
      el("div", { className: "dynamics-card-head" }, [
        el("div", { className: "dynamics-meta-left" }, [
          el("span", { className: isSpotlight ? "tag-gold" : "dynamics-num", textContent: isSpotlight ? `🎲 今晚推荐游戏 · #${String(idx).padStart(2, "0")}` : `#${String(idx).padStart(2, "0")}` }),
          el("span", { className: "tag-neutral", textContent: getGameCatName(item.cat) }),
          el("span", { className: item.spice === 3 ? "tag-burgundy" : "tag-sage", textContent: formatGameSpice(item.spice) })
        ]),
        el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: isFav ? "★" : "☆",
            "aria-label": isFav ? "取消收藏" : "收藏本套游戏",
            onClick: () => {
              state.favoriteGames[item.id] = !isFav;
              saveState();
              renderGamesAndScripts();
              showToast(state.favoriteGames[item.id] ? "已收藏至实战口袋" : "已取消收藏");
            }
          }),
          el("button", {
            type: "button",
            className: `btn-outline btn-sm preset-toggle-btn${isPlayed ? " is-added" : ""}`,
            textContent: isPlayed ? "✓ 已玩过" : "打卡已玩",
            onClick: () => {
              state.playedGames[item.id] = !isPlayed;
              saveState();
              renderGamesAndScripts();
              showToast(state.playedGames[item.id] ? `已打卡玩过「${item.title}」` : "已取消已玩打卡");
            }
          })
        ])
      ]),
      el("h3", { className: "dynamics-title", textContent: item.title }),
      el("p", { className: "card-sub", style: "margin:0;", textContent: `${item.mode} · 约 ${item.duration}` }),
      el("p", { className: "game-rules-text", textContent: item.rules }),
      el("div", { className: "rescue-replies-duo" }, [
        el("div", { className: "rescue-reply-box" }, [
          el("div", { className: "rescue-reply-head" }, [
            el("span", { className: "tag-sage", textContent: "开局邀约词" }),
            el("div", { className: "rescue-copy-row" }, [
              createSpeakBtn(item.inviteEn, "🔊"),
              el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.inviteEn, "已复制英文开局邀约") }),
              el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.inviteZh, "已复制中文开局邀约") })
            ])
          ]),
          el("p", { className: "rescue-reply-zh", textContent: item.inviteZh }),
          el("p", { className: "rescue-reply-en", textContent: item.inviteEn })
        ]),
        el("div", { className: "rescue-reply-box is-bold" }, [
          el("div", { className: "rescue-reply-head" }, [
            el("span", { className: "tag-burgundy", textContent: "彩蛋奖惩" }),
            el("div", { className: "rescue-copy-row" }, [
              createSpeakBtn(item.rewardEn, "🔊"),
              el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.rewardEn, "已复制英文奖惩彩蛋") }),
              el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.rewardZh, "已复制中文奖惩彩蛋") })
            ])
          ]),
          el("p", { className: "rescue-reply-zh", textContent: item.rewardZh }),
          el("p", { className: "rescue-reply-en", textContent: item.rewardEn })
        ])
      ]),
      el("p", { className: "game-tip-line", textContent: `控场锦囊：${item.tip}` })
    ];
  }

  function renderScriptCardContent(sc, idx, isSpotlight) {
    const isPlayed = Boolean(state.playedGames[sc.id]);
    const isFav = Boolean(state.favoriteGames[sc.id]);
    return [
      el("div", { className: "dynamics-card-head" }, [
        el("div", { className: "dynamics-meta-left" }, [
          el("span", { className: isSpotlight ? "tag-gold" : "dynamics-num", textContent: isSpotlight ? `🎭 今晚推荐剧本 · #${String(idx).padStart(2, "0")}` : `剧本 #${String(idx).padStart(2, "0")}` }),
          el("span", { className: "tag-neutral", textContent: sc.vibe }),
          el("span", { className: sc.spice === 3 ? "tag-burgundy" : "tag-sage", textContent: formatGameSpice(sc.spice) })
        ]),
        el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "复制整本",
            onClick: () => copyPlainText(buildFullScriptCopyText(sc), `已复制完整剧本《${sc.title}》`)
          }),
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: isFav ? "★" : "☆",
            "aria-label": isFav ? "取消收藏" : "收藏本套剧本",
            onClick: () => {
              state.favoriteGames[sc.id] = !isFav;
              saveState();
              renderGamesAndScripts();
              showToast(state.favoriteGames[sc.id] ? "已收藏至实战口袋" : "已取消收藏");
            }
          }),
          el("button", {
            type: "button",
            className: `btn-outline btn-sm preset-toggle-btn${isPlayed ? " is-added" : ""}`,
            textContent: isPlayed ? "✓ 已演过" : "打卡已演",
            onClick: () => {
              state.playedGames[sc.id] = !isPlayed;
              saveState();
              renderGamesAndScripts();
              showToast(state.playedGames[sc.id] ? `已打卡体验《${sc.title}》` : "已取消打卡");
            }
          })
        ])
      ]),
      el("h3", { className: "dynamics-title", textContent: `《${sc.title}》` }),
      el("p", { className: "card-sub", style: "margin:0;", textContent: `约 ${sc.duration} · ${sc.setup}` }),
      el(
        "div",
        { className: "script-acts-list" },
        sc.acts.map((act, actIdx) => {
          const actCls = actIdx === 2 ? " is-climax" : actIdx === 3 ? " is-aftercare" : "";
          return el("div", { className: `script-act-box${actCls}` }, [
            el("div", { className: "rescue-reply-head" }, [
              el("span", { className: actIdx === 2 ? "tag-burgundy" : actIdx === 3 ? "tag-sage" : "tag-gold", textContent: act.stage }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(act.en, "🔊"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(act.en, `已复制 ${act.stage} 英文台词`) }),
                el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "中文", onClick: () => copyPlainText(act.zh, `已复制 ${act.stage} 中文台词`) })
              ])
            ]),
            el("p", { className: "rescue-reply-zh", textContent: act.zh }),
            el("p", { className: "rescue-reply-en", textContent: act.en })
          ]);
        })
      )
    ];
  }

  function renderGamesAndScripts() {
    if (!GAMES_DATA) return;
    const grid = document.getElementById("games-cards-grid");
    const spotlight = document.getElementById("games-spotlight-display");
    if (!grid || !spotlight) return;

    const allCombined = [...GAMES_DATA.games, ...GAMES_DATA.scripts];
    const totalAll = allCombined.length;
    const playedCnt = allCombined.filter((x) => state.playedGames[x.id]).length;
    const favCnt = allCombined.filter((x) => state.favoriteGames[x.id]).length;

    const playedPill = document.getElementById("games-played-pill");
    if (playedPill) playedPill.textContent = `已玩过 ${playedCnt} / ${totalAll}`;
    const favPill = document.getElementById("games-fav-pill");
    if (favPill) favPill.textContent = `已收藏 ${favCnt} 套`;

    document.getElementById("games-mode-games")?.classList.toggle("is-active", gamesMode === "games");
    document.getElementById("games-mode-scripts")?.classList.toggle("is-active", gamesMode === "scripts");
    const catBar = document.getElementById("games-cat-filter");
    if (catBar) catBar.hidden = gamesMode === "scripts";

    const currentPool = gamesMode === "scripts" ? GAMES_DATA.scripts : GAMES_DATA.games;
    const filtered = getFilteredGamesOrScripts();

    // 1. 顶部今晚推荐聚焦台
    const spot = currentPool.find((x) => x.id === gamesSpotlightId) || filtered[0] || currentPool[0];
    if (spot) {
      gamesSpotlightId = spot.id;
      const spotIdx = currentPool.findIndex((x) => x.id === spot.id) + 1;
      spotlight.innerHTML = "";
      const nodes = gamesMode === "scripts"
        ? renderScriptCardContent(spot, spotIdx, true)
        : renderGameCardContent(spot, spotIdx, true);
      nodes.forEach((n) => spotlight.appendChild(n));
    }

    // 2. 卡片网格
    grid.className = `games-grid${gamesMode === "scripts" ? " is-scripts" : ""}`;
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: "当前筛选条件下暂无匹配的游戏或剧本，试试切回「全部」或清空关键词。"
        })
      );
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const idx = currentPool.findIndex((x) => x.id === item.id) + 1;
      const isPlayed = Boolean(state.playedGames[item.id]);
      const cardCls = `${gamesMode === "scripts" ? "script-card" : "game-card"}${isPlayed ? " is-played" : ""}`;
      const children = gamesMode === "scripts"
        ? renderScriptCardContent(item, idx, false)
        : renderGameCardContent(item, idx, false);
      frag.appendChild(el("article", { className: cardCls, id: `game-card-${item.id}` }, children));
    });
    grid.appendChild(frag);
  }

  // --------------------------------------------------------------------------
  // 渲染：8d. 60 句「跨时区早安 / 晚安 / 想你」不重样双语日签（自动匹配中叙实时时段）
  // --------------------------------------------------------------------------

  let checkinsSlotFilter = "all";
  let checkinsToneFilter = "all";
  let checkinsSearchQuery = "";
  let checkinsSpotlightId = "";
  let overviewCheckinId = "";

  function detectCurrentCheckinSlot() {
    let hostHour = new Date().getHours();
    try {
      const tz = state.hostTz || (CB_DATA ? CB_DATA.defaultHostTz : "Asia/Shanghai");
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hour12: false }).formatToParts(new Date());
      const hPart = parts.find((p) => p.type === "hour");
      if (hPart) hostHour = parseInt(hPart.value, 10) % 24;
    } catch (e) {}
    if (hostHour >= 6 && hostHour < 12) return "cn-morning";
    if (hostHour >= 12 && hostHour < 18) return "sy-morning";
    return "cn-night";
  }

  function getCheckinSlotMeta(slotId) {
    if (!CHECKINS_DATA) return { id: slotId, name: "跨时区日签", short: "跨时区", windowDesc: "", hint: "" };
    return CHECKINS_DATA.slots.find((s) => s.id === slotId) || CHECKINS_DATA.slots[0];
  }

  function getCheckinToneName(toneId) {
    if (!CHECKINS_DATA) return "温柔笃定";
    const found = CHECKINS_DATA.tones.find((t) => t.id === toneId);
    return found ? found.name : "温柔笃定";
  }

  function pickSmartCheckin(slotId, avoidId) {
    if (!CHECKINS_DATA || !CHECKINS_DATA.items.length) return null;
    const pool = slotId && slotId !== "all"
      ? CHECKINS_DATA.items.filter((x) => x.slot === slotId)
      : CHECKINS_DATA.items;
    const unsent = pool.filter((x) => !state.sentCheckins[x.id] && x.id !== avoidId);
    const others = pool.filter((x) => x.id !== avoidId);
    const candidates = unsent.length ? unsent : (others.length ? others : pool);
    return candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  }

  function renderOverviewCheckinStrip() {
    const strip = document.getElementById("overview-checkin-strip");
    if (!strip || !CHECKINS_DATA || !CHECKINS_DATA.items.length) return;

    const liveSlot = detectCurrentCheckinSlot();
    const slotMeta = getCheckinSlotMeta(liveSlot);
    let item = CHECKINS_DATA.items.find((x) => x.id === overviewCheckinId && x.slot === liveSlot);
    if (!item) {
      // 同一自然日内稳定推荐一条未发过的当前时段日签
      const slotPool = CHECKINS_DATA.items.filter((x) => x.slot === liveSlot);
      const unsent = slotPool.filter((x) => !state.sentCheckins[x.id]);
      const basePool = unsent.length ? unsent : slotPool;
      const daySeed = new Date().getDate() % basePool.length;
      item = basePool[daySeed] || slotPool[0];
      overviewCheckinId = item.id;
    }

    const slotBadge = document.getElementById("ov-checkin-slot-badge");
    const toneBadge = document.getElementById("ov-checkin-tone-badge");
    const titleEl = document.getElementById("ov-checkin-title");
    const zhEl = document.getElementById("ov-checkin-zh");
    const enEl = document.getElementById("ov-checkin-en");
    if (slotBadge) slotBadge.textContent = `此刻自动匹配 · ${slotMeta.short}`;
    if (toneBadge) toneBadge.textContent = getCheckinToneName(item.tone);
    if (titleEl) titleEl.textContent = item.title;
    if (zhEl) zhEl.textContent = item.zh;
    if (enEl) enEl.textContent = item.en;
  }

  function getFilteredCheckins() {
    if (!CHECKINS_DATA) return [];
    const q = (checkinsSearchQuery || "").trim().toLowerCase();
    return CHECKINS_DATA.items.filter((item) => {
      if (checkinsSlotFilter !== "all" && item.slot !== checkinsSlotFilter) return false;
      if (checkinsToneFilter === "unsent" && state.sentCheckins[item.id]) return false;
      if (checkinsToneFilter === "fav" && !state.favoriteCheckins[item.id]) return false;
      if (checkinsToneFilter !== "all" && checkinsToneFilter !== "unsent" && checkinsToneFilter !== "fav" && item.tone !== checkinsToneFilter) {
        return false;
      }
      if (q) {
        const slotMeta = getCheckinSlotMeta(item.slot);
        const hay = `${item.title} ${item.zh} ${item.en} ${item.tip} ${slotMeta.name} ${getCheckinToneName(item.tone)} 早安 晚安 想你 日签`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderCheckinCardContent(item, idx, isSpotlight) {
    const isSent = Boolean(state.sentCheckins[item.id]);
    const isFav = Boolean(state.favoriteCheckins[item.id]);
    const slotMeta = getCheckinSlotMeta(item.slot);
    const toneCls = item.tone === "dominant" ? "tag-burgundy" : item.tone === "playful" ? "tag-gold" : "tag-sage";
    return [
      el("div", { className: "dynamics-card-head" }, [
        el("div", { className: "dynamics-meta-left" }, [
          el("span", {
            className: isSpotlight ? "tag-gold" : "dynamics-num",
            textContent: isSpotlight ? `☀ 此刻推荐日签 · #${String(idx).padStart(2, "0")}` : `#${String(idx).padStart(2, "0")}`
          }),
          el("span", { className: "tag-neutral", textContent: slotMeta.short }),
          el("span", { className: toneCls, textContent: getCheckinToneName(item.tone) })
        ]),
        el("div", { className: "dynamics-actions", style: "padding-top:0;" }, [
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: isFav ? "★" : "☆",
            "aria-label": isFav ? "取消收藏日签" : "收藏本句日签",
            onClick: () => {
              state.favoriteCheckins[item.id] = !isFav;
              saveState();
              renderDailyCheckins();
              showToast(state.favoriteCheckins[item.id] ? "已收藏至实战口袋" : "已取消收藏");
            }
          }),
          el("button", {
            type: "button",
            className: `btn-outline btn-sm preset-toggle-btn${isSent ? " is-added" : ""}`,
            textContent: isSent ? "✓ 已发过" : "标已发",
            onClick: () => {
              state.sentCheckins[item.id] = !isSent;
              saveState();
              renderDailyCheckins();
              renderOverviewCheckinStrip();
              showToast(state.sentCheckins[item.id] ? "已标记为已发过（换一句将优先避开）" : "已取消已发标记");
            }
          })
        ])
      ]),
      el("h3", { className: "dynamics-title", textContent: item.title }),
      el("p", { className: "rescue-reply-zh", textContent: item.zh }),
      el("p", { className: "rescue-reply-en", textContent: item.en }),
      el("p", { className: "game-tip-line", textContent: `发送建议：${item.tip}` }),
      el("div", { className: "checkin-card-actions" }, [
        createSpeakBtn(item.en, "🔊 听发音", "btn-outline btn-sm"),
        el("button", { type: "button", className: "btn-primary btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制英文日签") }),
        el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.zh, "已复制中文日签") }),
        el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "双语", onClick: () => copyPlainText(`${item.en}\n${item.zh}`, "已复制中英双语日签") })
      ])
    ];
  }

  function renderDailyCheckins() {
    if (!CHECKINS_DATA) return;
    const grid = document.getElementById("checkins-cards-grid");
    const spotlight = document.getElementById("checkins-spotlight-display");
    if (!grid || !spotlight) return;

    const allItems = CHECKINS_DATA.items;
    const liveSlot = detectCurrentCheckinSlot();
    const liveMeta = getCheckinSlotMeta(liveSlot);
    const sentCnt = allItems.filter((x) => state.sentCheckins[x.id]).length;
    const favCnt = allItems.filter((x) => state.favoriteCheckins[x.id]).length;

    const autoPill = document.getElementById("checkins-auto-slot-pill");
    if (autoPill) autoPill.textContent = `此刻自动匹配：${liveMeta.name}`;
    const slotHint = document.getElementById("checkins-slot-hint");
    if (slotHint) {
      const displayMeta = checkinsSlotFilter === "all" ? liveMeta : getCheckinSlotMeta(checkinsSlotFilter);
      slotHint.textContent = `${displayMeta.windowDesc} · ${displayMeta.hint}`;
    }
    const sentPill = document.getElementById("checkins-sent-pill");
    if (sentPill) sentPill.textContent = `已发过 ${sentCnt} / ${allItems.length}`;
    const favPill = document.getElementById("checkins-fav-pill");
    if (favPill) favPill.textContent = `已收藏 ${favCnt} 句`;

    const filtered = getFilteredCheckins();

    // 1. 顶部此刻聚焦日签台
    const livePool = checkinsSlotFilter === "all"
      ? allItems.filter((x) => x.slot === liveSlot)
      : filtered;
    const spot = allItems.find((x) => x.id === checkinsSpotlightId) || livePool[0] || allItems[0];
    if (spot) {
      checkinsSpotlightId = spot.id;
      const spotIdx = allItems.findIndex((x) => x.id === spot.id) + 1;
      spotlight.innerHTML = "";
      renderCheckinCardContent(spot, spotIdx, true).forEach((n) => spotlight.appendChild(n));
    }

    // 2. 60 句卡片网格
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.appendChild(
        el("div", {
          className: "card empty-state",
          style: "grid-column:1 / -1;",
          textContent: "当前筛选条件下暂无匹配日签，试试切回「全部时段」或清空关键词。"
        })
      );
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const idx = allItems.findIndex((x) => x.id === item.id) + 1;
      const isSent = Boolean(state.sentCheckins[item.id]);
      frag.appendChild(
        el("article", { className: `checkin-card${isSent ? " is-sent" : ""}`, id: `checkin-card-${item.id}` }, renderCheckinCardContent(item, idx, false))
      );
    });
    grid.appendChild(frag);
  }

  // --------------------------------------------------------------------------
  // ★ 我的实战口袋（全站收藏总汇 + 自定义私房话术管理）
  // --------------------------------------------------------------------------

  function getPocketCounts() {
    const customCnt = Array.isArray(state.customLines) ? state.customLines.length : 0;
    const rescueCnt = RESCUE_DATA
      ? RESCUE_DATA.items.filter((x) => state.favoriteRescues && state.favoriteRescues[x.id]).length
      : 0;
    const spicyCnt = SPICY_DATA
      ? SPICY_DATA.lines.filter((x) => state.favoriteSpicyLines && state.favoriteSpicyLines[x.id]).length
      : 0;
    const dynCnt = DYNAMICS_DATA
      ? DYNAMICS_DATA.items.filter((x) => state.favoriteDynamics && state.favoriteDynamics[x.id]).length
      : 0;
    const gamesCnt = GAMES_DATA
      ? [...GAMES_DATA.games, ...GAMES_DATA.scripts].filter((x) => state.favoriteGames && state.favoriteGames[x.id]).length
      : 0;
    const checkinsCnt = CHECKINS_DATA
      ? CHECKINS_DATA.items.filter((x) => state.favoriteCheckins && state.favoriteCheckins[x.id]).length
      : 0;
    return { customCnt, rescueCnt, spicyCnt, dynCnt, gamesCnt, checkinsCnt, total: customCnt + rescueCnt + spicyCnt + dynCnt + gamesCnt + checkinsCnt };
  }

  function updatePocketBadges() {
    const c = getPocketCounts();
    const sidePill = document.getElementById("pocket-count-pill");
    if (sidePill) sidePill.textContent = String(c.total);
    const mobileCnt = document.getElementById("mobile-pocket-count");
    if (mobileCnt) mobileCnt.textContent = String(c.total);
    const topBadge = document.getElementById("mobile-topbar-pocket-badge");
    if (topBadge) {
      topBadge.textContent = c.total > 99 ? "99+" : String(c.total);
      topBadge.hidden = c.total === 0;
    }
  }

  function renderPocketRecentStrip() {
    const strip = document.getElementById("pocket-recent-strip");
    const list = document.getElementById("pocket-recent-list");
    if (!strip || !list) return;
    const recents = Array.isArray(state.recentCopies) ? state.recentCopies : [];
    if (!recents.length) {
      strip.hidden = true;
      list.innerHTML = "";
      return;
    }
    strip.hidden = false;
    list.innerHTML = "";
    recents.forEach((txt) => {
      const hasEn = /[A-Za-z]{3,}/.test(txt);
      list.appendChild(
        el("div", { className: "pocket-recent-item" }, [
          el("p", { className: "pocket-recent-text", textContent: txt, title: txt }),
          el("div", { style: "display:flex;gap:4px;flex-shrink:0;" }, [
            hasEn ? createSpeakBtn(txt, "🔊") : null,
            el("button", {
              type: "button",
              className: "btn-outline btn-sm",
              textContent: "再复制",
              onClick: () => copyPlainText(txt, "已重新复制到剪贴板")
            })
          ])
        ])
      );
    });
  }

  function renderPocketDialog() {
    const list = document.getElementById("pocket-items-list");
    const sub = document.getElementById("pocket-summary-sub");
    if (!list) return;

    const c = getPocketCounts();
    updatePocketBadges();
    renderPocketRecentStrip();
    if (sub) {
      sub.textContent = `共 ${c.total} 条：私房 ${c.customCnt} · 急救 ${c.rescueCnt} · 语录 ${c.spicyCnt} · 博弈 ${c.dynCnt} · 游戏剧本 ${c.gamesCnt} · 日签 ${c.checkinsCnt}`;
    }

    const q = (pocketSearchQuery || "").trim().toLowerCase();
    const cards = [];

    // 1. 自定义私房话术
    if (pocketFilter === "all" || pocketFilter === "custom") {
      (state.customLines || []).forEach((item) => {
        const hay = `${item.tag} ${item.zh} ${item.en} ${item.note} 私房 自建`.toLowerCase();
        if (q && !hay.includes(q)) return;
        const copyBtns = [];
        if (item.en) {
          copyBtns.push(createSpeakBtn(item.en, "🔊"));
          copyBtns.push(el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制英文私房话术") }));
        }
        if (item.zh) {
          copyBtns.push(el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.zh, "已复制中文私房话术") }));
        }
        if (item.zh && item.en) {
          copyBtns.push(el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "双语", onClick: () => copyPlainText(`${item.en}\n${item.zh}`, "已复制双语私房话术") }));
        }
        copyBtns.push(
          el("button", {
            type: "button",
            className: "btn-ghost btn-sm",
            textContent: "删除",
            onClick: () => {
              state.customLines = (state.customLines || []).filter((x) => x.id !== item.id);
              saveState();
              renderPocketDialog();
              showToast("已从实战口袋移除该私房话术");
            }
          })
        );

        cards.push(
          el("article", { className: "pocket-card is-custom" }, [
            el("div", { className: "dynamics-card-head" }, [
              el("div", { className: "dynamics-meta-left" }, [
                el("span", { className: "tag-gold", textContent: "私房自建" }),
                el("span", { className: "tag-neutral", textContent: item.tag || "专属情话" })
              ])
            ]),
            item.zh ? el("p", { className: "pocket-card-zh", textContent: item.zh }) : null,
            item.en ? el("p", { className: "pocket-card-en", textContent: item.en }) : null,
            item.note ? el("p", { className: "pocket-card-note", textContent: `时机备注：${item.note}` }) : null,
            el("div", { className: "rescue-copy-row" }, copyBtns)
          ])
        );
      });
    }

    // 2. 已收藏的高情商回复急救
    if ((pocketFilter === "all" || pocketFilter === "rescue") && RESCUE_DATA) {
      RESCUE_DATA.items
        .filter((x) => state.favoriteRescues[x.id])
        .forEach((item) => {
          const hay = `${item.sheSaysZh} ${item.sheSaysEn} ${item.replyCalmZh} ${item.replyCalmEn} ${item.replyBoldZh} ${item.replyBoldEn} 急救`.toLowerCase();
          if (q && !hay.includes(q)) return;
          cards.push(
            el("article", { className: "pocket-card is-rescue" }, [
              el("div", { className: "dynamics-card-head" }, [
                el("div", { className: "dynamics-meta-left" }, [
                  el("span", { className: "tag-sage", textContent: "收藏急救" }),
                  el("span", { className: "tag-neutral", textContent: getRescueCatMeta(item.cat).name })
                ]),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "取消收藏",
                  onClick: () => {
                    state.favoriteRescues[item.id] = false;
                    saveState();
                    renderReplyRescues();
                    renderPocketDialog();
                    showToast("已取消收藏");
                  }
                })
              ]),
              el("p", { className: "pocket-card-zh", style: "font-weight:600;", textContent: `她发来：${item.sheSaysZh}` }),
              el("p", { className: "pocket-card-note", textContent: `稳重版：${item.replyCalmZh}` }),
              el("p", { className: "pocket-card-note", textContent: `高位版：${item.replyBoldZh}` }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(item.replyCalmEn, "🔊 稳重"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy 稳重 EN", onClick: () => copyPlainText(item.replyCalmEn, "已复制稳重版英文回复") }),
                createSpeakBtn(item.replyBoldEn, "🔊 高位"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy 高位 EN", onClick: () => copyPlainText(item.replyBoldEn, "已复制高位版英文回复") }),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "查看原卡",
                  onClick: () => {
                    document.getElementById("pocket-dialog")?.close("jump");
                    rescueSpotlightId = item.id;
                    switchView("crossborder", () => {
                      activateTab(document.getElementById("cbtab-rescue"), false);
                      renderReplyRescues();
                      document.getElementById(`rescue-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    });
                  }
                })
              ])
            ])
          );
        });
    }

    // 3. 已收藏的调戏与轻 S 语录
    if ((pocketFilter === "all" || pocketFilter === "spicy") && SPICY_DATA) {
      SPICY_DATA.lines
        .filter((x) => state.favoriteSpicyLines[x.id])
        .forEach((item) => {
          const hay = `${item.zh} ${item.en} ${item.cue} 语录`.toLowerCase();
          if (q && !hay.includes(q)) return;
          cards.push(
            el("article", { className: "pocket-card is-spicy" }, [
              el("div", { className: "dynamics-card-head" }, [
                el("div", { className: "dynamics-meta-left" }, [
                  el("span", { className: "tag-burgundy", textContent: "收藏语录" }),
                  el("span", { className: "tag-neutral", textContent: getSpicyCatMeta(item.cat).name })
                ]),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "取消收藏",
                  onClick: () => {
                    state.favoriteSpicyLines[item.id] = false;
                    saveState();
                    renderSpicyLines();
                    renderPocketDialog();
                    showToast("已取消收藏");
                  }
                })
              ]),
              el("p", { className: "pocket-card-zh", textContent: item.zh }),
              el("p", { className: "pocket-card-en", textContent: item.en }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(item.en, "🔊"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制英文语录") }),
                el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制中文", onClick: () => copyPlainText(item.zh, "已复制中文语录") }),
                el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "双语", onClick: () => copyPlainText(`${item.en}\n${item.zh}`, "已复制双语语录") })
              ])
            ])
          );
        });
    }

    // 3b. 已收藏的线上升温游戏与互动剧本（独立「游戏剧本」筛选分类）
    if ((pocketFilter === "all" || pocketFilter === "games") && GAMES_DATA) {
      [...GAMES_DATA.games, ...GAMES_DATA.scripts]
        .filter((x) => state.favoriteGames && state.favoriteGames[x.id])
        .forEach((item) => {
          const isScript = Boolean(item.acts);
          const hay = `${item.title} ${item.inviteZh || ""} ${item.inviteEn || ""} ${item.setup || ""} 游戏 剧本`.toLowerCase();
          if (q && !hay.includes(q)) return;
          const enCopy = isScript ? item.acts[0].en : item.inviteEn;
          const zhCopy = isScript ? item.acts[0].zh : item.inviteZh;
          cards.push(
            el("article", { className: "pocket-card is-spicy" }, [
              el("div", { className: "dynamics-card-head" }, [
                el("div", { className: "dynamics-meta-left" }, [
                  el("span", { className: "tag-gold", textContent: isScript ? "收藏剧本" : "收藏游戏" }),
                  el("span", { className: "tag-neutral", textContent: isScript ? item.vibe : getGameCatName(item.cat) })
                ]),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "取消收藏",
                  onClick: () => {
                    state.favoriteGames[item.id] = false;
                    saveState();
                    renderGamesAndScripts();
                    renderPocketDialog();
                    showToast("已取消收藏");
                  }
                })
              ]),
              el("p", { className: "pocket-card-zh", style: "font-weight:600;", textContent: item.title }),
              el("p", { className: "pocket-card-note", textContent: zhCopy }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(enCopy, "🔊"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: isScript ? "Copy 开场 EN" : "Copy 邀约 EN", onClick: () => copyPlainText(enCopy, "已复制英文开场话术") }),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "打开原卡",
                  onClick: () => {
                    document.getElementById("pocket-dialog")?.close("jump");
                    gamesMode = isScript ? "scripts" : "games";
                    gamesSpotlightId = item.id;
                    switchView("crossborder", () => {
                      activateTab(document.getElementById("cbtab-games"), false);
                      renderGamesAndScripts();
                      document.getElementById(`game-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    });
                  }
                })
              ])
            ])
          );
        });
    }

    // 3c. 已收藏的跨时区早安/晚安/想你双语日签（独立「跨时区日签」筛选分类）
    if ((pocketFilter === "all" || pocketFilter === "checkins") && CHECKINS_DATA) {
      CHECKINS_DATA.items
        .filter((x) => state.favoriteCheckins && state.favoriteCheckins[x.id])
        .forEach((item) => {
          const slotMeta = getCheckinSlotMeta(item.slot);
          const hay = `${item.title} ${item.zh} ${item.en} ${slotMeta.name} 早安 晚安 想你 日签`.toLowerCase();
          if (q && !hay.includes(q)) return;
          cards.push(
            el("article", { className: "pocket-card is-spicy" }, [
              el("div", { className: "dynamics-card-head" }, [
                el("div", { className: "dynamics-meta-left" }, [
                  el("span", { className: "tag-gold", textContent: "收藏日签" }),
                  el("span", { className: "tag-neutral", textContent: slotMeta.short })
                ]),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "取消收藏",
                  onClick: () => {
                    state.favoriteCheckins[item.id] = false;
                    saveState();
                    renderDailyCheckins();
                    renderPocketDialog();
                    showToast("已取消收藏");
                  }
                })
              ]),
              el("p", { className: "pocket-card-zh", style: "font-weight:600;", textContent: item.title }),
              el("p", { className: "pocket-card-note", textContent: item.zh }),
              el("p", { className: "pocket-card-en", textContent: item.en }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(item.en, "🔊"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制英文日签") }),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "打开原卡",
                  onClick: () => {
                    document.getElementById("pocket-dialog")?.close("jump");
                    checkinsSlotFilter = "all";
                    checkinsToneFilter = "all";
                    checkinsSpotlightId = item.id;
                    switchView("crossborder", () => {
                      activateTab(document.getElementById("cbtab-checkins"), false);
                      renderDailyCheckins();
                      document.getElementById(`checkin-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    });
                  }
                })
              ])
            ])
          );
        });
    }

    // 4. 已收藏的两性博弈法则
    if ((pocketFilter === "all" || pocketFilter === "dynamics") && DYNAMICS_DATA) {
      DYNAMICS_DATA.items
        .filter((x) => state.favoriteDynamics[x.id])
        .forEach((item) => {
          const hay = `${item.title} ${item.principle} ${item.move} 博弈`.toLowerCase();
          if (q && !hay.includes(q)) return;
          cards.push(
            el("article", { className: "pocket-card is-dynamics" }, [
              el("div", { className: "dynamics-card-head" }, [
                el("div", { className: "dynamics-meta-left" }, [
                  el("span", { className: "tag-neutral", textContent: "收藏博弈" }),
                  el("span", { className: "tag-gold", textContent: getDynamicsCatMeta(item.cat).name })
                ]),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "取消收藏",
                  onClick: () => {
                    state.favoriteDynamics[item.id] = false;
                    saveState();
                    renderDynamics();
                    renderPocketDialog();
                    showToast("已取消收藏");
                  }
                })
              ]),
              el("p", { className: "pocket-card-zh", style: "font-weight:600;", textContent: item.title }),
              el("p", { className: "pocket-card-note", textContent: `高位破局：${item.move}` }),
              el("div", { className: "rescue-copy-row" }, [
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "复制精要", onClick: () => copyPlainText(buildDynamicsCopyText(item), "已复制博弈精要") }),
                el("button", {
                  type: "button",
                  className: "btn-ghost btn-sm",
                  textContent: "查看原卡",
                  onClick: () => {
                    document.getElementById("pocket-dialog")?.close("jump");
                    dynamicsSpotlightId = item.id;
                    switchView("guide", () => {
                      activateTab(document.getElementById("gtab-dynamics"), false);
                      renderDynamics();
                      document.getElementById(`dyn-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    });
                  }
                })
              ])
            ])
          );
        });
    }

    list.innerHTML = "";
    if (cards.length === 0) {
      list.appendChild(
        el("div", {
          className: "empty-state",
          textContent: c.total === 0
            ? "口袋还是空的：点击上方「+ 存入一条自定义私房话术」，或在急救库、语录库、博弈法则里点「☆ 收藏」就会自动汇总到这里。"
            : "当前筛选条件下暂无条目，试试切换上方分类或清空关键词。"
        })
      );
      return;
    }
    const frag = document.createDocumentFragment();
    cards.forEach((node) => frag.appendChild(node));
    list.appendChild(frag);
  }

  function openPocketDialog(initialFilter) {
    const dlg = document.getElementById("pocket-dialog");
    if (!dlg) return;
    if (initialFilter) {
      pocketFilter = initialFilter;
      document.querySelectorAll("#pocket-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.pfilter === pocketFilter));
    }
    const addDetails = document.getElementById("pocket-add-details");
    if (addDetails) {
      addDetails.open = getPocketCounts().total === 0;
    }
    renderPocketDialog();
    if (!dlg.open) dlg.showModal();
  }

  // --------------------------------------------------------------------------
  // 新手使用指南 + 6 步交互式分步导览 + 首页轻量欢迎条
  // --------------------------------------------------------------------------

  let tutorialMode = "tour";
  let tutorialStep = 0;

  const TUTORIAL_STEPS = [
    {
      badge: "STEP 01 · 定位与双版本",
      shortLabel: "1.认识定位",
      title: "欢迎来到 Cadence：纯本地的个人主导力修习手账",
      lead: "Cadence 不是对外社交软件，而是专属于你的私密成长与跨国沟通指挥台——全部数据仅存在本机浏览器中，不上传云端，断网也能流畅打开。",
      tips: [
        "顶部或「更多」内可一键切换「纯线上 · 异国」（默认，适配中叙/异地连麦）与「全场景 · 含线下」两套模式，课程、打卡与 Aftercare 会自动同步切换。",
        "「个人总览」首屏内置中叙实时双时区条，一眼看清对方此刻是工作、黄金连麦窗还是深夜休息，避免踩错作息。",
        "如果觉得字号偏大或偏小，随时去「设置备份」调整三档阅读字号密度（精致小字 / 标准适中 / 舒展阅读）与曜石暗黑主题。"
      ],
      actions: [
        { label: "去个人总览看双时区 →", key: "overview" }
      ]
    },
    {
      badge: "STEP 02 · 每日 3 分钟闭环",
      shortLabel: "2.日常修行",
      title: "用「每日修行 + 复盘日志」把稳态练成肌肉记忆",
      lead: "真正高级的主导力不在话术多华丽，而在情绪稳定、节奏清晰与温柔托底。每天花 3 分钟打卡与简短复盘即可持续看见成长。",
      tips: [
        "在「每日修行」勾选 6 项稳态微习惯（支持自定义添加或从预设库挑选），系统会自动点亮 30 天节律热力图与连续天数。",
        "每次重要沟通、约会或摩擦后，点「+ 记一条复盘」记录情绪稳态（1–10 分）与自身电量（1–10 分），2 篇以上自动生成双曲线趋势图。",
        "每篇复盘自带 Aftercare 事后承托检查单，并支持一键导出整洁的 Markdown 档案长期留档。"
      ],
      actions: [
        { label: "去每日修行打卡 →", key: "habits" },
        { label: "去复盘日志看看 →", key: "journal" }
      ]
    },
    {
      badge: "STEP 03 · 理论与边界底座",
      shortLabel: "3.知识边界",
      title: "系统进修：24 篇指南、150 条两性博弈与伴侣画像",
      lead: "遇到关系试探、边界模糊或看不懂对方信号时，这里为你准备了结构化的底层认知与可随时查阅的伴侣备忘录。",
      tips: [
        "「指南与术语」内含 4 阶段 24 篇深度课程、100 条核心术语词典，以及 6 大分类共 150 条男女两性博弈法则（支持收藏、标记掌握与一键复制）。",
        "「边界与画像」建议新手第一时间填写：自定义三色安全词（绿/黄/红）、伴侣安心开关与避雷点（失焦自动保存），并可每月做一次反操控绿红旗自检。",
        "「演练与自评」和「段位考试」提供 6 套情景对话副本、20 题五维自评与 100 题五段位认证考，边练边检验实战反应。"
      ],
      actions: [
        { label: "翻阅 150 条两性博弈 →", key: "guide-dynamics" },
        { label: "填写安全词与伴侣画像 →", key: "boundaries" }
      ]
    },
    {
      badge: "STEP 04 · 跨国连麦 6 大神器",
      shortLabel: "4.跨国实战",
      title: "连麦不冷场、聊天不卡壳：双语话术与互动剧本一键直发",
      lead: "「跨国工具」专为纯线上/异国关系打造，涵盖 6 个高频子页签，几乎所有英文句子都支持一键 Copy EN 直接粘贴发送。",
      tips: [
        "聊天突然冷场或被试探？切到「回复急救 (100)」按场景检索，每题都给出「温柔稳态版」与「拉扯轻主导版」中英双语现成回复。",
        "想升温气氛或连麦找乐子？打开「调戏与 S 语录 (250)」或全新「游戏与剧本 (40)」：30 套双语升温小游戏 + 10 套四幕沉浸剧本，支持「🎲 随机抽一局」与整本复制。",
        "连麦前花 1 分钟打开「呼吸与声音自检 (20)」做一轮 4-7-8 降噪呼吸，声线更沉稳、气场更从容。"
      ],
      actions: [
        { label: "体验 40 套游戏与剧本 →", key: "crossborder-games" },
        { label: "打开 100 场景回复急救 →", key: "crossborder-rescue" }
      ]
    },
    {
      badge: "STEP 05 · 随身效率神器",
      shortLabel: "5.口袋与搜索",
      title: "「★ 我的实战口袋」+「Ctrl+K 全局搜索」秒级调用",
      lead: "全站已有 800+ 条知识、话术、急救与剧本，无需死记硬背——把最顺手的收藏进口袋，临时需要时 1 秒搜出。",
      tips: [
        "在急救库、250 语录、150 博弈法则或 40 游戏剧本里点「☆ 收藏」，会自动汇总进「★ 我的实战口袋」；还能亲手存入她的专属昵称、共同梗和私房情话。",
        "电脑按快捷键 Ctrl+K，或手机点顶部「⌕」图标即可呼出全局搜索，支持按 7 个板块筛选（例如搜「已读」「航班」「安全词」「禁词」），点击直接跳回原卡。",
        "手机顶栏「✚」按钮（或桌面侧边栏「安全词与安抚速查」）可 1 秒调出应急卡片，关键时刻不慌乱。"
      ],
      actions: [
        { label: "打开我的实战口袋 →", key: "pocket" },
        { label: "立即试用全局搜索 →", key: "search" }
      ]
    },
    {
      badge: "STEP 06 · 隐私锁屏与热更新",
      shortLabel: "6.隐私与更新",
      title: "公共场合秒伪装、4 位数字密码锁与手机自动热更新",
      lead: "隐私安全是手账的第一底线。强烈建议立刻设置一个 4 位数字隐私密码，并定期导出 JSON 备份。",
      tips: [
        "电脑双击 Esc 键，或手机点顶栏「◒」按钮，界面瞬间伪装成「专注番茄钟 + 临时阅读速记」，旁人完全看不出端倪。",
        "进入「设置备份」开启 4 位数字密码（本地 SHA-256 哈希）：开启后退出伪装需验密、刷新重启不绕过、切后台超过 1.5 秒返回自动锁屏。",
        "手机端支持安装到桌面（PWA）或使用安卓 App；电脑端推送新版后，手机有网打开会自动后台热更新，弹出底部提示条点「立即刷新生效」即可。"
      ],
      actions: [
        { label: "去设置 4 位隐私密码 →", key: "settings" },
        { label: "查看安全词急救卡 →", key: "sos" }
      ]
    }
  ];

  const TUTORIAL_MODULES = [
    { name: "◈ 个人总览", tag: "首页驾驶舱", desc: "中叙双时区实时状态、今日心法、推荐行动、4 项核心 KPI 与今日快捷打卡。", key: "overview" },
    { name: "§ 指南与术语", tag: "24课·100词·150博弈", desc: "4 阶段主导力系统课、100 条关系词典、150 条男女两性博弈法则（可收藏复制）。", key: "guide-dynamics" },
    { name: "✦ 每日修行", tag: "6项习惯·30天热力图", desc: "每日稳态微习惯打卡，支持自定义增删，可视化追踪连续天数与月度节律。", key: "habits" },
    { name: "❖ 边界与画像", tag: "安全词·性格·体检", desc: "三色安全词设置、性格策略库、伴侣安心备忘录与反操控绿红旗自检仪。", key: "boundaries" },
    { name: "✎ 复盘日志", tag: "双曲线·Markdown", desc: "记录情绪稳态与能量水位，自动生成近 10 篇趋势图与 Aftercare 检查记录。", key: "journal" },
    { name: "⌖ 演练与自评", tag: "6副本·20题自评", desc: "离线情景对话模拟决策、五维主导力基线测评与 6 大棘手现场剧本。", key: "toolkit" },
    { name: "♛ 段位考试", tag: "五段位 100 题", desc: "入门到神级分级认证考试 + 综合大考 + 错题本复练，检验真实反应力。", key: "exam" },
    { name: "✈ 跨国工具", tag: "6大实战页签", desc: "双时区窗、30 约会/100 对话卡、呼吸自检、250 语录、100 急救、40 游戏剧本。", key: "crossborder-games" }
  ];

  const TUTORIAL_WORKFLOWS = [
    { title: "场景 1：她突然回复变冷 / 已读不回 / 抛来试探", body: "按 Ctrl+K（或点顶栏 ⌕）搜关键词，或直达「跨国工具 → 回复急救 (100)」选温柔稳态版或轻主导版，点 Copy EN 直接发。" },
    { title: "场景 2：晚上连麦怕冷场，想自然升温", body: "先在「呼吸与声音自检」做 1 分钟降噪呼吸稳住声线，再切「游戏与剧本 (40)」点「🎲 随机抽一局」抽小游戏或四幕剧本。" },
    { title: "场景 3：想存下她的专属称呼、雷点与常用金句", body: "长期偏好和避雷点写进「边界与画像 → 伴侣安心画像」（自动保存）；高频情话和共同梗存进「★ 我的实战口袋」随时一键复制。" },
    { title: "场景 4：在地铁/办公室突然有人走近看屏幕", body: "电脑连按两次 Esc，手机点顶栏「◒」，瞬间切换成专注番茄钟伪装页；设了 4 位 PIN 码后必须输对密码才能退回。" }
  ];

  const TUTORIAL_FAQS = [
    { q: "我的聊天笔记、伴侣画像和密码会上传到服务器吗？", a: "不会。全部个人记录、收藏、复盘与 4 位密码哈希（SHA-256）均只保存在当前设备的本地存储中，零云端账号、零数据上传。" },
    { q: "换手机或清理浏览器缓存前怎么保留数据？", a: "打开「设置备份 → 导出 JSON 备份」保存一份 .json 文件；在新设备打开 Cadence 后点击「从 JSON 恢复」即可无损还原。" },
    { q: "手机端怎么自动获取最新功能和新增内容？", a: "通过 HTTPS 网址安装到主屏幕（PWA）或打开安卓 Cadence App，有网时后台自动检测热更新，就绪后点击底部提示条「立即刷新生效」即可；也可在设置里点「检查最新热更新 ↻」。" },
    { q: "电脑端和手机端有哪些必知快捷键 / 快捷入口？", a: "电脑端：Ctrl+K 全局搜索、双击 Esc 一键隐私伪装、弹窗点空白处或按 Esc 关闭。手机端：顶栏依次为「中叙时区」「★ 实战口袋」「⌕ 搜索」「✚ 急救」「◒ 伪装」，底部「更多」收齐全部功能。" }
  ];

  function syncWelcomeBanner() {
    const banner = document.getElementById("onboarding-welcome-banner");
    if (!banner) return;
    banner.hidden = Boolean(state.tutorialDismissed);
  }

  function executeTutorialAction(actionKey) {
    const dlg = document.getElementById("tutorial-dialog");
    if (dlg && dlg.open) dlg.close("jump");

    if (actionKey === "overview") {
      switchView("overview");
      showToast("已定位至「个人总览」与双时区条");
    } else if (actionKey === "habits") {
      switchView("habits");
      showToast("已进入「每日修行」，可勾选今日微习惯");
    } else if (actionKey === "journal") {
      switchView("journal");
      showToast("已进入「复盘日志」，点右上角即可记新复盘");
    } else if (actionKey === "guide-dynamics") {
      switchView("guide", () => {
        activateTab(document.getElementById("gtab-dynamics"), false);
        renderDynamics();
      });
      showToast("已直达「150 条男女两性博弈法则」");
    } else if (actionKey === "boundaries") {
      switchView("boundaries");
      showToast("已进入「边界与画像」，可配置安全词与伴侣备忘录");
    } else if (actionKey === "toolkit") {
      switchView("toolkit");
      showToast("已进入「演练与自评」");
    } else if (actionKey === "exam") {
      switchView("exam");
      showToast("已进入「五段位 100 题认证考场」");
    } else if (actionKey === "crossborder-games") {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-games"), false);
        renderGamesAndScripts();
      });
      showToast("已直达「40 套线上升温小游戏与互动剧本」");
    } else if (actionKey === "crossborder-rescue") {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-rescue"), false);
        renderReplyRescues();
      });
      showToast("已直达「100 场景高情商回复急救库」");
    } else if (actionKey === "pocket") {
      openPocketDialog("all");
    } else if (actionKey === "search") {
      openSearchDialog();
    } else if (actionKey === "settings") {
      document.getElementById("open-settings-btn")?.click();
    } else if (actionKey === "sos") {
      document.getElementById("open-sos-btn")?.click();
    }
  }

  function renderTutorialDialog() {
    const isTour = tutorialMode === "tour";
    const tourBtn = document.getElementById("tutorial-mode-tour");
    const manualBtn = document.getElementById("tutorial-mode-manual");
    const tourPanel = document.getElementById("tutorial-tour-panel");
    const manualPanel = document.getElementById("tutorial-manual-panel");
    const tourControls = document.getElementById("tutorial-tour-controls");
    const manualControls = document.getElementById("tutorial-manual-controls");

    if (tourBtn) {
      tourBtn.classList.toggle("is-active", isTour);
      tourBtn.setAttribute("aria-selected", String(isTour));
    }
    if (manualBtn) {
      manualBtn.classList.toggle("is-active", !isTour);
      manualBtn.setAttribute("aria-selected", String(!isTour));
    }
    if (tourPanel) tourPanel.hidden = !isTour;
    if (manualPanel) manualPanel.hidden = isTour;
    if (tourControls) tourControls.hidden = !isTour;
    if (manualControls) manualControls.hidden = isTour;

    // 1. 渲染 6 步交互导览
    const dotsWrap = document.getElementById("tutorial-step-dots");
    const stepCard = document.getElementById("tutorial-step-card");
    if (dotsWrap && stepCard) {
      dotsWrap.innerHTML = "";
      TUTORIAL_STEPS.forEach((st, idx) => {
        const cls = `tutorial-step-dot${idx === tutorialStep ? " is-active" : idx < tutorialStep ? " is-done" : ""}`;
        dotsWrap.appendChild(
          el("button", {
            type: "button",
            className: cls,
            "aria-current": idx === tutorialStep ? "step" : null,
            textContent: st.shortLabel,
            onClick: () => {
              tutorialStep = idx;
              renderTutorialDialog();
            }
          })
        );
      });

      const cur = TUTORIAL_STEPS[tutorialStep] || TUTORIAL_STEPS[0];
      stepCard.innerHTML = "";
      stepCard.appendChild(
        el("div", { className: "tutorial-step-head" }, [
          el("span", { className: "tag-gold", textContent: cur.badge }),
          el("span", { className: "tag-neutral", textContent: `步骤 ${tutorialStep + 1} / ${TUTORIAL_STEPS.length}` })
        ])
      );
      stepCard.appendChild(el("h2", { className: "tutorial-step-title", textContent: cur.title }));
      stepCard.appendChild(el("p", { className: "tutorial-step-lead", textContent: cur.lead }));
      stepCard.appendChild(
        el(
          "ul",
          { className: "tutorial-tip-list" },
          cur.tips.map((tip, i) =>
            el("li", { className: "tutorial-tip-item" }, [
              el("span", { className: "tutorial-tip-bullet", "aria-hidden": "true", textContent: String(i + 1) }),
              el("span", { textContent: tip })
            ])
          )
        )
      );
      if (cur.actions && cur.actions.length) {
        stepCard.appendChild(
          el(
            "div",
            { className: "tutorial-try-row" },
            cur.actions.map((act) =>
              el("button", {
                type: "button",
                className: "btn-outline btn-sm",
                textContent: act.label,
                onClick: () => executeTutorialAction(act.key)
              })
            )
          )
        );
      }

      const prevBtn = document.getElementById("tutorial-prev-btn");
      const nextBtn = document.getElementById("tutorial-next-btn");
      const finishBtn = document.getElementById("tutorial-finish-btn");
      const counter = document.getElementById("tutorial-step-counter");
      if (prevBtn) prevBtn.disabled = tutorialStep === 0;
      if (counter) counter.textContent = `第 ${tutorialStep + 1} / ${TUTORIAL_STEPS.length} 步`;
      const isLast = tutorialStep === TUTORIAL_STEPS.length - 1;
      if (nextBtn) nextBtn.hidden = isLast;
      if (finishBtn) finishBtn.hidden = !isLast;
    }

    // 2. 渲染完整功能与场景速查手册（惰性填充）
    const manualBody = document.getElementById("tutorial-manual-body");
    if (manualBody && !manualBody.dataset.built) {
      manualBody.dataset.built = "1";

      // 区块 A：首次上手 3 件事
      manualBody.appendChild(
        el("section", { className: "tutorial-manual-section" }, [
          el("h2", { className: "tutorial-manual-heading", textContent: "一、首次上手推荐先做这 3 件事（约 2 分钟）" }),
          el("div", { className: "tutorial-workflow-list" }, [
            el("div", { className: "tutorial-workflow-item" }, [
              el("strong", { textContent: "1. 开启 4 位数字隐私锁：" }),
              document.createTextNode("进入「设置备份」设置 4 位纯数字 PIN 码，同时保护「隐私伪装退出」和「切后台自动锁屏」。")
            ]),
            el("div", { className: "tutorial-workflow-item" }, [
              el("strong", { textContent: "2. 选好内容版本与字号：" }),
              document.createTextNode("异国/纯线上默认选「纯线上 · 异国」；字号可在设置里自由切「精致小字 / 标准适中 / 舒展阅读」。")
            ]),
            el("div", { className: "tutorial-workflow-item" }, [
              el("strong", { textContent: "3. 填一份伴侣安心画像：" }),
              document.createTextNode("在「边界与画像」写下她的专属称呼、安心开关、Aftercare 偏好与绝对雷区，失焦即自动存本地。")
            ])
          ])
        ])
      );

      // 区块 B：8 大核心板块速查与一键直达
      manualBody.appendChild(
        el("section", { className: "tutorial-manual-section" }, [
          el("h2", { className: "tutorial-manual-heading", textContent: "二、8 大核心板块速查表（点击直达）" }),
          el(
            "div",
            { className: "tutorial-module-grid" },
            TUTORIAL_MODULES.map((m) =>
              el("article", { className: "tutorial-module-card" }, [
                el("div", { className: "tutorial-module-top" }, [
                  el("h3", { className: "tutorial-module-name", textContent: m.name }),
                  el("span", { className: "tag-neutral", textContent: m.tag })
                ]),
                el("p", { className: "tutorial-module-desc", textContent: m.desc }),
                el("div", { style: "margin-top:auto;padding-top:4px;" }, [
                  el("button", {
                    type: "button",
                    className: "btn-ghost btn-sm",
                    textContent: "立即前往 →",
                    onClick: () => executeTutorialAction(m.key)
                  })
                ])
              ])
            )
          )
        ])
      );

      // 区块 C：4 大高频实战工作流
      manualBody.appendChild(
        el("section", { className: "tutorial-manual-section" }, [
          el("h2", { className: "tutorial-manual-heading", textContent: "三、高频真实场景怎么用最快？" }),
          el(
            "div",
            { className: "tutorial-workflow-list" },
            TUTORIAL_WORKFLOWS.map((wf) =>
              el("div", { className: "tutorial-workflow-item" }, [
                el("strong", { textContent: `${wf.title}：` }),
                document.createTextNode(wf.body)
              ])
            )
          )
        ])
      );

      // 区块 D：快捷键与常见问题 FAQ
      manualBody.appendChild(
        el("section", { className: "tutorial-manual-section" }, [
          el("h2", { className: "tutorial-manual-heading", textContent: "四、隐私安全、快捷键与热更新 FAQ" }),
          el(
            "div",
            { className: "tutorial-workflow-list" },
            TUTORIAL_FAQS.map((fq) =>
              el("div", { className: "tutorial-workflow-item" }, [
                el("strong", { textContent: `Q：${fq.q}` }),
                el("br"),
                document.createTextNode(`A：${fq.a}`)
              ])
            )
          )
        ])
      );
    }
  }

  function openTutorialDialog(mode, stepIdx) {
    const dlg = document.getElementById("tutorial-dialog");
    if (!dlg) return;
    if (mode === "tour" || mode === "manual") tutorialMode = mode;
    if (typeof stepIdx === "number" && stepIdx >= 0 && stepIdx < TUTORIAL_STEPS.length) {
      tutorialStep = stepIdx;
    }
    renderTutorialDialog();
    if (!dlg.open) dlg.showModal();
  }

  // --------------------------------------------------------------------------
  // 🎙 连麦随身提词板（一屏驾驶舱：计时器 + 她的安心开关 + 互动台 + 收藏/兜底话术）
  // --------------------------------------------------------------------------

  let callHudMode = "game";
  let callHudActivityId = "";
  let callHudRunning = false;
  let callHudSeconds = 0;
  let callHudTimerHandle = null;

  function formatCallDuration(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncCallHudClockUI() {
    const clockEl = document.getElementById("call-hud-timer");
    if (clockEl) clockEl.textContent = formatCallDuration(callHudSeconds);
    const toggleBtn = document.getElementById("call-hud-timer-toggle");
    if (toggleBtn) {
      toggleBtn.textContent = callHudRunning ? "暂停计时" : (callHudSeconds > 0 ? "继续计时" : "开始计时");
    }
    const tzEl = document.getElementById("call-hud-tz-pill");
    const livePill = document.getElementById("cb-live-status-pill");
    if (tzEl && livePill && livePill.textContent) {
      tzEl.textContent = livePill.textContent;
    }
  }

  function toggleCallHudTimer() {
    if (callHudRunning) {
      clearInterval(callHudTimerHandle);
      callHudTimerHandle = null;
      callHudRunning = false;
    } else {
      callHudRunning = true;
      callHudTimerHandle = setInterval(() => {
        callHudSeconds += 1;
        syncCallHudClockUI();
      }, 1000);
    }
    syncCallHudClockUI();
  }

  function resetCallHudTimer() {
    if (callHudTimerHandle) {
      clearInterval(callHudTimerHandle);
      callHudTimerHandle = null;
    }
    callHudRunning = false;
    callHudSeconds = 0;
    syncCallHudClockUI();
  }

  function pickCallHudActivity(avoidId) {
    if (callHudMode === "script" && GAMES_DATA && GAMES_DATA.scripts.length) {
      const pool = GAMES_DATA.scripts.filter((x) => x.id !== avoidId);
      const list = pool.length ? pool : GAMES_DATA.scripts;
      return list[Math.floor(Math.random() * list.length)];
    }
    if (callHudMode === "qcard" && CB_DATA && CB_DATA.questionCards && CB_DATA.questionCards.length) {
      const pool = CB_DATA.questionCards.filter((x) => x.id !== avoidId);
      const list = pool.length ? pool : CB_DATA.questionCards;
      return list[Math.floor(Math.random() * list.length)];
    }
    if (GAMES_DATA && GAMES_DATA.games.length) {
      const unplayed = GAMES_DATA.games.filter((x) => !state.playedGames[x.id] && x.id !== avoidId);
      const pool = unplayed.length ? unplayed : GAMES_DATA.games.filter((x) => x.id !== avoidId);
      const list = pool.length ? pool : GAMES_DATA.games;
      return list[Math.floor(Math.random() * list.length)];
    }
    return null;
  }

  function renderCallHudDialog() {
    syncCallHudClockUI();

    const swWrap = document.getElementById("call-hud-safewords");
    if (swWrap) renderSafewordPills(swWrap);

    const partnerBox = document.getElementById("call-hud-partner-box");
    if (partnerBox) {
      partnerBox.innerHTML = "";
      const pm = state.partnerMemo || {};
      const rows = [
        pm.nickname ? { k: "专属称呼", v: pm.nickname, warn: false } : null,
        pm.calm ? { k: "瞬间安心开关", v: pm.calm, warn: false } : null,
        pm.aftercare ? { k: "Aftercare 偏好", v: pm.aftercare, warn: false } : null,
        pm.triggers ? { k: "绝对避雷点", v: pm.triggers, warn: true } : null
      ].filter(Boolean);

      if (!rows.length) {
        partnerBox.appendChild(
          el("div", { className: "call-hud-memo-row" }, [
            el("strong", { textContent: "尚未填写伴侣安心画像：" }),
            document.createTextNode("点击右上角「编辑画像 →」记下她的爱称、安心开关与绝对雷区，以后每次连麦一屏就能看见。")
          ])
        );
      } else {
        rows.forEach((r) => {
          partnerBox.appendChild(
            el("div", { className: `call-hud-memo-row${r.warn ? " is-warn" : ""}` }, [
              el("strong", { textContent: `${r.k}：` }),
              document.createTextNode(r.v)
            ])
          );
        });
      }
    }

    const actBox = document.getElementById("call-hud-activity-box");
    document.querySelectorAll("#call-hud-act-mode .chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.hudmode === callHudMode);
    });
    if (actBox) {
      actBox.innerHTML = "";
      let actItem = null;
      if (callHudMode === "script" && GAMES_DATA) {
        actItem = GAMES_DATA.scripts.find((x) => x.id === callHudActivityId) || pickCallHudActivity("");
      } else if (callHudMode === "qcard" && CB_DATA && CB_DATA.questionCards) {
        actItem = CB_DATA.questionCards.find((x) => x.id === callHudActivityId) || pickCallHudActivity("");
      } else if (GAMES_DATA) {
        actItem = GAMES_DATA.games.find((x) => x.id === callHudActivityId) || pickCallHudActivity("");
      }

      if (actItem) {
        callHudActivityId = actItem.id;
        if (callHudMode === "script") {
          actBox.appendChild(
            el("div", { className: "call-hud-line-card" }, [
              el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" }, [
                el("strong", { textContent: `《${actItem.title}》` }),
                el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "复制整本", onClick: () => copyPlainText(buildFullScriptCopyText(actItem), `已复制完整剧本《${actItem.title}》`) })
              ]),
              el("p", { className: "card-sub", style: "margin:0;", textContent: `${actItem.vibe} · ${actItem.setup}` })
            ])
          );
          actItem.acts.forEach((a, i) => {
            actBox.appendChild(
              el("div", { className: "call-hud-line-card" }, [
                el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" }, [
                  el("span", { className: i === 2 ? "tag-burgundy" : i === 3 ? "tag-sage" : "tag-gold", textContent: a.stage }),
                  el("div", { style: "display:flex;gap:4px;" }, [
                    createSpeakBtn(a.en, "🔊"),
                    el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(a.en, `已复制 ${a.stage} 英文台词`) })
                  ])
                ]),
                el("p", { className: "rescue-reply-zh", textContent: a.zh }),
                el("p", { className: "rescue-reply-en", textContent: a.en })
              ])
            );
          });
        } else if (callHudMode === "qcard") {
          actBox.appendChild(
            el("div", { className: "call-hud-line-card" }, [
              el("span", { className: getQCardLevelClass(actItem.level), style: "align-self:flex-start;", textContent: `深度对话卡 · ${actItem.level}` }),
              el("p", { className: "rescue-reply-zh", textContent: actItem.zh }),
              el("p", { className: "rescue-reply-en", textContent: actItem.en }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(actItem.en, "🔊 听发音", "btn-outline btn-sm"),
                el("button", { type: "button", className: "btn-primary btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(actItem.en, "已复制英文深度问题") }),
                el("button", { type: "button", className: "btn-ghost btn-sm", textContent: "双语", onClick: () => copyPlainText(`${actItem.en}\n${actItem.zh}`, "已复制中英双语问题") })
              ])
            ])
          );
        } else {
          actBox.appendChild(
            el("div", { className: "call-hud-line-card" }, [
              el("div", { style: "display:flex;align-items:center;gap:6px;flex-wrap:wrap;" }, [
                el("span", { className: "tag-gold", textContent: getGameCatName(actItem.cat) }),
                el("span", { className: "tag-neutral", textContent: `${actItem.mode} · ${actItem.duration}` })
              ]),
              el("strong", { textContent: actItem.title }),
              el("p", { className: "card-sub", style: "margin:0;", textContent: actItem.rules }),
              el("p", { className: "rescue-reply-zh", textContent: `开局邀约：${actItem.inviteZh}` }),
              el("p", { className: "rescue-reply-en", textContent: actItem.inviteEn }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(actItem.inviteEn, "🔊 听邀约", "btn-outline btn-sm"),
                el("button", { type: "button", className: "btn-primary btn-sm", textContent: "Copy 邀约 EN", onClick: () => copyPlainText(actItem.inviteEn, "已复制英文开局邀约") })
              ])
            ])
          );
          actBox.appendChild(
            el("div", { className: "call-hud-line-card" }, [
              el("span", { className: "tag-burgundy", style: "align-self:flex-start;", textContent: "彩蛋奖惩" }),
              el("p", { className: "rescue-reply-zh", textContent: actItem.rewardZh }),
              el("p", { className: "rescue-reply-en", textContent: actItem.rewardEn }),
              el("div", { className: "rescue-copy-row" }, [
                createSpeakBtn(actItem.rewardEn, "🔊 听彩蛋", "btn-outline btn-sm"),
                el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy 彩蛋 EN", onClick: () => copyPlainText(actItem.rewardEn, "已复制英文奖惩彩蛋") })
              ])
            ])
          );
        }
      }
    }

    const linesBox = document.getElementById("call-hud-lines-box");
    if (linesBox) {
      linesBox.innerHTML = "";
      const quickPool = [];
      (state.customLines || []).slice(0, 3).forEach((c) => {
        if (c.en || c.zh) quickPool.push({ tag: `私房 · ${c.tag || "常用"}`, zh: c.zh || "", en: c.en || "" });
      });
      if (SPICY_DATA) {
        SPICY_DATA.lines.filter((x) => state.favoriteSpicyLines && state.favoriteSpicyLines[x.id]).slice(0, 3).forEach((x) => {
          quickPool.push({ tag: "收藏语录", zh: x.zh, en: x.en });
        });
      }
      if (RESCUE_DATA) {
        RESCUE_DATA.items.filter((x) => state.favoriteRescues && state.favoriteRescues[x.id]).slice(0, 2).forEach((x) => {
          quickPool.push({ tag: "收藏急救", zh: x.replyCalmZh, en: x.replyCalmEn });
        });
      }
      if (CHECKINS_DATA) {
        CHECKINS_DATA.items.filter((x) => state.favoriteCheckins && state.favoriteCheckins[x.id]).slice(0, 2).forEach((x) => {
          quickPool.push({ tag: "收藏日签", zh: x.zh, en: x.en });
        });
      }
      if (!quickPool.length) {
        quickPool.push(
          { tag: "连麦定锚", zh: "别急，深吸一口气慢慢说，我今晚全部耐心都留给你。", en: "No rush—take a slow breath and tell me at your own pace. You have my full attention tonight." },
          { tag: "声控升温", zh: "你刚才说话停顿那一下，声音软得有点犯规。", en: "That little pause in your voice just now? Way too soft—almost unfair." },
          { tag: "轻主导接管", zh: "听我的，今晚先别想烦心事，把接下来的二十分钟交给我。", en: "Listen to me—drop the stress for tonight and let me take the lead for the next twenty minutes." },
          { tag: "挂断前安抚", zh: "挂断后乖乖喝口温水盖好被子，明天一早我还在这里。", en: "After we hang up, drink some warm water and get cozy—I'll be right back here in the morning." }
        );
      }

      quickPool.slice(0, 5).forEach((item) => {
        linesBox.appendChild(
          el("div", { className: "call-hud-line-card" }, [
            el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" }, [
              el("span", { className: "tag-neutral", textContent: item.tag }),
              el("div", { style: "display:flex;gap:4px;" }, [
                item.en ? createSpeakBtn(item.en, "🔊") : null,
                item.en ? el("button", { type: "button", className: "btn-outline btn-sm", textContent: "Copy EN", onClick: () => copyPlainText(item.en, "已复制连麦英文话术") }) : null,
                item.zh && !item.en ? el("button", { type: "button", className: "btn-outline btn-sm", textContent: "复制", onClick: () => copyPlainText(item.zh, "已复制话术") }) : null
              ])
            ]),
            item.zh ? el("p", { className: "rescue-reply-zh", textContent: item.zh }) : null,
            item.en ? el("p", { className: "rescue-reply-en", textContent: item.en }) : null
          ])
        );
      });
    }
  }

  function openCallHudDialog() {
    const dlg = document.getElementById("call-hud-dialog");
    if (!dlg) return;
    renderCallHudDialog();
    if (!dlg.open) dlg.showModal();
  }

  // --------------------------------------------------------------------------
  // 全局快捷搜索（Ctrl+K · 支持分板块筛选与私房/收藏秒搜）
  // --------------------------------------------------------------------------

  function runGlobalSearch(rawQuery) {
    const q = (rawQuery || "").trim().toLowerCase();
    const box = document.getElementById("global-search-results");
    const metaEl = document.getElementById("global-search-meta");
    box.innerHTML = "";

    const want = (sc) => globalSearchScope === "all" || globalSearchScope === sc;
    const matchAllWhenScoped = (sc) => !q && globalSearchScope === sc;
    const hits = [];

    // 0. 检索个人私房话术与全站收藏（scope: pocket）
    if (want("pocket") && (q || matchAllWhenScoped("pocket"))) {
      (state.customLines || []).forEach((item) => {
        const hay = `${item.tag} ${item.zh} ${item.en} ${item.note} 私房 收藏 口袋`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "pocket",
            type: `私房 · ${item.tag || "专属"}`,
            tagCls: "tag-gold",
            title: (item.zh || item.en || "").slice(0, 44),
            snippet: item.en && item.zh ? item.en.slice(0, 68) : (item.note || "点击打开实战口袋直接复制"),
            onSelect: () => openPocketDialog("custom")
          });
        }
      });
      if (matchAllWhenScoped("pocket")) {
        // 选中「私房与收藏」无关键词时顺带展示所有收藏项
        if (RESCUE_DATA) {
          RESCUE_DATA.items.filter((x) => state.favoriteRescues[x.id]).forEach((item) => {
            hits.push({
              scope: "pocket",
              type: "收藏急救",
              tagCls: "tag-sage",
              title: item.sheSaysZh.slice(0, 40),
              snippet: item.replyCalmZh.slice(0, 68),
              onSelect: () => openPocketDialog("rescue")
            });
          });
        }
        if (SPICY_DATA) {
          SPICY_DATA.lines.filter((x) => state.favoriteSpicyLines[x.id]).forEach((item) => {
            hits.push({
              scope: "pocket",
              type: "收藏语录",
              tagCls: "tag-burgundy",
              title: item.zh.slice(0, 40),
              snippet: item.en.slice(0, 68),
              onSelect: () => openPocketDialog("spicy")
            });
          });
        }
        if (DYNAMICS_DATA) {
          DYNAMICS_DATA.items.filter((x) => state.favoriteDynamics[x.id]).forEach((item) => {
            hits.push({
              scope: "pocket",
              type: "收藏博弈",
              tagCls: "tag-gold",
              title: item.title,
              snippet: item.move.slice(0, 68),
              onSelect: () => openPocketDialog("dynamics")
            });
          });
        }
      }
    }

    // 1. 检索 24 节指南与个人笔记（scope: guide）
    if (want("guide")) {
      getAllLessonsFlat().forEach((l) => {
        const note = state.lessonNotes[l.id] || "";
        const hay = `${l.title} ${l.core} ${l.pitfall} ${l.script} ${l.action} ${note}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "guide",
            type: "五维指南",
            tagCls: "tag-gold",
            title: l.title,
            snippet: l.core.slice(0, 70) + "…",
            onSelect: () => jumpToLesson(l.id)
          });
        }
      });
    }

    // 1b. 检索 100 个中英双语核心术语（scope: guide）
    if (want("guide") && GLOSSARY_DATA && (q || matchAllWhenScoped("guide"))) {
      GLOSSARY_DATA.terms.forEach((t) => {
        const hay = `${t.term} ${t.cn} ${t.brief} ${t.onlineUsage} ${t.misconception} 术语 词典`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "guide",
            type: "核心术语",
            tagCls: "tag-gold",
            title: `${t.term} · ${t.cn}`,
            snippet: t.brief.slice(0, 70),
            onSelect: () => {
              glossaryMode = "dict";
              glossaryCatFilter = "all";
              glossaryStateFilter = "all";
              glossarySearchQuery = "";
              const gs = document.getElementById("glossary-search-input");
              if (gs) gs.value = "";
              document.querySelectorAll("#glossary-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cat === "all"));
              document.querySelectorAll("#glossary-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.gstate === "all"));
              switchView("guide", () => {
                activateTab(document.getElementById("gtab-glossary"), false);
                renderGlossary();
                document.getElementById(`term-card-${t.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 1c. 检索 150 条男女两性博弈知识库（scope: dynamics）
    if (want("dynamics") && DYNAMICS_DATA && Array.isArray(DYNAMICS_DATA.items) && (q || matchAllWhenScoped("dynamics"))) {
      DYNAMICS_DATA.items.forEach((item) => {
        const catMeta = getDynamicsCatMeta(item.cat);
        const hay = `${item.title} ${item.principle} ${item.signal} ${item.move} ${item.trap} ${catMeta.name} ${catMeta.en} 博弈 两性`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "dynamics",
            type: `博弈 · ${catMeta.name}`,
            tagCls: "tag-burgundy",
            title: item.title,
            snippet: item.principle.slice(0, 72) + (item.principle.length > 72 ? "…" : ""),
            onSelect: () => {
              dynamicsCatFilter = "all";
              dynamicsStateFilter = "all";
              dynamicsSearchQuery = "";
              dynamicsSpotlightId = item.id;
              const ds = document.getElementById("dynamics-search-input");
              if (ds) ds.value = "";
              document.querySelectorAll("#dynamics-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.dcat === "all"));
              document.querySelectorAll("#dynamics-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.dstate === "all"));
              switchView("guide", () => {
                activateTab(document.getElementById("gtab-dynamics"), false);
                renderDynamics();
                document.getElementById(`dyn-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 2. 检索 5 个模拟副本
    const scenarios = getSimScenarios();
    scenarios.forEach((sc) => {
      const hay = `${sc.title} ${sc.brief}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          type: "情景演练",
          tagCls: "tag-sage",
          title: sc.title,
          snippet: sc.brief.slice(0, 70) + "…",
          onSelect: () => jumpToSim(sc.id)
        });
      }
    });

    // 3. 检索 6 套应急话术
    DATA.playbooks.forEach((pb) => {
      const hay = `${pb.title} ${pb.mantra} ${pb.doSay} ${pb.tag}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          type: "话术锦囊",
          tagCls: "tag-burgundy",
          title: pb.title,
          snippet: pb.doSay.slice(0, 70) + "…",
          onSelect: () => {
            switchView("toolkit", () => {
              activateTab(document.getElementById("tab-playbook"), false);
              const d = document.querySelector(`details[data-playbook-id="${CSS.escape(pb.id)}"]`);
              if (d) {
                d.open = true;
                syncPlaybookExpandButton();
                d.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            });
          }
        });
      }
    });

    // 4. 检索八类伴侣性格应对策略
    if (Array.isArray(DATA.personalityStrategies)) {
      DATA.personalityStrategies.forEach((ps) => {
        const hay = `${ps.name} ${ps.signals} ${ps.coreNeed} ${ps.measures.join(" ")} ${ps.script} ${ps.taboo} ${ps.tags.join(" ")}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            type: "性格适配",
            tagCls: "tag-sage",
            title: ps.name,
            snippet: ps.coreNeed.slice(0, 70),
            onSelect: () => {
              personalityTagFilter = "all";
              document.querySelectorAll("#personality-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.ptag === "all"));
              switchView("boundaries", () => {
                activateTab(document.getElementById("btab-personality"), false);
                const d = document.querySelector(`details[data-personality-id="${CSS.escape(ps.id)}"]`);
                if (d) {
                  d.open = true;
                  d.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              });
            }
          });
        }
      });
    }

    // 4b. 检索朋友转恋人过渡工具
    if (q && "朋友转恋人过渡 暧昧 破冰 表白 哥们 升温 绿灯 退场".includes(q)) {
      hits.push({
        type: "过渡工具",
        tagCls: "tag-sage",
        title: "朋友 → 恋人五阶平稳过渡与信号评估雷达",
        snippet: "五阶段里程碑打卡 + 绿/黄/红灯窗口期判断 + 4 套过渡现场话术",
        onSelect: () => {
          switchView("boundaries", () => activateTab(document.getElementById("btab-transition"), false));
        }
      });
    }

    // 4c. 检索跨国纯线上实用工具（中国⇄叙利亚）
    if (CB_DATA && q && "跨国 叙利亚 时差 双时钟 连麦 窗口 约会 抽卡 呼吸 录音 声音 低网速".includes(q)) {
      hits.push({
        type: "跨国工具",
        tagCls: "tag-burgundy",
        title: "中叙跨国纯线上工具箱（双时钟 / 约会抽卡 / 稳态呼吸与声音）",
        snippet: `中国 ⇄ 叙利亚实时双时钟与黄金连麦窗、${CB_DATA.onlineDates.length}套双语约会、${CB_DATA.questionCards.length}张深度抽卡与${CB_DATA.voiceScripts.length}套声线语料`,
        onSelect: () => switchView("crossborder")
      });
    }

    // 4d. 检索 30 套跨国纯线上约会与 100 张双语对话卡
    if (CB_DATA && q) {
      CB_DATA.onlineDates.forEach((d) => {
        if (`${d.title} ${d.mood} ${d.desc} ${d.zhInvite} ${d.enInvite}`.toLowerCase().includes(q)) {
          hits.push({
            type: "线上约会",
            tagCls: "tag-gold",
            title: d.title,
            snippet: d.desc.slice(0, 70),
            onSelect: () => {
              cbDateMoodFilter = "all";
              cbPickedDateId = d.id;
              document.querySelectorAll("#cb-date-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.dmood === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-dates"), false);
                renderCrossBorderDatesAndCards();
                document.getElementById(`cb-date-${d.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });

      CB_DATA.questionCards.forEach((card) => {
        if (`${card.zh} ${card.en} ${card.level}`.toLowerCase().includes(q)) {
          hits.push({
            type: "双语对话卡",
            tagCls: "tag-sage",
            title: card.zh.slice(0, 42) + (card.zh.length > 42 ? "…" : ""),
            snippet: `${card.level} · ${card.en.slice(0, 62)}`,
            onSelect: () => {
              cbQLevelFilter = "all";
              cbCurrentQCardId = card.id;
              document.querySelectorAll("#cb-qcard-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.qlevel === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-dates"), false);
                renderCrossBorderDatesAndCards();
                document.getElementById("cb-qcard-display")?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 4e. 检索 250 句中英双语调戏与轻 S 气场语录库（scope: spicy）
    if (want("spicy") && SPICY_DATA && (q || matchAllWhenScoped("spicy"))) {
      SPICY_DATA.lines.forEach((item) => {
        const catMeta = getSpicyCatMeta(item.cat);
        if (!q || `${item.zh} ${item.en} ${item.cue} ${catMeta.name} ${catMeta.en} 调戏 撩拨 强势 脏话 微辣 傲娇 轻s`.toLowerCase().includes(q)) {
          hits.push({
            scope: "spicy",
            type: `语录 · ${catMeta.name}`,
            tagCls: item.spice === 3 ? "tag-burgundy" : "tag-gold",
            title: item.zh.slice(0, 42) + (item.zh.length > 42 ? "…" : ""),
            snippet: item.en.slice(0, 68),
            onSelect: () => {
              spicyCatFilter = "all";
              spicySpiceFilter = "all";
              spicySearchQuery = "";
              spicyCurrentId = item.id;
              const inp = document.getElementById("spicy-search-input");
              if (inp) inp.value = "";
              document.querySelectorAll("#spicy-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.scat === "all"));
              document.querySelectorAll("#spicy-spice-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.sspice === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-spicy"), false);
                renderSpicyLines();
                document.getElementById(`spicy-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 4f. 检索 100 场景跨国实战高情商回复急救库（scope: rescue）
    if (want("rescue") && RESCUE_DATA && Array.isArray(RESCUE_DATA.items) && (q || matchAllWhenScoped("rescue"))) {
      RESCUE_DATA.items.forEach((item) => {
        const catMeta = getRescueCatMeta(item.cat);
        const hay = `${item.sheSaysZh} ${item.sheSaysEn} ${item.subtext} ${item.avoid} ${item.replyCalmZh} ${item.replyCalmEn} ${item.replyBoldZh} ${item.replyBoldEn} ${catMeta.name} 回复 急救 高情商`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "rescue",
            type: `急救 · ${catMeta.name}`,
            tagCls: "tag-sage",
            title: item.sheSaysZh.slice(0, 40) + (item.sheSaysZh.length > 40 ? "…" : ""),
            snippet: item.replyCalmZh.slice(0, 68) + (item.replyCalmZh.length > 68 ? "…" : ""),
            onSelect: () => {
              rescueCatFilter = "all";
              rescueFavOnly = false;
              rescueSearchQuery = "";
              rescueSpotlightId = item.id;
              const ri = document.getElementById("rescue-search-input");
              if (ri) ri.value = "";
              document.querySelectorAll("#rescue-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.rcat === "all"));
              document.querySelectorAll("#rescue-fav-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.rfav === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-rescue"), false);
                renderReplyRescues();
                document.getElementById(`rescue-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 4g. 检索 30 套线上升温小游戏 + 10 套沉浸互动剧本（scope: spicy）
    if (want("spicy") && GAMES_DATA && (q || matchAllWhenScoped("spicy"))) {
      GAMES_DATA.games.forEach((item) => {
        const hay = `${item.title} ${item.rules} ${item.inviteZh} ${item.inviteEn} ${item.rewardZh} ${getGameCatName(item.cat)} 游戏 连麦 小游戏`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "spicy",
            type: `游戏 · ${getGameCatName(item.cat)}`,
            tagCls: "tag-gold",
            title: item.title,
            snippet: item.inviteZh.slice(0, 68) + (item.inviteZh.length > 68 ? "…" : ""),
            onSelect: () => {
              gamesMode = "games";
              gamesCatFilter = "all";
              gamesStateFilter = "all";
              gamesSearchQuery = "";
              gamesSpotlightId = item.id;
              const gi = document.getElementById("games-search-input");
              if (gi) gi.value = "";
              document.querySelectorAll("#games-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.gcat === "all"));
              document.querySelectorAll("#games-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.gmstate === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-games"), false);
                renderGamesAndScripts();
                document.getElementById(`game-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });

      GAMES_DATA.scripts.forEach((sc) => {
        const hay = `${sc.title} ${sc.vibe} ${sc.setup} ${sc.acts.map((a) => `${a.zh} ${a.en}`).join(" ")} 剧本 角色 互动`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "spicy",
            type: "沉浸剧本",
            tagCls: "tag-burgundy",
            title: `《${sc.title}》`,
            snippet: `${sc.vibe} · ${sc.setup.slice(0, 56)}`,
            onSelect: () => {
              gamesMode = "scripts";
              gamesStateFilter = "all";
              gamesSearchQuery = "";
              gamesSpotlightId = sc.id;
              const gi = document.getElementById("games-search-input");
              if (gi) gi.value = "";
              document.querySelectorAll("#games-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.gmstate === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-games"), false);
                renderGamesAndScripts();
                document.getElementById(`game-card-${sc.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 4h. 检索 60 句跨时区早安/晚安/想你双语日签（scope: spicy）
    if (want("spicy") && CHECKINS_DATA && (q || matchAllWhenScoped("spicy"))) {
      CHECKINS_DATA.items.forEach((item) => {
        const slotMeta = getCheckinSlotMeta(item.slot);
        const hay = `${item.title} ${item.zh} ${item.en} ${item.tip} ${slotMeta.name} ${getCheckinToneName(item.tone)} 早安 晚安 想你 日签`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            scope: "spicy",
            type: "跨时区日签",
            tagCls: "tag-gold",
            title: item.title,
            snippet: `${slotMeta.short} · ${item.zh.slice(0, 52)}`,
            onSelect: () => {
              checkinsSlotFilter = "all";
              checkinsToneFilter = "all";
              checkinsSearchQuery = "";
              checkinsSpotlightId = item.id;
              const ci = document.getElementById("checkins-search-input");
              if (ci) ci.value = "";
              document.querySelectorAll("#checkins-slot-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cslot === "all"));
              document.querySelectorAll("#checkins-tone-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.ctone === "all"));
              switchView("crossborder", () => {
                activateTab(document.getElementById("cbtab-checkins"), false);
                renderDailyCheckins();
                document.getElementById(`checkin-card-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        }
      });
    }

    // 5. 检索五段位认证考试（scope: guide）
    if (want("guide") && EXAM_DATA && q) {
      EXAM_DATA.tiers.forEach((tier) => {
        if (`段位考试 ${tier.name} ${tier.tagline}`.toLowerCase().includes(q)) {
          const tierCnt = EXAM_DATA.questions.filter((item) => item.tier === tier.id).length;
          hits.push({
            scope: "guide",
            type: "段位考试",
            tagCls: "tag-burgundy",
            title: `${tier.name}认证考试（${tierCnt} 题）`,
            snippet: tier.tagline,
            onSelect: () => {
              switchView("exam", () => startExam("tier", tier.id));
            }
          });
        }
      });
    }

    // 5b. 检索个人边界条款、修行预设与复盘日志（scope: personal）
    if (want("personal") && (q || matchAllWhenScoped("personal"))) {
      state.boundaries.forEach((b) => {
        if (!q || `${b.title} ${b.note} ${b.category} 边界`.toLowerCase().includes(q)) {
          hits.push({
            scope: "personal",
            type: "边界协议",
            tagCls: "tag-neutral",
            title: b.title,
            snippet: b.note || `分类：${b.category}`,
            onSelect: () => switchView("boundaries", () => activateTab(document.getElementById("btab-protocol"), false))
          });
        }
      });

      const activePresets = getHabitPresets() || [];
      if (activePresets.length && q) {
        activePresets.forEach((pr) => {
          if (`${pr.title} ${pr.detail} ${getPackName(pr.pack)}`.toLowerCase().includes(q)) {
            hits.push({
              scope: "personal",
              type: "修行预设",
              tagCls: "tag-gold",
              title: pr.title,
              snippet: pr.detail.slice(0, 70),
              onSelect: () => {
                habitPackFilter = pr.pack;
                switchView("habits", () => {
                  document.getElementById("habit-presets-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                });
              }
            });
          }
        });
      }

      state.journals.forEach((j) => {
        if (!q || `${j.title} ${j.highlight} ${j.reflect} ${j.tag} 日志 复盘`.toLowerCase().includes(q)) {
          hits.push({
            scope: "personal",
            type: "复盘日志",
            tagCls: "tag-neutral",
            title: `${j.date} · ${j.title}`,
            snippet: (j.highlight || j.reflect || "").slice(0, 70),
            onSelect: () => switchView("journal")
          });
        }
      });
    }

    // 对其它未显式打 scope 的引导项按板块过滤
    const scopedHits = globalSearchScope === "all"
      ? hits
      : hits.filter((h) => (h.scope || "guide") === globalSearchScope);

    const limit = (q || globalSearchScope !== "all") ? 36 : 8;
    const displayHits = scopedHits.slice(0, limit);

    if (metaEl) {
      if (!q && globalSearchScope === "all") {
        metaEl.textContent = "默认推荐 · 输入关键词或切换上方板块，可秒搜全站 800+ 条知识与私房收藏";
      } else if (scopedHits.length === 0) {
        metaEl.textContent = "当前板块下未找到匹配条目";
      } else if (scopedHits.length > limit) {
        metaEl.textContent = `共命中 ${scopedHits.length} 条，展示前 ${limit} 条（可切换上方板块更精准）`;
      } else {
        metaEl.textContent = `共找到 ${scopedHits.length} 条匹配`;
      }
    }

    if (displayHits.length === 0) {
      box.appendChild(
        el("div", {
          className: "empty-state",
          textContent: q
            ? `当前板块下未找到包含“${rawQuery}”的条目，试试切回「全部板块」或换个关键词。`
            : "该板块下暂无可展示的个人收藏或记录，先去收藏或添加一条吧。"
        })
      );
      return;
    }

    displayHits.forEach((h) => {
      box.appendChild(
        el("button", {
          type: "button",
          className: "search-hit-btn",
          onClick: () => {
            document.getElementById("search-dialog").close("selected");
            h.onSelect();
          }
        }, [
          el("div", { className: "search-hit-top" }, [
            el("strong", { textContent: h.title }),
            el("span", { className: h.tagCls, textContent: h.type })
          ]),
          el("span", { className: "search-hit-snippet", textContent: h.snippet })
        ])
      );
    });
  }

  function openSearchDialog() {
    const dlg = document.getElementById("search-dialog");
    const inp = document.getElementById("global-search-input");
    globalSearchScope = "all";
    document.querySelectorAll("#global-search-scope .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.scope === "all"));
    inp.value = "";
    runGlobalSearch("");
    dlg.showModal();
    inp.focus();
  }

  // --------------------------------------------------------------------------
  // 隐私伪装模式（SVG 进度环番茄钟 + 4 位密码防绕过退出校验）
  // --------------------------------------------------------------------------

  const POMO_RING_CIRCUMFERENCE = 2 * Math.PI * 78;
  let pomoTotalSeconds = 25 * 60;
  let pomoSeconds = 25 * 60;
  let pomoInterval = null;
  let lastEscTime = 0;

  function renderPomoDisplay() {
    const m = String(Math.floor(pomoSeconds / 60)).padStart(2, "0");
    const s = String(pomoSeconds % 60).padStart(2, "0");
    const display = document.getElementById("pomo-display");
    if (display) display.textContent = `${m}:${s}`;
    const ring = document.getElementById("pomo-ring-progress");
    if (ring) {
      const ratio = pomoTotalSeconds > 0 ? pomoSeconds / pomoTotalSeconds : 0;
      const offset = POMO_RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ratio)));
      ring.style.strokeDasharray = POMO_RING_CIRCUMFERENCE.toFixed(2);
      ring.style.strokeDashoffset = offset.toFixed(2);
    }
  }

  function exitDiscreetUnlocked() {
    const overlay = document.getElementById("discreet-overlay");
    if (overlay) overlay.hidden = true;
    setDiscreetLockedPersisted(false);
    document.title = "Cadence · 个人主导力修习与成长手账";
  }

  function toggleDiscreetMode(forceState) {
    const overlay = document.getElementById("discreet-overlay");
    if (!overlay) return;
    const show = typeof forceState === "boolean" ? forceState : overlay.hidden;
    if (show) {
      stopSpeaking();
      document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close("discreet"));
      hideLockScreen();
      overlay.hidden = false;
      document.title = "Focus Timer · 专注阅读笔记";
      setDiscreetLockedPersisted(shouldLockDiscreetExit());
      syncPinUI();
      renderPomoDisplay();
    } else if (shouldLockDiscreetExit()) {
      showLockScreen("discreet-exit");
    } else {
      exitDiscreetUnlocked();
    }
  }

  function initDiscreetMode() {
    renderPomoDisplay();
    document.getElementById("enter-discreet-btn")?.addEventListener("click", () => toggleDiscreetMode(true));
    document.getElementById("exit-discreet-btn")?.addEventListener("click", () => toggleDiscreetMode(false));

    document.addEventListener("keydown", (e) => {
      // Ctrl+K / Cmd+K 打开全局搜索（未锁屏、未伪装时）
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (!document.getElementById("pin-lock-overlay").hidden) return;
        if (!document.getElementById("discreet-overlay").hidden) return;
        e.preventDefault();
        openSearchDialog();
        return;
      }

      if (e.key !== "Escape") return;
      if (!document.getElementById("pin-lock-overlay").hidden) return;
      if (document.querySelector("dialog[open]")) return;
      const now = Date.now();
      if (now - lastEscTime < 420) {
        toggleDiscreetMode();
        lastEscTime = 0;
      } else {
        lastEscTime = now;
      }
    });

    const toggleBtn = document.getElementById("pomo-toggle-btn");
    // 15 / 25 / 45 分钟时长预设切换
    document.querySelectorAll("#pomo-presets .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const mins = Number(chip.dataset.mins) || 25;
        clearInterval(pomoInterval);
        pomoInterval = null;
        pomoTotalSeconds = mins * 60;
        pomoSeconds = pomoTotalSeconds;
        document.querySelectorAll("#pomo-presets .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        if (toggleBtn) toggleBtn.textContent = "开始专注";
        renderPomoDisplay();
      });
    });

    toggleBtn?.addEventListener("click", () => {
      if (pomoInterval) {
        clearInterval(pomoInterval);
        pomoInterval = null;
        toggleBtn.textContent = "继续专注";
      } else {
        if (pomoSeconds <= 0) pomoSeconds = pomoTotalSeconds;
        toggleBtn.textContent = "暂停";
        pomoInterval = setInterval(() => {
          if (pomoSeconds > 0) {
            pomoSeconds--;
            renderPomoDisplay();
          } else {
            clearInterval(pomoInterval);
            pomoInterval = null;
            toggleBtn.textContent = "开始专注";
          }
        }, 1000);
      }
    });

    document.getElementById("pomo-reset-btn")?.addEventListener("click", () => {
      clearInterval(pomoInterval);
      pomoInterval = null;
      pomoSeconds = pomoTotalSeconds;
      if (toggleBtn) toggleBtn.textContent = "开始专注";
      renderPomoDisplay();
    });
  }

  // --------------------------------------------------------------------------
  // 全局事件绑定
  // --------------------------------------------------------------------------

  function bindEvents() {
    document.querySelectorAll("#main-nav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.jump));
    });

    // 双版本切换按钮（纯线上 · 异国 vs 全场景 · 含线下，桌面端 + 手机端同步）
    document.querySelectorAll("#edition-switcher .mode-btn, #mobile-edition-switcher .mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchEdition(btn.dataset.edition));
    });

    // 手机端顶部栏、底部导航栏与「更多功能」抽屉事件
    document.getElementById("open-pocket-btn")?.addEventListener("click", () => openPocketDialog("all"));
    document.getElementById("mobile-pocket-btn")?.addEventListener("click", () => openPocketDialog("all"));
    document.getElementById("mobile-open-call-hud-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("hud");
      openCallHudDialog();
    });
    document.getElementById("mobile-open-pocket-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("pocket");
      openPocketDialog("all");
    });
    document.getElementById("mobile-search-btn")?.addEventListener("click", openSearchDialog);
    document.getElementById("mobile-sos-btn")?.addEventListener("click", () => {
      document.getElementById("open-sos-btn")?.click();
    });
    document.getElementById("mobile-discreet-btn")?.addEventListener("click", () => toggleDiscreetMode(true));

    document.querySelectorAll("#mobile-bottom-nav .mnav-item[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    const mobileMoreDialog = document.getElementById("mobile-more-dialog");
    document.getElementById("mobile-more-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && !mobileMoreDialog.open) mobileMoreDialog.showModal();
    });
    document.querySelectorAll("#mobile-more-dialog [data-mobile-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
        switchView(btn.dataset.mobileView);
      });
    });
    document.getElementById("mobile-jump-spicy-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-spicy"), false);
        renderSpicyLines();
      });
    });
    document.getElementById("mobile-jump-dynamics-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
      switchView("guide", () => {
        activateTab(document.getElementById("gtab-dynamics"), false);
        renderDynamics();
      });
    });
    document.getElementById("mobile-jump-rescue-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-rescue"), false);
        renderReplyRescues();
      });
    });
    document.getElementById("mobile-jump-games-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-games"), false);
        renderGamesAndScripts();
      });
    });
    document.getElementById("mobile-jump-checkins-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("nav");
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-checkins"), false);
        renderDailyCheckins();
      });
    });
    document.getElementById("mobile-open-tutorial-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("tutorial");
      openTutorialDialog("tour");
    });
    document.getElementById("mobile-open-sos-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("sos");
      document.getElementById("open-sos-btn")?.click();
    });
    document.getElementById("mobile-open-settings-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("settings");
      document.getElementById("open-settings-btn")?.click();
    });
    document.getElementById("mobile-open-discreet-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("discreet");
      toggleDiscreetMode(true);
    });
    document.getElementById("mobile-lock-now-btn")?.addEventListener("click", () => {
      if (mobileMoreDialog && mobileMoreDialog.open) mobileMoreDialog.close("lock");
      if (getStoredPinHash()) showLockScreen("startup");
    });

    // 全局搜索与板块筛选（110ms 防抖避免高速打字重绘卡顿）
    document.getElementById("open-search-btn").addEventListener("click", openSearchDialog);
    document.getElementById("global-search-input").addEventListener("input", debounce((e) => runGlobalSearch(e.target.value), 110));
    document.querySelectorAll("#global-search-scope .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        globalSearchScope = chip.dataset.scope;
        document.querySelectorAll("#global-search-scope .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        runGlobalSearch(document.getElementById("global-search-input")?.value || "");
      });
    });

    // ★ 我的实战口袋：筛选、检索与自定义私房话术提交
    document.querySelectorAll("#pocket-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        pocketFilter = chip.dataset.pfilter;
        document.querySelectorAll("#pocket-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderPocketDialog();
      });
    });
    document.getElementById("pocket-search-input")?.addEventListener("input", debounce((e) => {
      pocketSearchQuery = e.target.value;
      renderPocketDialog();
    }, 110));
    document.getElementById("pocket-clear-recent-btn")?.addEventListener("click", () => {
      state.recentCopies = [];
      saveState();
      renderPocketRecentStrip();
      showToast("已清空最近复制历史");
    });
    document.getElementById("pocket-custom-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const zhInp = document.getElementById("pocket-custom-zh");
      const enInp = document.getElementById("pocket-custom-en");
      const noteInp = document.getElementById("pocket-custom-note");
      const tagSel = document.getElementById("pocket-custom-tag");
      const zh = (zhInp?.value || "").trim();
      const en = (enInp?.value || "").trim();
      if (!zh && !en) {
        showToast("中文或英文内容请至少填写一项");
        zhInp?.focus();
        return;
      }
      if (!Array.isArray(state.customLines)) state.customLines = [];
      state.customLines.unshift({
        id: uid("cl"),
        tag: tagSel ? tagSel.value : "专属情话",
        zh,
        en,
        note: (noteInp?.value || "").trim(),
        createdAt: getLocalDateStr()
      });
      saveState();
      if (zhInp) zhInp.value = "";
      if (enInp) enInp.value = "";
      if (noteInp) noteInp.value = "";
      const addDetails = document.getElementById("pocket-add-details");
      if (addDetails) addDetails.open = false;
      renderPocketDialog();
      showToast("已存入「我的实战口袋」");
    });

    // 长列表一键回到顶部悬浮按钮
    const backTopBtn = document.getElementById("back-to-top-btn");
    const syncBackTopVisibility = () => {
      if (!backTopBtn) return;
      const discreet = document.getElementById("discreet-overlay");
      const pinOverlay = document.getElementById("pin-lock-overlay");
      const blocked = (discreet && !discreet.hidden) || (pinOverlay && !pinOverlay.hidden);
      backTopBtn.hidden = blocked || window.scrollY < 480;
    };
    window.addEventListener("scroll", syncBackTopVisibility, { passive: true });
    backTopBtn?.addEventListener("click", () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    });

    // 换一句心法
    document.getElementById("next-quote-btn").addEventListener("click", () => {
      state.quoteIndex = (state.quoteIndex + 1) % DATA.dailyQuotes.length;
      saveState();
      renderOverview();
    });

    // 指南筛选与展开
    document.querySelectorAll("#guide-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        guideDimFilter = chip.dataset.dim;
        document.querySelectorAll("#guide-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderGuide();
      });
    });

    document.querySelectorAll("#guide-state-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        guideStateFilter = chip.dataset.state;
        document.querySelectorAll("#guide-state-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderGuide();
      });
    });

    document.getElementById("toggle-all-lessons-btn").addEventListener("click", (e) => {
      const expand = e.currentTarget.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll("#guide-modules-container details").forEach((d) => {
        d.open = expand;
      });
      syncGuideExpandButton();
    });

    document.addEventListener("toggle", (e) => {
      if (e.target.matches("#guide-modules-container details")) syncGuideExpandButton();
      else if (e.target.matches("#playbooks-container details")) syncPlaybookExpandButton();
    }, { capture: true });

    // 术语学习：词典 / 闪卡模式切换、分类筛选、状态筛选与实时检索
    document.getElementById("glossary-mode-dict")?.addEventListener("click", () => {
      glossaryMode = "dict";
      renderGlossary();
    });
    document.getElementById("glossary-mode-flash")?.addEventListener("click", () => {
      glossaryMode = "flash";
      rebuildFlashDeck(false);
      renderGlossary();
    });

    document.querySelectorAll("#glossary-cat-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        glossaryCatFilter = chip.dataset.cat;
        document.querySelectorAll("#glossary-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        if (glossaryMode === "flash") rebuildFlashDeck(false);
        renderGlossary();
      });
    });

    document.querySelectorAll("#glossary-state-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        glossaryStateFilter = chip.dataset.gstate;
        document.querySelectorAll("#glossary-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        if (glossaryMode === "flash") rebuildFlashDeck(false);
        renderGlossary();
      });
    });

    document.getElementById("glossary-search-input")?.addEventListener("input", debounce((e) => {
      glossarySearchQuery = e.target.value;
      if (glossaryMode === "flash") rebuildFlashDeck(false);
      renderGlossary();
    }, 110));

    // 150 条男女两性博弈知识库：分类筛选、状态筛选、搜索与随机抽一则精读
    document.querySelectorAll("#dynamics-cat-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        dynamicsCatFilter = chip.dataset.dcat;
        document.querySelectorAll("#dynamics-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderDynamics();
      });
    });

    document.querySelectorAll("#dynamics-state-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        dynamicsStateFilter = chip.dataset.dstate;
        document.querySelectorAll("#dynamics-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderDynamics();
      });
    });

    document.getElementById("dynamics-search-input")?.addEventListener("input", debounce((e) => {
      dynamicsSearchQuery = e.target.value;
      renderDynamics();
    }, 110));

    document.getElementById("dynamics-draw-btn")?.addEventListener("click", () => {
      if (!DYNAMICS_DATA || !DYNAMICS_DATA.items.length) return;
      const filtered = getFilteredDynamics();
      const pool = filtered.length ? filtered : DYNAMICS_DATA.items;
      const unmastered = pool.filter((x) => !state.masteredDynamics[x.id] && x.id !== dynamicsSpotlightId);
      const others = pool.filter((x) => x.id !== dynamicsSpotlightId);
      const candidates = unmastered.length ? unmastered : (others.length ? others : pool);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) {
        dynamicsSpotlightId = pick.id;
        renderDynamics();
        showToast(`已为你抽取：「${pick.title.slice(0, 18)}…」`);
      }
    });

    // 闪卡模式下支持按空格键快捷翻面
    document.addEventListener("keydown", (e) => {
      if (e.code !== "Space") return;
      if (activeView !== "guide" || glossaryMode !== "flash") return;
      const gPanel = document.getElementById("gpanel-glossary");
      if (!gPanel || gPanel.hidden) return;
      if (document.querySelector("dialog[open]")) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;
      e.preventDefault();
      flashFlipped = !flashFlipped;
      renderGlossary();
    });

    // 添加自定义习惯
    document.getElementById("add-habit-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = document.getElementById("new-habit-title");
      const dimSelect = document.getElementById("new-habit-dim");
      const detailInput = document.getElementById("new-habit-detail");
      const title = titleInput.value.trim();
      if (!title) return;
      state.habits.push({
        id: uid("h"),
        dim: dimSelect.value,
        title,
        detail: detailInput.value.trim()
      });
      saveState();
      e.target.reset();
      renderNavPills();
      renderHabits();
      showToast("已添加到每日修行清单");
    });

    // 日常微主导预设库批量装填套装与恢复默认 6 项
    document.getElementById("apply-habit-pack-btn")?.addEventListener("click", () => {
      const presets = getHabitPresets() || [];
      if (habitPackFilter === "all" || !presets.length) return;
      const toAdd = presets.filter((p) => p.pack === habitPackFilter && !findHabitMatchForPreset(p));
      if (toAdd.length === 0) {
        showToast("本套装的所有修习项都已在你的清单中");
        return;
      }
      toAdd.forEach((preset) => {
        state.habits.push({
          id: uid("h"),
          sourcePresetId: preset.id,
          dim: preset.dim,
          title: preset.title,
          detail: preset.detail
        });
      });
      saveState();
      renderNavPills();
      renderHabits();
      showToast(`已一键装填「${getPackName(habitPackFilter)}」套装的 ${toAdd.length} 项修习动作`);
    });

    document.getElementById("reset-default-habits-btn")?.addEventListener("click", () => {
      if (!window.confirm("确定将当前版本的今日修习清单恢复为精简的默认 6 项基线吗？（历史打卡记录会完整保留）")) return;
      state.habits = deepClone(getDefaultHabits());
      saveState();
      renderNavPills();
      renderHabits();
      showToast("已恢复当前版本的默认 6 项基础修习清单");
    });

    // 安全词编辑保存
    [
      ["sw-green-input", "green"],
      ["sw-yellow-input", "yellow"],
      ["sw-red-input", "red"]
    ].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("change", (e) => {
        state.safewords[key] = e.target.value.trim();
        saveState();
        showToast("安全词协议已更新");
      });
    });

    // 伴侣安心画像自动保存
    [
      ["pm-nickname", "nickname"],
      ["pm-love-lang", "loveLang"],
      ["pm-calm", "calm"],
      ["pm-aftercare", "aftercare"],
      ["pm-stress", "stress"],
      ["pm-triggers", "triggers"]
    ].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("change", (e) => {
        state.partnerMemo[key] = e.target.value.trim();
        saveState();
        showToast("伴侣安心画像已自动保存");
      });
    });

    // 性格适配策略库筛选与快捷跳转
    document.querySelectorAll("#personality-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        personalityTagFilter = chip.dataset.ptag;
        document.querySelectorAll("#personality-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderPersonalities();
      });
    });

    document.getElementById("jump-personality-from-memo")?.addEventListener("click", () => {
      activateTab(document.getElementById("btab-personality"), false);
    });

    // 朋友转恋人快捷联动按钮与信号重置
    document.getElementById("jump-trans-lesson-btn")?.addEventListener("click", () => {
      jumpToLesson("l-trans-1");
    });
    document.getElementById("jump-trans-sim-btn")?.addEventListener("click", () => {
      jumpToSim("sim-6");
    });
    document.getElementById("reset-transition-signals-btn")?.addEventListener("click", () => {
      state.transitionSignals = {};
      saveState();
      renderFriendsToLovers();
      showToast("已重置升温信号评估");
    });

    // 重置自检勾选
    document.getElementById("reset-audit-btn").addEventListener("click", () => {
      state.healthAudit = {};
      saveState();
      renderHealthAudit();
      showToast("已重置月度自检勾选");
    });

    // 边界状态筛选与新增
    document.querySelectorAll("#boundary-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        boundaryStatusFilter = chip.dataset.status;
        document.querySelectorAll("#boundary-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderBoundaries();
      });
    });

    document.getElementById("add-boundary-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("new-boundary-title").value.trim();
      if (!title) return;
      state.boundaries.push({
        id: uid("b"),
        category: document.getElementById("new-boundary-cat").value,
        title,
        status: document.getElementById("new-boundary-status").value,
        note: document.getElementById("new-boundary-note").value.trim()
      });
      saveState();
      e.target.reset();
      renderBoundaries();
      showToast("已保存新边界条款");
    });

    document.getElementById("copy-proposal-btn").addEventListener("click", copyPartnerProposal);

    // 复盘日志筛选、搜索、新建/编辑与 Markdown 导出
    document.querySelectorAll("#journal-filter-bar .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        journalTagFilter = chip.dataset.tag;
        document.querySelectorAll("#journal-filter-bar .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderJournals();
      });
    });

    document.getElementById("journal-search-input").addEventListener("input", debounce((e) => {
      journalSearchQuery = e.target.value;
      renderJournals();
    }, 110));

    document.getElementById("open-journal-modal-btn").addEventListener("click", () => openJournalDialog(null));
    document.getElementById("quick-new-journal-btn").addEventListener("click", () => openJournalDialog(null));
    document.getElementById("export-md-btn").addEventListener("click", exportMarkdownReport);
    document.getElementById("settings-export-md-btn").addEventListener("click", exportMarkdownReport);

    document.getElementById("j-stability").addEventListener("input", (e) => {
      document.getElementById("j-stability-val").textContent = e.target.value;
    });
    document.getElementById("j-energy").addEventListener("input", (e) => {
      document.getElementById("j-energy-val").textContent = e.target.value;
    });

    document.getElementById("journal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("j-edit-id").value;
      const checkedAftercare = Array.from(document.querySelectorAll("#j-aftercare-boxes input:checked")).map((i) => i.value);
      const payload = {
        id: editId || uid("j"),
        date: document.getElementById("j-date").value || getLocalDateStr(),
        tag: document.getElementById("j-tag").value,
        title: document.getElementById("j-title").value.trim(),
        stability: Number(document.getElementById("j-stability").value),
        energy: Number(document.getElementById("j-energy").value),
        highlight: document.getElementById("j-highlight").value.trim(),
        reflect: document.getElementById("j-reflect").value.trim(),
        aftercare: checkedAftercare
      };

      if (editId) {
        const idx = state.journals.findIndex((j) => j.id === editId);
        if (idx !== -1) state.journals[idx] = payload;
      } else {
        state.journals.unshift(payload);
      }

      saveState();
      document.getElementById("journal-dialog").close("saved");
      renderAll();
      showToast(editId ? "复盘日志已更新" : "复盘日志已保存");
    });

    // 五维十切面高精度自评：模式切换、定位未答、提交计分与草稿清空
    document.getElementById("quiz-mode-full")?.addEventListener("click", () => {
      if (!state.assessmentDraft) state.assessmentDraft = { mode: "full", answers: {} };
      state.assessmentDraft.mode = "full";
      saveState();
      buildAssessmentFormOnce(true);
      showToast("已切换至「深度全测 40 题（高精度 · 15 反向校验）」");
    });
    document.getElementById("quiz-mode-core")?.addEventListener("click", () => {
      if (!state.assessmentDraft) state.assessmentDraft = { mode: "core", answers: {} };
      state.assessmentDraft.mode = "core";
      saveState();
      buildAssessmentFormOnce(true);
      showToast("已切换至「快速精测 20 题（5 反向校验）」");
    });
    document.getElementById("quiz-jump-unanswered-btn")?.addEventListener("click", () => {
      const questions = getActiveAssessmentQuestions();
      const firstMiss = questions.find((q) => !document.querySelector(`#assessment-form input[name="${q.id}"]:checked`));
      if (firstMiss) {
        const elItem = document.getElementById(`quiz-item-${firstMiss.id}`);
        if (elItem) {
          elItem.classList.add("is-unanswered-flash");
          elItem.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });

    document.getElementById("assessment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const questions = getActiveAssessmentQuestions();
      const rawAnswers = {};

      for (const q of questions) {
        const checked = document.querySelector(`#assessment-form input[name="${q.id}"]:checked`);
        if (!checked) {
          const elItem = document.getElementById(`quiz-item-${q.id}`);
          if (elItem) {
            elItem.classList.add("is-unanswered-flash");
            elItem.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          showToast(`还有未作答题目（请先完成全部 ${questions.length} 道自评题）`);
          return;
        }
        rawAnswers[q.id] = Number(checked.value);
      }

      const result = evaluatePrecisionAssessment(questions, rawAnswers);
      state.assessments.unshift({
        id: uid("a"),
        date: getLocalDateStr(),
        ...result
      });
      state.assessmentDraft = { mode: getAssessmentMode(), answers: {} };
      saveState();
      buildAssessmentFormOnce(true);
      renderAssessmentResultAndHistory();
      renderOverview();
      document.getElementById("assessment-result-banner").scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(`高精度诊断报告已生成（${result.total100.toFixed(1)} 分 · 信度 ${result.validity.grade} 级）`);
    });

    document.getElementById("reset-quiz-btn").addEventListener("click", () => {
      state.assessmentDraft = { mode: getAssessmentMode(), answers: {} };
      saveState();
      buildAssessmentFormOnce(true);
      showToast("已清空当前作答草稿");
    });

    document.getElementById("toggle-all-playbooks-btn").addEventListener("click", (e) => {
      const expand = e.currentTarget.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll("#playbooks-container details").forEach((d) => {
        d.open = expand;
      });
      syncPlaybookExpandButton();
    });

    document.getElementById("jump-spicy-from-playbook")?.addEventListener("click", () => {
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-spicy"), false);
        renderSpicyLines();
      });
    });

    // 五段位考试相关事件
    document.getElementById("start-full-exam-btn").addEventListener("click", () => startExam("full", null));
    document.getElementById("start-wrong-review-btn").addEventListener("click", () => startExam("wrong", null));

    document.getElementById("exam-exit-btn").addEventListener("click", () => {
      if (examSession && !window.confirm("当前考试尚未交卷，确定放弃作答并返回考试大厅吗？")) return;
      stopExamTimer();
      examSession = null;
      examLastResult = null;
      renderExamView();
    });

    document.getElementById("exam-paper-form").addEventListener("submit", (e) => {
      e.preventDefault();
      gradeExam();
    });

    document.querySelectorAll("#exam-review-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        examReviewFilterMode = chip.dataset.mode;
        document.querySelectorAll("#exam-review-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderExamReviewList();
      });
    });

    // 跨国纯线上专属工具事件绑定
    document.getElementById("cb-host-tz-select")?.addEventListener("change", (e) => {
      state.hostTz = e.target.value;
      saveState();
      cbLastTimelineHourKey = "";
      updateLiveDualClocks();
      renderSchedulerOutput();
      showToast("已更新我方时区");
    });
    document.getElementById("cb-partner-tz-select")?.addEventListener("change", (e) => {
      state.partnerTz = e.target.value;
      saveState();
      cbLastTimelineHourKey = "";
      updateLiveDualClocks();
      renderSchedulerOutput();
      showToast("已更新对方时区");
    });
    ["cb-sched-date", "cb-sched-time", "cb-sched-topic"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", renderSchedulerOutput);
    });

    // 深度对话抽卡筛选、抽卡（优先未聊过）与全部 100 题列表展开/检索
    document.querySelectorAll("#cb-qcard-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        cbQLevelFilter = chip.dataset.qlevel;
        document.querySelectorAll("#cb-qcard-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderCrossBorderDatesAndCards();
      });
    });
    document.getElementById("cb-draw-qcard-btn")?.addEventListener("click", () => {
      if (!CB_DATA) return;
      const pool = cbQLevelFilter === "all"
        ? CB_DATA.questionCards
        : CB_DATA.questionCards.filter((q) => q.level === cbQLevelFilter);
      const freshOthers = pool.filter((q) => q.id !== cbCurrentQCardId && !state.discussedQCards[q.id]);
      const others = pool.filter((q) => q.id !== cbCurrentQCardId);
      const candidates = freshOthers.length ? freshOthers : (others.length ? others : pool);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) {
        cbCurrentQCardId = pick.id;
        renderCrossBorderDatesAndCards();
      }
    });
    document.getElementById("cb-toggle-all-qcards-btn")?.addEventListener("click", () => {
      cbShowAllQCards = !cbShowAllQCards;
      renderCrossBorderDatesAndCards();
    });
    document.querySelectorAll("#cb-qlist-state-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        cbQListState = chip.dataset.qstate;
        document.querySelectorAll("#cb-qlist-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderCrossBorderDatesAndCards();
      });
    });
    document.getElementById("cb-qcard-search-input")?.addEventListener("input", debounce((e) => {
      cbQListSearch = e.target.value;
      renderCrossBorderDatesAndCards();
    }, 110));

    // 线上约会语言、氛围筛选与随机策展（优先未体验）
    document.getElementById("cb-lang-zh")?.addEventListener("click", () => {
      cbDateLang = "zh";
      renderCrossBorderDatesAndCards();
    });
    document.getElementById("cb-lang-en")?.addEventListener("click", () => {
      cbDateLang = "en";
      renderCrossBorderDatesAndCards();
    });
    document.querySelectorAll("#cb-date-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        cbDateMoodFilter = chip.dataset.dmood;
        document.querySelectorAll("#cb-date-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderCrossBorderDatesAndCards();
      });
    });
    document.getElementById("cb-random-date-btn")?.addEventListener("click", () => {
      if (!CB_DATA) return;
      const pool = CB_DATA.onlineDates.filter((d) => {
        if (cbDateMoodFilter === "all") return true;
        if (cbDateMoodFilter === "lowBandwidth") return Boolean(d.lowBandwidth);
        return d.mood === cbDateMoodFilter;
      });
      if (!pool.length) return;
      const undone = pool.filter((d) => !state.completedDates[d.id] && d.id !== cbPickedDateId);
      const others = pool.filter((d) => d.id !== cbPickedDateId);
      const candidates = undone.length ? undone : (others.length ? others : pool);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      cbPickedDateId = pick.id;
      renderCrossBorderDatesAndCards();
      document.getElementById(`cb-date-${pick.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`今晚推荐：「${pick.title}」`);
    });

    // 4-2-6 呼吸与本地声音练习器事件
    document.getElementById("breather-start-btn")?.addEventListener("click", startBreather);
    document.getElementById("breather-stop-btn")?.addEventListener("click", stopBreather);
    document.getElementById("vs-lang-zh")?.addEventListener("click", () => {
      cbVoiceLang = "zh";
      renderVoicePracticeScript();
    });
    document.getElementById("vs-lang-en")?.addEventListener("click", () => {
      cbVoiceLang = "en";
      renderVoicePracticeScript();
    });
    document.getElementById("vs-next-btn")?.addEventListener("click", () => {
      cbVoiceScriptIdx = (cbVoiceScriptIdx + 1) % (CB_DATA ? CB_DATA.voiceScripts.length : 1);
      renderVoicePracticeScript();
    });
    document.getElementById("voice-rec-btn")?.addEventListener("click", () => {
      suppressAutoLockUntil = Date.now() + 25000;
      toggleLocalVoiceRecord();
    });
    document.getElementById("voice-clear-btn")?.addEventListener("click", () => {
      destroyLocalAudioBlob();
      showToast("本地试录音频已彻底销毁");
    });

    // 调戏与轻 S 气场语录库事件绑定
    document.querySelectorAll("#spicy-cat-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        spicyCatFilter = chip.dataset.scat;
        document.querySelectorAll("#spicy-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderSpicyLines();
      });
    });
    document.querySelectorAll("#spicy-spice-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        spicySpiceFilter = chip.dataset.sspice;
        document.querySelectorAll("#spicy-spice-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderSpicyLines();
      });
    });
    document.getElementById("spicy-search-input")?.addEventListener("input", debounce((e) => {
      spicySearchQuery = e.target.value;
      renderSpicyLines();
    }, 110));
    document.getElementById("spicy-draw-btn")?.addEventListener("click", () => {
      if (!SPICY_DATA) return;
      const filtered = getFilteredSpicyLines();
      const pool = filtered.length ? filtered : SPICY_DATA.lines;
      const others = pool.filter((l) => l.id !== spicyCurrentId);
      const candidates = others.length ? others : pool;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) {
        spicyCurrentId = pick.id;
        renderSpicyLines();
      }
    });

    // 100 场景高情商回复急救库事件绑定
    document.querySelectorAll("#rescue-cat-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        rescueCatFilter = chip.dataset.rcat;
        document.querySelectorAll("#rescue-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderReplyRescues();
      });
    });
    document.querySelectorAll("#rescue-fav-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        rescueFavOnly = chip.dataset.rfav === "fav";
        document.querySelectorAll("#rescue-fav-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderReplyRescues();
      });
    });
    document.getElementById("rescue-search-input")?.addEventListener("input", debounce((e) => {
      rescueSearchQuery = e.target.value;
      renderReplyRescues();
    }, 110));
    document.getElementById("rescue-lang-both")?.addEventListener("click", () => {
      rescueDisplayLang = "both";
      renderReplyRescues();
    });
    document.getElementById("rescue-lang-en")?.addEventListener("click", () => {
      rescueDisplayLang = "en";
      renderReplyRescues();
    });
    document.getElementById("rescue-lang-zh")?.addEventListener("click", () => {
      rescueDisplayLang = "zh";
      renderReplyRescues();
    });
    document.getElementById("rescue-draw-btn")?.addEventListener("click", () => {
      if (!RESCUE_DATA || !RESCUE_DATA.items.length) return;
      const filtered = getFilteredRescues();
      const pool = filtered.length ? filtered : RESCUE_DATA.items;
      const others = pool.filter((x) => x.id !== rescueSpotlightId);
      const candidates = others.length ? others : pool;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) {
        rescueSpotlightId = pick.id;
        renderReplyRescues();
        showToast("已为你随机抽取一题实战回复演练");
      }
    });

    // 40 套线上升温小游戏与互动剧本事件绑定
    document.getElementById("games-mode-games")?.addEventListener("click", () => {
      gamesMode = "games";
      if (GAMES_DATA && GAMES_DATA.games.length) gamesSpotlightId = GAMES_DATA.games[0].id;
      renderGamesAndScripts();
    });
    document.getElementById("games-mode-scripts")?.addEventListener("click", () => {
      gamesMode = "scripts";
      if (GAMES_DATA && GAMES_DATA.scripts.length) gamesSpotlightId = GAMES_DATA.scripts[0].id;
      renderGamesAndScripts();
    });
    document.querySelectorAll("#games-cat-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        gamesCatFilter = chip.dataset.gcat;
        document.querySelectorAll("#games-cat-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderGamesAndScripts();
      });
    });
    document.querySelectorAll("#games-state-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        gamesStateFilter = chip.dataset.gmstate;
        document.querySelectorAll("#games-state-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderGamesAndScripts();
      });
    });
    document.getElementById("games-search-input")?.addEventListener("input", debounce((e) => {
      gamesSearchQuery = e.target.value;
      renderGamesAndScripts();
    }, 110));
    document.getElementById("games-draw-btn")?.addEventListener("click", () => {
      if (!GAMES_DATA) return;
      const filtered = getFilteredGamesOrScripts();
      const pool = filtered.length ? filtered : (gamesMode === "scripts" ? GAMES_DATA.scripts : GAMES_DATA.games);
      const unplayed = pool.filter((x) => !state.playedGames[x.id] && x.id !== gamesSpotlightId);
      const others = pool.filter((x) => x.id !== gamesSpotlightId);
      const candidates = unplayed.length ? unplayed : (others.length ? others : pool);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) {
        gamesSpotlightId = pick.id;
        renderGamesAndScripts();
        showToast(`今晚抽中：「${pick.title}」`);
      }
    });

    // 应急速查弹窗（随当前版本动态渲染纯线上 / 全场景法则与 Aftercare 检查项）
    document.getElementById("open-sos-btn").addEventListener("click", () => {
      renderSafewordPills(document.getElementById("sos-safewords-view"));
      const stepsOl = document.getElementById("sos-steps-list");
      if (stepsOl) {
        stepsOl.innerHTML = "";
        getSOSSteps().forEach((step) => stepsOl.appendChild(el("li", { textContent: step })));
      }
      const ul = document.getElementById("sos-aftercare-list");
      ul.innerHTML = "";
      getAftercareChecklist().forEach((item) => ul.appendChild(el("li", { textContent: item })));
      document.getElementById("sos-dialog").showModal();
    });

    // 设置弹窗
    document.getElementById("open-settings-btn").addEventListener("click", () => {
      syncThemeControls();
      syncPinUI();
      showPinInlineFeedback("", false);
      document.getElementById("settings-dialog").showModal();
    });

    // 导出 JSON
    document.getElementById("export-data-btn").addEventListener("click", () => {
      downloadTextFile(
        `cadence-backup-${getLocalDateStr()}.json`,
        "application/json;charset=utf-8",
        JSON.stringify(state, null, 2),
        "JSON 备份文件已开始下载"
      );
    });

    // 导入 JSON（唤起系统文件选择器期间豁免切后台自动锁屏）
    const importInput = document.getElementById("import-data-input");
    importInput?.addEventListener("click", () => {
      suppressAutoLockUntil = Date.now() + 60000;
    });
    importInput.addEventListener("change", (e) => {
      suppressAutoLockUntil = 0;
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed !== "object") throw new Error("Invalid JSON");
          const base = createDefaultState();
          state = {
            ...base,
            ...parsed,
            safewords: { ...base.safewords, ...(parsed.safewords || {}) },
            partnerMemo: { ...base.partnerMemo, ...(parsed.partnerMemo || {}) }
          };
          saveState();
          renderAll();
          document.getElementById("settings-dialog").close("imported");
          showToast("备份数据已成功恢复");
        } catch (err) {
          showToast("导入失败：请选择有效的 Cadence JSON 备份文件");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // 重置所有数据
    document.getElementById("reset-all-data-btn").addEventListener("click", () => {
      if (!window.confirm("确定要清空当前所有个人记录、打卡、笔记与复盘日志并恢复默认模板吗？此操作无法撤销。")) {
        return;
      }
      const currentEd = state.edition || "online";
      state = createDefaultState(currentEd);
      saveState();
      simRun = { roundIndex: 0, choices: [] };
      stopExamTimer();
      examSession = null;
      examLastResult = null;
      syncEditionUI();
      renderAll();
      document.getElementById("settings-dialog").close("reset");
      showToast("已恢复为初始状态");
    });

    // 新手使用指南、首页轻量欢迎条与 6 步交互导览事件绑定
    document.getElementById("open-tutorial-btn")?.addEventListener("click", () => openTutorialDialog("tour"));
    document.getElementById("welcome-start-tour-btn")?.addEventListener("click", () => openTutorialDialog("tour", 0));
    document.getElementById("welcome-open-manual-btn")?.addEventListener("click", () => openTutorialDialog("manual"));
    document.getElementById("welcome-dismiss-btn")?.addEventListener("click", () => {
      state.tutorialDismissed = true;
      saveState();
      syncWelcomeBanner();
      showToast("已收起欢迎条，随时可在「使用指南」中重新打开");
    });
    document.getElementById("settings-open-tour-btn")?.addEventListener("click", () => {
      document.getElementById("settings-dialog")?.close("tutorial");
      openTutorialDialog("tour", 0);
    });
    document.getElementById("settings-open-manual-btn")?.addEventListener("click", () => {
      document.getElementById("settings-dialog")?.close("tutorial");
      openTutorialDialog("manual");
    });
    document.getElementById("settings-show-welcome-btn")?.addEventListener("click", () => {
      state.tutorialDismissed = false;
      saveState();
      syncWelcomeBanner();
      document.getElementById("settings-dialog")?.close("welcome");
      switchView("overview");
      showToast("已恢复首页新手欢迎导览条");
    });
    document.getElementById("tutorial-mode-tour")?.addEventListener("click", () => {
      tutorialMode = "tour";
      renderTutorialDialog();
    });
    document.getElementById("tutorial-mode-manual")?.addEventListener("click", () => {
      tutorialMode = "manual";
      renderTutorialDialog();
    });
    document.getElementById("tutorial-prev-btn")?.addEventListener("click", () => {
      if (tutorialStep > 0) {
        tutorialStep -= 1;
        renderTutorialDialog();
      }
    });
    document.getElementById("tutorial-next-btn")?.addEventListener("click", () => {
      if (tutorialStep < TUTORIAL_STEPS.length - 1) {
        tutorialStep += 1;
        renderTutorialDialog();
      }
    });
    document.getElementById("tutorial-finish-btn")?.addEventListener("click", () => {
      state.tutorialDismissed = true;
      saveState();
      syncWelcomeBanner();
      document.getElementById("tutorial-dialog")?.close("finish");
      showToast("太棒了！你已掌握 Cadence 核心用法，随时可在菜单重看指南");
    });
    const tutorialDlg = document.getElementById("tutorial-dialog");
    tutorialDlg?.addEventListener("close", () => {
      tutorialDlg.returnValue = "";
    });

    // 英文语音朗读语速偏好 & 试听按钮
    document.querySelectorAll('input[name="speech-rate"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const rate = parseFloat(e.target.value);
        if (!Number.isNaN(rate)) {
          saveSpeechRate(rate);
          showToast(`英文朗读语速已切换为 ${rate}×`);
        }
      });
    });
    document.getElementById("speech-test-btn")?.addEventListener("click", (e) => {
      speakEnglishText("Good evening, sweetheart. Take a slow breath—I'm right here with you.", e.currentTarget);
    });
    document.getElementById("speech-voice-select")?.addEventListener("change", (e) => {
      saveSpeechVoice(e.target.value);
      showToast("已切换英语朗读音色，点「试听一句」可立即体验");
    });

    // 🎙 连麦随身提词板事件绑定
    document.getElementById("ov-open-call-hud-btn")?.addEventListener("click", openCallHudDialog);
    document.getElementById("cb-open-call-hud-btn")?.addEventListener("click", openCallHudDialog);
    document.getElementById("call-hud-timer-toggle")?.addEventListener("click", toggleCallHudTimer);
    document.getElementById("call-hud-timer-reset")?.addEventListener("click", resetCallHudTimer);
    document.getElementById("call-hud-to-journal-btn")?.addEventListener("click", () => {
      const dur = formatCallDuration(callHudSeconds);
      if (callHudRunning) toggleCallHudTimer();
      document.getElementById("call-hud-dialog")?.close("journal");
      openJournalDialog(null);
      const titleInput = document.getElementById("j-title");
      if (titleInput && !titleInput.value) {
        titleInput.value = callHudSeconds > 0 ? `跨国语音连麦复盘（时长 ${dur}）` : "跨国语音连麦复盘";
      }
      showToast("已为你带入连麦复盘主题");
    });
    document.getElementById("call-hud-edit-partner-btn")?.addEventListener("click", () => {
      document.getElementById("call-hud-dialog")?.close("partner");
      switchView("boundaries", () => activateTab(document.getElementById("btab-partner"), false));
    });
    document.getElementById("call-hud-open-pocket-btn")?.addEventListener("click", () => {
      document.getElementById("call-hud-dialog")?.close("pocket");
      openPocketDialog("all");
    });
    document.querySelectorAll("#call-hud-act-mode .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        callHudMode = chip.dataset.hudmode;
        callHudActivityId = "";
        renderCallHudDialog();
      });
    });
    document.getElementById("call-hud-shuffle-btn")?.addEventListener("click", () => {
      const next = pickCallHudActivity(callHudActivityId);
      if (next) {
        callHudActivityId = next.id;
        renderCallHudDialog();
        showToast("已为你切换一组连麦互动内容");
      }
    });
    document.getElementById("call-hud-breathe-btn")?.addEventListener("click", () => {
      document.getElementById("call-hud-dialog")?.close("breathe");
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-voice"), false);
        startBreather();
      });
    });
    document.getElementById("call-hud-sos-btn")?.addEventListener("click", () => {
      document.getElementById("call-hud-dialog")?.close("sos");
      document.getElementById("open-sos-btn")?.click();
    });
    document.getElementById("call-hud-discreet-btn")?.addEventListener("click", () => {
      document.getElementById("call-hud-dialog")?.close("discreet");
      toggleDiscreetMode(true);
    });
    const callHudDlg = document.getElementById("call-hud-dialog");
    callHudDlg?.addEventListener("close", () => {
      stopSpeaking();
      callHudDlg.returnValue = "";
    });

    // 首页「此刻跨时区双语日签」速发条事件绑定
    document.getElementById("ov-checkin-speak-btn")?.addEventListener("click", (e) => {
      const item = CHECKINS_DATA && CHECKINS_DATA.items.find((x) => x.id === overviewCheckinId);
      if (item) speakEnglishText(item.en, e.currentTarget);
    });
    document.getElementById("ov-checkin-copy-btn")?.addEventListener("click", () => {
      const item = CHECKINS_DATA && CHECKINS_DATA.items.find((x) => x.id === overviewCheckinId);
      if (item) copyPlainText(item.en, "已复制此刻英文日签");
    });
    document.getElementById("ov-checkin-next-btn")?.addEventListener("click", () => {
      const liveSlot = detectCurrentCheckinSlot();
      const next = pickSmartCheckin(liveSlot, overviewCheckinId);
      if (next) {
        overviewCheckinId = next.id;
        renderOverviewCheckinStrip();
        showToast("已为你换一句当前时段双语日签");
      }
    });
    document.getElementById("ov-checkin-more-btn")?.addEventListener("click", () => {
      const liveSlot = detectCurrentCheckinSlot();
      checkinsSlotFilter = liveSlot;
      if (overviewCheckinId) checkinsSpotlightId = overviewCheckinId;
      document.querySelectorAll("#checkins-slot-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cslot === liveSlot));
      switchView("crossborder", () => {
        activateTab(document.getElementById("cbtab-checkins"), false);
        renderDailyCheckins();
      });
    });

    // 60 句跨时区早安/晚安/想你双语日签面板事件绑定
    document.querySelectorAll("#checkins-slot-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        checkinsSlotFilter = chip.dataset.cslot;
        document.querySelectorAll("#checkins-slot-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        const pick = pickSmartCheckin(checkinsSlotFilter, "");
        if (pick) checkinsSpotlightId = pick.id;
        renderDailyCheckins();
      });
    });
    document.querySelectorAll("#checkins-tone-filter .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        checkinsToneFilter = chip.dataset.ctone;
        document.querySelectorAll("#checkins-tone-filter .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderDailyCheckins();
      });
    });
    document.getElementById("checkins-search-input")?.addEventListener("input", debounce((e) => {
      checkinsSearchQuery = e.target.value;
      renderDailyCheckins();
    }, 110));
    document.getElementById("checkins-match-now-btn")?.addEventListener("click", () => {
      const liveSlot = detectCurrentCheckinSlot();
      checkinsSlotFilter = liveSlot;
      checkinsToneFilter = "all";
      checkinsSearchQuery = "";
      const si = document.getElementById("checkins-search-input");
      if (si) si.value = "";
      document.querySelectorAll("#checkins-slot-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cslot === liveSlot));
      document.querySelectorAll("#checkins-tone-filter .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.ctone === "all"));
      const pick = pickSmartCheckin(liveSlot, checkinsSpotlightId);
      if (pick) checkinsSpotlightId = pick.id;
      renderDailyCheckins();
      showToast(`已自动对齐此刻时段：${getCheckinSlotMeta(liveSlot).short}`);
    });
    document.getElementById("checkins-draw-btn")?.addEventListener("click", () => {
      const targetSlot = checkinsSlotFilter === "all" ? detectCurrentCheckinSlot() : checkinsSlotFilter;
      const pick = pickSmartCheckin(targetSlot, checkinsSpotlightId);
      if (pick) {
        checkinsSpotlightId = pick.id;
        renderDailyCheckins();
        showToast(`已换一句：「${pick.title}」`);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 按需懒渲染引擎（仅渲染当前可见视图与激活页签，大幅提升冷启动与切页速度）
  // --------------------------------------------------------------------------

  const ALL_VIEW_NAMES = ["overview", "guide", "habits", "boundaries", "journal", "toolkit", "exam", "crossborder"];
  const ALL_LAZY_TABS = [
    "gtab-lessons", "gtab-glossary", "gtab-dynamics",
    "cbtab-dates", "cbtab-voice", "cbtab-spicy", "cbtab-rescue", "cbtab-games", "cbtab-checkins"
  ];
  const dirtyViews = new Set(ALL_VIEW_NAMES);
  const dirtyTabs = new Set(ALL_LAZY_TABS);

  function markAllViewsDirty() {
    ALL_VIEW_NAMES.forEach((v) => dirtyViews.add(v));
    ALL_LAZY_TABS.forEach((t) => dirtyTabs.add(t));
  }

  function ensureTabRendered(tabId, force) {
    if (!tabId) return;
    if (!force && !dirtyTabs.has(tabId)) return;
    dirtyTabs.delete(tabId);
    if (tabId === "gtab-lessons") renderGuide();
    else if (tabId === "gtab-glossary") renderGlossary();
    else if (tabId === "gtab-dynamics") renderDynamics();
    else if (tabId === "cbtab-dates") renderCrossBorderDatesAndCards();
    else if (tabId === "cbtab-voice") renderVoicePracticeScript();
    else if (tabId === "cbtab-spicy") renderSpicyLines();
    else if (tabId === "cbtab-rescue") renderReplyRescues();
    else if (tabId === "cbtab-games") renderGamesAndScripts();
    else if (tabId === "cbtab-checkins") renderDailyCheckins();
  }

  function renderActiveView(force) {
    if (!force && !dirtyViews.has(activeView)) return;
    dirtyViews.delete(activeView);
    if (activeView === "overview") {
      renderOverview();
    } else if (activeView === "guide") {
      const activeGuideTab = document.querySelector('#view-guide .tablist > [role="tab"][aria-selected="true"]');
      ensureTabRendered(activeGuideTab ? activeGuideTab.id : "gtab-lessons", true);
    } else if (activeView === "habits") {
      renderHabits();
    } else if (activeView === "boundaries") {
      renderBoundaries();
    } else if (activeView === "journal") {
      renderJournals();
    } else if (activeView === "toolkit") {
      renderSimulator();
      buildAssessmentFormOnce();
      updateQuizProgressText();
      renderAssessmentResultAndHistory();
      renderPlaybooksOnce();
    } else if (activeView === "exam") {
      renderExamView();
    } else if (activeView === "crossborder") {
      renderCrossBorderStudio();
    }
  }

  function renderAll() {
    markAllViewsDirty();
    renderNavPills();
    updatePocketBadges();
    syncWelcomeBanner();
    updateLiveDualClocks();
    renderActiveView(true);
    requestAnimationFrame(refreshAllTablistFades);
  }

  // --------------------------------------------------------------------------
  // PWA 离线缓存注册与现代安装流程（遵循 install-web-app：navigator.install + beforeinstallprompt 降级）
  // --------------------------------------------------------------------------

  function initPwaSystem() {
    const badgeEl = document.getElementById("pwa-status-badge");
    const textEl = document.getElementById("pwa-status-text");
    const versionEl = document.getElementById("app-version-line");
    const checkUpdateBtn = document.getElementById("check-update-btn");
    const statusEl = document.getElementById("install-status");
    const otaBanner = document.getElementById("ota-update-banner");
    const otaBannerText = document.getElementById("ota-banner-text");
    const otaReloadBtn = document.getElementById("ota-reload-btn");
    const otaDismissBtn = document.getElementById("ota-dismiss-btn");
    const installBtns = [
      document.getElementById("install-app-btn"),
      document.getElementById("install-app-btn-mobile")
    ].filter(Boolean);

    function showOtaReadyBanner(newVersion) {
      if (!otaBanner) return;
      if (otaBannerText) {
        otaBannerText.textContent = newVersion
          ? `已后台同步最新热更新（v${newVersion}），点击立即刷新生效`
          : "已后台同步最新热更新，点击立即刷新生效";
      }
      otaBanner.hidden = false;
      document.body.classList.add("has-ota-banner");
    }

    otaReloadBtn?.addEventListener("click", () => {
      window.location.reload();
    });
    otaDismissBtn?.addEventListener("click", () => {
      if (otaBanner) otaBanner.hidden = true;
      document.body.classList.remove("has-ota-banner");
    });

    // 原生安卓 APK 静默 OTA 回调钩子
    window.__cadenceOnOtaReady = function (newVersion) {
      showOtaReadyBanner(newVersion);
      if (statusEl) statusEl.textContent = `热更新 v${newVersion} 已下载就绪，点击下方按钮或下次打开自动生效。`;
      showToast(`已同步热更新 v${newVersion}`);
    };
    window.__cadenceOnOtaStatus = function (msg) {
      if (statusEl) statusEl.textContent = msg;
      showToast(msg);
    };

    const isNativeAndroid = Boolean(
      window.CadenceAndroid && typeof window.CadenceAndroid.isNativeApp === "function" && window.CadenceAndroid.isNativeApp()
    );
    const isStandalone =
      isNativeAndroid ||
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    const isHttpOrigin = window.location.protocol === "http:" || window.location.protocol === "https:";
    const supportsWebInstall =
      !isNativeAndroid &&
      typeof Navigator !== "undefined" &&
      typeof Navigator.prototype.install === "function";
    let deferredInstallPrompt;
    let swRegistration = null;
    let currentWebVersion = null;

    function refreshVersionDisplay() {
      if (isNativeAndroid && typeof window.CadenceAndroid.getAppVersionInfo === "function") {
        try {
          const info = JSON.parse(window.CadenceAndroid.getAppVersionInfo());
          currentWebVersion = info.webVersion || null;
          if (versionEl) {
            const srcLabel = info.source === "ota" ? "热更新包" : "内置包";
            versionEl.textContent = `APK v${info.apkVersion} · 当前内容：v${info.webVersion || "初始"}（${srcLabel}）`;
          }
          return;
        } catch (e) {}
      }
      if (!isHttpOrigin) {
        if (versionEl) versionEl.textContent = "当前运行于本地离线文件（file://）";
        return;
      }
      fetch(`./ota-manifest.json?t=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((mf) => {
          if (mf && mf.version) {
            currentWebVersion = mf.version;
            if (versionEl) versionEl.textContent = `当前内容版本：v${mf.version}（已启用自动热更新）`;
          }
        })
        .catch(() => {
          if (versionEl) versionEl.textContent = "当前为离线缓存模式";
        });
    }
    refreshVersionDisplay();

    // 手动触发「检查最新热更新」
    checkUpdateBtn?.addEventListener("click", async () => {
      if (isNativeAndroid && typeof window.CadenceAndroid.checkForOtaUpdate === "function") {
        if (statusEl) statusEl.textContent = "正在连接云端检查最新版本…";
        showToast("正在检查热更新…");
        window.CadenceAndroid.checkForOtaUpdate();
        return;
      }
      if (!isHttpOrigin) {
        showToast("本地 file:// 无法联网检查，请通过 HTTPS 网址或安卓 APK 使用热更新");
        return;
      }
      if (statusEl) statusEl.textContent = "正在检查最新热更新…";
      try {
        const resp = await fetch(`./ota-manifest.json?t=${Date.now()}`, { cache: "no-store" });
        if (!resp.ok) throw new Error("fetch_failed");
        const remote = await resp.json();
        if (swRegistration) {
          try { await swRegistration.update(); } catch (e) {}
        }
        if (remote && remote.version && currentWebVersion && remote.version !== currentWebVersion) {
          currentWebVersion = remote.version;
          if (statusEl) statusEl.textContent = `发现新版本 v${remote.version}，点击立即刷新生效！`;
          showOtaReadyBanner(remote.version);
          showToast(`发现新版本 v${remote.version}`);
        } else {
          if (remote && remote.version) currentWebVersion = remote.version;
          if (statusEl) statusEl.textContent = `已是最新版本（v${currentWebVersion || "最新"}）。`;
          showToast("当前已是最新版本");
        }
      } catch (e) {
        if (statusEl) statusEl.textContent = "当前处于离线状态，已使用本地缓存正常运行。";
        showToast("当前离线，已继续使用本地缓存");
      }
    });

    function setInstallButtonsVisible(visible) {
      installBtns.forEach((btn) => {
        btn.hidden = !visible || isStandalone;
      });
    }

    // 注册安卓物理/手势返回键处理器：逐层处理密码层/弹窗/伪装/考场/子页，严禁绕过 4 位密码
    window.__cadenceHandleAndroidBack = function () {
      const pinOverlay = document.getElementById("pin-lock-overlay");
      if (pinOverlay && !pinOverlay.hidden) {
        if (pinLockMode === "discreet-exit") {
          hideLockScreen();
          return "handled";
        }
        return "exit";
      }
      const openDialogs = Array.from(document.querySelectorAll("dialog[open]"));
      if (openDialogs.length > 0) {
        openDialogs[openDialogs.length - 1].close("back");
        return "handled";
      }
      const discreet = document.getElementById("discreet-overlay");
      if (discreet && !discreet.hidden) {
        toggleDiscreetMode(false);
        return "handled";
      }
      if (activeView === "exam" && examSession) {
        document.getElementById("exam-exit-btn")?.click();
        return "handled";
      }
      if (activeView === "exam" && examLastResult) {
        examLastResult = null;
        renderExamView();
        return "handled";
      }
      if (activeView !== "overview") {
        switchView("overview");
        return "handled";
      }
      return "exit";
    };

    if (isNativeAndroid) {
      if (badgeEl) {
        badgeEl.className = "tag-sage";
        badgeEl.textContent = "Android 热更新 App";
      }
      if (textEl) textEl.textContent = "打开时自动静默同步电脑推送的新内容，断网时 100% 离线可用，个人数据仅存本机。";
      setInstallButtonsVisible(false);
      document.querySelector(".pwa-help-details")?.setAttribute("hidden", "");
    } else if (isStandalone) {
      if (badgeEl) {
        badgeEl.className = "tag-sage";
        badgeEl.textContent = "已安装 · 自动热更新";
      }
      if (textEl) textEl.textContent = "当前为全屏桌面 PWA 模式，每次联网打开自动拉取最新版，断网无缝离线运行。";
      setInstallButtonsVisible(false);
    } else if (!isHttpOrigin) {
      if (badgeEl) {
        badgeEl.className = "tag-neutral";
        badgeEl.textContent = "本地文件模式";
      }
      if (textEl) textEl.textContent = "当前以本地文件打开；访问 HTTPS 地址安装 PWA 或使用安卓热更新 APK 即可自动同步。";
      setInstallButtonsVisible(false);
    } else {
      if (badgeEl) {
        badgeEl.className = "tag-gold";
        badgeEl.textContent = "支持离线与热更新";
      }
      if (supportsWebInstall) {
        setInstallButtonsVisible(true);
      }
    }

    // 仅在非原生 APK 的 http/https 浏览器下注册 Service Worker，并监听热更新激活
    if (!isNativeAndroid && isHttpOrigin && "serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("./sw.js")
          .then((reg) => {
            swRegistration = reg;
            if (!isStandalone && badgeEl) {
              badgeEl.className = "tag-sage";
              badgeEl.textContent = "离线与热更新已就绪";
            }
            reg.addEventListener("updatefound", () => {
              const newWorker = reg.installing;
              if (!newWorker) return;
              newWorker.addEventListener("statechange", () => {
                if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                  showOtaReadyBanner("");
                }
              });
            });
          })
          .catch(() => {
            // 某些隐私无痕窗口可能禁用 SW，保持静默降级
          });
      });
    }

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (!supportsWebInstall && !isStandalone) {
        setInstallButtonsVisible(true);
      }
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = undefined;
      setInstallButtonsVisible(false);
      if (badgeEl) {
        badgeEl.className = "tag-sage";
        badgeEl.textContent = "已安装 · 独立 App";
      }
      if (statusEl) statusEl.textContent = "Cadence 已安装到桌面，可随时离线启动。";
      showToast("Cadence 已成功安装为桌面 App");
    });

    installBtns.forEach((installButton) => {
      installButton.addEventListener("click", async () => {
        if (installButton.getAttribute("aria-disabled") === "true") return;
        installBtns.forEach((b) => b.setAttribute("aria-disabled", "true"));

        try {
          if (supportsWebInstall) {
            await navigator.install();
            if (statusEl) statusEl.textContent = "应用已安装或打开。";
            setInstallButtonsVisible(false);
          } else if (deferredInstallPrompt) {
            const promptEvent = deferredInstallPrompt;
            deferredInstallPrompt = undefined;
            await promptEvent.prompt();
            const { outcome } = await promptEvent.userChoice;
            if (statusEl) {
              statusEl.textContent = outcome === "accepted"
                ? "已开始安装 Cadence 到桌面。"
                : "已取消安装，你可随时再次点击重试。";
            }
            if (!deferredInstallPrompt) {
              setInstallButtonsVisible(false);
            }
          }
        } catch (error) {
          if (error && error.name === "AbortError") {
            if (statusEl) statusEl.textContent = "已取消安装或当前环境暂未完成安装，可随时重试。";
          } else {
            if (statusEl) statusEl.textContent = "当前浏览器暂无法拉起安装弹窗，可展开下方手动添加到桌面步骤。";
            console.error(error);
          }
        } finally {
          installBtns.forEach((b) => b.removeAttribute("aria-disabled"));
        }
      });
    });

    // 支持 PWA 桌面快捷方式（manifest shortcuts）通过 URL hash 直达对应页面
    const hashView = (window.location.hash || "").replace(/^#/, "");
    if (["overview", "guide", "habits", "boundaries", "journal", "toolkit", "exam", "crossborder"].includes(hashView)) {
      switchView(hashView);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeSystem();
    initTabs();
    initFormValidation();
    initDialogs();
    initPinSystem();
    initDiscreetMode();
    bindEvents();
    syncEditionUI();
    renderAll();
    initPwaSystem();
    setInterval(updateLiveDualClocks, 1000);
  });
})();

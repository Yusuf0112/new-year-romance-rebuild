
// ==========================================
// NEW YEAR ROMANCE
// SPRINT 08A — DUAL POV STORY ENGINE
// ==========================================

const STORAGE_KEYS = {
  yusuf: "nyr_save_yusuf_v1",
  sall: "nyr_save_sall_v1",
  shared: "nyr_shared_story_v1"
};

const CHAPTERS = [
  "coming-home",
  "memories-in-winter",
  "what-we-never-said",
  "before-midnight",
  "a-promise-at-midnight",
  "our-next-chapter"
];

const DEFAULT_SAVE = {
  version: 1,
  pov: null,
  currentChapter: 0,
  completedChapters: [],
  completedInteractions: [],
  choices: {},
  flags: {
    discoveredTruth: false,
    acceptedTruth: false,
    choseToStay: false,
    choseToLeave: false,
    wantsReunion: false,
    fulfilledPromise: false
  },
  ending: null,
  updatedAt: null
};

const DEFAULT_SHARED = {
  version: 1,
  completedPOVs: [],
  trueEndingUnlocked: false,
  ending: null,
  updatedAt: null
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) return clone(fallback);

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return clone(fallback);
    }

    return {
      ...clone(fallback),
      ...parsed,
      flags: {
        ...clone(fallback.flags || {}),
        ...(parsed.flags || {})
      }
    };
  } catch (error) {
    console.warn("[NYR Story] Unable to read save:", error);
    return clone(fallback);
  }
}

function writeStorage(key, value) {
  try {
    value.updatedAt = new Date().toISOString();
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("[NYR Story] Unable to save:", error);
    return false;
  }
}

export class StoryEngine {
  constructor(pov) {
    if (!["yusuf", "sall"].includes(pov)) {
      throw new Error("Invalid POV.");
    }

    this.pov = pov;
    this.save = readStorage(STORAGE_KEYS[pov], {
      ...DEFAULT_SAVE,
      pov
    });

    this.shared = readStorage(
      STORAGE_KEYS.shared,
      DEFAULT_SHARED
    );

    this.save.pov = pov;

    console.log(`[NYR Story] ${pov.toUpperCase()} save loaded.`);
  }

  getCurrentChapter() {
    return CHAPTERS[this.save.currentChapter] || CHAPTERS[0];
  }

  getChapterNumber() {
    return this.save.currentChapter + 1;
  }

  getChapterList() {
    return [...CHAPTERS];
  }

  getProgress() {
    return {
      pov: this.pov,
      chapter: this.getChapterNumber(),
      totalChapters: CHAPTERS.length,
      completedChapters: [...this.save.completedChapters],
      completedInteractions: [...this.save.completedInteractions],
      ending: this.save.ending
    };
  }

  setFlag(name, value = true) {
    this.save.flags[name] = value;
    this.persist();
  }

  getFlag(name) {
    return Boolean(this.save.flags[name]);
  }

  recordChoice(choiceId, value) {
    this.save.choices[choiceId] = value;
    this.persist();

    console.log(
      `[NYR Story] ${this.pov} choice:`,
      choiceId,
      value
    );
  }

  getChoice(choiceId) {
    return this.save.choices[choiceId] ?? null;
  }

  completeInteraction(interactionId) {
    if (!this.save.completedInteractions.includes(interactionId)) {
      this.save.completedInteractions.push(interactionId);
      this.persist();
    }
  }

  isInteractionCompleted(interactionId) {
    return this.save.completedInteractions.includes(interactionId);
  }

  completeChapter(chapterId = this.getCurrentChapter()) {
    if (!this.save.completedChapters.includes(chapterId)) {
      this.save.completedChapters.push(chapterId);
    }

    const index = CHAPTERS.indexOf(chapterId);

    if (index >= 0 && index < CHAPTERS.length - 1) {
      this.save.currentChapter = Math.max(
        this.save.currentChapter,
        index + 1
      );
    }

    this.persist();

    console.log(
      `[NYR Story] ${this.pov} completed chapter:`,
      chapterId
    );
  }

  markPOVCompleted() {
    if (!this.shared.completedPOVs.includes(this.pov)) {
      this.shared.completedPOVs.push(this.pov);
    }

    this.persistShared();

    console.log(
      "[NYR Story] Completed POVs:",
      this.shared.completedPOVs
    );

    return this.calculateEnding();
  }

  bothPOVsCompleted() {
    return (
      this.shared.completedPOVs.includes("yusuf") &&
      this.shared.completedPOVs.includes("sall")
    );
  }

  calculateEnding() {
    if (!this.bothPOVsCompleted()) {
      return {
        ending: null,
        unlocked: false,
        reason: "Kedua POV harus diselesaikan."
      };
    }

    const yusuf = readStorage(
      STORAGE_KEYS.yusuf,
      { ...DEFAULT_SAVE, pov: "yusuf" }
    );

    const sall = readStorage(
      STORAGE_KEYS.sall,
      { ...DEFAULT_SAVE, pov: "sall" }
    );

    const yusufReady =
      yusuf.flags.choseToStay === true &&
      yusuf.flags.wantsReunion === true &&
      yusuf.flags.discoveredTruth === true;

    const sallReady =
      sall.flags.acceptedTruth === true &&
      sall.flags.wantsReunion === true &&
      sall.flags.fulfilledPromise === true;

    let ending;

    if (yusufReady && sallReady) {
      ending = "true";
    } else if (
      yusuf.flags.choseToLeave === true ||
      sall.flags.wantsReunion === false
    ) {
      ending = "bittersweet";
    } else {
      ending = "good";
    }

    this.shared.ending = ending;
    this.shared.trueEndingUnlocked = ending === "true";

    this.persistShared();

    console.log("[NYR Story] Ending calculated:", ending);

    return {
      ending,
      unlocked: this.shared.trueEndingUnlocked,
      reason: this.getEndingDescription(ending)
    };
  }

  getEndingDescription(ending) {
    const descriptions = {
      true:
        "A Promise at Midnight — Yusuf dan Sall berhasil memahami masa lalu dan memilih masa depan bersama.",
      good:
        "Until Our Next Chapter — Mereka bertemu kembali, tetapi membutuhkan waktu untuk membangun kepercayaan.",
      bittersweet:
        "The Last December — Kesempatan untuk bersama kembali terlewatkan."
    };

    return descriptions[ending] || "Ending belum ditentukan.";
  }

  getSharedProgress() {
    return {
      completedPOVs: [...this.shared.completedPOVs],
      yusufCompleted: this.shared.completedPOVs.includes("yusuf"),
      sallCompleted: this.shared.completedPOVs.includes("sall"),
      trueEndingUnlocked: this.shared.trueEndingUnlocked,
      ending: this.shared.ending
    };
  }

  persist() {
    return writeStorage(STORAGE_KEYS[this.pov], this.save);
  }

  persistShared() {
    return writeStorage(STORAGE_KEYS.shared, this.shared);
  }

  resetCurrentPOV() {
    this.save = {
      ...clone(DEFAULT_SAVE),
      pov: this.pov
    };

    this.persist();

    console.log(`[NYR Story] ${this.pov} save reset.`);
  }

  static resetAllProgress() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });

    console.log("[NYR Story] All progress reset.");
  }
}

export { CHAPTERS };

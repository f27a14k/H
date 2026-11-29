class WorldStateManager {
  constructor() {
    this.cfg = window.AppConfig.story;
    this.analyticsCfg = window.AppConfig.analytics;

    this.mode = this.cfg.defaultMode;
    this.genreId = this.cfg.defaultGenre;
    this.isFlagship = false;
    this.episode = 1;
    this.maxEpisodes = this.cfg.maxEpisodes;
    this.activePOV = 'narrator';
    this.storyData = null;
    this.visitedPOVs = new Set(new Array('narrator'));
    this.votedTheories = {};
    this.usedSeeds = new Array();
  }

  initNewStory(genreId, isFlagship = false) {
    this.resetStory(genreId, isFlagship);
    return this.storyData;
  }

  resetStory(genreId, isFlagship = false) {
    this.genreId = genreId;
    this.isFlagship = isFlagship;
    this.episode = 1;
    this.maxEpisodes = this.cfg.maxEpisodes;
    this.activePOV = 'narrator';
    this.visitedPOVs = new Set(new Array('narrator'));
    this.votedTheories = {};
    this.storyData = StoryBlueprint.generateWeightedStory(genreId, isFlagship, this.usedSeeds);
    this.usedSeeds.push(this.storyData.seedKey);
    if (this.usedSeeds.length > this.cfg.maxUsedSeeds) {
      this.usedSeeds.shift();
    }
  }

  getState() {
    return {
      mode: this.mode,
      genre: this.genreId,
      chapterIndex: this.episode - 1,
      activePov: this.activePOV,
      story: this.storyData
    };
  }

  setMode(mode) {
    this.mode = mode;
    if (this.storyData && typeof StoryBlueprint !== 'undefined' && StoryBlueprint.applyEndingBranch) {
      if (mode === 'stream') {
        StoryBlueprint.applyEndingBranch(this.storyData, null);
      } else {
        const lastVote = this.votedTheories[this.episode] || Object.values(this.votedTheories).pop();
        if (lastVote) {
          StoryBlueprint.applyEndingBranch(this.storyData, lastVote.index, lastVote.customText);
        }
      }
    }
  }

  setChapter(idx) {
    this.episode = idx + 1;
  }

  setPov(povId) {
    this.recordPOVVisit(povId);
  }

  recordPOVVisit(povId) {
    this.activePOV = povId;
    this.visitedPOVs.add(povId);
  }

  recordVote(theory, optionIndex = 0, customText = '') {
    this.votedTheories[this.episode] = { theory, index: optionIndex, customText };
    if (this.mode === 'detective' && this.storyData && typeof StoryBlueprint !== 'undefined' && StoryBlueprint.applyEndingBranch) {
      StoryBlueprint.applyEndingBranch(this.storyData, optionIndex, customText);
    }
  }

  getDiscoveryStats() {
    return {
      percentage: this.calculateDiscoveryPercent(),
      endingBranch: this.storyData ? this.storyData.activeEndingBranch : 'เส้นเรื่องมาตรฐาน'
    };
  }

  calculateDiscoveryPercent() {
    const totalPossible = 4;
    const ratio = Math.min(1, this.visitedPOVs.size / totalPossible);
    const voteBonus = Object.keys(this.votedTheories).length > 0 ? this.analyticsCfg.voteBonusPercent : 0;
    return Math.min(100, Math.round(ratio * (100 - this.analyticsCfg.voteBonusPercent)) + voteBonus);
  }
}

window.WorldState = new WorldStateManager();

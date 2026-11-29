const WorldState = {
  mode: 'stream',
  genreId: 'horror',
  isFlagship: false,
  episode: 1,
  maxEpisodes: 6,
  activePOV: 'narrator',
  storyData: null,
  visitedPOVs: new Set(['narrator']),
  votedTheories: {},
  selectedEndingBranch: 'default',
  selectedCustomTheory: '',
  usedSeeds: [],

  initNewStory(genreId, isFlagship = false) {
    this.resetStory(genreId, isFlagship);
    return this.storyData;
  },

  resetStory(genreId, isFlagship = false) {
    this.genreId = genreId;
    this.isFlagship = isFlagship;
    this.episode = 1;
    this.activePOV = 'narrator';
    this.visitedPOVs = new Set(['narrator']);
    this.votedTheories = {};
    this.selectedEndingBranch = 'default';
    this.selectedCustomTheory = '';
    this.storyData = StoryBlueprint.generateWeightedStory(genreId, isFlagship, this.usedSeeds);
    this.usedSeeds.push(this.storyData.seedKey);
    if (this.usedSeeds.length > 20) this.usedSeeds.shift();
  },

  getState() {
    return {
      mode: this.mode,
      genre: this.genreId,
      chapterIndex: this.episode - 1,
      activePov: this.activePOV,
      story: this.storyData
    };
  },

  setMode(mode) {
    this.mode = mode;
    if (this.storyData && typeof StoryBlueprint !== 'undefined') {
      if (mode === 'detective') {
        StoryBlueprint.applyEndingBranch(this.storyData, this.selectedEndingBranch, this.selectedCustomTheory);
      } else {
        StoryBlueprint.applyEndingBranch(this.storyData, 'default');
      }
    }
  },

  setChapter(idx) {
    this.episode = idx + 1;
  },

  setPov(povId) {
    this.recordPOVVisit(povId);
  },

  recordPOVVisit(povId) {
    this.activePOV = povId;
    this.visitedPOVs.add(povId);
  },

  recordVote(theory, branchIndex = 'default', customText = '') {
    this.votedTheories[this.episode] = theory;
    if (this.mode === 'detective') {
      this.selectedEndingBranch = branchIndex;
      this.selectedCustomTheory = customText;
      if (this.storyData && typeof StoryBlueprint !== 'undefined') {
        StoryBlueprint.applyEndingBranch(this.storyData, branchIndex, customText);
      }
    }
  },

  getDiscoveryStats() {
    return {
      percentage: this.calculateDiscoveryPercent(),
      endingBranch: (this.mode === 'detective' && this.storyData) ? this.storyData.activeEndingBranch : 'เส้นเรื่องมาตรฐาน'
    };
  },

  calculateDiscoveryPercent() {
    const totalPossible = 4;
    const ratio = Math.min(1, this.visitedPOVs.size / totalPossible);
    const voteBonus = Object.keys(this.votedTheories).length > 0 ? 15 : 0;
    return Math.min(100, Math.round(ratio * 85) + voteBonus);
  }
};

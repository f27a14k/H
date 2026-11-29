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

  recordVote(theory) {
    this.votedTheories[this.episode] = theory;
  },

  getDiscoveryStats() {
    return {
      percentage: this.calculateDiscoveryPercent()
    };
  },

  calculateDiscoveryPercent() {
    const totalPossible = 4;
    const ratio = Math.min(1, this.visitedPOVs.size / totalPossible);
    const voteBonus = Object.keys(this.votedTheories).length > 0 ? 15 : 0;
    return Math.min(100, Math.round(ratio * 85) + voteBonus);
  }
};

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
  selectedEndingTheory: null,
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
    this.selectedEndingTheory = null;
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
      selectedEndingTheory: this.selectedEndingTheory,
      story: this.storyData
    };
  },

  setMode(mode) {
    this.mode = mode;
    if (this.storyData && typeof StoryBlueprint !== 'undefined') {
      if (mode === 'detective' && this.selectedEndingTheory) {
        const mappedTwist = this.storyData.endingTwists[this.selectedEndingTheory] || this.selectedEndingTheory;
        StoryBlueprint.applyEndingTwist(this.storyData, mappedTwist);
      } else {
        StoryBlueprint.applyEndingTwist(this.storyData, this.storyData.twist);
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

  recordVote(theory) {
    this.votedTheories[this.episode] = theory;
    if (this.mode === 'detective') {
      this.selectedEndingTheory = theory;
      if (this.storyData && typeof StoryBlueprint !== 'undefined') {
        const mappedTwist = this.storyData.endingTwists[theory] || `ทฤษฎีของผู้สืบสวนได้รับการพิสูจน์ว่าเป็นจริง: ${theory}`;
        StoryBlueprint.applyEndingTwist(this.storyData, mappedTwist);
      }
    }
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

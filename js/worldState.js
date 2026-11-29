const WorldState = {
  mode: 'streaming', // 'streaming' | 'detective'
  genreId: 'horror',
  isFlagship: false,
  episode: 1,
  maxEpisodes: 6,
  activePOV: 'narrator',
  storyData: null,
  visitedPOVs: new Set(['narrator']),
  votedTheories: {},
  usedSeeds: [],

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

  recordPOVVisit(povId) {
    this.activePOV = povId;
    this.visitedPOVs.add(povId);
  },

  calculateDiscoveryPercent() {
    const totalPossible = 4; // narrator + 3 characters
    const ratio = Math.min(1, this.visitedPOVs.size / totalPossible);
    const voteBonus = Object.keys(this.votedTheories).length > 0 ? 15 : 0;
    return Math.min(100, Math.round(ratio * 85) + voteBonus);
  }
};

const WorldState = {
    genre: 'horror',
    isFlagship: false,
    currentEpisode: 1,
    maxUnlockedEpisode: 1,
    activePOV: 'narrator',
    storySeed: null,
    usedCombinations: [],
    viewedPOVs: new Set(['narrator_1']),
    autoPlay: false,
    autoTimer: null,

    initStory(genreKey, flagship = false) {
        this.genre = genreKey;
        this.isFlagship = flagship;
        this.currentEpisode = 1;
        this.maxUnlockedEpisode = 1;
        this.activePOV = 'narrator';
        this.viewedPOVs = new Set(['narrator_1']);
        this.storySeed = StoryBlueprint.generateStorySeed(genreKey, flagship, this.usedCombinations);
        this.usedCombinations.push(this.storySeed.signature);
    },

    recordView(povId, ep) {
        this.viewedPOVs.add(`${povId}_${ep}`);
    },

    getDiscoveryPercentage() {
        const totalPossible = 18; // 6 episodes * ~3 key perspectives
        const rate = Math.min(100, Math.round((this.viewedPOVs.size / totalPossible) * 100));
        return Math.max(35, rate);
    }
};

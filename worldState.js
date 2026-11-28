// โมดูลที่ 1: WorldState (สมองส่วนความจำและป้องกันการวนลูป)
const WorldState = {
    storyIndex: 0,
    currentChapter: 1,
    viewingChapter: 1,
    maxChapters: 6,
    activePOV: 'narrator',
    usedSeeds: [],
    arcTitle: '',
    timelineData: {},
    characters: [],

    initNewStory() {
        this.currentChapter = 1;
        this.viewingChapter = 1;
        this.activePOV = 'narrator';
        this.timelineData = {};

        // เลือกพล็อตเรื่องใหม่ที่ไม่ซ้ำกับที่เคยเล่นไปแล้ว
        const availableArcs = StoryBlueprint.arcs.filter((_, idx) => !this.usedSeeds.includes(idx));
        let chosenIdx = 0;
        if (availableArcs.length > 0) {
            const randomArc = availableArcs[Math.floor(Math.random() * availableArcs.length)];
            chosenIdx = StoryBlueprint.arcs.indexOf(randomArc);
        } else {
            this.usedSeeds = [];
            chosenIdx = Math.floor(Math.random() * StoryBlueprint.arcs.length);
        }
        this.usedSeeds.push(chosenIdx);

        const selectedArc = StoryBlueprint.arcs[chosenIdx];
        this.arcTitle = selectedArc.title;
        this.characters = JSON.parse(JSON.stringify(selectedArc.characters));

        // สร้างเนื้อหาบทที่ 1
        this.generateChapterData(1, selectedArc);
    },

    generateChapterData(chapterNum, arcObj = null) {
        if (!arcObj) {
            const currentIdx = this.usedSeeds[this.usedSeeds.length - 1];
            arcObj = StoryBlueprint.arcs[currentIdx];
        }
        CastManager.updateCastLifecycle(chapterNum, this.characters);
        this.timelineData[chapterNum] = StoryBlueprint.buildChapter(chapterNum, arcObj, this.characters);
    }
};

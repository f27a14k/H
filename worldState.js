// โมดูลที่ 1: WorldState (สมองส่วนความจำกลางและตัวกรองไม่ให้ซ้ำ)
const WorldState = {
    currentGenre: 'horror',
    currentChapter: 1,
    maxUnlockedChapter: 1,
    activePOV: 'narrator',
    usedStoryIds: [],
    currentStoryData: null,

    initGenre(genreKey) {
        this.currentGenre = genreKey;
        this.currentChapter = 1;
        this.maxUnlockedChapter = 1;
        this.activePOV = 'narrator';
        
        // เลือกเรื่องใหม่ในแนวนั้นที่ยังไม่เคยเล่น
        const pool = StoryBlueprint.stories[genreKey];
        let available = pool.filter(s => !this.usedStoryIds.includes(s.id));
        if (available.length === 0) {
            // รีเซ็ตประวัติเฉพาะแนวนั้นหากฟังครบแล้ว
            this.usedStoryIds = this.usedStoryIds.filter(id => !id.startsWith(genreKey));
            available = pool;
        }
        const selected = available[Math.floor(Math.random() * available.length)];
        this.usedStoryIds.push(selected.id);
        this.currentStoryData = selected;
    },

    advanceChapter() {
        if (this.currentChapter < 6) {
            this.currentChapter += 1;
            if (this.currentChapter > this.maxUnlockedChapter) {
                this.maxUnlockedChapter = this.currentChapter;
            }
            return true;
        }
        return false;
    },

    jumpToChapter(chapterNum) {
        if (chapterNum >= 1 && chapterNum <= this.maxUnlockedChapter) {
            this.currentChapter = chapterNum;
            return true;
        }
        return false;
    }
};

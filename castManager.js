// โมดูลที่ 3: CastManager (ผู้จัดการวงจรชีวิตตัวละครและการสลับมุมมอง)
const CastManager = {
    getCharactersForCurrentChapter() {
        const story = WorldState.currentStoryData;
        const ch = WorldState.currentChapter;
        return story.characters.map(char => {
            const isPresent = char.activeChapters.includes(ch);
            const hasAppearedBefore = char.activeChapters.some(c => c <= ch);
            return {
                ...char,
                status: isPresent ? 'active' : (hasAppearedBefore ? 'departed' : 'upcoming')
            };
        }).filter(c => c.status !== 'upcoming');
    },

    validateActivePOV() {
        if (WorldState.activePOV === 'narrator') return;
        const chars = this.getCharactersForCurrentChapter();
        const current = chars.find(c => c.id === WorldState.activePOV);
        // หากตัวละครที่ฟังอยู่เดินออกจากเหตุการณ์ไปแล้ว ให้ส่งไม้ต่อกลับไปที่ผู้เล่าเรื่องหลักอัตโนมัติ
        if (!current || current.status !== 'active') {
            WorldState.activePOV = 'narrator';
        }
    }
};

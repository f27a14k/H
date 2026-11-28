// โมดูลที่ 3: CastManager (ผู้จัดการวงจรชีวิตตัวละคร เข้ามา-จากไป)
const CastManager = {
    updateCastLifecycle(chapterNum, characters) {
        characters.forEach(char => {
            if (chapterNum >= char.joinCh && chapterNum < char.leaveCh) {
                char.status = 'active';
            } else if (chapterNum >= char.leaveCh) {
                char.status = 'departed';
            } else {
                char.status = 'waiting';
            }
        });

        // หากตัวละครที่ผู้ฟังกำลังเลือกอยู่เกิดจากไป ให้ย้ายกล้องไปที่ตัวละครหลักหรือผู้เล่าเรื่องอัตโนมัติ
        const currentChar = characters.find(c => c.id === WorldState.activePOV);
        if (currentChar && currentChar.status === 'departed') {
            WorldState.activePOV = 'narrator';
            PlayerUI.setStatus(`⚠️ ${currentChar.name} แยกตัวออกจากเหตุการณ์แล้ว ระบบย้ายมุมมองกลับมาที่ผู้เล่าเรื่องหลัก`);
        }
    }
};

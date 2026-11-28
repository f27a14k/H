const CastManager = {
    characters: [
        { id: 'narrator', name: '🎙️ ผู้เล่าเรื่อง (หลัก)', role: 'มุมมองบุคคลที่ 3' },
        { id: 'ek', name: '👤 คุณเอก', role: 'ผู้มาเยือน' },
        { id: 'man', name: '🗝️ ลุงมั่น', role: 'ผู้ดูแลสถานที่' },
        { id: 'kong', name: '🕵️ หมวดก้อง', role: 'ผู้สืบสวน' }
    ],

    isAvailable(charId, episode) {
        if (charId === 'narrator') return true;
        if (charId === 'kong' && episode < 2) return false; // หมวดก้องเข้ามาสมทบในบทที่ 2
        if (charId === 'man' && (episode === 4 || episode === 5)) return false; // ลุงมั่นหายตัวไปในบทที่ 4-5
        return true;
    },

    getStatusLabel(charId, episode) {
        if (charId === 'narrator') return '';
        if (charId === 'kong' && episode < 2) return ' (ยังไม่เข้าฉาก)';
        if (charId === 'man' && (episode === 4 || episode === 5)) return ' (จากไปแล้ว)';
        return '';
    },

    validateActivePOV(currentPOV, episode) {
        if (!this.isAvailable(currentPOV, episode)) {
            return 'narrator'; // ส่งไม้ต่อกลับมาที่ผู้เล่าเรื่องหลักอัตโนมัติ
        }
        return currentPOV;
    }
};

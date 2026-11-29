const CastManager = {
  castList: [
    { id: 'narrator', name: 'ผู้เล่าเรื่อง (หลัก)', icon: '🎙️', role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด' },
    { id: 'ek', name: 'คุณเอก', icon: '👤', role: 'ผู้มาเยือนที่เผชิญหน้ากับปริศนาโดยตรง' },
    { id: 'man', name: 'ลุงมั่น', icon: '🗝️', role: 'ผู้ดูแลสถานที่ที่กุมความลับในอดีต' },
    { id: 'kong', name: 'หมวดก้อง', icon: '🕵️', role: 'ผู้สืบสวนที่คอยจับผิดไทม์ไลน์และหลักฐาน' }
  ],

  isCharacterAvailable(charId, episode) {
    if (charId === 'man' && episode === 4) {
      return false;
    }
    return true;
  },

  getActiveCast(chapterIndex) {
    const ep = chapterIndex + 1;
    return this.castList.filter(c => c.id !== 'narrator' && this.isCharacterAvailable(c.id, ep));
  },

  getCastSummary(chapterIndex) {
    return this.getStatusSummary(chapterIndex + 1);
  },

  getStatusSummary(episode) {
    if (episode === 4) {
      return '⚠️ สถานะฉากปัจจุบัน: "ลุงมั่น" แยกตัวออกจากเหตุการณ์ไปแล้ว ระบบส่งไม้ต่อให้ผู้เล่าเรื่องหลักและตัวละครที่เหลือ';
    }
    return '🟢 สถานะฉากปัจจุบัน: ตัวละครทั้ง 3 คน (คุณเอก, ลุงมั่น, หมวดก้อง) อยู่ในเส้นเวลาเดียวกัน สามารถกดสลับมุมมองได้';
  }
};

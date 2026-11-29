const CastManager = {
  characterPool: [
    { baseId: 'ek', name: 'คุณเอก', icon: '👤', job: 'สถาปนิกหนุ่ม', personality: 'ขี้ระแวงและใช้สัญชาตญาณ', voiceRate: 1.05, voicePitch: 1.05 },
    { baseId: 'man', name: 'ลุงมั่น', icon: '🗝️', job: 'ผู้ดูแลสถานที่เก่าแก่', personality: 'เก็บงำความลับและพูดจาบ่ายเบี่ยง', voiceRate: 0.88, voicePitch: 0.85 },
    { baseId: 'kong', name: 'หมวดก้อง', icon: '🕵️', job: 'นายตำรวจนอกเครื่องแบบ', personality: 'สุขุม ยึดหลักเหตุผลและจับผิดเวลา', voiceRate: 0.96, voicePitch: 0.95 },
    { baseId: 'fa', name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายสืบสวน', personality: 'กล้าได้กล้าเสีย ชอบขุดคุ้ยความจริง', voiceRate: 1.08, voicePitch: 1.15 },
    { baseId: 'winai', name: 'สารวัตรวินัย', icon: '🎖️', job: 'อดีตมือปราบคดีเก่า', personality: 'ดุดัน ตรงไปตรงมา ไม่เชื่อเรื่องลี้ลับ', voiceRate: 0.92, voicePitch: 0.82 },
    { baseId: 'natee', name: 'ดร.นที', icon: '🔬', job: 'นักวิจัยด้านฟิสิกส์และเวลา', personality: 'ช่างวิเคราะห์ ชอบตั้งสมมติฐานซับซ้อน', voiceRate: 1.0, voicePitch: 1.0 },
    { baseId: 'bua', name: 'แม่ชีบัว', icon: '🪷', job: 'ผู้ปฏิบัติธรรมประจำถิ่น', personality: 'สงบนิ่ง มองเห็นกฎแห่งกรรมเบื้องหลัง', voiceRate: 0.85, voicePitch: 1.05 },
    { baseId: 'kong_m', name: 'หมอผีคง', icon: '🧿', job: 'หมอธรรมประจำหมู่บ้าน', personality: 'ลึกลับ พูดจาเป็นปริศนาเตือนภัย', voiceRate: 0.86, voicePitch: 0.80 },
    { baseId: 'pichai', name: 'ทนายพิชัย', icon: '💼', job: 'ทนายความประจำตระกูล', personality: 'เจ้าเล่ห์ รอบคอบ และระมัดระวังคำพูด', voiceRate: 0.95, voicePitch: 0.92 }
  ],

  secretRoles: [
    { roleKey: 'keeper', label: 'ผู้กุมความลับ (The Secret Keeper)', desc: 'รู้เบื้องหลังของสถานที่และพยายามซ่อนหลักฐานบางอย่างไว้' },
    { roleKey: 'investigator', label: 'ผู้จับผิดหลักฐาน (The Investigator)', desc: 'คอยจับตาดูพฤติกรรมทุกคนและปะติดปะต่อไทม์ไลน์' },
    { roleKey: 'witness', label: 'ผู้เผชิญหน้าปริศนา (The Witness)', desc: 'ตกอยู่ท่ามกลางเหตุการณ์ประหลาดและต้องหาทางเอาตัวรอด' }
  ],

  currentCast: [],
  missingCharId: 'c2',
  missingEpisode: 4,

  initDefaultCast() {
    this.currentCast = [
      { id: 'narrator', name: 'ผู้เล่าเรื่อง (หลัก)', icon: '🎙️', role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด', secretRole: 'narrator', personality: 'เป็นกลาง น่าติดตาม', voiceRate: 0.96, voicePitch: 1.0 },
      { id: 'c1', name: 'คุณเอก', icon: '👤', role: 'ผู้มาเยือนที่เผชิญหน้ากับปริศนา', secretRole: 'witness', personality: 'ขี้ระแวงและใช้สัญชาตญาณ', voiceRate: 1.04, voicePitch: 1.05 },
      { id: 'c2', name: 'ลุงมั่น', icon: '🗝️', role: 'ผู้ดูแลสถานที่ที่กุมความลับในอดีต', secretRole: 'keeper', personality: 'เก็บงำความลับและพูดจาบ่ายเบี่ยง', voiceRate: 0.88, voicePitch: 0.85 },
      { id: 'c3', name: 'หมวดก้อง', icon: '🕵️', role: 'ผู้สืบสวนที่คอยจับผิดไทม์ไลน์', secretRole: 'investigator', personality: 'สุขุม ยึดหลักเหตุผล', voiceRate: 0.96, voicePitch: 0.95 }
    ];
    this.missingCharId = 'c2';
    this.missingEpisode = 4;
    return this.currentCast;
  },

  generateRandomCast() {
    const shuffledChars = [...this.characterPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const shuffledRoles = [...this.secretRoles].sort(() => Math.random() - 0.5);

    const dynamicMembers = shuffledChars.map((ch, idx) => {
      return {
        id: `c${idx + 1}`,
        name: ch.name,
        icon: ch.icon,
        job: ch.job,
        role: `${ch.job} • นิสัย: ${ch.personality}`,
        secretRole: shuffledRoles[idx].roleKey,
        secretRoleLabel: shuffledRoles[idx].label,
        personality: ch.personality,
        voiceRate: ch.voiceRate,
        voicePitch: ch.voicePitch
      };
    });

    this.currentCast = [
      { id: 'narrator', name: 'ผู้เล่าเรื่อง (หลัก)', icon: '🎙️', role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด', secretRole: 'narrator', personality: 'เป็นกลาง', voiceRate: 0.96, voicePitch: 1.0 },
      ...dynamicMembers
    ];

    const randomMissing = dynamicMembers[Math.floor(Math.random() * dynamicMembers.length)];
    this.missingCharId = randomMissing.id;
    this.missingEpisode = 4;

    return this.currentCast;
  },

  getCharacterById(id) {
    return this.currentCast.find(c => c.id === id) || this.currentCast[0];
  },

  isCharacterAvailable(charId, episode) {
    if (charId === this.missingCharId && episode === this.missingEpisode) {
      return false;
    }
    return true;
  },

  getActiveCast(chapterIndex) {
    const ep = chapterIndex + 1;
    return this.currentCast.filter(c => c.id !== 'narrator' && this.isCharacterAvailable(c.id, ep));
  },

  getCastSummary(chapterIndex) {
    const ep = chapterIndex + 1;
    const missingChar = this.getCharacterById(this.missingCharId);
    const names = this.currentCast.filter(c => c.id !== 'narrator').map(c => c.name).join(', ');

    if (ep === this.missingEpisode && missingChar) {
      return `⚠️ สถานะฉากปัจจุบัน: "${missingChar.name}" แยกตัวหายไปจากเหตุการณ์แล้ว ระบบส่งไม้ต่อให้ผู้เล่าเรื่องและตัวละครที่เหลือ`;
    }
    return `🟢 สถานะฉากปัจจุบัน: ตัวละครทั้ง 3 คน (${names}) อยู่ในเส้นเวลาเดียวกัน สามารถกดสลับมุมมองได้`;
  }
};

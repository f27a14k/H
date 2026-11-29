const CastManager = {
  characterPool: [
    { name: 'คุณเอก', icon: '👤', job: 'สถาปนิกหนุ่ม', personality: 'ขี้ระแวงและใช้สัญชาตญาณ', voiceRate: 1.05, voicePitch: 1.05 },
    { name: 'ลุงมั่น', icon: '🗝️', job: 'ผู้ดูแลสถานที่เก่าแก่', personality: 'เก็บงำความลับและพูดจาบ่ายเบี่ยง', voiceRate: 0.88, voicePitch: 0.85 },
    { name: 'หมวดก้อง', icon: '🕵️', job: 'นายตำรวจนอกเครื่องแบบ', personality: 'สุขุม ยึดหลักเหตุผลและจับผิดเวลา', voiceRate: 0.96, voicePitch: 0.95 },
    { name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายสืบสวน', personality: 'กล้าได้กล้าเสีย ชอบขุดคุ้ยความจริง', voiceRate: 1.08, voicePitch: 1.15 },
    { name: 'สารวัตรวินัย', icon: '🎖️', job: 'อดีตมือปราบคดีเก่า', personality: 'ดุดัน ตรงไปตรงมา ไม่เชื่อเรื่องลี้ลับ', voiceRate: 0.92, voicePitch: 0.82 },
    { name: 'ดร.นที', icon: '🔬', job: 'นักวิจัยด้านฟิสิกส์และเวลา', personality: 'ช่างวิเคราะห์ ชอบตั้งสมมติฐานซับซ้อน', voiceRate: 1.0, voicePitch: 1.0 },
    { name: 'แม่ชีบัว', icon: '🪷', job: 'ผู้ปฏิบัติธรรมประจำถิ่น', personality: 'สงบนิ่ง มองเห็นกฎแห่งกรรมเบื้องหลัง', voiceRate: 0.85, voicePitch: 1.05 },
    { name: 'หมอผีคง', icon: '🧿', job: 'หมอธรรมประจำหมู่บ้าน', personality: 'ลึกลับ พูดจาเป็นปริศนาเตือนภัย', voiceRate: 0.86, voicePitch: 0.80 },
    { name: 'ทนายพิชัย', icon: '💼', job: 'ทนายความประจำตระกูล', personality: 'เจ้าเล่ห์ รอบคอบ และระมัดระวังคำพูด', voiceRate: 0.95, voicePitch: 0.92 }
  ],

  plotArchetypes: [
    {
      id: 'lockdown',
      name: 'ปริศนาห้องปิดตายและการเผชิญหน้า',
      hasMissing: false,
      summaryNormal: '🟢 สถานะฉาก: ตัวละครทั้ง 3 คนติดอยู่ในพื้นที่ปิดตายร่วมกัน ต่างฝ่ายต่างจับผิดกันเองตลอดเวลา'
    },
    {
      id: 'vanishing',
      name: 'การหายตัวไปอย่างลึกลับ',
      hasMissing: true,
      summaryNormal: '🟢 สถานะฉาก: ตัวละครทั้ง 3 คนยังอยู่ครบในเส้นเวลาเดียวกัน สามารถกดสลับมุมมองได้'
    },
    {
      id: 'secret_mission',
      name: 'จดหมายลูกโซ่และคำสั่งลับ',
      hasMissing: false,
      summaryNormal: '🟡 สถานะฉาก: ตัวละครทั้ง 3 คนอยู่ครบ แต่ต่างฝ่ายต่างซ่อนคำสั่งลับที่ขัดแย้งกันไว้'
    },
    {
      id: 'fractured_timeline',
      name: 'ความทรงจำที่บิดเบือนและไทม์ไลน์ซ้อน',
      hasMissing: false,
      summaryNormal: '🟣 สถานะฉาก: ตัวละครทั้ง 3 คนอยู่ครบ แต่คำให้การและเหตุการณ์ที่แต่ละคนจำได้ไม่ตรงกันเลย'
    }
  ],

  secretMissions: [
    { key: 'protect', label: 'ผู้พิทักษ์วัตถุ', goal: 'ได้รับคำสั่งลับให้ปกป้องวัตถุปริศนาไม่ให้ใครทำลายหรือนำออกไป' },
    { key: 'expose', label: 'ผู้เปิดโปงความลับ', goal: 'แฝงตัวเข้ามาเพื่อขโมยหลักฐานและเปิดเผยความจริงให้คนภายนอกรู้' },
    { key: 'coverup', label: 'ผู้ปกปิดร่องรอย', goal: 'พยายามทำลายเบาะแสทั้งหมดเพื่อปกป้องคนสำคัญในอดีต' }
  ],

  currentCast: [],
  currentPlot: null,
  missingCharId: null,
  missingEpisode: null,

  initDefaultCast() {
    this.currentPlot = this.plotArchetypes[1];
    this.currentCast = [
      { id: 'narrator', name: 'ผู้เล่าเรื่อง (หลัก)', icon: '🎙️', role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด', missionKey: 'narrator', missionGoal: 'เล่าภาพรวมทั้งหมด', personality: 'เป็นกลาง น่าติดตาม', voiceRate: 0.96, voicePitch: 1.0 },
      { id: 'c1', name: 'คุณเอก', icon: '👤', job: 'ผู้มาเยือน', role: 'ผู้มาเยือน • นิสัย: ขี้ระแวงและใช้สัญชาตญาณ', missionKey: 'expose', missionGoal: 'ค้นหาความจริงของตระกูล', personality: 'ขี้ระแวงและใช้สัญชาตญาณ', voiceRate: 1.04, voicePitch: 1.05 },
      { id: 'c2', name: 'ลุงมั่น', icon: '🗝️', job: 'ผู้ดูแลสถานที่', role: 'ผู้ดูแลสถานที่ • นิสัย: เก็บงำความลับ', missionKey: 'protect', missionGoal: 'รักษากฎข้อห้ามของสถานที่', personality: 'เก็บงำความลับและพูดจาบ่ายเบี่ยง', voiceRate: 0.88, voicePitch: 0.85 },
      { id: 'c3', name: 'หมวดก้อง', icon: '🕵️', job: 'ผู้สืบสวน', role: 'ผู้สืบสวน • นิสัย: สุขุม ยึดหลักเหตุผล', missionKey: 'coverup', missionGoal: 'จับผิดไทม์ไลน์และหลักฐาน', personality: 'สุขุม ยึดหลักเหตุผล', voiceRate: 0.96, voicePitch: 0.95 }
    ];
    this.missingCharId = 'c2';
    this.missingEpisode = 4;
    return this.currentCast;
  },

  generateRandomCast() {
    const shuffledChars = [...this.characterPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const shuffledMissions = [...this.secretMissions].sort(() => Math.random() - 0.5);
    this.currentPlot = this.plotArchetypes[Math.floor(Math.random() * this.plotArchetypes.length)];

    const dynamicMembers = shuffledChars.map((ch, idx) => ({
      id: `c${idx + 1}`,
      name: ch.name,
      icon: ch.icon,
      job: ch.job,
      role: `${ch.job} • ภารกิจ: ${shuffledMissions[idx].label}`,
      missionKey: shuffledMissions[idx].key,
      missionGoal: shuffledMissions[idx].goal,
      personality: ch.personality,
      voiceRate: ch.voiceRate,
      voicePitch: ch.voicePitch
    }));

    this.currentCast = [
      { id: 'narrator', name: 'ผู้เล่าเรื่อง (หลัก)', icon: '🎙️', role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด', missionKey: 'narrator', missionGoal: 'บรรยายภาพรวม', personality: 'เป็นกลาง', voiceRate: 0.96, voicePitch: 1.0 },
      ...dynamicMembers
    ];

    if (this.currentPlot.hasMissing) {
      const randomMissing = dynamicMembers[Math.floor(Math.random() * dynamicMembers.length)];
      this.missingCharId = randomMissing.id;
      this.missingEpisode = Math.random() < 0.5 ? 3 : 4; // สุ่มหายตัวในบทที่ 3 หรือ 4
    } else {
      this.missingCharId = null;
      this.missingEpisode = null;
    }

    return this.currentCast;
  },

  getCharacterById(id) {
    return this.currentCast.find(c => c.id === id) || this.currentCast[0];
  },

  isCharacterAvailable(charId, episode) {
    if (this.missingCharId && charId === this.missingCharId && episode === this.missingEpisode) {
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
    const plotName = this.currentPlot ? `[พล็อต: ${this.currentPlot.name}] ` : '';

    if (this.missingCharId && ep === this.missingEpisode) {
      const missingChar = this.getCharacterById(this.missingCharId);
      return `⚠️ ${plotName}"${missingChar.name}" แยกตัวหายไปจากเหตุการณ์ในบทนี้! ระบบส่งไม้ต่อให้ตัวละครที่เหลือ`;
    }
    return `${plotName}${this.currentPlot ? this.currentPlot.summaryNormal : '🟢 ตัวละครทั้ง 3 คนอยู่ในเหตุการณ์'}`;
  }
};

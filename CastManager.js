class CastManagerClass {
  constructor() {
    // ==========================================
    // จุดแก้ไขคุณสมบัติตัวละคร (Properties)
    // ==========================================
    this.config = {
      missingEpisodeOptions: new Array(3, 4), // บทที่ตัวละครมีโอกาสแยกตัวหายไป
      defaultNarrator: {
        id: 'narrator',
        name: 'ผู้เล่าเรื่อง (หลัก)',
        icon: '🎙️',
        job: 'ผู้บรรยาย',
        role: 'มุมมองบุคคลที่ 3 เห็นภาพรวมทั้งหมด',
        missionKey: 'narrator',
        missionGoal: 'เล่าภาพรวมทั้งหมด',
        personality: 'เป็นกลาง น่าติดตาม',
        voiceRate: window.AppConfig.audio.defaultRate,
        voicePitch: window.AppConfig.audio.defaultPitch
      }
    };

    // คลังตัวละครแยกตามแนวเรื่อง (เพิ่มตัวละครใหม่ตามหมวดได้ที่นี่)
    this.genreCharacterPools = {
      horror: new Array(
        { name: 'คุณเอก', icon: '🔦', job: 'นักสำรวจสถานที่ร้าง', personality: 'กล้าได้กล้าเสียแต่แอบขี้ระแวง', voiceRate: 1.05, voicePitch: 1.05 },
        { name: 'ลุงมั่น', icon: '🗝️', job: 'สัปเหร่อและผู้ดูแลสถานที่เก่า', personality: 'เก็บงำความลับและพูดจาเตือนภัยเป็นปริศนา', voiceRate: 0.88, voicePitch: 0.85 },
        { name: 'หมอผีคง', icon: '🧿', job: 'หมอธรรมประจำหมู่บ้าน', personality: 'สุขุม ลึกลับ สัมผัสถึงแรงอาฆาตได้', voiceRate: 0.86, voicePitch: 0.80 },
        { name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายอาชญากรรมเก่า', personality: 'ช่างสังเกตและไม่ยอมแพ้ต่อปริศนา', voiceRate: 1.08, voicePitch: 1.15 },
        { name: 'คุณพิมพ์', icon: '🕯️', job: 'ทายาทเจ้าของที่ดินคนใหม่', personality: 'อ่อนไหวแต่พยายามเข้มแข็งเพื่อสืบประวัติตระกูล', voiceRate: 1.0, voicePitch: 1.12 },
        { name: 'หลวงตาชุ่ม', icon: '📿', job: 'พระธุดงค์ผู้รู้ประวัติพื้นที่', personality: 'สงบนิ่ง มีเมตตาและมองเห็นบ่วงกรรม', voiceRate: 0.84, voicePitch: 0.88 }
      ),
      karma: new Array(
        { name: 'แม่ชีบัว', icon: '🪷', job: 'ผู้ปฏิบัติธรรมประจำวัดป่า', personality: 'สงบนิ่ง มองเห็นเหตุและผลของการกระทำ', voiceRate: 0.85, voicePitch: 1.05 },
        { name: 'กำนันเสือ', icon: '🎖️', job: 'อดีตผู้นำท้องถิ่นผู้มีอิทธิพล', personality: 'ดุดัน ถือดี แต่กำลังเผชิญวิบากกรรม', voiceRate: 0.90, voicePitch: 0.82 },
        { name: 'ทิดแก้ว', icon: '🪵', job: 'ช่างแกะสลักไม้ประจำหมู่บ้าน', personality: 'ซื่อตรง กตัญญู และรู้เรื่องคำสาบานในอดีต', voiceRate: 0.95, voicePitch: 0.96 },
        { name: 'คุณนายสายหยุด', icon: '💎', job: 'คหบดีผู้บริจาคเงินสร้างวัด', personality: 'เจ้ายศเจ้าอย่างและหวาดกลัวความผิดในอดีต', voiceRate: 0.98, voicePitch: 1.10 },
        { name: 'ปลัดธนา', icon: '📋', job: 'ข้าราชการหนุ่มผู้มาตรวจสอบที่ดินวัด', personality: 'ยึดมั่นในความถูกต้องและไม่เชื่อเรื่องงมงาย', voiceRate: 1.02, voicePitch: 1.0 },
        { name: 'ยายสาย', icon: '🌿', job: 'หมอยาพื้นบ้านผู้เฒ่า', personality: 'ใจเย็น รอบรู้เรื่องราวของคนในหมู่บ้านทุกยุค', voiceRate: 0.86, voicePitch: 1.08 }
      ),
      detective: new Array(
        { name: 'หมวดก้อง', icon: '🕵️', job: 'สารวัตรสืบสวนนอกเครื่องแบบ', personality: 'สุขุม ยึดหลักฐานและจับผิดไทม์ไลน์แม่นยำ', voiceRate: 0.96, voicePitch: 0.95 },
        { name: 'หมอริน', icon: '🩺', job: 'แพทย์นิติเวชประจำทีม', personality: 'ละเอียดรอบคอบ วิเคราะห์ร่องรอยทางกายภาพเก่ง', voiceRate: 1.02, voicePitch: 1.12 },
        { name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายเจาะลึกคดีดัง', personality: 'ไหวพริบดี ชอบตั้งคำถามจี้จุดอ่อนพยาน', voiceRate: 1.08, voicePitch: 1.15 },
        { name: 'ทนายพิชัย', icon: '💼', job: 'ทนายความประจำตัวผู้ต้องสงสัย', personality: 'เจ้าเล่ห์ รอบคอบ และระมัดระวังคำพูดทุกคำ', voiceRate: 0.95, voicePitch: 0.92 },
        { name: 'สารวัตรวินัย', icon: '🎖️', job: 'อดีตหัวหน้าชุดคลี่คลายคดีเก่า', personality: 'ดุดัน กดดันผู้ต้องสงสัยเก่ง', voiceRate: 0.92, voicePitch: 0.82 },
        { name: 'คุณกานต์', icon: '🔍', job: 'นักสืบเอกชนที่ถูกว่าจ้างลับ', personality: 'ช่างสังเกต เก็บตัว และซ่อนไพ่ตายไว้เสมอ', voiceRate: 0.98, voicePitch: 0.98 }
      ),
      drama: new Array(
        { name: 'ทนายพิชัย', icon: '📜', job: 'ทนายความผู้เก็บรักษาพินัยกรรม', personality: 'สุขุม รอบคอบ และกุมความลับของทุกคนในบ้าน', voiceRate: 0.95, voicePitch: 0.92 },
        { name: 'คุณภพ', icon: '👔', job: 'ทายาทคนโตผู้บริหารบริษัทตระกูล', personality: 'ทะเยอทะยาน กดดันตัวเองและไม่ไว้ใจใคร', voiceRate: 1.02, voicePitch: 0.96 },
        { name: 'คุณแพรว', icon: '💍', job: 'ลูกสาวคนเล็กที่เพิ่งกลับจากต่างประเทศ', personality: 'ฉลาดทันคน อ่านเกมขาดแต่แสร้งทำเป็นไม่รู้เรื่อง', voiceRate: 1.04, voicePitch: 1.14 },
        { name: 'ป้าแช่ม', icon: '🫖', job: 'หัวหน้าแม่บ้านเก่าแก่ที่อยู่มา 40 ปี', personality: 'ภักดี เงียบขรึม และเห็นเหตุการณ์ในบ้านมาตลอด', voiceRate: 0.88, voicePitch: 1.06 },
        { name: 'คุณปกรณ์', icon: '📈', job: 'หุ้นส่วนทางธุรกิจคนสนิทของประธาน', personality: 'พูดจาหว่านล้อมเก่งและซ่อนผลประโยชน์ทับซ้อน', voiceRate: 0.98, voicePitch: 0.94 },
        { name: 'หมอณัฐ', icon: '⚕️', job: 'แพทย์ประจำตัวของผู้นำตระกูล', personality: 'ระมัดระวังตัว รู้ความลับเรื่องสุขภาพและใบตรวจเลือด', voiceRate: 0.96, voicePitch: 1.0 }
      ),
      scifi: new Array(
        { name: 'ดร.นที', icon: '🔬', job: 'นักฟิสิกส์ควอนตัมหัวหน้าโครงการ', personality: 'ช่างวิเคราะห์ ชอบตั้งสมมติฐานตามหลักวิทยาศาสตร์', voiceRate: 1.0, voicePitch: 1.0 },
        { name: 'ซีโร่ (Zero)', icon: '💻', job: 'แฮกเกอร์และวิศวกรความปลอดภัยระบบ', personality: 'พูดตรงไปตรงมา ไม่ไว้ใจระบบ AI และชอบเจาะข้อมูลลับ', voiceRate: 1.08, voicePitch: 1.04 },
        { name: 'ผู้กองลิน', icon: '🚀', job: 'หัวหน้าหน่วยรักษาความปลอดภัยฐานวิจัย', personality: 'เด็ดขาด มีวินัย และทำตามคำสั่งลับระดับสูง', voiceRate: 0.98, voicePitch: 1.10 },
        { name: 'ดร.เอวา', icon: '🧬', job: 'นักประสาทวิทยาผู้เชี่ยวชาญด้านความทรงจำ', personality: 'ช่างสังเกตพฤติกรรมมนุษย์และสงสัยในความจริงรอบตัว', voiceRate: 1.02, voicePitch: 1.14 },
        { name: 'ช่างเทคนิคเมฆ', icon: '🔧', job: 'วิศวกรซ่อมบำรุงเตาปฏิกรณ์', personality: 'ใจเย็น รู้ทุกซอกทุกมุมของโครงสร้างสถานี', voiceRate: 0.94, voicePitch: 0.92 },
        { name: 'เจ้าหน้าที่คิริน', icon: '📡', job: 'ผู้ควบคุมการสื่อสารข้ามมิติเวลา', personality: 'ขี้ระแวงและหมกมุ่นกับสัญญาณเตือนจากอนาคต', voiceRate: 1.04, voicePitch: 0.98 }
      ),
      fantasy: new Array(
        { name: 'อัศวินอคิน', icon: '⚔️', job: 'องครักษ์หลวงผู้ถูกสาป', personality: 'กล้าหาญ ซื่อสัตย์ และแบกรับคำสาบานโบราณ', voiceRate: 0.96, voicePitch: 0.90 },
        { name: 'จอมเวทลูน่า', icon: '🔮', job: 'นักพยากรณ์แห่งหอคอยจันทรา', personality: 'ลึกลับ อ่านอักษรโบราณออกและมองเห็นนิมิต', voiceRate: 0.94, voicePitch: 1.14 },
        { name: 'พรานป่าไกร', icon: '🏹', job: 'ผู้นำทางผู้รู้จักเส้นทางต้องห้าม', personality: 'ปราดเปรียว เอาตัวรอดเก่ง และไม่ไว้ใจคนในเมือง', voiceRate: 1.02, voicePitch: 0.96 },
        { name: 'นักบวชซอล', icon: '📜', job: 'ผู้พิทักษ์บันทึกประวัติศาสตร์โบราณ', personality: 'สุขุม รอบรู้ตำนานคำสาปและวิธีถอนผนึก', voiceRate: 0.88, voicePitch: 0.94 },
        { name: 'เจ้าหญิงไอริส', icon: '👑', job: 'ทายาทสายเลือดผู้สร้างวิหารที่ปลอมตัวมา', personality: 'เด็ดเดี่ยว ฉลาด และซ่อนฐานะที่แท้จริงไว้', voiceRate: 1.0, voicePitch: 1.12 },
        { name: 'ช่างตีดาบหิน', icon: '⚒️', job: 'ผู้สร้างศาสตราวุธเวทมนตร์', personality: 'พูดน้อย ตรงไปตรงมา และสัมผัสพลังของวัตถุโบราณได้', voiceRate: 0.90, voicePitch: 0.84 }
      )
    };

    this.plotArchetypes = new Array(
      { id: 'lockdown', name: 'ปริศนาห้องปิดตายและการเผชิญหน้า', hasMissing: false, summaryNormal: '🟢 สถานะฉาก: ตัวละครทั้ง 3 คนถูกเรียกตัวมาติดอยู่ในพื้นที่ปิดตายร่วมกัน ต่างฝ่ายต่างจับผิดกันเอง' },
      { id: 'vanishing', name: 'ทีมสำรวจและการหายตัวไปอย่างลึกลับ', hasMissing: true, summaryNormal: '🟢 สถานะฉาก: ทั้ง 3 คนร่วมมือกันตรวจสอบพื้นที่ตามความถนัด แต่ต่างฝ่ายต่างซ่อนเป้าหมายส่วนตัว' },
      { id: 'secret_mission', name: 'ผู้ถือครองเบาะแสและคำสั่งลับ', hasMissing: false, summaryNormal: '🟡 สถานะฉาก: ทั้ง 3 คนต่างถือข้อมูลสำคัญคนละส่วน ซึ่งต้องนำมาปะติดปะต่อกันจึงจะเห็นความจริง' },
      { id: 'fractured_timeline', name: 'พยานในเหตุการณ์ที่ความทรงจำขัดแย้งกัน', hasMissing: false, summaryNormal: '🟣 สถานะฉาก: ทั้ง 3 คนอยู่ในเหตุการณ์เดียวกันตั้งแต่ต้น แต่คำให้การและมุมมองของแต่ละคนกลับไม่ตรงกัน' }
    );

    this.secretMissions = new Array(
      { key: 'protect', label: 'ผู้พิทักษ์วัตถุ', goal: 'ปกป้องไม่ให้ใครทำลายหรือนำวัตถุสำคัญออกจากสถานที่นี้โดยเด็ดขาด' },
      { key: 'expose', label: 'ผู้เปิดโปงความลับ', goal: 'รวบรวมหลักฐานทั้งหมดเพื่อเปิดเผยความจริงที่ถูกปิดบังมานาน' },
      { key: 'coverup', label: 'ผู้แก้ไขปมในอดีต', goal: 'ค้นหาเบาะแสที่เชื่อมโยงกับอดีตของตัวเองและคลี่คลายปมที่ค้างคาใจ' }
    );

    this.currentCast = new Array();
    this.currentPlot = null;
    this.missingCharId = null;
    this.missingEpisode = null;
  }
  initDefaultCast() {
    this.currentPlot = this.plotArchetypes.at(0);
    this.currentCast = new Array(
      this.config.defaultNarrator,
      { id: 'c1', name: 'คุณเอก', icon: '🔦', job: 'นักสำรวจสถานที่เก่า', role: 'ผู้มาเยือน • นิสัย: ขี้ระแวงและใช้สัญชาตญาณ', missionKey: 'expose', missionGoal: 'ค้นหาความจริงของตระกูล', personality: 'ขี้ระแวงและใช้สัญชาตญาณ', voiceRate: 1.04, voicePitch: 1.05 },
      { id: 'c2', name: 'ลุงมั่น', icon: '🗝️', job: 'ผู้ดูแลสถานที่', role: 'ผู้ดูแลสถานที่ • นิสัย: เก็บงำความลับ', missionKey: 'protect', missionGoal: 'รักษากฎข้อห้ามของสถานที่', personality: 'เก็บงำความลับและพูดจาบ่ายเบี่ยง', voiceRate: 0.88, voicePitch: 0.85 },
      { id: 'c3', name: 'หมวดก้อง', icon: '🕵️', job: 'สารวัตรสืบสวน', role: 'ผู้สืบสวน • นิสัย: สุขุม ยึดหลักเหตุผล', missionKey: 'coverup', missionGoal: 'จับผิดไทม์ไลน์และหลักฐาน', personality: 'สุขุม ยึดหลักเหตุผล', voiceRate: 0.96, voicePitch: 0.95 }
    );
    this.missingCharId = 'c2';
    this.missingEpisode = 4;
    return this.currentCast;
  }

  generateRandomCast(genreId = 'horror') {
    const pool = this.genreCharacterPools[genreId] || this.genreCharacterPools.horror;
    const shuffledChars = pool.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    const shuffledMissions = this.secretMissions.slice().sort(() => Math.random() - 0.5);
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

    this.currentCast = new Array(this.config.defaultNarrator, ...dynamicMembers);

    if (this.currentPlot.hasMissing) {
      const randomMissing = dynamicMembers[Math.floor(Math.random() * dynamicMembers.length)];
      this.missingCharId = randomMissing.id;
      const opts = this.config.missingEpisodeOptions;
      this.missingEpisode = opts[Math.floor(Math.random() * opts.length)];
    } else {
      this.missingCharId = null;
      this.missingEpisode = null;
    }

    return this.currentCast;
  }

  getCharacterById(id) {
    return this.currentCast.find(c => c.id === id) || this.currentCast.at(0);
  }
  
  
isCharacterAvailable(charId, episode) {
if (this.missingCharId && charId === this.missingCharId && episode === this.missingEpisode) {
return false;
}
return true;
}
getActiveCast(chapterIndex) {
const ep = chapterIndex + 1;
return this.currentCast.filter(c => c.id !== 'narrator' && this.isCharacterAvailable(c.id, ep));
}
getCastSummary(chapterIndex) {
const ep = chapterIndex + 1;
const plotName = this.currentPlot ? [พล็อต: ${this.currentPlot.name}]  : '';
if (this.missingCharId && ep === this.missingEpisode) {
const missingChar = this.getCharacterById(this.missingCharId);
return ⚠️ ${plotName}"${missingChar.name}" แยกตัวหายไปจากเหตุการณ์ในบทนี้! ระบบส่งไม้ต่อให้ตัวละครที่เหลือ;
}
return ${plotName}${this.currentPlot ? this.currentPlot.summaryNormal : '🟢 ตัวละครทั้ง 3 คนอยู่ในเหตุการณ์'};
}
}
window.CastManager = new CastManagerClass();

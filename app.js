class SystemConfig {
  constructor() {
    this.story = {
      maxEpisodes: 6,
      defaultGenre: 'horror',
      defaultMode: 'stream',
      endingTriggerEpisodes:,
      maxUsedSeeds: 20,
      episodeTimes: ['21:30 น.', '22:15 น.', '23:00 น.', '00:10 น.', '01:45 น.', '03:00 น.'],
      episodeLocations: ['โถงทางเข้าหลัก', 'ระเบียงทิศตะวันตก', 'ห้องเก็บของใต้บันได', 'โถงทางเดินชั้นสอง', 'ห้องปิดตาย', 'ลานหน้าอาคาร']
    };

    this.audio = {
      language: 'th-TH',
      defaultRate: 0.96,
      defaultPitch: 1.0,
      nextChapterDelayMs: 2200,
      rainVolume: 0.12,
      sleepTimerOptions: [0, 15, 30, 60]
    };

    this.genres = {
      horror: { id: 'horror', name: 'สยองขวัญ & ลี้ลับ', icon: '👻', sub: 'อาถรรพ์ สิ่งลี้ลับ ขนหัวลุก', color: '#e63946', prefixes: ['คำสาปแห่ง', 'คืนอาถรรพ์ที่', 'เสียงกระซิบใน', 'วิญญาณเฝ้า'] },
      karma: { id: 'karma', name: 'กฎแห่งกรรม & พื้นบ้าน', icon: '⚖️', sub: 'ผลของการกระทำ คติสอนใจ', color: '#d97706', prefixes: ['บ่วงกรรมแห่ง', 'คำสาบานที่', 'ตราบาปณ', 'อาเพศแห่ง'] },
      detective: { id: 'detective', name: 'สืบสวน & หักมุม', icon: '🕵️', sub: 'จับผิดไทม์ไลน์ ไขคดีลับ', color: '#2563eb', prefixes: ['คดีปิดตายที่', 'ปริศนาฆาตกรรมแห่ง', 'เงื่อนงำซ่อนเร้นใน', 'รอยเลือดที่'] },
      drama: { id: 'drama', name: 'ดราม่า & ความลับตระกูล', icon: '💔', sub: 'มรดก ความแค้น แรงจูงใจ', color: '#db2777', prefixes: ['พินัยกรรมเลือดแห่ง', 'ความลับตระกูลที่', 'เกมชิงมรดกณ', 'หน้ากากคนดีใน'] },
      scifi: { id: 'scifi', name: 'ไซไฟ & ปริศนาเวลา', icon: '🚀', sub: 'ลูปเวลา โลกคู่ขนาน อนาคต', color: '#7c3aed', prefixes: ['ลูปเวลาวิกฤตที่', 'มิติซ้อนทับณ', 'สัญญาณจากอนาคตใน', 'รหัสลับควอนตัมแห่ง'] },
      fantasy: { id: 'fantasy', name: 'แฟนตาซี & ผจญภัย', icon: '⚔️', sub: 'คำสาปโบราณ ดินแดนต้องห้าม', color: '#059669', prefixes: ['ผนึกต้องห้ามแห่ง', 'ตำนานผู้พิทักษ์ที่', 'คำทำนายโบราณณ', 'อาณาจักรสาบสูญใน'] }
    };

    this.sponsor = {
      masterOnline: false,
      preRollEpisode: 1,
      outroEpisode: 6,
      brandName: 'กาแฟดำพร้อมดื่ม รสเข้มข้น',
      preRollScript: "ก่อนเข้าสู่เรื่องราวคืนนี้ ขอขอบคุณผู้สนับสนุนใจดี 'กาแฟดำพร้อมดื่ม' ที่อยู่เคียงข้างทุกช่วงเวลาลุ้นระทึกของคุณ... เชิญดำดิ่งสู่เหตุการณ์ได้เลยครับ",
      outroBreatherScript: "จบลงไปแล้วสำหรับเรื่องราวคืนนี้ เชิญพักหายใจ ดื่มน้ำ หรือแลกเปลี่ยนทฤษฎีกับเพื่อนๆ ได้ตามสบาย... และขอขอบคุณ 'กาแฟดำพร้อมดื่ม' ที่ร่วมสนับสนุนพื้นที่เรื่องเล่าสะอาดตาแห่งนี้ครับ"
    };

    this.analytics = {
      storageKey: 'bobstory_v10_weights_data',
      voteBonusPercent: 15,
      sessionWeight: 1,
      lateEpisodeWeight: 2,
      debateWeight: 4
    };
  }
}

window.AppConfig = new SystemConfig();

class AnalyticsManager {
  constructor() {
    this.cfg = window.AppConfig.analytics;
    this.defaultData = {
      totalSessions: 0,
      genreCounts: { horror: 10, karma: 10, detective: 10, drama: 10, scifi: 10, fantasy: 10 },
      elementWeights: { places: {}, objects: {}, anomalies: {}, twists: {} },
      characterFocus: { narrator: 15, c1: 10, c2: 10, c3: 10 },
      episodeFunnel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      modeUsage: { stream: 0, detective: 0 },
      debates: []
    };
    this.state = this.loadData();
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.cfg.storageKey);
      if (raw) return Object.assign({}, this.defaultData, JSON.parse(raw));
    } catch (e) {}
    return JSON.parse(JSON.stringify(this.defaultData));
  }

  saveData() {
    try {
      localStorage.setItem(this.cfg.storageKey, JSON.stringify(this.state));
    } catch (e) {}
  }

  incrementWeight(category, key, amount) {
    if (!key) return;
    if (!this.state.elementWeights[category][key]) {
      this.state.elementWeights[category][key] = 10;
    }
    this.state.elementWeights[category][key] += amount;
  }

  trackEvent(type, data) {
    if (type === 'genre_select') {
      this.state.totalSessions += 1;
      if (this.state.genreCounts[data.genre] !== undefined) this.state.genreCounts[data.genre] += 2;
      if (data.elements) {
        const w = this.cfg.sessionWeight;
        this.incrementWeight('places', data.elements.place, w);
        this.incrementWeight('objects', data.elements.object, w);
        this.incrementWeight('anomalies', data.elements.anomaly, w);
        this.incrementWeight('twists', data.elements.twist, w);
      }
      this.saveData();
    } else if (type === 'chapter_complete' || type === 'timeline_jump') {
      const ep = data.chapter;
      if (this.state.episodeFunnel[ep] !== undefined) this.state.episodeFunnel[ep] += 1;
      if (ep >= 4 && data.elements) {
        const w = this.cfg.lateEpisodeWeight;
        this.incrementWeight('places', data.elements.place, w);
        this.incrementWeight('objects', data.elements.object, w);
        this.incrementWeight('twists', data.elements.twist, w + 1);
      }
      this.saveData();
    } else if (type === 'pov_switch') {
      if (this.state.characterFocus[data.pov] !== undefined) {
        this.state.characterFocus[data.pov] += 1;
        this.saveData();
      }
    } else if (type === 'mode_switch') {
      if (this.state.modeUsage[data.mode] !== undefined) {
        this.state.modeUsage[data.mode] += 1;
        this.saveData();
      }
    }
  }

  trackVote(theory, genre, elements) {
    this.submitDebate(genre, theory, '', elements);
  }

  trackComment(comment, genre, elements) {
    this.submitDebate(genre, 'ความเห็นจากผู้ฟัง', comment, elements);
  }

  submitDebate(genre, theory, comment, activeElements) {
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ' น.';
    this.state.debates.unshift({
      id: 'db-' + Date.now(), genre: genre || 'detective',
      theory: theory, comment: comment, votes: 1, timestamp: timeStr
    });
    if (this.state.debates.length > 50) this.state.debates.pop();
    if (this.state.genreCounts[genre] !== undefined) this.state.genreCounts[genre] += 5;
    if (activeElements) {
      const w = this.cfg.debateWeight;
      this.incrementWeight('places', activeElements.place, w);
      this.incrementWeight('objects', activeElements.object, w);
      this.incrementWeight('twists', activeElements.twist, w + 1);
    }
    this.saveData();
  }

  getWeights() {
    return {
      elements: Object.assign(
        {},
        this.state.elementWeights.places,
        this.state.elementWeights.objects,
        this.state.elementWeights.anomalies,
        this.state.elementWeights.twists
      )
    };
  }

  getReport() {
    return this.state;
  }
}

window.AnalyticsEngine = new AnalyticsManager();
window.BobAnalytics = window.AnalyticsEngine;

class CastManagerClass {
  constructor() {
    this.config = {
      missingEpisodeOptions:,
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

    this.genreCharacterPools = {
      horror: [
        { name: 'คุณเอก', icon: '🔦', job: 'นักสำรวจสถานที่ร้าง', personality: 'กล้าได้กล้าเสียแต่แอบขี้ระแวง', voiceRate: 1.05, voicePitch: 1.05 },
        { name: 'ลุงมั่น', icon: '🗝️', job: 'สัปเหร่อและผู้ดูแลสถานที่เก่า', personality: 'เก็บงำความลับและพูดจาเตือนภัยเป็นปริศนา', voiceRate: 0.88, voicePitch: 0.85 },
        { name: 'หมอผีคง', icon: '🧿', job: 'หมอธรรมประจำหมู่บ้าน', personality: 'สุขุม ลึกลับ สัมผัสถึงแรงอาฆาตได้', voiceRate: 0.86, voicePitch: 0.80 },
        { name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายอาชญากรรมเก่า', personality: 'ช่างสังเกตและไม่ยอมแพ้ต่อปริศนา', voiceRate: 1.08, voicePitch: 1.15 },
        { name: 'คุณพิมพ์', icon: '🕯️', job: 'ทายาทเจ้าของที่ดินคนใหม่', personality: 'อ่อนไหวแต่พยายามเข้มแข็งเพื่อสืบประวัติตระกูล', voiceRate: 1.0, voicePitch: 1.12 },
        { name: 'หลวงตาชุ่ม', icon: '📿', job: 'พระธุดงค์ผู้รู้ประวัติพื้นที่', personality: 'สงบนิ่ง มีเมตตาและมองเห็นบ่วงกรรม', voiceRate: 0.84, voicePitch: 0.88 }
      ],
      karma: [
        { name: 'แม่ชีบัว', icon: '🪷', job: 'ผู้ปฏิบัติธรรมประจำวัดป่า', personality: 'สงบนิ่ง มองเห็นเหตุและผลของการกระทำ', voiceRate: 0.85, voicePitch: 1.05 },
        { name: 'กำนันเสือ', icon: '🎖️', job: 'อดีตผู้นำท้องถิ่นผู้มีอิทธิพล', personality: 'ดุดัน ถือดี แต่กำลังเผชิญวิบากกรรม', voiceRate: 0.90, voicePitch: 0.82 },
        { name: 'ทิดแก้ว', icon: '🪵', job: 'ช่างแกะสลักไม้ประจำหมู่บ้าน', personality: 'ซื่อตรง กตัญญู และรู้เรื่องคำสาบานในอดีต', voiceRate: 0.95, voicePitch: 0.96 },
        { name: 'คุณนายสายหยุด', icon: '💎', job: 'คหบดีผู้บริจาคเงินสร้างวัด', personality: 'เจ้ายศเจ้าอย่างและหวาดกลัวความผิดในอดีต', voiceRate: 0.98, voicePitch: 1.10 },
        { name: 'ปลัดธนา', icon: '📋', job: 'ข้าราชการหนุ่มผู้มาตรวจสอบที่ดินวัด', personality: 'ยึดมั่นในความถูกต้องและไม่เชื่อเรื่องงมงาย', voiceRate: 1.02, voicePitch: 1.0 },
        { name: 'ยายสาย', icon: '🌿', job: 'หมอยาพื้นบ้านผู้เฒ่า', personality: 'ใจเย็น รอบรู้เรื่องราวของคนในหมู่บ้านทุกยุค', voiceRate: 0.86, voicePitch: 1.08 }
      ],
      detective: [
        { name: 'หมวดก้อง', icon: '🕵️', job: 'สารวัตรสืบสวนนอกเครื่องแบบ', personality: 'สุขุม ยึดหลักฐานและจับผิดไทม์ไลน์แม่นยำ', voiceRate: 0.96, voicePitch: 0.95 },
        { name: 'หมอริน', icon: '🩺', job: 'แพทย์นิติเวชประจำทีม', personality: 'ละเอียดรอบคอบ วิเคราะห์ร่องรอยทางกายภาพเก่ง', voiceRate: 1.02, voicePitch: 1.12 },
        { name: 'นักข่าวฟ้า', icon: '📸', job: 'นักข่าวสายเจาะลึกคดีดัง', personality: 'ไหวพริบดี ชอบตั้งคำถามจี้จุดอ่อนพยาน', voiceRate: 1.08, voicePitch: 1.15 },
        { name: 'ทนายพิชัย', icon: '💼', job: 'ทนายความประจำตัวผู้ต้องสงสัย', personality: 'เจ้าเล่ห์ รอบคอบ และระมัดระวังคำพูดทุกคำ', voiceRate: 0.95, voicePitch: 0.92 },

        ฉาก: ทั้ง 3 คนต่างถือข้อมูลสำคัญคนละส่วน ซึ่งต้องนำมาปะติดปะต่อกันจึงจะเห็นความจริง' },
{ id: 'fractured_timeline', name: 'พยานในเหตุการณ์ที่ความทรงจำขัดแย้งกัน', hasMissing: false, summaryNormal: '🟣 สถานะฉาก: ทั้ง 3 คนอยู่ในเหตุการณ์เดียวกันตั้งแต่ต้น แต่คำให้การและมุมมองของแต่ละคนกลับไม่ตรงกัน' }
];
this.secretMissions = [
{ key: 'protect', label: 'ผู้พิทักษ์วัตถุ', goal: 'ปกป้องไม่ให้ใครทำลายหรือนำวัตถุสำคัญออกจากสถานที่นี้โดยเด็ดขาด' },
{ key: 'expose', label: 'ผู้เปิดโปงความลับ', goal: 'รวบรวมหลักฐานทั้งหมดเพื่อเปิดเผยความจริงที่ถูกปิดบังมานาน' },
{ key: 'coverup', label: 'ผู้แก้ไขปมในอดีต', goal: 'ค้นหาเบาะแสที่เชื่อมโยงกับอดีตของตัวเองและคลี่คลายปมที่ค้างคาใจ' }
];
this.currentCast = [];
this.currentPlot = null;
this.missingCharId = null;
this.missingEpisode = null;
  }
  this.isCharacterAvailable(c.id, ep));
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

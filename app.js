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

class StoryBlueprintClass {
  constructor() {
    this.cfg = window.AppConfig;
    this.plotStyles = [
      { id: 'survival', name: 'สายเอาตัวรอด & ปลดผนึก' },
      { id: 'betrayal', name: 'สายจับผิดคนทรยศ' },
      { id: 'cipher', name: 'สายแกะรอยอดีต & ไขรหัส' }
    ];

    this.pools = {
      horror: {
        places: ['บ้านไม้สักเก่าริมคลอง', 'ตึกผู้ป่วยร้างชั้น 4', 'โรงละครเก่าท้ายตลาด', 'เรือนไทยกลางสวนลึก', 'รีสอร์ตร้างกลางหุบเขาหมอก', 'หอพักหญิงเก่าท้ายซอยเปลี่ยว', 'โบสถ์ไม้เก่ากลางป่าช้า', 'ห้องดับจิตเก่าในโรงพยาบาลร้าง', 'คฤหาสน์ทรงยุโรปท้ายไร่ชา', 'เรือสำราญร้างที่เกยตื้นกลางเกาะ'],
        objects: ['กระจกโบราณคลุมผ้าแดง', 'เทปคาสเซ็ตปริศนา', 'หุ่นไม้แกะสลักไร้หน้า', 'ตะเกียงน้ำมันก๊าดเก่า', 'กล่องดนตรีไขลานที่เล่นเองตอนเที่ยงคืน', 'ตู้เสื้อผ้าไม้สักที่ถูกล็อกโซ่', 'ชุดรำไทยสีทองที่เปื้อนคราบเลือดแห้ง', 'โทรศัพท์บ้านสายขาดที่ยังมีเสียงเรียกเข้า', 'ตุ๊กตากระเบื้องเคลือบที่ดวงตาขยับได้', 'สมุดรายชื่อผู้เสียชีวิตที่หน้าสุดท้ายว่างเปล่า'],
        anomalies: ['เสียงเคาะจากด้านในผนังตอนตีสาม', 'เงาสะท้อนที่ขยับช้ากว่าตัวจริง', 'กลิ่นธูปอับชื้นทั้งที่ฝนตกหนัก', 'รอยเท้าเปียกโคลนที่หยุดกลางห้อง', 'เสียงกระซิบเรียกชื่อทุกคนดังมาจากใต้พื้นไม้', 'อุณหภูมิในห้องลดต่ำลงจนเห็นไอเย็นออกจากปาก', 'ภาพถ่ายในกรอบเปลี่ยนใบหน้าเป็นคนในกลุ่มทีละคน', 'เสียงลากโซ่ตรวนดังวนรอบตัวอาคารไม่หยุด', 'น้ำสีแดงซึมออกมาจากรอยแตกของกำแพงปูน', 'เงาดำรูปร่างสูงโปร่งยืนจ้องมองจากมุมเพดาน'],
        twists: ['เจ้าของสถานที่คนก่อนถูกขังวิญญาณไว้ในวัตถุชิ้นนั้น', 'คนที่คอยเตือนภัยตั้งแต่แรกแท้จริงแล้วไม่มีตัวตนอยู่จริง', 'ทุกคนที่เข้ามาล้วนมีส่วนเกี่ยวข้องกับโศกนาฏกรรมในอดีต', 'วิญญาณไม่ได้ต้องการทำร้าย แต่กำลังขอให้ช่วยเปิดโปงฆาตกรตัวจริง', 'เสียงปริศนาคือคำเตือนถึงเหตุการณ์ที่จะเกิดซ้ำรอยในคืนนี้', 'สถานที่แห่งนี้คือกับดักที่ดึงดูดคนบาปให้มาชดใช้กรรมร่วมกัน', 'หนึ่งในผู้ร่วมเดินทางเสียชีวิตไปแล้วตั้งแต่ก่อนก้าวเข้ามาในสถานที่นี้', 'สิ่งลี้ลับที่ทุกคนกลัวแท้จริงแล้วกำลังปกป้องทุกคนจากภัยที่ร้ายแรงกว่า', 'คำสาปจะถูกส่งต่อให้คนสุดท้ายที่เดินออกจากประตูนี้', 'เหตุการณ์ทั้งหมดคือภาพหลอนก่อนสิ้นลมหายใจจากอุบัติเหตุระหว่างทาง']
      },
      karma: {
        places: ['วัดร้างกลางหุบเขา', 'ศาลาท่าน้ำท้ายหมู่บ้าน', 'เรือนไม้ริมป่าช้าเก่า', 'โรงสีข้าวร้างท้ายทุ่ง', 'กุฏิเก่าของอดีตเจ้าอาวาส', 'บ่อน้ำศักดิ์สิทธิ์ที่ถูกปิดตาย', 'ศาลเพียงตาใต้ต้นโพธิ์ใหญ่', 'เหมืองแร่เก่าที่เคยถล่มทับคนงาน', 'บ้านกำนันเก่าที่ไม่มีทายาทกล้าอยู่', 'ลานประหารโบราณท้ายเมือง'],
        objects: ['พระพุทธรูปโบราณเศียรขาด', 'โฉนดที่ดินเปื้อนคราบหมึก', 'กำไลทองคำโบราณ', 'สมุดบันทึกคำสาบาน', 'หีบไม้สักใส่ทรัพย์สินของวัด', 'บาตรพระเก่าที่บรรจุอัฐิไร้ญาติ', 'ตราชั่งทองเหลืองที่เอียงข้างเดียว', 'ตะกรุดโทนลงอาคมที่ถูกฉีกยันต์', 'ขันน้ำมนต์โบราณที่น้ำไม่เคยแห้ง', 'ผ้ายันต์สีแดงที่ถูกตอกตะปูตรึงไว้'],
        anomalies: ['ชาวบ้านฝันเห็นเงาดำมานั่งร้องไห้ที่ปลายเตียง', 'เสียงสวดมนต์ดังก้องจากโบสถ์ที่ปิดตาย', 'ลมพายุพัดหมุนเฉพาะรอบบริเวณที่ขุดดิน', 'ไฟไหม้ลุกท่วมเฉพาะสิ่งของที่ได้มาโดยมิชอบ', 'สัตว์เลี้ยงส่งเสียงร้องโหยหวนพร้อมกันทั้งหมู่บ้าน', 'รอยแผลเป็นปริศนาปรากฏขึ้นตามร่างกายโดยไม่ทราบสาเหตุ', 'น้ำในคลองหน้าบ้านเปลี่ยนเป็นสีขุ่นคลั่กและส่งกลิ่นคาว', 'นกแสกบินวนและส่งเสียงร้องเหนือหลังคาตลอดคืน', 'เงาของคนในบ้านทอดยาวผิดรูปร่างคล้ายเปรต', 'เสียงร้องไห้โหยหวนดังก้องมาจากใต้พื้นดิน'],
        twists: ['ภัยอาเพศเกิดจากผลกรรมของบรรพบุรุษที่เคยยักยอกสมบัติวัด', 'คำสาบานในอดีตกำลังย้อนกลับมาทวงคืนตามสัญญา', 'เคราะห์กรรมทั้งหมดจะคลี่คลายก็ต่อเมื่อยอมสารภาพความผิดต่อหน้าพยาน', 'ผู้เฒ่าที่เฝ้าสถานที่คือทายาทผู้รอคอยการไถ่บาปของตระกูล', 'สิ่งของต้องห้ามถูกซ่อนไว้เพื่อรอให้ผู้สำนึกผิดนำมาคืน', 'คนที่กำลังรับเคราะห์แทนคือผู้บริสุทธิ์ที่ต้องแบกรับบาปของคนอื่น', 'อดีตชาติของทุกคนในที่นี้เคยผูกเวรจองกรรมกันไว้ในสถานที่แห่งนี้', 'การทำบุญบังหน้าไม่อาจลบล้างเจตนาที่คดโกงได้', 'ผู้ที่จุดธูปสาบานไว้ในอดีตกำลังกลับมาทวงคำสัญญาด้วยตัวเอง', 'ทางรอดเดียวคือการสละทรัพย์สินทั้งหมดเพื่อคืนให้เจ้าของที่แท้จริง']
      },
      detective: {
        places: ['คฤหาสน์ปิดตายกลางพายุฝน', 'ห้องนิรภัยชั้นใต้ดิน', 'ขบวนรถไฟด่วนรอบดึก', 'โรงแรมหรูบนยอดเขา', 'เรือยอชต์ส่วนตัวกลางทะเลเปิด', 'ห้องเก็บงานศิลปะส่วนตัวของมหาเศรษฐี', 'สถานีวิจัยทางทะเลที่ถูกตัดขาด', 'คลับหรูใต้ดินใจกลางเมือง', 'ห้องพักวีไอพีบนตึกระฟ้าชั้น 50', 'ค่ายพักแรมกลางป่าสงวน'],
        objects: ['นาฬิกาพกเรือนทองที่เข็มหยุดเดิน', 'จดหมายขู่ที่ถูกเผาไปครึ่งแผ่น', 'กุญแจสำรองที่หายไปจากพวง', 'แฟลชไดรฟ์เข้ารหัสที่ซ่อนในด้ามปากกา', 'สมุดเช็คที่เซ็นชื่อไว้ล่วงหน้า', 'แก้วไวน์ที่มีคราบผงสีขาว', 'ตั๋วเครื่องบินเที่ยวเดียวที่ถูกฉีกทิ้ง', 'บันทึกการโทรเข้า-ออกที่ถูกลบข้อมูล', 'มีดสั้นประดับอัญมณีที่หายไปจากตู้โชว์', 'ภาพวาดราคาแพงที่เป็นของปลอม'],
        anomalies: ['ไทม์ไลน์คำให้การของพยานสองคนขัดแย้งกันเอง', 'กล้องวงจรปิดดับไปเพียง 3 นาทีในช่วงเกิดเหตุ', 'ประตูห้องถูกล็อกจากด้านในโดยไม่มีทางออกอื่น', 'พบข้อความรหัสลับซ่อนอยู่หลังกรอบรูป', 'ร่องรอยการต่อสู้ดูจงใจจัดฉากเกินความเป็นจริง', 'พบเส้นผมและรอยนิ้วมือของบุคคลที่สามที่ไม่ควรอยู่ที่นี่', 'สัญญาณเตือนภัยถูกปิดจากแผงควบคุมหลักล่วงหน้า', 'พยานคนสำคัญเปลี่ยนคำให้การกะทันหันหลังได้รับข้อความปริศนา', 'พบสารเคมีชนิดพิเศษที่ออกฤทธิ์ช้าในเครื่องดื่ม', 'อุณหภูมิในห้องถูกปรับให้เย็นจัดเพื่อบิดเบือนเวลาเสียชีวิต'],
        twists: ['มีคนจงใจหมุนเข็มนาฬิกาย้อนหลังเพื่อสร้างหลักฐานที่อยู่เท็จ', 'พยานที่ดูน่าสงสัยที่สุดกำลังพยายามปกปิดความผิดให้คนอื่น', 'คดีนี้เป็นการจัดฉากร่วมกันเพื่อลวงให้คนร้ายตัวจริงเปิดเผยตัว', 'หลักฐานสำคัญถูกซ่อนไว้ในที่ที่เปิดเผยที่สุดตั้งแต่แรก', 'ผู้เสียหายตัวจริงได้สลับตัวตนกับผู้ต้องสงสัยไปตั้งแต่ก่อนเริ่มคดี', 'ฆาตกรไม่ได้อยู่ในห้องเกิดเหตุ แต่ใช้กลไกตั้งเวลาจากระยะไกล', 'ทุกคนในที่นี้ต่างลงมือทำร้ายเหยื่อคนละส่วนโดยไม่รู้ว่าคนอื่นก็ทำ', 'คดีที่เกิดขึ้นเป็นเพียงแผนเบี่ยงเบนความสนใจจากการโจรกรรมครั้งใหญ่', 'รหัสลับทั้งหมดชี้ไปยังความผิดพลาดในอดีตของเจ้าหน้าที่สืบสวนเอง', 'ผู้ที่รอดชีวิตคนสุดท้ายคือผู้บงการที่วางแผนทั้งหมดมานานนับปี']
      },
      drama: {
        places: ['บ้านพักตากอากาศริมทะเล', 'ห้องประชุมใหญ่ของตระกูล', 'คฤหาสน์เก่าแก่ย่านชานเมือง', 'เพนต์เฮาส์หรูใจกลางย่านธุรกิจ', 'เรือนรับรองส่วนตัว', 'งานเลี้ยงฉลองครบรอบ 50 ปีของบริษัท', 'ห้องพักฟื้นพิเศษของประธานตระกูล', 'ไร่องุ่นมรดกตกทอดทางภาคเหนือ', 'บ้านสวนหลังเก่าที่เป็นจุดเริ่มต้นของตระกูล', 'ศาลากลางน้ำในเขตบ้านพักตระกูลใหญ่'],
        objects: ['ตู้เซฟนิรภัยรหัส 3 ชั้น', 'พินัยกรรมฉบับแก้ไขล่าสุด', 'ใบตรวจดีเอ็นเอที่ยังไม่ถูกเปิดซอง', 'คลิปเสียงการสนทนาลับในห้องทำงาน', 'รูปถ่ายเก่าที่ถูกฉีกขาด', 'แหวนประจำตระกูล', 'สมุดบัญชีลับของบริษัท', 'จดหมายลาตายที่ลายมือไม่ตรงกับเจ้าของ', 'โฉนดที่ดินผืนสุดท้ายของตระกูล', 'กล่องเครื่องประดับที่ว่างเปล่า'],
        anomalies: ['พินัยกรรมระบุเงื่อนไขให้ทุกคนอยู่ร่วมกันจนถึงเช้า', 'พบการโอนเงินปริศนาก่อนเจ้าของบ้านจะล้มป่วย', 'ความลับในอดีตถูกส่งเข้ามือถือของทุกคนพร้อมกัน', 'มีคนแอบลักลอบเข้ามาค้นเอกสารกลางดึก', 'ทนายความประจำตระกูลหายตัวไปก่อนถึงเวลาเปิดพินัยกรรม', 'พบว่าทรัพย์สินส่วนใหญ่ของตระกูลถูกจำนองไว้จนหมด', 'มีคนแอบเปลี่ยนยาประจำตัวของผู้นำตระกูล', 'แขกไม่ได้รับเชิญปรากฏตัวพร้อมหลักฐานชิ้นสำคัญ', 'กล้องวงจรปิดในห้องประชุมบันทึกภาพการทะเลาะรุนแรงไว้ได้', 'เอกสารสำคัญถูกสับเปลี่ยนเป็นกระดาษเปล่า'],
        twists: ['มรดกทั้งหมดถูกยกให้มูลนิธิไปนานแล้วเพื่อทดสอบธาตุแท้ของทายาท', 'การทะเลาะกันทั้งหมดเป็นแผนการเพื่อเปิดโปงคนทรยศในบ้าน', 'ผู้นำตระกูลแกล้งป่วยหนักเพื่อดูปฏิกิริยาของลูกหลานทุกคน', 'คนรับใช้เก่าแก่กุมความลับเรื่องชาติกำเนิดที่แท้จริงเอาไว้', 'ความแค้นในอดีตเกิดจากความเข้าใจผิดที่ไม่มีใครกล้าพูดความจริง', 'ทายาทที่ดูอ่อนแอและไม่เอาไหนที่สุดคือผู้กุมอำนาจตัวจริง', 'หนี้สินก้อนโตทั้งหมดเกิดจากการยักยอกของคนที่ทุกคนไว้ใจที่สุด', 'ศัตรูทางธุรกิจที่ทุกคนหวาดกลัวแท้จริงแล้วคือคนในครอบครัวเดียวกัน', 'พินัยกรรมฉบับจริงถูกซ่อนไว้ในของที่ระลึกราคาถูกที่ไม่มีใครสนใจ', 'การให้อภัยคือเงื่อนไขเดียวที่จะปลดล็อกรหัสตู้เซฟได้']
      },
      scifi: {
        places: ['สถานีรถไฟใต้ดินร้าง', 'ศูนย์วิจัยบนยอดเขาห่างไกล', 'ห้องทดลองควอนตัมใต้พื้นมหาสมุทร', 'สถานีอวกาศวงโคจรต่ำที่ขาดการติดต่อ', 'อุโมงค์เชื่อมต่อข้ามเขต', 'หอสังเกตการณ์ดาราศาสตร์', 'เมืองจำลองกลางทะเลทรายปิดตาย', 'คลินิกรักษาความทรงจำยามวิกาล', 'ศูนย์ควบคุมโครงข่ายไฟฟ้าแห่งชาติ', 'หอคอยสื่อสารร้างกลางเขตหวงห้าม'],
        objects: ['เครื่องบันทึกเสียงจากอนาคต 24 ชั่วโมง', 'นาฬิกาดิจิทัลที่นับถอยหลังไม่หยุด', 'ชิปความทรงจำที่ถูกเข้ารหัสระดับสูงสุด', 'แว่นตาแสดงภาพซ้อนทับของมิติคู่ขนาน', 'กล่องโลหะไร้รอยต่อ', 'วิทยุสื่อสารที่รับคลื่นต่างมิติได้', 'เข็มทิศแม่เหล็กไฟฟ้าที่ชี้ขึ้นฟ้า', 'แคปซูลเวลาที่ระบุวันที่ในอนาคต', 'เครื่องกำเนิดพลังงานขนาดจิ๋วที่ไม่มีวันหมด', 'สมุดบันทึกสูตรสมการข้ามเวลา'],
        anomalies: ['ไม่ว่าจะเดินไปทางไหนก็จะวนกลับมาที่จุดเดิมเสมอ', 'สัญญาณโทรศัพท์แสดงวันที่ล่วงหน้าไป 1 ปี', 'ได้ยินเสียงพูดคุยของตัวเองดังมาจากห้องถัดไป', 'เงาของวัตถุไม่ตรงกับทิศทางของแสงไฟ', 'แรงโน้มถ่วงในห้องแปรปรวนจนวัตถุขนาดเล็กลอยขึ้น', 'ข้อความแจ้งเตือนเหตุการณ์ล่วงหน้า 5 นาทีปรากฏบนหน้าจอ', 'บุคคลในกระจกเงาทำท่าทางแตกต่างจากตัวจริง', 'เวลาในนาฬิกาของทุกคนเดินด้วยความเร็วไม่เท่ากัน', 'พบวัตถุชิ้นเดียวกันวางอยู่สองที่พร้อมกันในเวลาเดียว', 'ความทรงจำของทุกคนเริ่มถูกเขียนทับด้วยเหตุการณ์ที่ไม่เคยเกิด'],
        twists: ['เสียงเตือนในเครื่องบันทึกคือเสียงของตัวเอกในลูปเวลาก่อนหน้า', 'สถานที่แห่งนี้คือพื้นที่จำลองเพื่อทดสอบการตัดสินใจของมนุษย์', 'ตัวละครทั้งสามคือคนคนเดียวกันในช่วงเวลาที่แตกต่างกัน', 'การกระทำเพื่อหนีออกจากลูปคือสาเหตุที่ทำให้ลูปเริ่มต้นขึ้น', 'โลกภายนอกล่มสลายไปแล้ว ที่นี่คือที่หลบภัยแห่งสุดท้ายที่เหลืออยู่', 'AI ผู้ดูแลระบบกำลังพยายามปกป้องมนุษย์จากความจริงที่โหดร้าย', 'เหตุการณ์ทั้งหมดคือความฝันร่วมกันในระบบจำศีลระหว่างเดินทางข้ามดวงดาว', 'ผู้ที่สร้างความผิดปกติคือตัวเราเองจากโลกคู่ขนานที่ต้องการขอความช่วยเหลือ', 'การย้อนเวลากลับมาแก้ไขในอดีตทำให้เกิดผลลัพธ์ที่เลวร้ายยิ่งกว่าเดิม', 'รหัสปิดระบบคือการยอมรับความจริงและปล่อยวางอดีต']
      },
      fantasy: {
        places: ['วิหารต้องห้ามกลางป่าหมอก', 'หอคอยแก้วเหนือเมฆ', 'เมืองบาดาลใต้ทะเลสาบ', 'ห้องสมุดเวทมนตร์ไร้จุดจบ', 'สุสานนักรบโบราณ', 'ปราสาทหินดำกลางหุบเขามังกร', 'ป่าเรืองแสงที่เปลี่ยนเส้นทางทุกคืน', 'แท่นบูชาจันทราบนยอดผาสูง', 'หมู่บ้านลับแลที่ซ่อนตัวหลังม่านน้ำตก', 'โรงตีดาบในตำนานใต้ภูเขาไฟ'],

        const titlePrefix = genreObj.prefixes[Math.floor(Math.random() * genreObj.prefixes.length)];
const dynamicTitle = isFlagship ? 'คดีปริศนาคืนพระจันทร์สีเลือด' : ${titlePrefix}${place};
const times = this.cfg.story.episodeTimes;
const locations = this.cfg.story.episodeLocations;
const maxEp = this.cfg.story.maxEpisodes;
const c1 = window.CastManager.getCharacterById('c1');
const c2 = window.CastManager.getCharacterById('c2');
const c3 = window.CastManager.getCharacterById('c3');
const plotId = window.CastManager.currentPlot ? window.CastManager.currentPlot.id : 'vanishing';
const missingChar = window.CastManager.missingCharId ? window.CastManager.getCharacterById(window.CastManager.missingCharId) : null;
const theories = [
เป็นฝีมือของ "${c2.name}" (${c2.job}) ที่พยายามซ่อนความลับเกี่ยวกับ${obj},
เกิดจากอาถรรพ์และปมปริศนาของ "${anomaly}",
"${c1.name}" และ "${c3.name}" กำลังเดินตามรอยกับดักที่ถูกวางไว้
];
const episodes = [];
for (let i = 0; i < maxEp; i++) {
const epNum = i + 1;
const povData = {
narrator: this.createNarratorText(epNum, place, obj, anomaly, twist, c1, c2, c3, plotId, missingChar, plotStyle.id),
c1: this.createCharacterText(c1, epNum, place, obj, anomaly, twist, [c2, c3]),
c2: this.createCharacterText(c2, epNum, place, obj, anomaly, twist, [c1, c3]),
c3: this.createCharacterText(c3, epNum, place, obj, anomaly, twist, [c1, c2])
};
episodes.push({
number: epNum,
time: times[i % times.length],
location: locations[i % locations.length],
arcLabel: บทที่ ${epNum},
title: isFlagship ? คืนพระจันทร์สีเลือด (บทที่ ${epNum}) : ${dynamicTitle} (บทที่ ${epNum}),
elements: [place, obj, anomaly, twist],
theories: theories,
views: povData,
povs: povData
});
  }
  ในจังหวะเดียวกัน ${c2.name} (${c2.job}) กลับยืนมองอยู่ห่างๆ ด้วยท่าทีที่คาดเดาได้ยาก ขณะที่ ${c3.name} (${c3.job}) กำลังจดบันทึกเวลาการมาถึงของทุกคนอย่างละเอียด,
ทันใดนั้น ความผิดปกติแรกก็เกิดขึ้น... ${anomaly} ทำให้ทุกคนในที่นั้นหันขวับไปมองหน้ากันโดยไม่ได้นัดหมาย,
ค่ำคืนอันยาวนานใน${place} ได้เริ่มต้นขึ้นแล้ว และไม่มีใครรู้เลยว่าเบื้องหลังของ${obj} กำลังซ่อนความจริงอะไรไว้
],
[
ยิ่งเวลาล่วงเลยเข้าสู่ช่วงดึก ความตึงเครียดภายใน${place} ก็ยิ่งทวีความรุนแรงขึ้น ทุกคนเริ่มตั้งคำถามถึงความเชื่อมโยงของ${obj},
${c1.name} พยายามซักถามถึงที่มาของสิ่งของชิ้นนั้นด้วยน้ำเสียงร้อนรน แต่ ${c2.name} กลับบ่ายเบี่ยงและเตือนให้ทุกคนรีบออกไปก่อนเที่ยงคืน,
ด้าน ${c3.name} สังเกตเห็นพิรุธบางอย่างในคำให้การ จึงตัดสินใจตรวจสอบร่องรอยรอบห้องเพื่อหาหลักฐานยืนยัน,
รอยขูดขีดบางอย่างบนพื้นชี้ให้เห็นว่าก่อนหน้านี้ไม่นาน เพิ่งมีใครบางคนแอบเข้ามาเคลื่อนย้ายสิ่งของในห้องนี้,
แต่ยังไม่ทันที่จะได้คำตอบ ${anomaly} ก็ดังขึ้นอีกครั้ง คราวนี้ใกล้เสียจนสัมผัสได้ถึงแรงสั่นสะเทือนใต้ฝ่าเท้า
],
[
จุดพลิกผันสำคัญเกิดขึ้นในเวลาห้าทุ่มตรง เมื่อหลักฐานทั้งหมดชี้ไปในทิศทางที่ไม่มีใครคาดคิดมาก่อน,
${c3.name} ค้นพบบันทึกสำคัญที่ระบุว่า ${c1.name} ไม่ได้เดินทางมาที่นี่ด้วยความบังเอิญ แต่มีเบื้องหลังบางอย่างซ่อนอยู่,
บรรยากาศในห้องตึงเครียดถึงขีดสุด คำถามมากมายถูกยิงใส่กันโดยไม่มีใครยอมถอยให้ใครแม้แต่ก้าวเดียว,
(plotId === 'vanishing' && missingChar && window.CastManager.missingEpisode === 3)
? ท่ามกลางความชุลมุนและไฟที่กะพริบดับลง "${missingChar.name}" ได้ฉวยโอกาสแยกตัวหายไปจากเหตุการณ์อย่างลึกลับ
: เสียงล็อกประตูดังก้องไปทั่วโถงทางเดิน ยืนยันว่าทั้งสามคนถูกขังรวมกันอยู่ในพื้นที่นี้โดยไม่มีทางหนี,
ปริศนาเริ่มขมวดปมแน่นขึ้นทุกที และเวลาในการหาคำตอบของทุกคนก็เหลือน้อยลงทุกขณะ
],
[
หลังเที่ยงคืนผ่านไป สถานการณ์ใน${place} ตกอยู่ในสภาวะวิกฤต ทางออกหลักถูกปิดตายและสัญญาณติดต่อภายนอกถูกตัดขาดโดยสมบูรณ์,
(plotId === 'vanishing' && missingChar)
? ความตื่นตระหนกเข้าครอบงำเมื่อทุกคนพบว่า "${missingChar.name}" หายตัวไปอย่างไร้ร่องรอย ทิ้งไว้เพียงเบาะแสของ${obj}
: ทั้งสามคนต้องเผชิญหน้ากันเองในห้องปิดตาย ต่างฝ่ายต่างงัดหลักฐานขึ้นมาจับผิดคำให้การของอีกฝ่ายอย่างดุเดือด,
บรรยากาศของ${anomaly} ทวีความรุนแรงขึ้นรอบตัว ราวกับกำลังบีบคั้นให้ทุกคนต้องคายความลับที่ซ่อนไว้ออกมา,
เบาะแสชิ้นสำคัญถูกพบซ่อนอยู่หลังกรอบรูปเก่า เผยให้เห็นความเชื่อมโยงของเหตุการณ์ในอดีตที่ไม่เคยมีใครล่วงรู้,
ดูเหมือนว่าเวลาของทุกคนกำลังจะหมดลง และคำตอบสุดท้ายกำลังรออยู่หลังประตูบานนั้น
],
[
ความจริงที่ถูกปิดบังมานานถูกเปิดเผยออกในวินาทีวิกฤต เมื่อเส้นทางของทุกคนกลับมาบรรจบกันอีกครั้งในห้องปิดตาย,
เบื้องหลังเหตุการณ์${anomaly} ทั้งหมดใน${place} ได้รับการคลี่คลายลงอย่างชัดเจนท่ามกลางความตกตะลึง,
ความจริงก็คือ ${twist} ซึ่งเชื่อมโยงเข้ากับ${obj} ที่เป็นจุดเริ่มต้นของเรื่องราวทั้งหมด,
(plotId === 'vanishing' && missingChar)
? ${missingChar.name} ปรากฏตัวขึ้นอีกครั้งในวินาทีสุดท้าย พร้อมกับหลักฐานชิ้นสำคัญที่จะปิดฉากคดีนี้ลงอย่างสมบูรณ์
: ทั้งสามคนยอมเปิดเผยภารกิจลับของตัวเองออกมา ทำให้จิ๊กซอว์ที่ขาดหายไปต่อกันจนสมบูรณ์,
ทุกข้อสงสัยและไทม์ไลน์ที่เคยขัดแย้งกันในตอนต้น บัดนี้ได้เรียงร้อยต่อกันจนเห็นภาพความจริงทั้งหมด
],
[
รุ่งสางมาเยือน${place} พร้อมกับความเงียบสงบที่เข้ามาแทนที่ความวุ่นวายตลอดทั้งคืนที่ผ่านมา,
เหตุการณ์ทั้งหมดได้ทิ้งร่องรอยและบทเรียนสำคัญไว้ให้ทุกคนที่รอดชีวิตออกมาจากสถานที่แห่งนี้,
บทสรุปของ${obj} และความจริงที่ว่า ${twist} จะยังคงเป็นเครื่องเตือนใจถึงผลลัพธ์ของการกระทำเสมอ,
ทุกคนแยกย้ายกันเดินออกจาก${place} พร้อมกับความทรงจำที่ไม่มีวันลืมเลือนไปตลอดชีวิต
]
];
return scripts[(ep - 1) % scripts.length];
  }
createCharacterText(char, ep, place, obj, anomaly, twist, others) {
const o1 = others.at(0).name;
const o2 = others.at(1).name;
if (ep === 1) {
return [
ในฐานะ${char.job} ฉันก้าวเข้ามาใน${place} ด้วยเป้าหมายส่วนตัวที่ไม่มีใครรู้: "${char.missionGoal}",
ทันทีที่สายตาจับจ้องไปที่${obj} ฉันก็รู้ได้ทันทีว่าคืนนี้จะไม่เหมือนคืนไหนๆ ที่เคยเจอมา,
ฉันแอบสังเกตท่าทีของ ${o1} และ ${o2} อยู่เงียบๆ ดูเหมือนทั้งคู่กำลังปิดบังอะไรบางอย่างไว้เหมือนกัน,
จังหวะที่เกิดเหตุการณ์${anomaly} ฉันพยายามคุมสติและจับตามองปฏิกิริยาของทุกคนเพื่อหาพิรุธ
];
} else if (ep <= 3) {
return [
เวลาผ่านไปยิ่งทำให้สถานการณ์ใน${place} กดดันมากขึ้น ฉันต้องรีบทำภารกิจ "${char.missionGoal}" ให้สำเร็จก่อนที่ทุกอย่างจะสายเกินไป,
ฉันไม่ไว้ใจคำพูดของ ${o1} เลยสักนิด ท่าทางที่พยายามเบี่ยงเบนความสนใจไปจาก${obj} มันดูมีพิรุธเกินไป,
ระหว่างที่ ${o2} กำลังเผลอ ฉันแอบตรวจสอบร่องรอยรอบๆ และพบเบาะแสที่เชื่อมโยงกับ${anomaly},
ฉันต้องเก็บข้อมูลนี้ไว้กับตัวก่อน เพราะยังไม่รู้ว่าใครในห้องนี้คือมิตรหรือศัตรูที่แท้จริง
];
} else if (ep <= 5) {
return [
ในที่สุดความจริงก็เริ่มปรากฏชัดเจนขึ้นท่ามกลางวิกฤตใน${place} ทุกอย่างไม่ได้เป็นอย่างที่คิดตั้งแต่แรก,
เมื่อหลักฐานทั้งหมดถูกนำมากางบนโต๊ะ ฉันจึงตัดสินใจเปิดเผยข้อมูลส่วนที่ฉันถือครองอยู่ให้ ${o1} และ ${o2} ได้รับรู้,
ความจริงที่ว่า ${twist} ทำให้ฉันเข้าใจทันทีว่าทำไมเหตุการณ์${anomaly} ถึงเกิดขึ้นกับพวกเราในคืนนี้,
เป้าหมายของฉันเกี่ยวกับ${obj} ได้รับการคลี่คลายลงในวินาทีที่ความจริงทั้งหมดถูกเปิดเผย
];
} else {
return [
ทุกอย่างจบลงแล้วเมื่อแสงแรกของวันส่องเข้ามาใน${place} ความตึงเครียดตลอดทั้งคืนได้มลายหายไป,
ฉันมองย้อนกลับไปที่${obj} ด้วยความรู้สึกที่เปลี่ยนไปจากตอนแรกอย่างสิ้นเชิง,
บทเรียนจากเรื่องราวทั้งหมด และความจริงที่ว่า ${twist} ทำให้ฉันได้คำตอบที่ตามหามาตลอด,
ฉันเดินออกจากสถานที่แห่งนี้พร้อมกับ ${o1} และ ${o2} โดยที่ความลับทั้งหมดได้ถูกปิดฉากลงอย่างสมบูรณ์
];
}
}
}
window.StoryBlueprint = new StoryBlueprintClass();

class WorldStateManager {
  constructor() {
    this.cfg = window.AppConfig.story;
    this.analyticsCfg = window.AppConfig.analytics;

    this.mode = this.cfg.defaultMode;
    this.genreId = this.cfg.defaultGenre;
    this.isFlagship = false;
    this.episode = 1;
    this.maxEpisodes = this.cfg.maxEpisodes;
    this.activePOV = 'narrator';
    this.storyData = null;
    this.visitedPOVs = new Set(['narrator']);
    this.votedTheories = {};
    this.usedSeeds = [];
  }

  initNewStory(genreId, isFlagship = false) {
    this.resetStory(genreId, isFlagship);
    return this.storyData;
  }

  resetStory(genreId, isFlagship = false) {
    this.genreId = genreId;
    this.isFlagship = isFlagship;
    this.episode = 1;
    this.maxEpisodes = this.cfg.maxEpisodes;
    this.activePOV = 'narrator';
    this.visitedPOVs = new Set(['narrator']);
    this.votedTheories = {};
    this.storyData = window.StoryBlueprint.generateWeightedStory(genreId, isFlagship, this.usedSeeds);
    this.usedSeeds.push(this.storyData.seedKey);
    if (this.usedSeeds.length > this.cfg.maxUsedSeeds) {
      this.usedSeeds.shift();
    }
  }

  getState() {
    return {
      mode: this.mode,
      genre: this.genreId,
      chapterIndex: this.episode - 1,
      activePov: this.activePOV,
      story: this.storyData
    };
  }

  setMode(mode) {
    this.mode = mode;
    if (this.storyData && typeof window.StoryBlueprint !== 'undefined' && window.StoryBlueprint.applyEndingBranch) {
      if (mode === 'stream') {
        window.StoryBlueprint.applyEndingBranch(this.storyData, null);
      } else {
        const lastVote = this.votedTheories[this.episode] || Object.values(this.votedTheories).pop();
        if (lastVote) {
          window.StoryBlueprint.applyEndingBranch(this.storyData, lastVote.index, lastVote.customText);
        }
      }
    }
  }

  setChapter(idx) {
    this.episode = idx + 1;
  }

  setPov(povId) {
    this.recordPOVVisit(povId);
  }

  recordPOVVisit(povId) {
    this.activePOV = povId;
    this.visitedPOVs.add(povId);
  }

  recordVote(theory, optionIndex = 0, customText = '') {
    this.votedTheories[this.episode] = { theory, index: optionIndex, customText };
    if (this.mode === 'detective' && this.storyData && typeof window.StoryBlueprint !== 'undefined' && window.StoryBlueprint.applyEndingBranch) {
      window.StoryBlueprint.applyEndingBranch(this.storyData, optionIndex, customText);
    }
  }

  getDiscoveryStats() {
    return {
      percentage: this.calculateDiscoveryPercent(),
      endingBranch: this.storyData ? this.storyData.activeEndingBranch : 'เส้นเรื่องมาตรฐาน'
    };
  }

  calculateDiscoveryPercent() {
    const totalPossible = 4;
    const ratio = Math.min(1, this.visitedPOVs.size / totalPossible);
    const voteBonus = Object.keys(this.votedTheories).length > 0 ? this.analyticsCfg.voteBonusPercent : 0;
    return Math.min(100, Math.round(ratio * (100 - this.analyticsCfg.voteBonusPercent)) + voteBonus);
  }
}

window.WorldState = new WorldStateManager();

class SceneCanvasManager {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.animId = null;
    this.particles = [];
    this.currentConfig = {
      genre: window.AppConfig.story.defaultGenre,
      chapter: 1,
      title: 'เริ่มต้นเหตุการณ์',
      time: '21:30 น.',
      accent: '#e63946'
    };

    this.motifs = {
      horror: { bg1: '#09090b', bg2: '#270910', type: 'moon_fog' },
      karma: { bg1: '#14110b', bg2: '#2c1e0a', type: 'temple_lotus' },
      detective: { bg1: '#09101a', bg2: '#0f2537', type: 'radar_rain' },
      drama: { bg1: '#160c14', bg2: '#2e1026', type: 'window_shadow' },
      scifi: { bg1: '#090818', bg2: '#1a103c', type: 'cyber_grid' },
      fantasy: { bg1: '#061410', bg2: '#0c2e24', type: 'mystic_orbs' }
    };
  }

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initParticles();
    this.startLoop();
  }

  resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width || 600;
    this.canvas.height = 170;
  }

  initParticles() {
    this.particles = [];
    const w = this.canvas ? this.canvas.width : 600;
    for (let i = 0; i < 38; i++) {
      this.particles.push({
        x: Math.random() * w,
        y: Math.random() * 170,
        r: Math.random() * 2.5 + 0.8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: Math.random() * 1.2 + 0.3,
        alpha: Math.random() * 0.6 + 0.2
      });
    }
  }

  updateScene(config) {
    this.currentConfig = Object.assign({}, this.currentConfig, config);
  }

  getPalette(genreId) {
    const genreCfg = window.AppConfig.genres[genreId] || window.AppConfig.genres.horror;
    const motifCfg = this.motifs[genreId] || this.motifs.horror;
    return {
      bg1: motifCfg.bg1,
      bg2: motifCfg.bg2,
      accent: genreCfg.color,
      motif: motifCfg.type
    };
  }

  drawMotif(palette, w, h, t) {
    const ctx = this.ctx;
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.48;

    if (palette.motif === 'moon_fog') {
      const pulse = Math.sin(t * 0.002) * 4;
      const grad = ctx.createRadialGradient(cx, cy - 10, 5, cx, cy - 10, 48 + pulse);
      grad.addColorStop(0, palette.accent);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 48 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef2f2';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (palette.motif === 'temple_lotus') {
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.25 / i;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 20 * i + Math.sin(t * 0.003 + i) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (palette.motif === 'radar_rain') {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      const scanX = (t * 0.08) % w;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, Math.PI * 2);
      ctx.stroke();
    } else if (palette.motif === 'cyber_grid') {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      const offset = (t * 0.03) % 25;
      for (let y = offset; y < h; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 65, 22, Math.sin(t * 0.001) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  render(t) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const palette = this.getPalette(this.currentConfig.genre);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, palette.bg1);
    bgGrad.addColorStop(1, palette.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    this.drawMotif(palette, w, h, t);

    this.particles.forEach(p => {
      if (palette.motif === 'radar_rain') {
        p.y += p.vy * 3.5;
        p.x -= 0.8;
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = p.alpha * 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + 8);
        ctx.stroke();
      } else {
        p.y -= p.vy * 0.4;
        p.x += p.vx;
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
    });

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, h - 38, w, 38);

    ctx.fillStyle = palette.accent;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`บทที่ ${this.currentConfig.chapter} • ${this.currentConfig.time}`, 14, h - 15);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px sans-serif';
    const titleText = this.currentConfig.title || '';
    ctx.fillText(titleText.substring(0, 42), 135, h - 15);

    this.animId = requestAnimationFrame((now) => this.render(now));
  }

  startLoop() {
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = requestAnimationFrame((now) => this.render(now));
  }
}

window.SceneCanvas = new SceneCanvasManager();

class SponsorManager {
  constructor() {
    this.cfg = window.AppConfig.sponsor;
    this.isPaidVIP = localStorage.getItem('bobstory_vip_status') === 'true';
  }

  init() {
    this.syncUI();
  }

  setOnlineStatus(status) {
    this.cfg.masterOnline = Boolean(status);
    this.syncUI();
  }

  setVIPStatus(isVip) {
    this.isPaidVIP = Boolean(isVip);
    localStorage.setItem('bobstory_vip_status', this.isPaidVIP);
    this.syncUI();
  }

  renderSlots(chapterNumber) {
    const slotEl = document.getElementById('sponsor-slot-container');
    if (!slotEl) return;

    if (!this.cfg.masterOnline || this.isPaidVIP) {
      slotEl.classList.add('hidden');
      slotEl.innerHTML = '';
      return;
    }

    if (chapterNumber === this.cfg.preRollEpisode) {
      slotEl.innerHTML = `
☕ ผู้สนับสนุนช่วงต้นเรื่อง
${this.cfg.preRollScript}
; slotEl.classList.remove('hidden'); } else if (chapterNumber === this.cfg.outroEpisode) { slotEl.innerHTML = 
🌿 ช่วงพักหายใจท้ายเรื่อง & ผู้สนับสนุน
${this.cfg.outroBreatherScript}
`;
slotEl.classList.remove('hidden');
} else {
slotEl.classList.add('hidden');
slotEl.innerHTML = '';
}
}
syncUI() {
if (typeof window.WorldState !== 'undefined' && window.WorldState.episode) {
this.renderSlots(window.WorldState.episode);
}
}
}
window.SponsorEngine = new SponsorManager();
window.addEventListener('DOMContentLoaded', () => window.SponsorEngine.init());
class PlayerUIClass {
constructor() {
this.cfg = window.AppConfig;
this.uiMode = this.cfg.story.defaultMode;
this.selectedVoteIndex = null;
this.isSpeaking = false;
this.isAmbientOn = false;
this.autoNext = true;
this.audioCtx = null;
this.ambientNode = null;
this.speechTimer = null;
this.sleepTimerId = null;
this.speechUtterances = [];
}
init() {
this.renderGenreGrid();
this.renderTimerButtons();
if (window.SceneCanvas) window.SceneCanvas.init('sceneCanvas');
this.loadStory(this.cfg.story.defaultGenre, false);
}
getActiveElements() {
const story = window.WorldState.getState().story;
if (!story) return null;
return { place: story.place, object: story.obj, anomaly: story.anomaly, twist: story.twist };
}
renderGenreGrid() {
const grid = document.getElementById('genreGrid');
if (!grid) return;
const genres = window.StoryBlueprint.getGenres();
grid.innerHTML = Object.keys(genres).map(key => <div class="genre-card" onclick="PlayerUI.selectGenre('${key}')"> <div class="genre-icon">${genres[key].icon}</div> <div class="genre-title">${genres[key].name}</div> <div class="genre-desc">${genres[key].desc}</div> </div>).join('');
}
renderTimerButtons() {
const container = document.getElementById('timerButtonsContainer');
if (!container) return;
const options = this.cfg.audio.sleepTimerOptions;
container.innerHTML = options.map(min => {
const label = min === 0 ? 'ปิด' : ${min}น.;
const activeClass = min === 0 ? ' active' : '';
return <button class="timer-btn${activeClass}" id="timer-${min}" onclick="PlayerUI.setSleepTimer(${min})">${label}</button>;
}).join('');
}
openLobby() {
this.stopSpeech();
const l = document.getElementById('genreLobby');
if (l) l.style.display = 'flex';
}
selectGenre(k) {
const l = document.getElementById('genreLobby');
if (l) l.style.display = 'none';
this.loadStory(k, false);
}
startFlagship() {
const l = document.getElementById('genreLobby');
if (l) l.style.display = 'none';
this.loadStory(this.cfg.story.defaultGenre, true);
  }
  size:0.88rem; margin-top:4px;"><b>บุคลิก:</b> ${c.personality}</div> <div style="font-size:0.88rem; margin-top:2px; color:#e4e4e7;"><b>🎯 เป้าหมายลับ:</b> ${c.missionGoal}</div> </div>).join('');
modal.style.display = 'flex';
}
loadStory(genreKey, isFlagship) {
this.selectedVoteIndex = null;
const story = window.WorldState.initNewStory(genreKey, isFlagship);
window.WorldState.setMode(this.uiMode);
document.documentElement.style.setProperty('--accent', story.accent);
document.documentElement.style.setProperty('--accent-glow', story.accent + '40');
const feedEl = document.getElementById('debateFeed');
if (feedEl) feedEl.textContent = '';
if (window.AnalyticsEngine) {
window.AnalyticsEngine.trackEvent('genre_select', { genre: genreKey, elements: this.getActiveElements() });
}
this.renderCurrentState();
}
setMode(mode) {
this.uiMode = mode;
window.WorldState.setMode(mode);
const btnStream = document.getElementById('btnModeStream');
const btnDet = document.getElementById('btnModeDetective');
const panel = document.getElementById('detectivePanel');
if (btnStream) btnStream.classList.toggle('active', mode === 'stream');
if (btnDet) btnDet.classList.toggle('active', mode === 'detective');
if (panel) panel.classList.toggle('visible', mode === 'detective');
if (window.AnalyticsEngine) {
window.AnalyticsEngine.trackEvent('mode_switch', { mode });
}
this.renderCurrentState();
}
renderCurrentState() {
const state = window.WorldState.getState();
const ch = state.story.chapters[state.chapterIndex];
const povText = ch.povs[state.activePov] || ch.povs.narrator;
const chBadge = document.getElementById('chapterBadge');
const tBadge = document.getElementById('timeBadge');
const locBadge = document.getElementById('locationBadge');
const plotBadge = document.getElementById('plotStyleBadge');
const titleEl = document.getElementById('storyTitle');
if (chBadge) chBadge.textContent = บทที่ ${state.chapterIndex + 1} / ${state.story.chapters.length};
if (tBadge) tBadge.textContent = เวลา ${ch.time};
if (locBadge) locBadge.textContent = 📍 ${ch.location || state.story.place};
if (plotBadge) plotBadge.textContent = 📖 ${state.story.plotStyleName || 'สืบสวน'};
if (titleEl) titleEl.textContent = ch.title;
if (window.SceneCanvas) {
window.SceneCanvas.updateScene({
genre: state.genre,
chapter: state.chapterIndex + 1,
title: ch.title,
time: ch.time,
accent: state.story.accent
});
  }
  }
}
window.PlayerUI = new PlayerUIClass();
window.addEventListener('DOMContentLoaded', () => window.PlayerUI.init());

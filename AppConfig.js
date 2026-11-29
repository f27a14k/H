class SystemConfig {
  constructor() {
    // 1. ตั้งค่าโครงสร้างเรื่องเล่า (แก้ตรงนี้ส่งผลทั้งระบบ)
    this.story = {
      maxEpisodes: 6,
      defaultGenre: 'horror',
      defaultMode: 'stream',
      endingTriggerEpisodes:,
      maxUsedSeeds: 20,
      episodeTimes: ['21:30 น.', '22:15 น.', '23:00 น.', '00:10 น.', '01:45 น.', '03:00 น.'],
      episodeLocations: ['โถงทางเข้าหลัก', 'ระเบียงทิศตะวันตก', 'ห้องเก็บของใต้บันได', 'โถงทางเดินชั้นสอง', 'ห้องปิดตาย', 'ลานหน้าอาคาร']
    };

    // 2. ตั้งค่าระบบเสียงอ่านและซาวด์ประกอบ
    this.audio = {
      language: 'th-TH',
      defaultRate: 0.96,
      defaultPitch: 1.0,
      nextChapterDelayMs: 2200,
      rainVolume: 0.12,
      sleepTimerOptions: [0, 15, 30, 60]
    };

    // 3. ตั้งค่าแนวเรื่อง สีธีม และคำขึ้นต้นชื่อเรื่อง
    this.genres = {
      horror: { id: 'horror', name: 'สยองขวัญ & ลี้ลับ', icon: '👻', sub: 'อาถรรพ์ สิ่งลี้ลับ ขนหัวลุก', color: '#e63946', prefixes: ['คำสาปแห่ง', 'คืนอาถรรพ์ที่', 'เสียงกระซิบใน', 'วิญญาณเฝ้า'] },
      karma: { id: 'karma', name: 'กฎแห่งกรรม & พื้นบ้าน', icon: '⚖️', sub: 'ผลของการกระทำ คติสอนใจ', color: '#d97706', prefixes: ['บ่วงกรรมแห่ง', 'คำสาบานที่', 'ตราบาปณ', 'อาเพศแห่ง'] },
      detective: { id: 'detective', name: 'สืบสวน & หักมุม', icon: '🕵️', sub: 'จับผิดไทม์ไลน์ ไขคดีลับ', color: '#2563eb', prefixes: ['คดีปิดตายที่', 'ปริศนาฆาตกรรมแห่ง', 'เงื่อนงำซ่อนเร้นใน', 'รอยเลือดที่'] },
      drama: { id: 'drama', name: 'ดราม่า & ความลับตระกูล', icon: '💔', sub: 'มรดก ความแค้น แรงจูงใจ', color: '#db2777', prefixes: ['พินัยกรรมเลือดแห่ง', 'ความลับตระกูลที่', 'เกมชิงมรดกณ', 'หน้ากากคนดีใน'] },
      scifi: { id: 'scifi', name: 'ไซไฟ & ปริศนาเวลา', icon: '🚀', sub: 'ลูปเวลา โลกคู่ขนาน อนาคต', color: '#7c3aed', prefixes: ['ลูปเวลาวิกฤตที่', 'มิติซ้อนทับณ', 'สัญญาณจากอนาคตใน', 'รหัสลับควอนตัมแห่ง'] },
      fantasy: { id: 'fantasy', name: 'แฟนตาซี & ผจญภัย', icon: '⚔️', sub: 'คำสาปโบราณ ดินแดนต้องห้าม', color: '#059669', prefixes: ['ผนึกต้องห้ามแห่ง', 'ตำนานผู้พิทักษ์ที่', 'คำทำนายโบราณณ', 'อาณาจักรสาบสูญใน'] }
    };

    // 4. ตั้งค่าระบบผู้สนับสนุน (Sponsor)
    this.sponsor = {
      masterOnline: false,
      preRollEpisode: 1,
      outroEpisode: 6,
      brandName: 'กาแฟดำพร้อมดื่ม รสเข้มข้น',
      preRollScript: "ก่อนเข้าสู่เรื่องราวคืนนี้ ขอขอบคุณผู้สนับสนุนใจดี 'กาแฟดำพร้อมดื่ม' ที่อยู่เคียงข้างทุกช่วงเวลาลุ้นระทึกของคุณ... เชิญดำดิ่งสู่เหตุการณ์ได้เลยครับ",
      outroBreatherScript: "จบลงไปแล้วสำหรับเรื่องราวคืนนี้ เชิญพักหายใจ ดื่มน้ำ หรือแลกเปลี่ยนทฤษฎีกับเพื่อนๆ ได้ตามสบาย... และขอขอบคุณ 'กาแฟดำพร้อมดื่ม' ที่ร่วมสนับสนุนพื้นที่เรื่องเล่าสะอาดตาแห่งนี้ครับ"
    };

    // 5. ตั้งค่าคะแนนถ่วงน้ำหนัก AI (Analytics)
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

/**
 * ============================================================================
 * BobStory Sponsor Engine (Pre-Roll & Breather Outro Module)
 * สถานะเริ่มต้น: STANDBY (ปิดการทำงานไว้ก่อน เพื่อความสะอาดตา 100%)
 * 
 * วิธีเปิดใช้งานในอนาคต (โดยไม่ต้องแก้ไขไฟล์ index.html):
 * 1. เรียกคำสั่ง SponsorEngine.setOnlineStatus(true) หรือเปลี่ยนค่า MASTER_ONLINE เป็น true
 * 2. ระบบจะตรวจสอบสิทธิ์ผู้ใช้ (isPaidVIP) อัตโนมัติ:
 *    - หากผู้ใช้จ่ายเงิน / เป็น VIP -> ปิดสปอนเซอร์ทั้งหมด 100% (Ad-Free Guarantee)
 *    - หากผู้ใช้ทั่วไป -> แสดงสปอนเซอร์เฉพาะ "ก่อนเริ่มบทที่ 1" และ "ช่วงพักหายใจหลังจบบทที่ 6"
 * ============================================================================
 */

const SponsorEngine = {
    // [สวิตช์หลัก] ตั้งค่าเป็น false เพื่อปิดระบบไว้ก่อน (Standby Mode)
    MASTER_ONLINE: false,

    // [ตัวแปรสิทธิ์สมาชิก] เช็กร่วมกับระบบสมาชิกในอนาคต (true = จ่ายเงินแล้ว ปิดโฆษณาทั้งหมด)
    isPaidVIP: localStorage.getItem('bobstory_vip_status') === 'true',

    // คลังข้อมูลผู้สนับสนุน (สามารถอัปเดตผ่าน Remote Config หรือไฟล์นี้ได้ทันที)
    activeSponsor: {
        brandName: "กาแฟดำพร้อมดื่ม รสเข้มข้น",
        preRollScript: "ก่อนเข้าสู่เรื่องราวคืนนี้ ขอขอบคุณผู้สนับสนุนใจดี 'กาแฟดำพร้อมดื่ม' ที่อยู่เคียงข้างทุกช่วงเวลาลุ้นระทึกของคุณ... เชิญดำดิ่งสู่เหตุการณ์ได้เลยครับ",
        outroBreatherScript: "จบลงไปแล้วสำหรับเรื่องราวคืนนี้ เชิญพักหายใจ ดื่มน้ำ หรือแลกเปลี่ยนทฤษฎีกับเพื่อนๆ ได้ตามสบาย... และขอขอบคุณ 'กาแฟดำพร้อมดื่ม' ที่ร่วมสนับสนุนพื้นที่เรื่องเล่าสะอาดตาแห่งนี้ครับ"
    },

    init() {
        console.log("[SponsorEngine] โหลดโมดูลสำเร็จ | สถานะออนไลน์:", this.MASTER_ONLINE);
        this.syncUI();
    },

    // ฟังก์ชันสำหรับสั่งเปิด-ปิดระบบจากระยะไกล (Remote Command) โดยไม่ต้องแก้ index.html
    setOnlineStatus(status) {
        this.MASTER_ONLINE = Boolean(status);
        console.log("[SponsorEngine] อัปเดตสถานะออนไลน์เป็น:", this.MASTER_ONLINE);
        this.syncUI();
    },

    // ฟังก์ชันอัปเดตสิทธิ์ VIP ของผู้ใช้งาน
    setVIPStatus(isVip) {
        this.isPaidVIP = Boolean(isVip);
        localStorage.setItem('bobstory_vip_status', this.isPaidVIP);
        this.syncUI();
    },

    // ตรวจสอบว่าควรแสดงสปอนเซอร์ในจังหวะปัจจุบันหรือไม่ (1 = ต้นเรื่อง, 6 = พักหายใจท้ายเรื่อง)
    renderSlot(chapterNumber) {
        const slotEl = document.getElementById('sponsor-slot-container');
        if (!slotEl) return;

        // กฎเหล็ก: ถ้าระบบยังไม่เปิดออนไลน์ หรือ ผู้ใช้จ่ายเงิน (VIP) แล้ว -> ซ่อนทันที 100%
        if (!this.MASTER_ONLINE || this.isPaidVIP) {
            slotEl.classList.add('hidden');
            slotEl.innerHTML = '';
            return;
        }

        // แสดงเฉพาะบทที่ 1 (ต้นเรื่อง) และ บทที่ 6 (ช่วงพักหายใจท้ายเรื่อง) เท่านั้น
        if (chapterNumber === 1) {
            slotEl.innerHTML = `
                <div style="font-size:0.75rem; color:#94a3b8; margin-bottom:4px;">☕ ผู้สนับสนุนช่วงต้นเรื่อง</div>
                <div>${this.activeSponsor.preRollScript}</div>
            `;
            slotEl.classList.remove('hidden');
            this.recordMetric('pre_roll_view');
        } else if (chapterNumber === 6) {
            slotEl.innerHTML = `
                <div style="font-size:0.75rem; color:#94a3b8; margin-bottom:4px;">🌿 ช่วงพักหายใจท้ายเรื่อง & ผู้สนับสนุน</div>
                <div>${this.activeSponsor.outroBreatherScript}</div>
            `;
            slotEl.classList.remove('hidden');
            this.recordMetric('outro_breather_view');
        } else {
            // บทที่ 2 - 5: บริสุทธิ์ 100% ห้ามแทรกเด็ดขาด
            slotEl.classList.add('hidden');
            slotEl.innerHTML = '';
        }
    },

    syncUI() {
        if (typeof WorldState !== 'undefined' && WorldState.currentChapter) {
            this.renderSlot(WorldState.currentChapter);
        }
    },

    // บันทึกสถิติการเข้าถึงส่งเข้าห้องวิจัย (research.html)
    recordMetric(eventType) {
        const metrics = JSON.parse(localStorage.getItem('bobstory_sponsor_metrics') || '{"pre_roll_view":0,"outro_breather_view":0}');
        metrics[eventType] = (metrics[eventType] || 0) + 1;
        localStorage.setItem('bobstory_sponsor_metrics', JSON.stringify(metrics));
    }
};

window.addEventListener('DOMContentLoaded', () => SponsorEngine.init());

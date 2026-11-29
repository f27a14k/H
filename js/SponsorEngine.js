const SponsorEngine = {
    MASTER_ONLINE: false,
    isPaidVIP: localStorage.getItem('bobstory_vip_status') === 'true',
    activeSponsor: {
        brandName: "กาแฟดำพร้อมดื่ม รสเข้มข้น",
        preRollScript: "ก่อนเข้าสู่เรื่องราวคืนนี้ ขอขอบคุณผู้สนับสนุนใจดี 'กาแฟดำพร้อมดื่ม' ที่อยู่เคียงข้างทุกช่วงเวลาลุ้นระทึกของคุณ... เชิญดำดิ่งสู่เหตุการณ์ได้เลยครับ",
        outroBreatherScript: "จบลงไปแล้วสำหรับเรื่องราวคืนนี้ เชิญพักหายใจ ดื่มน้ำ หรือแลกเปลี่ยนทฤษฎีกับเพื่อนๆ ได้ตามสบาย... และขอขอบคุณ 'กาแฟดำพร้อมดื่ม' ที่ร่วมสนับสนุนพื้นที่เรื่องเล่าสะอาดตาแห่งนี้ครับ"
    },

    init() {
        console.log("[SponsorEngine] โหลดโมดูลสำเร็จ | สถานะออนไลน์:", this.MASTER_ONLINE);
        this.syncUI();
    },

    setOnlineStatus(status) {
        this.MASTER_ONLINE = Boolean(status);
        console.log("[SponsorEngine] อัปเดตสถานะออนไลน์เป็น:", this.MASTER_ONLINE);
        this.syncUI();
    },

    setVIPStatus(isVip) {
        this.isPaidVIP = Boolean(isVip);
        localStorage.setItem('bobstory_vip_status', this.isPaidVIP);
        this.syncUI();
    },

    renderSlots(chapterNumber, totalChapters) {
        this.renderSlot(chapterNumber);
    },

    renderSlot(chapterNumber) {
        const slotEl = document.getElementById('sponsor-slot-container');
        if (!slotEl) return;

        if (!this.MASTER_ONLINE || this.isPaidVIP) {
            slotEl.classList.add('hidden');
            slotEl.innerHTML = '';
            return;
        }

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
            slotEl.classList.add('hidden');
            slotEl.innerHTML = '';
        }
    },

    syncUI() {
        if (typeof WorldState !== 'undefined' && WorldState.episode) {
            this.renderSlot(WorldState.episode);
        }
    },

    recordMetric(eventType) {
        const metrics = JSON.parse(localStorage.getItem('bobstory_sponsor_metrics') || '{"pre_roll_view":0,"outro_breather_view":0}');
        metrics[eventType] = (metrics[eventType] || 0) + 1;
        localStorage.setItem('bobstory_sponsor_metrics', JSON.stringify(metrics));
    }
};

window.addEventListener('DOMContentLoaded', () => SponsorEngine.init());

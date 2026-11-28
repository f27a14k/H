/**
 * BobStory Studio - Pre-Roll & Post-Roll Sponsor Engine (Breather Ad System)
 * ระบบจัดการสปอนเซอร์ช่วงต้นเรื่องและช่วงพักหายใจท้ายเรื่อง (ไร้โฆษณาแทรกกลางเรื่อง 100%)
 */

const SponsorEngine = {
    // คลังผู้สนับสนุน (สามารถแก้ไขหรือเพิ่มแบรนด์สินค้าจริงได้ในอนาคต)
    sponsors: [
        {
            id: 'sp_coffee',
            brand: 'กาแฟดำสกัดเย็น ตรา ดึกดื่น',
            tagline: 'เพื่อนคู่ใจของคนนอนดึกและนักสืบยามค่ำคืน',
            introScript: 'ก่อนจะดำดิ่งเข้าสู่เรื่องราวคืนนี้ ขอขอบคุณผู้สนับสนุนใจดี "กาแฟดำสกัดเย็น ตรา ดึกดื่น" ที่อยู่เคียงข้างทุกช่วงเวลาตื่นตัวของคุณ... พร้อมแล้ว เชิญรับฟังเหตุการณ์ได้เลยครับ',
            outroScript: 'เรื่องราวคืนนี้จบลงแล้ว เชิญพักหายใจ ดื่มน้ำ หรือปรับอารมณ์สักครู่... และขอขอบคุณ "กาแฟดำสกัดเย็น ตรา ดึกดื่น" ที่ร่วมสร้างสรรค์พื้นที่เรื่องเล่าสะอาดตาแห่งนี้ครับ',
            ctaText: 'ดูรายละเอียดผู้สนับสนุน',
            ctaUrl: '#sponsor-info'
        },
        {
            id: 'sp_studio',
            brand: 'BobStory VIP Supporter',
            tagline: 'ร่วมเป็นส่วนหนึ่งในการสร้างจักรวาลเรื่องเล่าไร้ป๊อปอัปกวนใจ',
            introScript: 'พื้นที่เรื่องเล่าสะอาดตา ไร้โฆษณากวนใจกลางเรื่องนี้ สนับสนุนโดยกลุ่มผู้ฟัง VIP ที่ร่วมกันหล่อเลี้ยงสตูดิโออิสระของเรา... ขอให้สนุกกับการไขปริศนาคืนนี้ครับ',
            outroScript: 'จบลงไปแล้วสำหรับคดีนี้ เชิญพักหายใจและร่วมถกเถียงทฤษฎีกับเพื่อนนักสืบได้เลยครับ หากคุณชอบประสบการณ์ไร้โฆษณาแทรก สามารถร่วมสนับสนุนสตูดิโอของเราได้ทุกเมื่อครับ',
            ctaText: 'ร่วมสนับสนุนสตูดิโอ',
            ctaUrl: '#support-studio'
        }
    ],

    currentSponsor: null,
    breatherTimer: null,

    init() {
        this.pickSponsor();
        this.injectSponsorBanner();
        this.hookIntoPlayer();
    },

    pickSponsor() {
        const idx = Math.floor(Math.random() * this.sponsors.length);
        this.currentSponsor = this.sponsors[idx];
    },

    // สร้างกล่องแสดงผู้สนับสนุนแบบเรียบหรู ไม่กะพริบ ไม่บังจอ
    injectSponsorBanner() {
        const storyContainer = document.getElementById('story-display') || document.querySelector('main') || document.body;
        if (!storyContainer || document.getElementById('bob-sponsor-slot')) return;

        const slot = document.createElement('div');
        slot.id = 'bob-sponsor-slot';
        slot.style.cssText = `
            margin: 16px 0;
            padding: 14px 18px;
            background: rgba(255, 255, 255, 0.04);
            border-left: 3px solid #f59e0b;
            border-radius: 8px;
            font-size: 0.9rem;
            color: #d1d5db;
            transition: all 0.3s ease;
        `;
        storyContainer.prepend(slot);
        this.renderSlot('intro');
    },

    renderSlot(phase) {
        const slot = document.getElementById('bob-sponsor-slot');
        if (!slot || !this.currentSponsor) return;

        if (phase === 'intro') {
            this.trackImpression('intro_view');
            slot.style.display = 'block';
            slot.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:0.75rem; color:#f59e0b; font-weight:600; letter-spacing:0.5px;">🎙️ ผู้สนับสนุนช่วงต้นเรื่อง (ไร้โฆษณากลางเรื่อง)</span>
                    <span style="font-size:0.75rem; color:#9ca3af;">${this.currentSponsor.brand}</span>
                </div>
                <p style="margin:0; line-height:1.6; color:#e5e7eb;">"${this.currentSponsor.introScript}"</p>
            `;
        } else if (phase === 'mid') {
            // ระหว่างบทที่ 1-6 ซ่อนกล่องสปอนเซอร์ทั้งหมดเพื่อความบริสุทธิ์ของเนื้อเรื่อง 100%
            slot.style.display = 'none';
        } else if (phase === 'outro') {
            this.trackImpression('outro_breather_view');
            slot.style.display = 'block';
            slot.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:0.75rem; color:#10b981; font-weight:600;">☕ ช่วงพักหายใจท้ายเรื่อง (Breather Outro)</span>
                    <span style="font-size:0.75rem; color:#9ca3af;">${this.currentSponsor.brand}</span>
                </div>
                <p style="margin:0 0 8px 0; line-height:1.6; color:#e5e7eb;">"${this.currentSponsor.outroScript}"</p>
                <div id="breather-countdown" style="font-size:0.8rem; color:#9ca3af;">พักผ่อนตามสบาย... ระบบจะพร้อมสำหรับเรื่องถัดไปใน 15 วินาที</div>
            `;
            this.startBreatherCountdown(15);
        }
    },

    startBreatherCountdown(seconds) {
        if (this.breatherTimer) clearInterval(this.breatherTimer);
        let remaining = seconds;
        const el = document.getElementById('breather-countdown');
        this.breatherTimer = setInterval(() => {
            remaining--;
            if (el) {
                if (remaining > 0) {
                    el.textContent = `พักผ่อนตามสบาย... พร้อมเข้าสู่เรื่องถัดไปใน ${remaining} วินาที`;
                } else {
                    el.textContent = `✨ พักหายใจเรียบร้อย พร้อมรับฟังเรื่องราวใหม่ได้ทันที`;
                    clearInterval(this.breatherTimer);
                }
            }
        }, 1000);
    },

    // เชื่อมต่อกับจังหวะบทของ WorldState อัตโนมัติ
    hookIntoPlayer() {
        setInterval(() => {
            if (typeof WorldState !== 'undefined') {
                const ep = WorldState.currentEpisode || 1;
                const total = WorldState.totalEpisodes || 6;
                if (ep === 1) {
                    if (this._lastPhase !== 'intro') {
                        this._lastPhase = 'intro';
                        this.renderSlot('intro');
                    }
                } else if (ep > 1 && ep < total) {
                    if (this._lastPhase !== 'mid') {
                        this._lastPhase = 'mid';
                        this.renderSlot('mid');
                    }
                } else if (ep >= total) {
                    if (this._lastPhase !== 'outro') {
                        this._lastPhase = 'outro';
                        this.renderSlot('outro');
                    }
                }
            }
        }, 800);
    },

    // บันทึกสถิติสปอนเซอร์ส่งเข้าห้องวิจัย (research.html)
    trackImpression(eventType) {
        try {
            const key = 'bobstory_sponsor_metrics';
            const data = JSON.parse(localStorage.getItem(key) || '{"intro_view":0,"outro_breather_view":0}');
            data[eventType] = (data[eventType] || 0) + 1;
            data.lastBrand = this.currentSponsor ? this.currentSponsor.brand : '';
            data.updatedAt = new Date().toISOString();
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {}
    }
};

document.addEventListener('DOMContentLoaded', () => {
    SponsorEngine.init();
});

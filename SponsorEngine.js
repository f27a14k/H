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
        <div style="font-size:0.75rem; color:#94a3b8; margin-bottom:4px;">☕ ผู้สนับสนุนช่วงต้นเรื่อง</div>
        <div>${this.cfg.preRollScript}</div>
      `;
      slotEl.classList.remove('hidden');
    } else if (chapterNumber === this.cfg.outroEpisode) {
      slotEl.innerHTML = `
        <div style="font-size:0.75rem; color:#94a3b8; margin-bottom:4px;">🌿 ช่วงพักหายใจท้ายเรื่อง & ผู้สนับสนุน</div>
        <div>${this.cfg.outroBreatherScript}</div>
      `;
      slotEl.classList.remove('hidden');
    } else {
      slotEl.classList.add('hidden');
      slotEl.innerHTML = '';
    }
  }

  syncUI() {
    if (typeof WorldState !== 'undefined' && WorldState.episode) {
      this.renderSlots(WorldState.episode);
    }
  }
}

window.SponsorEngine = new SponsorManager();
window.addEventListener('DOMContentLoaded', () => window.SponsorEngine.init());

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
    this.speechUtterances = new Array();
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
    grid.innerHTML = Object.keys(genres).map(key => `
      <div class="genre-card" onclick="PlayerUI.selectGenre('${key}')">
        <div class="genre-icon">${genres[key].icon}</div>
        <div class="genre-title">${genres[key].name}</div>
        <div class="genre-desc">${genres[key].desc}</div>
      </div>
    `).join('');
  }

  renderTimerButtons() {
    const container = document.getElementById('timerButtonsContainer');
    if (!container) return;
    const options = this.cfg.audio.sleepTimerOptions;
    container.innerHTML = options.map(min => {
      const label = min === 0 ? 'ปิด' : `${min}น.`;
      const activeClass = min === 0 ? ' active' : '';
      return `<button class="timer-btn${activeClass}" id="timer-${min}" onclick="PlayerUI.setSleepTimer(${min})">${label}</button>`;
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

  openCastModal() {
    const listEl = document.getElementById('castProfileList');
    const modal = document.getElementById('castModal');
    if (!listEl || !modal) return;
    const members = window.CastManager.currentCast.filter(c => c.id !== 'narrator');
    listEl.innerHTML = members.map(c => `
      <div class="char-card">
        <div style="font-weight:700; font-size:1.05rem; color:var(--accent);">${c.icon} ${c.name} <span style="font-size:0.85rem; color:#a1a1aa;">(${c.job})</span></div>
        <div style="font-size:0.88rem; margin-top:4px;"><b>บุคลิก:</b> ${c.personality}</div>
        <div style="font-size:0.88rem; margin-top:2px; color:#e4e4e7;"><b>🎯 เป้าหมายลับ:</b> ${c.missionGoal}</div>
      </div>
    `).join('');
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

    if (chBadge) chBadge.textContent = `บทที่ ${state.chapterIndex + 1} / ${state.story.chapters.length}`;
    if (tBadge) tBadge.textContent = `เวลา ${ch.time}`;
    if (locBadge) locBadge.textContent = `📍 ${ch.location || state.story.place}`;
    if (plotBadge) plotBadge.textContent = `📖 ${state.story.plotStyleName || 'สืบสวน'}`;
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

    const charNames = window.CastManager.currentCast.filter(c => c.id !== 'narrator').map(c => c.name);
    const escapedNames = charNames.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const nameRegex = escapedNames.length > 0 ? new RegExp(`(${escapedNames.join('|')})`, 'g') : null;

    const contentEl = document.getElementById('storyContent');
    if (contentEl) {
      const currentChar = window.CastManager.getCharacterById(state.activePov);
      const povHeader = (state.activePov === 'narrator')
        ? `<div style="background:rgba(255,255,255,0.06); padding:10px 14px; border-radius:8px; border-left:4px solid #a1a1aa; font-size:0.9rem; margin-bottom:14px;">🎙️ <b>มุมมองผู้เล่าหลัก (บุคคลที่ 3):</b> มองเห็นภาพรวมและเหตุการณ์ที่เกิดขึ้นกับทุกคนพร้อมกัน</div>`
        : `<div style="background:var(--accent-glow); padding:10px 14px; border-radius:8px; border-left:4px solid var(--accent); font-size:0.9rem; margin-bottom:14px;">${currentChar.icon} <b>มุมมองส่วนตัวของ ${currentChar.name}</b> (${currentChar.job})<br><span style="font-size:0.82rem;">🎯 เป้าหมายลับ: ${currentChar.missionGoal}</span></div>`;

      const paragraphsHtml = povText.map((p, idx) => {
        const highlighted = nameRegex ? p.replace(nameRegex, '<span class="char-tag">$1</span>') : p;
        const isEndingChanged = (state.chapterIndex >= 4 && this.uiMode === 'detective' && state.story.activeEndingBranch !== 'เส้นเรื่องมาตรฐาน');
        const extraStyle = (isEndingChanged && idx >= 2) ? ' style="border-left: 3px solid var(--accent); padding-left: 10px; background: rgba(255,255,255,0.04); border-radius: 4px;"' : '';
        return `<p class="story-para" id="para-${idx}"${extraStyle}>${highlighted}</p>`;
      }).join('');
      contentEl.innerHTML = povHeader + paragraphsHtml;
    }

    this.renderPovButtons(ch, state);
    this.renderTimeline(state);
    this.renderDebateBox(state);
    if (window.SponsorEngine) window.SponsorEngine.renderSlots(state.chapterIndex + 1);
    if (this.isSpeaking) this.playSpeechChunks(povText);
  }

  renderPovButtons(ch, state) {
    const povBar = document.getElementById('povBar');
    if (!povBar) return;
    const activeChars = window.CastManager.getActiveCast(state.chapterIndex);
    let html = `<button class="pov-btn ${state.activePov === 'narrator' ? 'active' : ''}" onclick="PlayerUI.switchPov('narrator')">🎙️ ผู้เล่าหลัก (บุคคลที่ 3)</button>`;
    activeChars.forEach(c => {
      if (ch.povs[c.id]) {
        html += `<button class="pov-btn ${state.activePov === c.id ? 'active' : ''}" onclick="PlayerUI.switchPov('${c.id}')" title="${c.role}">${c.icon} ${c.name}</button>`;
      }
    });
    povBar.innerHTML = html;
  }

  switchPov(povId) {
    window.WorldState.setPov(povId);
    if (window.AnalyticsEngine) window.AnalyticsEngine.trackEvent('pov_switch', { pov: povId });
    this.renderCurrentState();
  }

  renderTimeline(state) {
    const track = document.getElementById('timelineTrack');
    if (track) {
      track.style.gridTemplateColumns = `repeat(${state.story.chapters.length}, 1fr)`;
      track.innerHTML = state.story.chapters.map((c, idx) => {
        const cls = idx === state.chapterIndex ? 'active' : (idx < state.chapterIndex ? 'visited' : '');
        return `<div class="t-node ${cls}" onclick="PlayerUI.jumpToChapter(${idx})" title="${c.time}">${idx + 1}</div>`;
      }).join('');
    }
    const badge = document.getElementById('castStatusBadge');
    if (badge) badge.textContent = window.CastManager.getCastSummary(state.chapterIndex);
  }

  jumpToChapter(idx) {
    window.WorldState.setChapter(idx);
    if (window.AnalyticsEngine) {
      window.AnalyticsEngine.trackEvent('timeline_jump', { chapter: idx + 1, elements: this.getActiveElements() });
    }
    this.renderCurrentState();
  }

  renderDebateBox(state) {
    const optEl = document.getElementById('debateOptions');
    if (!optEl) return;
    const options = state.story.debateOptions || new Array();
    optEl.innerHTML = options.map((opt, idx) => {
      const votedCls = this.selectedVoteIndex === idx ? ' voted' : '';
      return `<button class="vote-chip${votedCls}" onclick="PlayerUI.voteTheory(${idx})">🗳️ ${opt}</button>`;
    }).join('');
  }

  voteTheory(optionIndex) {
    const state = window.WorldState.getState();
    const theory = (state.story.debateOptions || new Array())[optionIndex] || '';
    this.selectedVoteIndex = optionIndex;
    window.WorldState.setMode(this.uiMode);

  window.WorldState.recordVote(theory, optionIndex);
if (window.AnalyticsEngine) window.AnalyticsEngine.trackVote(theory, state.genre, this.getActiveElements());
const feedEl = document.getElementById('debateFeed');
if (feedEl) {
feedEl.textContent = this.uiMode === 'detective'
? 🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบ "${state.story.activeEndingBranch}" เรียบร้อยแล้ว!
: ✓ บันทึกผลโหวต "${theory}" แล้ว;
}
this.renderCurrentState();
}
submitDebate() {
const input = document.getElementById('debateInput');
if (!input || !input.value.trim()) return;
const val = input.value.trim();
const state = window.WorldState.getState();
this.selectedVoteIndex = 'custom';
window.WorldState.setMode(this.uiMode);
window.WorldState.recordVote(val, 'custom', val);
if (window.AnalyticsEngine) window.AnalyticsEngine.trackComment(val, state.genre, this.getActiveElements());
const feedEl = document.getElementById('debateFeed');
if (feedEl) {
feedEl.textContent = this.uiMode === 'detective'
? 🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบลับจากข้อสันนิษฐาน "${val}" แล้ว!
: 💬 ความเห็นล่าสุด: "${val}";
}
input.value = '';
this.renderCurrentState();
}
nextChapter() {
const state = window.WorldState.getState();
if (state.chapterIndex + 1 < state.story.chapters.length) {
window.WorldState.setChapter(state.chapterIndex + 1);
if (window.AnalyticsEngine) {
window.AnalyticsEngine.trackEvent('chapter_complete', { chapter: state.chapterIndex + 2, elements: this.getActiveElements() });
}
this.renderCurrentState();
window.scrollTo({ top: 0, behavior: 'smooth' });
} else {
this.stopSpeech();
const stats = window.WorldState.getDiscoveryStats();
const branchNote = (this.uiMode === 'detective' && stats.endingBranch !== 'เส้นเรื่องมาตรฐาน') ?  (ปลดล็อกฉากจบ: ${stats.endingBranch}) : '';
const sumText = document.getElementById('summaryText');
const sumModal = document.getElementById('summaryModal');
if (sumText) sumText.textContent = คุณไขความลับและสำรวจมุมมองตัวละครไปได้ ${stats.percentage}% ของเหตุการณ์ทั้งหมด${branchNote};
if (sumModal) sumModal.style.display = 'flex';
}
}
copyShareCard() {
const state = window.WorldState.getState();
const stats = window.WorldState.getDiscoveryStats();
navigator.clipboard.writeText(🕵️ ฉันเพิ่งสืบคดี "${state.story.title}" บน BobStory จบ ${state.story.chapters.length} บท (ไขความลับได้ ${stats.percentage}% | ${stats.endingBranch}));
alert('คัดลอกข้อความสรุปทฤษฎีเรียบร้อย!');
}
startNewStoryFromModal() {
const sumModal = document.getElementById('summaryModal');
if (sumModal) sumModal.style.display = 'none';
this.loadStory(window.WorldState.getState().genre, false);
  }
  toggleSpeech() {
if (this.isSpeaking) {
this.stopSpeech();
} else {
this.isSpeaking = true;
const btn = document.getElementById('btnSpeak');
if (btn) {
btn.classList.add('active');
btn.textContent = '⏸️ หยุดเสียง';
}
const state = window.WorldState.getState();
const ch = state.story.chapters[state.chapterIndex];
this.playSpeechChunks(ch.povs[state.activePov] || ch.povs.narrator);
}
}
playSpeechChunks(paragraphs) {
if (!('speechSynthesis' in window)) return;
window.speechSynthesis.cancel();
clearTimeout(this.speechTimer);
this.speechUtterances = new Array();
const charInfo = window.CastManager.getCharacterById(window.WorldState.getState().activePov);
const rate = charInfo ? charInfo.voiceRate : this.cfg.audio.defaultRate;
const pitch = charInfo ? charInfo.voicePitch : this.cfg.audio.defaultPitch;
paragraphs.forEach((text, idx) => {
const utter = new SpeechSynthesisUtterance(text);
utter.lang = this.cfg.audio.language;
utter.rate = rate;
utter.pitch = pitch;
utter.onstart = () => {
if (!this.isSpeaking) return;
document.querySelectorAll('.story-para').forEach(el => el.classList.remove('reading'));
const activeEl = document.getElementById(para-${idx});
if (activeEl) {
activeEl.classList.add('reading');
activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
};
// เปลี่ยนบทเฉพาะเมื่อ "ย่อหน้าสุดท้าย" อ่านจบลงจริงๆ เท่านั้น
if (idx === paragraphs.length - 1) {
utter.onend = () => {
if (!this.isSpeaking) return;
document.querySelectorAll('.story-para').forEach(el => el.classList.remove('reading'));
if (this.autoNext) {
this.speechTimer = setTimeout(() => {
if (this.isSpeaking && !window.speechSynthesis.speaking) {
this.nextChapter();
}
}, this.cfg.audio.nextChapterDelayMs);
} else {
this.stopSpeech();
}
};
}
this.speechUtterances.push(utter);
});
this.speechTimer = setTimeout(() => {
if (!this.isSpeaking) return;
this.speechUtterances.forEach(u => window.speechSynthesis.speak(u));
}, 150);
}
stopSpeech() {
this.isSpeaking = false;
clearTimeout(this.speechTimer);
this.speechUtterances = new Array();
if ('speechSynthesis' in window) window.speechSynthesis.cancel();
document.querySelectorAll('.story-para').forEach(el => el.classList.remove('reading'));
const btn = document.getElementById('btnSpeak');
if (btn) {
btn.classList.remove('active');
btn.textContent = '🔊 ฟังเสียงเล่า';
}
  }
  toggleAmbient() {
const btn = document.getElementById('btnAmbient');
if (!this.isAmbientOn) {
if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
const bufferSize = 2 * this.audioCtx.sampleRate;
const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
const output = noiseBuffer.getChannelData(0);
let lastOut = 0.0;
for (let i = 0; i < bufferSize; i++) {
const w = Math.random() * 2 - 1;
output[i] = (lastOut + (0.02 * w)) / 1.02;
lastOut = output[i];
output[i] *= this.cfg.audio.rainVolume;
}
this.ambientNode = this.audioCtx.createBufferSource();
this.ambientNode.buffer = noiseBuffer;
this.ambientNode.loop = true;
this.ambientNode.connect(this.audioCtx.destination);
this.ambientNode.start(0);
this.isAmbientOn = true;
if (btn) {
btn.classList.add('active');
btn.textContent = '🌧️ ซาวด์: เปิด';
}
} else {
if (this.ambientNode) this.ambientNode.stop();
this.isAmbientOn = false;
if (btn) {
btn.classList.remove('active');
btn.textContent = '🌧️ ซาวด์ฝน';
}
}
}
toggleAutoNext() {
this.autoNext = !this.autoNext;
const btn = document.getElementById('btnAutoNext');
if (btn) {
btn.classList.toggle('active', this.autoNext);
btn.textContent = this.autoNext ? '🔁 Auto: เปิด' : '🔁 Auto: ปิด';
}
}
setSleepTimer(minutes) {
clearTimeout(this.sleepTimerId);
document.querySelectorAll('.timer-btn').forEach(b => b.classList.remove('active'));
const activeBtn = document.getElementById(timer-${minutes});
if (activeBtn) activeBtn.classList.add('active');
const statusEl = document.getElementById('timerStatus');
if (minutes === 0) {
if (statusEl) statusEl.textContent = '';
return;
}
if (statusEl) statusEl.textContent = (${minutes}น.);
this.sleepTimerId = setTimeout(() => {
this.stopSpeech();
if (this.isAmbientOn) this.toggleAmbient();
if (statusEl) statusEl.textContent = '💤 ปิดแล้ว';
}, minutes * 60 * 1000);
}
}
window.PlayerUI = new PlayerUIClass();
window.addEventListener('DOMContentLoaded', () => window.PlayerUI.init());

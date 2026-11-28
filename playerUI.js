const PlayerUI = {
  isPlayingTTS: false,
  isAmbientOn: false,
  isAutoPlay: false,
  autoTimer: null,
  audioCtx: null,
  ambientNode: null,

  init() {
    this.renderGenreGrid();
    this.setMode('streaming');
  },

  renderGenreGrid() {
    const grid = document.getElementById('genre-grid');
    grid.innerHTML = '';
    StoryBlueprint.genres.forEach(g => {
      const card = document.createElement('div');
      card.className = 'genre-card';
      card.innerHTML = `
        <div class="genre-icon">${g.icon}</div>
        <div class="genre-name">${g.name}</div>
        <div class="genre-sub">${g.sub}</div>
      `;
      card.onclick = () => this.startGenre(g.id, g.color);
      grid.appendChild(card);
    });
  },

  applyThemeColor(color) {
    document.documentElement.style.setProperty('--accent', color);
  },

  startFlagship() {
    this.applyThemeColor('#e63946');
    WorldState.resetStory('horror', true);
    AnalyticsEngine.trackStart('horror');
    this.openPlayer();
  },

  startGenre(genreId, color) {
    this.applyThemeColor(color);
    WorldState.resetStory(genreId, false);
    AnalyticsEngine.trackStart(genreId);
    this.openPlayer();
  },

  openPlayer() {
    document.getElementById('lobby-view').classList.add('hidden');
    document.getElementById('player-view').classList.add('active');
    this.renderEpisode();
  },

  showLobby() {
    this.stopTTS();
    this.stopAutoTimer();
    document.getElementById('player-view').classList.remove('active');
    document.getElementById('lobby-view').classList.remove('hidden');
  },

  setMode(mode) {
    WorldState.mode = mode;
    AnalyticsEngine.trackMode(mode);
    document.getElementById('btn-mode-stream').classList.toggle('active', mode === 'streaming');
    document.getElementById('btn-mode-detective').classList.toggle('active', mode === 'detective');

    const isDet = mode === 'detective';
    document.getElementById('detective-panel').classList.toggle('open', isDet);
    document.getElementById('debate-box').classList.toggle('open', isDet);
  },

  renderEpisode() {
    const ep = WorldState.storyData.episodes[WorldState.episode - 1];
    document.getElementById('ep-indicator').innerText = `บทที่ ${ep.number} / 6 (${ep.time})`;
    document.getElementById('progress-fill').style.width = `${(ep.number / 6) * 100}%`;
    document.getElementById('arc-badge').innerText = ep.arcLabel;
    document.getElementById('story-title-main').innerText = ep.title;

    // Auto handover if character departed
    if (!CastManager.isCharacterAvailable(WorldState.activePOV, ep.number)) {
      WorldState.activePOV = 'narrator';
    }

    // Render Paragraphs
    const pContainer = document.getElementById('story-paragraphs');
    pContainer.innerHTML = '';
    const paragraphs = ep.views[WorldState.activePOV] || ep.views.narrator;
    paragraphs.forEach((text, idx) => {
      const p = document.createElement('div');
      p.className = 'paragraph';
      p.id = `para-${idx}`;
      p.innerHTML = this.highlightCharacters(text);
      pContainer.appendChild(p);
    });

    // Render Timeline Bar
    this.renderTimeline();

    // Render Cast Status & POV Strip
    document.getElementById('cast-status-box').innerText = CastManager.getStatusSummary(ep.number);
    this.renderPOVStrip(ep.number);

    // Render Debate Theories
    this.renderDebateBox(ep);

    // Next button label
    const btnNext = document.getElementById('btn-next');
    btnNext.innerText = ep.number < 6 ? 'ฟังบทถัดไป ➔' : 'สรุปผลการสืบสวน & จบเรื่อง ✓';

    document.getElementById('reader-box').scrollTop = 0;

    if (this.isPlayingTTS) {
      this.playTTS();
    } else if (this.isAutoPlay) {
      this.scheduleAutoNext();
    }
  },

  highlightCharacters(text) {
    return text
      .replace(/คุณเอก/g, '<span class="char-highlight">คุณเอก</span>')
      .replace(/ลุงมั่น/g, '<span class="char-highlight">ลุงมั่น</span>')
      .replace(/หมวดก้อง/g, '<span class="char-highlight">หมวดก้อง</span>');
  },

  renderTimeline() {
    const bar = document.getElementById('timeline-bar');
    bar.innerHTML = '<div class="timeline-line"></div>';
    for (let i = 1; i <= 6; i++) {
      const node = document.createElement('div');
      node.className = 'tl-node';
      if (i < WorldState.episode) node.classList.add('done');
      if (i === WorldState.episode) node.classList.add('current');
      node.innerText = i;
      node.onclick = () => {
        this.stopTTS();
        WorldState.episode = i;
        this.renderEpisode();
      };
      bar.appendChild(node);
    }
  },

  renderPOVStrip(epNum) {
    const strip = document.getElementById('pov-strip');
    strip.innerHTML = '';
    CastManager.castList.forEach(c => {
      const available = CastManager.isCharacterAvailable(c.id, epNum);
      const chip = document.createElement('button');
      chip.className = 'pov-chip';
      if (WorldState.activePOV === c.id) chip.classList.add('active');
      if (!available) chip.classList.add('departed');
      chip.innerText = available ? c.name : `${c.name} (จากไป)`;
      chip.onclick = () => {
        if (!available) return;
        this.stopTTS();
        WorldState.recordPOVVisit(c.id);
        AnalyticsEngine.trackPOVSwitch();
        this.renderEpisode();
      };
      strip.appendChild(chip);
    });
  },

  renderDebateBox(ep) {
    const box = document.getElementById('theory-btns');
    box.innerHTML = '';
    ep.theories.forEach((th, idx) => {
      const btn = document.createElement('button');
      btn.className = 'theory-btn';
      const voteKey = `${ep.number}-${idx}`;
      if (WorldState.votedTheories[voteKey]) btn.classList.add('voted');
      btn.innerText = `🔘 ${th}`;
      btn.onclick = () => {
        WorldState.votedTheories[voteKey] = true;
        AnalyticsEngine.trackDebateAndWeight(th, ep.elements, false);
        this.renderDebateBox(ep);
      };
      box.appendChild(btn);
    });
  },

  submitDebate() {
    const input = document.getElementById('debate-input');
    const val = input.value.trim();
    if (!val) return;
    const ep = WorldState.storyData.episodes[WorldState.episode - 1];
    AnalyticsEngine.trackDebateAndWeight(val, ep.elements, true);
    input.value = '';
    alert('บันทึกข้อสันนิษฐานและเพิ่มค่าน้ำหนักให้กับระบบเรียบร้อยแล้วครับ');
  },

  nextEpisode() {
    this.stopTTS();
    this.stopAutoTimer();
    if (WorldState.episode < 6) {
      WorldState.episode += 1;
      const ep = WorldState.storyData.episodes[WorldState.episode - 1];
      AnalyticsEngine.trackEpisode(WorldState.episode, ep.elements);
      this.renderEpisode();
    } else {
      this.showSummaryModal();
    }
  },

  showSummaryModal() {
    const score = WorldState.calculateDiscoveryPercent();
    document.getElementById('modal-score').innerText = `${score}%`;
    document.getElementById('modal-text').innerText =
      `คุณไขปมปริศนา "${WorldState.storyData.mainTitle}" และสลับมุมมองตัวละครไปทั้งหมด ${WorldState.visitedPOVs.size} มุมมอง`;
    document.getElementById('summary-modal').classList.add('open');

    if (this.isAutoPlay) {
      this.autoTimer = setTimeout(() => {
        this.closeSummaryAndNext();
      }, 6000);
    }
  },

  closeSummaryAndNext() {
    this.stopAutoTimer();
    document.getElementById('summary-modal').classList.remove('open');
    const g = StoryBlueprint.genres.find(item => item.id === WorldState.genreId);
    this.startGenre(WorldState.genreId, g ? g.color : '#e63946');
  },

  copyShareText() {
    const score = WorldState.calculateDiscoveryPercent();
    const shareStr = `🎙️ ฉันเพิ่งสืบคดี "${WorldState.storyData.mainTitle}" บน BobStory จบ (ค้นพบความลับ ${score}%) คุณคิดว่าใครคือผู้อยู่เบื้องหลัง? ลองมาฟังมุมมองอื่นดู!`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareStr);
      alert('คัดลอกข้อความแชร์ทฤษฎีเรียบร้อยแล้ว นำไปวางโพสต์ในโซเชียลได้เลยครับ');
    }
  },

  // Audio & TTS Engine
  toggleTTS() {
    if (this.isPlayingTTS) {
      this.stopTTS();
    } else {
      this.isPlayingTTS = true;
      document.getElementById('btn-tts').classList.add('active');
      document.getElementById('btn-tts').innerText = '⏸️ หยุดเสียง';
      this.playTTS();
    }
  },

  playTTS() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const ep = WorldState.storyData.episodes[WorldState.episode - 1];
    const paragraphs = ep.views[WorldState.activePOV] || ep.views.narrator;
    let index = 0;

    const speakNext = () => {
      if (!this.isPlayingTTS || index >= paragraphs.length) {
        if (this.isPlayingTTS && this.isAutoPlay) {
          this.nextEpisode();
        } else {
          this.stopTTS();
        }
        return;
      }

      document.querySelectorAll('.paragraph').forEach(p => p.classList.remove('reading'));
      const activeEl = document.getElementById(`para-${index}`);
      if (activeEl) activeEl.classList.add('reading');

      const utter = new SpeechSynthesisUtterance(paragraphs[index]);
      utter.lang = 'th-TH';
      utter.rate = 0.95;
      utter.onend = () => {
        index++;
        speakNext();
      };
      utter.onerror = () => {
        index++;
        speakNext();
      };
      window.speechSynthesis.speak(utter);
    };

    speakNext();
  },

  stopTTS() {
    this.isPlayingTTS = false;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.querySelectorAll('.paragraph').forEach(p => p.classList.remove('reading'));
    const btn = document.getElementById('btn-tts');
    btn.classList.remove('active');
    btn.innerText = '🔊 อ่านเสียง';
  },

  toggleAmbient() {
    if (this.isAmbientOn) {
      if (this.audioCtx) this.audioCtx.close();
      this.isAmbientOn = false;
      document.getElementById('btn-ambient').classList.remove('active');
    } else {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
      const bufferSize = 2 * this.audioCtx.sampleRate;
      const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      const gainNode = this.audioCtx.createGain();
      gainNode.gain.value = 0.04;

      whiteNoise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);
      whiteNoise.start(0);

      this.isAmbientOn = true;
      document.getElementById('btn-ambient').classList.add('active');
    }
  },

  toggleAuto() {
    this.isAutoPlay = !this.isAutoPlay;
    const btn = document.getElementById('btn-auto');
    btn.classList.toggle('active', this.isAutoPlay);
    btn.innerText = this.isAutoPlay ? '🔄 Auto: เปิด' : '🔄 Auto: ปิด';
    if (this.isAutoPlay && !this.isPlayingTTS) {
      this.scheduleAutoNext();
    } else {
      this.stopAutoTimer();
    }
  },

  scheduleAutoNext() {
    this.stopAutoTimer();
    this.autoTimer = setTimeout(() => {
      if (this.isAutoPlay && !this.isPlayingTTS) {
        this.nextEpisode();
      }
    }, 8000);
  },

  stopAutoTimer() {
    if (this.autoTimer) clearTimeout(this.autoTimer);
  }
};

window.addEventListener('DOMContentLoaded', () => PlayerUI.init());

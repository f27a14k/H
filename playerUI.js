// โมดูลที่ 4: PlayerUI & AudioEngine (หน้าจอ กราฟไทม์ไลน์ เสียงบรรยากาศ และ Auto-Play)
const PlayerUI = {
    isTTSPlaying: false,
    isAmbientPlaying: false,
    isAutoPlay: false,
    autoTimer: null,
    audioCtx: null,
    ambientNode: null,

    init() {
        this.renderGenreLobby();
    },

    renderGenreLobby() {
        const grid = document.getElementById('genre-grid');
        grid.innerHTML = '';
        StoryBlueprint.genres.forEach(g => {
            const card = document.createElement('div');
            card.className = 'genre-card';
            card.style.setProperty('--card-accent', g.color);
            card.innerHTML = `
                <div>
                    <div class="genre-icon">${g.icon}</div>
                    <div class="genre-name">${g.name}</div>
                </div>
                <div class="genre-desc">${g.desc}</div>
            `;
            card.onclick = () => this.selectGenre(g.key);
            grid.appendChild(card);
        });
    },

    openLobby() {
        this.stopTTS();
        this.stopAutoPlay();
        document.getElementById('genre-lobby').classList.remove('hidden');
    },

    selectGenre(genreKey) {
        const genreMeta = StoryBlueprint.genres.find(g => g.key === genreKey);
        document.documentElement.style.setProperty('--accent', genreMeta.color);
        document.documentElement.style.setProperty('--accent-glow', genreMeta.glow);
        document.getElementById('current-genre-badge').innerText = `${genreMeta.icon} ${genreMeta.name.split(' ')[0]}`;
        
        WorldState.initGenre(genreKey);
        document.getElementById('genre-lobby').classList.add('hidden');
        this.renderAll();
    },

    renderAll() {
        CastManager.validateActivePOV();
        const ch = WorldState.currentChapter;
        const story = WorldState.currentStoryData;
        const chData = story.chapters[ch];

        // อัปเดตแถบความคืบหน้า
        document.getElementById('chapter-counter').innerText = `บทที่ ${ch} / 6`;
        document.getElementById('progress-fill').style.width = `${(ch / 6) * 100}%`;

        // วาดกราฟไทม์ไลน์
        this.renderTimeline();

        // วาดปุ่มสลับมุมมองตัวละคร
        this.renderPOVList();

        // แสดงเนื้อเรื่อง 4 องก์
        const stage = document.getElementById('story-stage');
        const paragraphs = chData[WorldState.activePOV] || chData.narrator;
        
        let html = `
            <div class="chapter-meta">
                <div class="chapter-title">${chData.title}</div>
                <div class="chapter-time">🕒 ${chData.time}</div>
            </div>
        `;
        paragraphs.forEach((p, idx) => {
            html += `<div class="paragraph-block" id="para-${idx}">${p}</div>`;
        });
        stage.innerHTML = html;
        stage.scrollTop = 0;

        // อัปเดตปุ่มถัดไป
        const btnNext = document.getElementById('btn-next');
        if (ch < 6) {
            btnNext.innerText = 'ฟังบทถัดไป ➔';
        } else {
            btnNext.innerText = 'จบเรื่องแล้ว • สุ่มเรื่องใหม่ในแนวนี้ ↻';
        }
    },

    renderTimeline() {
        const track = document.getElementById('timeline-track');
        track.innerHTML = '<div class="timeline-line"></div>';
        for (let i = 1; i <= 6; i++) {
            const node = document.createElement('div');
            node.className = 'time-node';
            if (i === WorldState.currentChapter) node.classList.add('active');
            else if (i <= WorldState.maxUnlockedChapter) node.classList.add('unlocked');
            else node.classList.add('locked');

            node.innerText = i;
            node.onclick = () => {
                if (WorldState.jumpToChapter(i)) {
                    this.stopTTS();
                    this.renderAll();
                }
            };
            track.appendChild(node);
        }
    },

    renderPOVList() {
        const list = document.getElementById('pov-list');
        list.innerHTML = '';
        const chars = CastManager.getCharactersForCurrentChapter();
        const activeCount = chars.filter(c => c.status === 'active').length;
        document.getElementById('cast-count-label').innerText = `ตัวละครในฉาก: ${activeCount} คน`;

        // ปุ่มผู้เล่าเรื่องหลัก (บุคคลที่ 3)
        const navChip = document.createElement('div');
        navChip.className = `pov-chip ${WorldState.activePOV === 'narrator' ? 'active' : ''}`;
        navChip.innerText = '🎙️ ผู้เล่าเรื่อง (ภาพรวม)';
        navChip.onclick = () => this.switchPOV('narrator');
        list.appendChild(navChip);

        // ปุ่มตัวละครในเหตุการณ์
        chars.forEach(c => {
            const chip = document.createElement('div');
            chip.className = `pov-chip ${WorldState.activePOV === c.id ? 'active' : ''} ${c.status === 'departed' ? 'departed' : ''}`;
            chip.innerText = c.status === 'departed' ? `${c.name} (จากไปแล้ว)` : `👤 ${c.name}`;
            if (c.status === 'active') {
                chip.onclick = () => this.switchPOV(c.id);
            }
            list.appendChild(chip);
        });

        const hint = document.getElementById('pov-hint');
        if (WorldState.activePOV === 'narrator') {
            hint.innerText = 'กำลังฟัง: ผู้เล่าเรื่องหลัก (มองเห็นทุกเหตุการณ์พร้อมกัน)';
        } else {
            const activeChar = chars.find(c => c.id === WorldState.activePOV);
            hint.innerText = `กำลังเจาะลึกมุมมองของ: ${activeChar ? activeChar.name : ''}`;
        }
    },

    switchPOV(povId) {
        this.stopTTS();
        WorldState.activePOV = povId;
        this.renderAll();
    },

    nextChapter() {
        this.stopTTS();
        if (WorldState.currentChapter < 6) {
            WorldState.advanceChapter();
            this.renderAll();
            if (this.isAutoPlay) this.playTTS();
        } else {
            WorldState.initGenre(WorldState.currentGenre);
            this.renderAll();
            if (this.isAutoPlay) this.playTTS();
        }
    },

    // ระบบเสียงอ่านทีละย่อหน้า (Chunked TTS)
    toggleTTS() {
        if (this.isTTSPlaying) {
            this.stopTTS();
        } else {
            this.playTTS();
        }
    },

    playTTS() {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        this.isTTSPlaying = true;
        const btn = document.getElementById('btn-tts');
        btn.classList.add('active');
        btn.innerText = '⏸️ หยุดเสียงอ่าน';

        const blocks = document.querySelectorAll('.paragraph-block');
        let idx = 0;

        const speakNext = () => {
            if (!this.isTTSPlaying || idx >= blocks.length) {
                this.stopTTS();
                if (this.isAutoPlay && WorldState.currentChapter < 6) {
                    this.autoTimer = setTimeout(() => this.nextChapter(), 2500);
                }
                return;
            }
            blocks.forEach(b => b.classList.remove('reading-now'));
            blocks[idx].classList.add('reading-now');
            blocks[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            const utter = new SpeechSynthesisUtterance(blocks[idx].innerText);
            utter.lang = 'th-TH';
            utter.rate = 0.95;
            utter.onend = () => {
                idx++;
                speakNext();
            };
            utter.onerror = () => {
                idx++;
                speakNext();
            };
            window.speechSynthesis.speak(utter);
        };

        speakNext();
    },

    stopTTS() {
        window.speechSynthesis.cancel();
        this.isTTSPlaying = false;
        const btn = document.getElementById('btn-tts');
        if (btn) {
            btn.classList.remove('active');
            btn.innerText = '🔊 อ่านออกเสียง';
        }
        document.querySelectorAll('.paragraph-block').forEach(b => b.classList.remove('reading-now'));
    },

    // ซาวด์บรรยากาศสร้างจากโค้ด (Web Audio Brown Noise - ดัง 100% ทุกเครื่อง)
    toggleAmbient() {
        const btn = document.getElementById('btn-ambient');
        if (this.isAmbientPlaying) {
            if (this.audioCtx) this.audioCtx.close();
            this.isAmbientPlaying = false;
            btn.classList.remove('active');
            btn.innerText = '🌧️ ซาวด์บรรยากาศ';
        } else {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioCtx = new AudioContext();
            const bufferSize = 2 * this.audioCtx.sampleRate;
            const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 0.15; // ความดังคลอเบาๆ
            }
            const whiteNoise = this.audioCtx.createBufferSource();
            whiteNoise.buffer = noiseBuffer;
            whiteNoise.loop = true;
            whiteNoise.connect(this.audioCtx.destination);
            whiteNoise.start(0);

            this.isAmbientPlaying = true;
            btn.classList.add('active');
            btn.innerText = '🌧️ ปิดซาวด์คลอ';
        }
    },

    toggleAutoPlay() {
        this.isAutoPlay = !this.isAutoPlay;
        const btn = document.getElementById('btn-auto');
        if (this.isAutoPlay) {
            btn.classList.add('on');
            btn.innerText = '🔄 Auto: เปิด';
            if (!this.isTTSPlaying) this.playTTS();
        } else {
            this.stopAutoPlay();
        }
    },

    stopAutoPlay() {
        this.isAutoPlay = false;
        clearTimeout(this.autoTimer);
        const btn = document.getElementById('btn-auto');
        if (btn) {
            btn.classList.remove('on');
            btn.innerText = '🔄 Auto: ปิด';
        }
    }
};

// เริ่มต้นทำงานเมื่อโหลดหน้าเว็บ
window.addEventListener('DOMContentLoaded', () => PlayerUI.init());

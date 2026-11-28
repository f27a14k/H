// โมดูลที่ 4: PlayerUI & AudioEngine (หน้าจอ กราฟไทม์ไลน์ และระบบเสียง)
const PlayerUI = {
    isSpeaking: false,
    isAmbientOn: false,
    isAutoPlay: false,
    autoTimer: null,
    audioCtx: null,
    ambientNode: null,

    renderAll() {
        document.getElementById('arc-name').innerText = WorldState.arcTitle;
        const pct = (WorldState.viewingChapter / WorldState.maxChapters) * 100;
        document.getElementById('progress-bar').style.width = `${pct}%`;

        this.renderTimeline();
        this.renderPOVButtons();
        this.renderStoryContent();
        this.updateNextButton();
    },

    renderTimeline() {
        const container = document.getElementById('timeline-nodes');
        container.innerHTML = '';
        StoryBlueprint.phases.forEach(p => {
            const isUnlocked = p.num <= WorldState.currentChapter;
            const isActive = p.num === WorldState.viewingChapter;
            const node = document.createElement('div');
            node.className = `t-node ${isUnlocked ? 'unlocked' : ''} ${isActive ? 'active' : ''}`;
            node.innerHTML = `<div class="t-time">${p.time}</div><div class="t-phase">บท ${p.num}: ${p.name}</div>`;
            if (isUnlocked) {
                node.onclick = () => {
                    this.stopTTS();
                    WorldState.viewingChapter = p.num;
                    this.renderAll();
                };
            }
            container.appendChild(node);
        });
    },

    renderPOVButtons() {
        const grid = document.getElementById('pov-grid');
        grid.innerHTML = '';

        // 1. ผู้เล่าเรื่องบุคคลที่ 3 (หลัก)
        const navBtn = document.createElement('button');
        navBtn.className = `pov-chip primary-narrator ${WorldState.activePOV === 'narrator' ? 'active' : ''}`;
        navBtn.innerHTML = `🎙️ ผู้เล่าเรื่อง (บุคคลที่ 3)`;
        navBtn.onclick = () => this.switchPOV('narrator');
        grid.appendChild(navBtn);

        // 2. ตัวละครในเหตุการณ์ (ทางเลือก)
        let activeCount = 0;
        WorldState.characters.forEach(c => {
            if (c.status === 'active') activeCount++;
            if (c.status === 'waiting') return;

            const btn = document.createElement('button');
            const isDeparted = c.status === 'departed';
            btn.className = `pov-chip ${WorldState.activePOV === c.id ? 'active' : ''} ${isDeparted ? 'departed' : ''}`;
            btn.innerHTML = isDeparted ? `👤 ${c.name} (จากไปแล้ว)` : `👤 ${c.name}`;
            if (!isDeparted) {
                btn.onclick = () => this.switchPOV(c.id);
            }
            grid.appendChild(btn);
        });
        document.getElementById('cast-count').innerText = `ตัวละครในฉาก: ${activeCount} คน`;
    },

    switchPOV(povId) {
        this.stopTTS();
        WorldState.activePOV = povId;
        this.renderAll();
    },

    renderStoryContent() {
        const box = document.getElementById('reader-box');
        const chData = WorldState.timelineData[WorldState.viewingChapter];
        const paragraphs = chData.contentMap[WorldState.activePOV] || chData.contentMap['narrator'];

        let html = `
            <div class="chapter-heading">บทที่ ${chData.phase.num} : ${chData.phase.name} (${chData.phase.time})</div>
            <div class="psych-badge">🧠 โครงสร้างจิตวิทยา: ${chData.phase.psych}</div>
        `;
        paragraphs.forEach((p, idx) => {
            html += `<div class="story-para" id="para-${idx}"><span class="hook-tag">${p.tag}</span>${p.text}</div>`;
        });
        box.innerHTML = html;
        box.scrollTop = 0;
    },

    updateNextButton() {
        const btn = document.getElementById('btn-next');
        if (WorldState.currentChapter >= WorldState.maxChapters && WorldState.viewingChapter === WorldState.maxChapters) {
            btn.innerText = "✨ จบเรื่องแล้ว — สร้างเรื่องใหม่ไม่ซ้ำเดิม ➔";
            btn.classList.add('new-story');
        } else if (WorldState.viewingChapter < WorldState.currentChapter) {
            btn.innerText = `กลับไปยังบทล่าสุด (บทที่ ${WorldState.currentChapter}) ➔`;
            btn.classList.remove('new-story');
        } else {
            btn.innerText = `ฟังบทที่ ${WorldState.currentChapter + 1} (4 นาที) ➔`;
            btn.classList.remove('new-story');
        }
    },

    nextChapter() {
        this.stopTTS();
        if (WorldState.viewingChapter < WorldState.currentChapter) {
            WorldState.viewingChapter = WorldState.currentChapter;
            this.renderAll();
            return;
        }
        if (WorldState.currentChapter >= WorldState.maxChapters) {
            WorldState.initNewStory();
            this.setStatus("เริ่มจักรวาลเรื่องเล่าใหม่เรียบร้อยแล้ว");
            this.renderAll();
            return;
        }
        WorldState.currentChapter += 1;
        WorldState.viewingChapter = WorldState.currentChapter;
        WorldState.generateChapterData(WorldState.currentChapter);
        this.renderAll();

        if (this.isAutoPlay) {
            this.playTTS();
        }
    },

    // ระบบอ่านออกเสียงทีละย่อหน้า (ป้องกันมือถือตัดเสียงกลางคัน)
    toggleTTS() {
        if (this.isSpeaking) {
            this.stopTTS();
        } else {
            this.playTTS();
        }
    },

    playTTS() {
        if (!('speechSynthesis' in window)) {
            this.setStatus("⚠️ เบราว์เซอร์ไม่รองรับเสียงอ่าน แนะนำเปิดซาวด์บรรยากาศแทนครับ");
            return;
        }
        window.speechSynthesis.cancel();
        const paras = document.querySelectorAll('.story-para');
        if (paras.length === 0) return;

        this.isSpeaking = true;
        const btn = document.getElementById('btn-tts');
        btn.innerText = "⏸️ หยุดอ่าน";
        btn.classList.add('active-audio');

        let index = 0;
        const speakNext = () => {
            if (!this.isSpeaking || index >= paras.length) {
                this.stopTTS();
                if (this.isAutoPlay && WorldState.currentChapter < WorldState.maxChapters) {
                    this.setStatus("⏳ กำลังขึ้นบทถัดไปอัตโนมัติใน 3 วินาที...");
                    this.autoTimer = setTimeout(() => this.nextChapter(), 3000);
                }
                return;
            }
            paras.forEach(p => p.classList.remove('speaking'));
            const currentEl = paras[index];
            currentEl.classList.add('speaking');
            currentEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            // ตัดข้อความเฉพาะเนื้อหา ไม่เอาป้าย Tag มาอ่าน
            const clone = currentEl.cloneNode(true);
            const tag = clone.querySelector('.hook-tag');
            if (tag) tag.remove();

            const utter = new SpeechSynthesisUtterance(clone.innerText);
            utter.lang = 'th-TH';
            utter.rate = 0.92;
            utter.onend = () => {
                index++;
                speakNext();
            };
            utter.onerror = () => {
                this.stopTTS();
                this.setStatus("⚠️ มือถือไม่มีเสียงไทยในระบบ แนะนำเปิดซาวด์บรรยากาศคลอการอ่านครับ");
            };
            window.speechSynthesis.speak(utter);
        };
        speakNext();
    },

    stopTTS() {
        window.speechSynthesis.cancel();
        this.isSpeaking = false;
        clearTimeout(this.autoTimer);
        document.querySelectorAll('.story-para').forEach(p => p.classList.remove('speaking'));
        const btn = document.getElementById('btn-tts');
        btn.innerText = "🔊 อ่านบทนี้";
        btn.classList.remove('active-audio');
    },

    // ระบบสร้างซาวด์บรรยากาศจากโค้ด (ดังชัวร์ 100% บนมือถือ)
    toggleAmbient() {
        const btn = document.getElementById('btn-ambient');
        if (this.isAmbientOn) {
            if (this.audioCtx) this.audioCtx.close();
            this.isAmbientOn = false;
            btn.innerText = "🌧️ ซาวด์บรรยากาศ";
            btn.classList.remove('active-audio');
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
                output[i] *= 0.15; // ความดังกำลังดีไม่กลบเสียงอ่าน
            }
            const brownNoise = this.audioCtx.createBufferSource();
            brownNoise.buffer = noiseBuffer;
            brownNoise.loop = true;

            const filter = this.audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 380;

            brownNoise.connect(filter);
            filter.connect(this.audioCtx.destination);
            brownNoise.start(0);

            this.isAmbientOn = true;
            btn.innerText = "🌧️ ซาวด์: เปิดอยู่";
            btn.classList.add('active-audio');
        }
    },

    toggleAutoPlay() {
        this.isAutoPlay = !this.isAutoPlay;
        const btn = document.getElementById('btn-autoplay');
        if (this.isAutoPlay) {
            btn.innerText = "🔄 Auto: เปิด";
            btn.classList.add('active-auto');
            this.setStatus("เปิดโหมดเล่าต่อเนื่องอัตโนมัติแล้ว");
            if (!this.isSpeaking) this.playTTS();
        } else {
            btn.innerText = "🔄 Auto: ปิด";
            btn.classList.remove('active-auto');
            clearTimeout(this.autoTimer);
            this.setStatus("ปิดโหมด Auto-Play แล้ว");
        }
    },

    setStatus(msg) {
        document.getElementById('status-text').innerText = msg;
    }
};

const PlayerUI = {
    isSpeaking: false,
    isAmbientOn: false,
    audioCtx: null,
    ambientNode: null,
    sleepTimeout: null,
    currentParaIndex: 0,

    init() {
        this.renderGenreLobby();
        this.applyTheme('horror');
        WorldState.initStory('horror', false);
        this.renderAll();
    },

    renderGenreLobby() {
        const grid = document.getElementById('genre-grid');
        grid.innerHTML = '';
        Object.keys(StoryBlueprint.genres).forEach(key => {
            const g = StoryBlueprint.genres[key];
            const card = document.createElement('div');
            card.className = 'genre-card';
            card.innerHTML = `
                <div class="g-icon">${g.icon}</div>
                <div class="g-name" style="color:${g.color}">${g.name}</div>
                <div class="g-sub">${g.sub}</div>
            `;
            card.onclick = () => this.selectGenre(key, false);
            grid.appendChild(card);
        });
    },

    openLobby() {
        this.stopTTS();
        this.stopAutoPlay();
        document.getElementById('genre-lobby').classList.remove('hidden');
    },

    startFlagship() {
        this.selectGenre('horror', true);
    },

    selectGenre(genreKey, flagship) {
        this.stopTTS();
        this.stopAutoPlay();
        this.applyTheme(genreKey);
        WorldState.initStory(genreKey, flagship);
        document.getElementById('genre-lobby').classList.add('hidden');
        document.getElementById('summary-modal').classList.add('hidden');
        this.renderAll();
    },

    startNewStorySameGenre() {
        this.selectGenre(WorldState.genre, false);
    },

    applyTheme(genreKey) {
        const g = StoryBlueprint.genres[genreKey] || StoryBlueprint.genres.horror;
        document.documentElement.style.setProperty('--theme-color', g.color);
        document.documentElement.style.setProperty('--theme-glow', g.glow);
    },

    renderAll() {
        const ep = WorldState.currentEpisode;
        WorldState.activePOV = CastManager.validateActivePOV(WorldState.activePOV, ep);
        WorldState.recordView(WorldState.activePOV, ep);

        // Header & Progress
        document.getElementById('ep-badge').innerText = `บทที่ ${ep} / 6`;
        document.getElementById('progress-fill').style.width = `${(ep / 6) * 100}%`;
        document.getElementById('time-display').innerText = StoryBlueprint.timelineTimes[ep - 1];
        document.getElementById('story-title').innerText = WorldState.storySeed.title;
        document.getElementById('arc-stage').innerText = StoryBlueprint.arcStages[ep - 1];

        // Timeline Nodes
        const nodesContainer = document.getElementById('timeline-nodes');
        nodesContainer.innerHTML = '';
        for (let i = 1; i <= 6; i++) {
            const node = document.createElement('div');
            node.className = 't-node';
            if (i <= WorldState.maxUnlockedEpisode) node.classList.add('unlocked');
            if (i === ep) node.classList.add('active');
            node.innerText = `บท ${i}`;
            node.onclick = () => {
                if (i <= WorldState.maxUnlockedEpisode) {
                    this.stopTTS();
                    WorldState.currentEpisode = i;
                    this.renderAll();
                }
            };
            nodesContainer.appendChild(node);
        }

        // Cast Switcher Bar
        const castBar = document.getElementById('cast-bar');
        castBar.innerHTML = '';
        CastManager.characters.forEach(char => {
            const available = CastManager.isAvailable(char.id, ep);
            const btn = document.createElement('button');
            btn.className = 'cast-btn';
            if (WorldState.activePOV === char.id) btn.classList.add('active');
            if (!available) btn.classList.add('departed');
            btn.innerText = char.name + CastManager.getStatusLabel(char.id, ep);
            btn.onclick = () => {
                if (available) {
                    this.stopTTS();
                    WorldState.activePOV = char.id;
                    this.renderAll();
                }
            };
            castBar.appendChild(btn);
        });

        // Story Paragraphs
        const reader = document.getElementById('story-reader');
        reader.innerHTML = '';
        const paragraphs = StoryBlueprint.getEpisodeContent(ep, WorldState.activePOV, WorldState.storySeed, WorldState.genre);
        paragraphs.forEach((text, idx) => {
            const p = document.createElement('div');
            p.className = 'story-para';
            p.id = `para-${idx}`;
            p.innerHTML = this.highlightCharacters(text);
            reader.appendChild(p);
        });
        reader.scrollTop = 0;

        // Next Button Label
        const nextBtn = document.getElementById('btn-next');
        nextBtn.innerText = ep < 6 ? 'ฟังบทถัดไป (4 นาที) ➔' : '🏁 สรุปผลการสืบสวน';
    },

    highlightCharacters(text) {
        return text
            .replace(/คุณเอก/g, '<span class="char-mention">คุณเอก</span>')
            .replace(/ลุงมั่น/g, '<span class="char-mention">ลุงมั่น</span>')
            .replace(/หมวดก้อง/g, '<span class="char-mention">หมวดก้อง</span>');
    },

    nextEpisode() {
        this.stopTTS();
        if (WorldState.currentEpisode < 6) {
            WorldState.currentEpisode += 1;
            if (WorldState.currentEpisode > WorldState.maxUnlockedEpisode) {
                WorldState.maxUnlockedEpisode = WorldState.currentEpisode;
            }
            this.renderAll();
            if (WorldState.autoPlay) {
                this.startAutoCycle();
            }
        } else {
            this.showSummary();
        }
    },

    showSummary() {
        this.stopTTS();
        const rate = WorldState.getDiscoveryPercentage();
        const seed = WorldState.storySeed;
        document.getElementById('discovery-rate').innerText = `ค้นพบความลับ ${rate}%`;
        document.getElementById('summary-detail').innerText = `คุณได้ไขปริศนา "${seed.title}" ครบทั้ง 6 บทเรียบร้อยแล้ว`;
        
        const shareStr = `🎙️ ฉันเพิ่งไขคดี "${seed.title}" บน BobStory Studio สำเร็จ (ค้นพบความลับ ${rate}%) ปริศนาอยู่ที่ "${seed.object}" ใครกล้าลองมาสืบต่อในมุมมองอื่นบ้าง! #BobStory`;
        document.getElementById('share-text').innerText = shareStr;
        document.getElementById('summary-modal').classList.remove('hidden');

        if (WorldState.autoPlay) {
            setTimeout(() => {
                if (WorldState.autoPlay) {
                    this.startNewStorySameGenre();
                    this.startAutoCycle();
                }
            }, 6000);
        }
    },

    copyShareText() {
        const text = document.getElementById('share-text').innerText;
        navigator.clipboard.writeText(text).then(() => {
            alert('คัดลอกข้อความแชร์ทฤษฎีเรียบร้อยแล้ว นำไปวางโพสต์ในโซเชียลได้เลยครับ!');
        }).catch(() => {
            alert('กรุณากดค้างที่ข้อความด้านบนเพื่อคัดลอกครับ');
        });
    },

    // Auto-Play & Auto-Next Queue
    toggleAutoPlay() {
        WorldState.autoPlay = !WorldState.autoPlay;
        const btn = document.getElementById('btn-auto');
        if (WorldState.autoPlay) {
            btn.classList.add('active');
            btn.innerText = '🔄 Auto: เปิด';
            this.startAutoCycle();
        } else {
            this.stopAutoPlay();
        }
    },

    stopAutoPlay() {
        WorldState.autoPlay = false;
        clearTimeout(WorldState.autoTimer);
        const btn = document.getElementById('btn-auto');
        btn.classList.remove('active');
        btn.innerText = '🔄 Auto: ปิด';
    },

    startAutoCycle() {
        clearTimeout(WorldState.autoTimer);
        this.playTTS(() => {
            if (WorldState.autoPlay) {
                WorldState.autoTimer = setTimeout(() => {
                    this.nextEpisode();
                }, 2000);
            }
        });
    },

    // Chunked Text-to-Speech (Latest Episode Only)
    toggleTTS() {
        if (this.isSpeaking) {
            this.stopTTS();
        } else {
            this.playTTS();
        }
    },

    playTTS(onCompleteCallback = null) {
        if (!('speechSynthesis' in window)) {
            alert('เบราว์เซอร์ไม่รองรับเสียงอ่าน กรุณากดเปิดปุ่ม "ซาวด์บรรยากาศ" คลอการอ่านแทนครับ');
            if (onCompleteCallback) {
                WorldState.autoTimer = setTimeout(onCompleteCallback, 8000);
            }
            return;
        }

        window.speechSynthesis.cancel();
        const paragraphs = StoryBlueprint.getEpisodeContent(
            WorldState.currentEpisode,
            WorldState.activePOV,
            WorldState.storySeed,
            WorldState.genre
        );

        this.isSpeaking = true;
        this.currentParaIndex = 0;
        const btn = document.getElementById('btn-tts');
        btn.classList.add('on');
        btn.innerText = '⏸️ หยุดอ่าน';

        const speakNextPara = () => {
            if (!this.isSpeaking || this.currentParaIndex >= paragraphs.length) {
                this.stopTTS();
                if (onCompleteCallback) onCompleteCallback();
                return;
            }

            document.querySelectorAll('.story-para').forEach(el => el.classList.remove('speaking'));
            const currentEl = document.getElementById(`para-${this.currentParaIndex}`);
            if (currentEl) {
                currentEl.classList.add('speaking');
                currentEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }

            const utterance = new SpeechSynthesisUtterance(paragraphs[this.currentParaIndex]);
            utterance.lang = 'th-TH';
            utterance.rate = 0.95;

            utterance.onend = () => {
                this.currentParaIndex++;
                speakNextPara();
            };

            utterance.onerror = () => {
                this.stopTTS();
                if (onCompleteCallback) {
                    WorldState.autoTimer = setTimeout(onCompleteCallback, 6000);
                }
            };

            window.speechSynthesis.speak(utterance);
        };

        speakNextPara();
    },

    stopTTS() {
        this.isSpeaking = false;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        document.querySelectorAll('.story-para').forEach(el => el.classList.remove('speaking'));
        const btn = document.getElementById('btn-tts');
        btn.classList.remove('on');
        btn.innerText = '🔊 อ่านออกเสียง';
    },

    // Web Audio API Ambient Soundscape (Works 100% on all phones)
    toggleAmbient() {
        const btn = document.getElementById('btn-ambient');
        if (this.isAmbientOn) {
            if (this.ambientNode) {
                this.ambientNode.stop();
                this.ambientNode.disconnect();
            }
            this.isAmbientOn = false;
            btn.classList.remove('on');
            btn.innerText = '🌧️ ซาวด์บรรยากาศ';
        } else {
            try {
                if (!this.audioCtx) {
                    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (this.audioCtx.state === 'suspended') {
                    this.audioCtx.resume();
                }
                const bufferSize = 2 * this.audioCtx.sampleRate;
                const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
                const output = noiseBuffer.getChannelData(0);
                let lastOut = 0.0;
                for (let i = 0; i < bufferSize; i++) {
                    const white = Math.random() * 2 - 1;
                    output[i] = (lastOut + (0.02 * white)) / 1.02;
                    lastOut = output[i];
                    output[i] *= 0.15; // Soft rain/wind ambient level
                }
                const whiteNoise = this.audioCtx.createBufferSource();
                whiteNoise.buffer = noiseBuffer;
                whiteNoise.loop = true;

                const filter = this.audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 380;

                whiteNoise.connect(filter);
                filter.connect(this.audioCtx.destination);
                whiteNoise.start(0);

                this.ambientNode = whiteNoise;
                this.isAmbientOn = true;
                btn.classList.add('on');
                btn.innerText = '🌧️ ซาวด์: เปิดอยู่';
            } catch (e) {
                alert('ไม่สามารถเปิดระบบซาวด์บรรยากาศได้');
            }
        }
    },

    setSleepTimer() {
        clearTimeout(this.sleepTimeout);
        const mins = parseInt(document.getElementById('sleep-timer').value);
        if (mins > 0) {
            this.sleepTimeout = setTimeout(() => {
                this.stopTTS();
                this.stopAutoPlay();
                if (this.isAmbientOn) this.toggleAmbient();
                alert('ครบเวลาตั้งปิดนอนแล้ว ระบบหยุดทำงานอัตโนมัติ ฝันดีครับ');
            }, mins * 60 * 1000);
        }
    }
};

window.addEventListener('DOMContentLoaded', () => {
    PlayerUI.init();
});

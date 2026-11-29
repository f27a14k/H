/**
 * BobStory Module: PlayerUI
 * จัดการหน้าจอ 2 โหมด (ฟังเพลิน vs เจาะลึก), กราฟไทม์ไลน์, เสียงอ่าน, ซาวด์บรรยากาศ และอัปเดตภาพ Canvas
 */
const PlayerUI = (() => {
    let uiMode = 'stream'; // 'stream' | 'detective'
    let selectedVoteIndex = null;
    let isSpeaking = false;
    let isAmbientOn = false;
    let autoNext = true;
    let audioCtx = null;
    let ambientNode = null;
    let speechTimer = null;

    function init() {
        renderGenreGrid();
        if (typeof SceneCanvas !== 'undefined') {
            SceneCanvas.init('sceneCanvas');
        }
        loadStory('horror', false);
    }

    function getActiveElements() {
        const story = WorldState.getState().story;
        if (!story) return null;
        return {
            place: story.place,
            object: story.obj,
            anomaly: story.anomaly,
            twist: story.twist
        };
    }

    function renderGenreGrid() {
        const grid = document.getElementById('genreGrid');
        if (!grid || typeof StoryBlueprint === 'undefined') return;
        const genres = StoryBlueprint.getGenres();
        grid.innerHTML = Object.keys(genres).map(key => {
            const g = genres[key];
            return `
                <div class="genre-card" onclick="PlayerUI.selectGenre('${key}')">
                    <div class="genre-icon">${g.icon}</div>
                    <div class="genre-title">${g.name}</div>
                    <div class="genre-desc">${g.desc}</div>
                </div>
            `;
        }).join('');
    }

    function openLobby() {
        stopSpeech();
        document.getElementById('genreLobby').style.display = 'block';
    }

    function selectGenre(genreKey) {
        document.getElementById('genreLobby').style.display = 'none';
        loadStory(genreKey, false);
    }

    function startFlagship() {
        document.getElementById('genreLobby').style.display = 'none';
        loadStory('horror', true);
    }

    function loadStory(genreKey, isFlagship) {
        selectedVoteIndex = null;
        const story = WorldState.initNewStory(genreKey, isFlagship);
        WorldState.setMode(uiMode);
        document.documentElement.style.setProperty('--accent', story.accent);
        document.documentElement.style.setProperty('--accent-glow', story.accent + '40');
        const feedEl = document.getElementById('debateFeed');
        if (feedEl) feedEl.textContent = '';
        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackEvent('genre_select', {
                genre: genreKey,
                elements: getActiveElements()
            });
        }
        renderCurrentState();
    }

    function setMode(mode) {
        uiMode = mode;
        WorldState.setMode(mode);
        document.getElementById('btnModeStream').classList.toggle('active', mode === 'stream');
        document.getElementById('btnModeDetective').classList.toggle('active', mode === 'detective');
        document.getElementById('detectivePanel').classList.toggle('visible', mode === 'detective');
        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackEvent('mode_switch', { mode });
        }
        renderCurrentState();
    }

    function renderCurrentState() {
        const state = WorldState.getState();
        const ch = state.story.chapters[state.chapterIndex];
        const povText = ch.povs[state.activePov] || ch.povs.narrator;

        document.getElementById('chapterBadge').textContent = `บทที่ ${state.chapterIndex + 1} / ${state.story.chapters.length}`;
        document.getElementById('timeBadge').textContent = `เวลา ${ch.time}`;
        document.getElementById('storyTitle').textContent = `${state.story.title} — ${ch.title}`;

        if (typeof SceneCanvas !== 'undefined') {
            SceneCanvas.updateScene({
                genre: state.genre,
                chapter: state.chapterIndex + 1,
                title: ch.title,
                time: ch.time,
                accent: state.story.accent
            });
        }

        const contentEl = document.getElementById('storyContent');
        contentEl.innerHTML = povText.map((p, idx) => {
            const highlighted = p.replace(/(คุณเอก|ลุงมั่น|หมวดก้อง)/g, '<span class="char-tag">$1</span>');
            const isEndingChanged = (state.chapterIndex >= 4 && uiMode === 'detective' && state.story.activeEndingBranch !== 'เส้นเรื่องมาตรฐาน');
            const extraStyle = (isEndingChanged && idx >= 2) ? ' style="border-left: 3px solid var(--accent); padding-left: 10px; background: rgba(255,255,255,0.04); border-radius: 4px;"' : '';
            return `<p class="story-para" id="para-${idx}"${extraStyle}>${highlighted}</p>`;
        }).join('');

        renderPovButtons(ch);
        renderTimeline(state);
        renderDebateBox(state);

        if (typeof SponsorEngine !== 'undefined') {
            SponsorEngine.renderSlots(state.chapterIndex + 1, state.story.chapters.length);
        }

        if (isSpeaking) {
            playSpeechChunks(povText);
        }
    }

    function renderPovButtons(ch) {
        const povBar = document.getElementById('povBar');
        const state = WorldState.getState();
        const activeChars = CastManager.getActiveCast(state.chapterIndex);

        let html = `<button class="pov-btn ${state.activePov === 'narrator' ? 'active' : ''}" onclick="PlayerUI.switchPov('narrator')">🎙️ ผู้เล่าหลัก (บุคคลที่ 3)</button>`;
        activeChars.forEach(c => {
            if (ch.povs[c.id]) {
                html += `<button class="pov-btn ${state.activePov === c.id ? 'active' : ''}" onclick="PlayerUI.switchPov('${c.id}')">${c.icon} ${c.name}</button>`;
            }
        });
        povBar.innerHTML = html;
    }

    function switchPov(povId) {
        WorldState.setPov(povId);
        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackEvent('pov_switch', { pov: povId });
        }
        renderCurrentState();
    }

    function renderTimeline(state) {
        const track = document.getElementById('timelineTrack');
        if (!track) return;
        track.innerHTML = state.story.chapters.map((c, idx) => {
            const cls = idx === state.chapterIndex ? 'active' : (idx < state.chapterIndex ? 'visited' : '');
            return `<div class="t-node ${cls}" onclick="PlayerUI.jumpToChapter(${idx})" title="${c.time}">${idx + 1}</div>`;
        }).join('');

        const badge = document.getElementById('castStatusBadge');
        if (badge) {
            badge.textContent = CastManager.getCastSummary(state.chapterIndex);
        }
    }

    function jumpToChapter(idx) {
        WorldState.setChapter(idx);
        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackEvent('timeline_jump', {
                chapter: idx + 1,
                elements: getActiveElements()
            });
        }
        renderCurrentState();
    }

    function renderDebateBox(state) {
        const optEl = document.getElementById('debateOptions');
        if (!optEl) return;
        const options = state.story.debateOptions || ['ลุงมั่นซ่อนความลับไว้', 'เป็นอาถรรพ์เหนือธรรมชาติ', 'คุณเอกคือคนจุดชนวนเรื่อง'];
        optEl.innerHTML = options.map((opt, idx) => {
            const votedCls = (selectedVoteIndex === idx) ? ' voted' : '';
            return `<button class="vote-chip${votedCls}" onclick="PlayerUI.voteTheory(this, ${idx})">🗳️ ${opt}</button>`;
        }).join('');
    }

    function voteTheory(btn, optionIndex) {
        const state = WorldState.getState();
        const options = state.story.debateOptions || [];
        const theory = options[optionIndex] || '';

        selectedVoteIndex = optionIndex;
        WorldState.setMode(uiMode);
        WorldState.recordVote(theory, optionIndex);

        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackVote(theory, state.genre, getActiveElements());
        }

        const feedEl = document.getElementById('debateFeed');
        if (feedEl) {
            if (uiMode === 'detective') {
                feedEl.textContent = `🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบ "${state.story.activeEndingBranch}" เรียบร้อยแล้ว! (บทที่ 5-6 อัปเดตแล้ว)`;
            } else {
                feedEl.textContent = `✓ บันทึกผลโหวต "${theory}" เข้าสู่ระบบคำนวณน้ำหนัก AI แล้ว`;
            }
        }

        renderCurrentState();
    }

    function submitDebate() {
        const input = document.getElementById('debateInput');
        const val = input.value.trim();
        if (!val) return;

        const state = WorldState.getState();
        selectedVoteIndex = 'custom';
        WorldState.setMode(uiMode);
        WorldState.recordVote(val, 'custom', val);

        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackComment(val, state.genre, getActiveElements());
        }

        const feedEl = document.getElementById('debateFeed');
        if (feedEl) {
            if (uiMode === 'detective') {
                feedEl.textContent = `🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบลับจากข้อสันนิษฐาน "${val}" แล้ว! (บทที่ 5-6 อัปเดตแล้ว)`;
            } else {
                feedEl.textContent = `💬 ความเห็นล่าสุด: "${val}" (ส่งเข้าห้องวิจัยแล้ว)`;
            }
        }

        input.value = '';
        renderCurrentState();
    }

    function nextChapter() {
        const state = WorldState.getState();
        if (state.chapterIndex + 1 < state.story.chapters.length) {
            WorldState.setChapter(state.chapterIndex + 1);
            if (typeof AnalyticsEngine !== 'undefined') {
                AnalyticsEngine.trackEvent('chapter_complete', {
                    chapter: state.chapterIndex + 2,
                    elements: getActiveElements()
                });
            }
            renderCurrentState();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            showSummaryModal();
        }
    }

    function showSummaryModal() {
        stopSpeech();
        const stats = WorldState.getDiscoveryStats();
        const branchNote = (uiMode === 'detective' && stats.endingBranch !== 'เส้นเรื่องมาตรฐาน')
            ? ` (ปลดล็อกฉากจบ: ${stats.endingBranch})`
            : '';
        document.getElementById('summaryText').textContent =
            `คุณไขความลับและสำรวจมุมมองตัวละครไปได้ ${stats.percentage}% ของเหตุการณ์ทั้งหมด${branchNote} ข้อมูลการฟังถูกส่งไปปรับค่าน้ำหนักเรื่องเล่าในอนาคตเรียบร้อยแล้ว`;
        document.getElementById('summaryModal').style.display = 'flex';
    }

    function copyShareCard() {
        const state = WorldState.getState();
        const stats = WorldState.getDiscoveryStats();
        const shareMsg = `🕵️ ฉันเพิ่งสืบคดี "${state.story.title}" บน BobStory จบ 6 บท (ไขความลับได้ ${stats.percentage}% | ${stats.endingBranch}) ลองเข้ามาเทียบมุมมองตัวละครดูสิ!`;
        navigator.clipboard.writeText(shareMsg);
        alert('คัดลอกข้อความสรุปทฤษฎีเรียบร้อย! นำไปวางแชร์ในโซเชียลได้เลย');
    }

    function startNewStoryFromModal() {
        document.getElementById('summaryModal').style.display = 'none';
        const state = WorldState.getState();
        loadStory(state.genre, false);
    }

    function toggleSpeech() {
        if (isSpeaking) {
            stopSpeech();
        } else {
            isSpeaking = true;
            document.getElementById('btnSpeak').classList.add('active');
            document.getElementById('btnSpeak').textContent = '⏸️ หยุดเสียง';
            const state = WorldState.getState();
            const ch = state.story.chapters[state.chapterIndex];
            const povText = ch.povs[state.activePov] || ch.povs.narrator;
            playSpeechChunks(povText);
        }
    }

    function playSpeechChunks(paragraphs) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        let idx = 0;

        function speakNext() {
            if (!isSpeaking || idx >= paragraphs.length) {
                if (isSpeaking && autoNext) {
                    speechTimer = setTimeout(() => nextChapter(), 1500);
                }
                return;
            }
            document.querySelectorAll('.story-para').forEach(el => el.classList.remove('reading'));
            const activeEl = document.getElementById(`para-${idx}`);
            if (activeEl) activeEl.classList.add('reading');

            const utter = new SpeechSynthesisUtterance(paragraphs[idx]);
            utter.lang = 'th-TH';
            utter.rate = 0.96;
            utter.onend = () => {
                idx++;
                speakNext();
            };
            utter.onerror = () => {
                idx++;
                speakNext();
            };
            window.speechSynthesis.speak(utter);
        }
        speakNext();
    }

    function stopSpeech() {
        isSpeaking = false;
        clearTimeout(speechTimer);
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        const btn = document.getElementById('btnSpeak');
        if (btn) {
            btn.classList.remove('active');
            btn.textContent = '🔊 ฟังเสียงเล่า';
        }
    }

    function toggleAmbient() {
        const btn = document.getElementById('btnAmbient');
        if (!isAmbientOn) {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const bufferSize = 2 * audioCtx.sampleRate;
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 0.12;
            }
            ambientNode = audioCtx.createBufferSource();
            ambientNode.buffer = noiseBuffer;
            ambientNode.loop = true;
            ambientNode.connect(audioCtx.destination);
            ambientNode.start(0);
            isAmbientOn = true;
            btn.classList.add('active');
            btn.textContent = '🌧️ ซาวด์: เปิด';
        } else {
            if (ambientNode) ambientNode.stop();
            isAmbientOn = false;
            btn.classList.remove('active');
            btn.textContent = '🌧️ ซาวด์ฝน';
        }
    }

    function toggleAutoNext() {
        autoNext = !autoNext;
        const btn = document.getElementById('btnAutoNext');
        btn.classList.toggle('active', autoNext);
        btn.textContent = autoNext ? '🔁 Auto: เปิด' : '🔁 Auto: ปิด';
    }

    window.addEventListener('DOMContentLoaded', init);

    return {
        openLobby, selectGenre, startFlagship, setMode,
        switchPov, jumpToChapter, voteTheory, submitDebate,
        nextChapter, copyShareCard, startNewStoryFromModal,
        toggleSpeech, toggleAmbient, toggleAutoNext
    };
})();

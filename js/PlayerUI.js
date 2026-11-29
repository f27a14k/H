const PlayerUI = (() => {
    let uiMode = 'stream';
    let selectedVoteIndex = null;
    let isSpeaking = false;
    let isAmbientOn = false;
    let autoNext = true;
    let audioCtx = null;
    let ambientNode = null;
    let speechTimer = null;
    let sleepTimerId = null;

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
        const lobby = document.getElementById('genreLobby');
        if (lobby) lobby.style.display = 'flex';
    }

    function selectGenre(genreKey) {
        const lobby = document.getElementById('genreLobby');
        if (lobby) lobby.style.display = 'none';
        loadStory(genreKey, false);
    }

    function startFlagship() {
        const lobby = document.getElementById('genreLobby');
        if (lobby) lobby.style.display = 'none';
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
        const btnStream = document.getElementById('btnModeStream');
        const btnDet = document.getElementById('btnModeDetective');
        const panel = document.getElementById('detectivePanel');
        if (btnStream) btnStream.classList.toggle('active', mode === 'stream');
        if (btnDet) btnDet.classList.toggle('active', mode === 'detective');
        if (panel) panel.classList.toggle('visible', mode === 'detective');
        if (typeof AnalyticsEngine !== 'undefined') {
            AnalyticsEngine.trackEvent('mode_switch', { mode });
        }
        renderCurrentState();
    }

    function renderCurrentState() {
        const state = WorldState.getState();
        const ch = state.story.chapters[state.chapterIndex];
        const povText = ch.povs[state.activePov] || ch.povs.narrator;

        const chBadge = document.getElementById('chapterBadge');
        const tBadge = document.getElementById('timeBadge');
        const locBadge = document.getElementById('locationBadge');
        const titleEl = document.getElementById('storyTitle');

        if (chBadge) chBadge.textContent = `บทที่ ${state.chapterIndex + 1} / ${state.story.chapters.length}`;
        if (tBadge) tBadge.textContent = `เวลา ${ch.time}`;
        if (locBadge) locBadge.textContent = `📍 ${ch.location || state.story.place}`;
        if (titleEl) titleEl.textContent = `${state.story.title} — ${ch.title}`;

        if (typeof SceneCanvas !== 'undefined') {
            SceneCanvas.updateScene({
                genre: state.genre,
                chapter: state.chapterIndex + 1,
                title: ch.title,
                time: ch.time,
                accent: state.story.accent
            });
        }

        const charNames = CastManager.currentCast.filter(c => c.id !== 'narrator').map(c => c.name);
        const nameRegex = charNames.length > 0 ? new RegExp(`(${charNames.join('|')})`, 'g') : null;

        const contentEl = document.getElementById('storyContent');
        if (contentEl) {
            const currentChar = CastManager.getCharacterById(state.activePov);
            const povHeader = (state.activePov === 'narrator')
                ? `<div style="background:rgba(255,255,255,0.06); padding:10px 14px; border-radius:8px; border-left:4px solid #a1a1aa; font-size:0.9rem; color:#d4d4d8;">
                     🎙️ <b>มุมมองผู้เล่าหลัก (บุคคลที่ 3):</b> มองเห็นภาพรวมและเหตุการณ์ที่เกิดขึ้นกับทุกคนพร้อมกัน
                   </div>`
                : `<div style="background:var(--accent-glow); padding:10px 14px; border-radius:8px; border-left:4px solid var(--accent); font-size:0.9rem; color:#fff;">
                     ${currentChar.icon} <b>มุมมองส่วนตัวของ ${currentChar.name}</b> (${currentChar.job})<br>
                     <span style="font-size:0.82rem; color:#e4e4e7;">🎯 เป้าหมายลับ: ${currentChar.missionGoal}</span>
                   </div>`;

            const paragraphsHtml = povText.map((p, idx) => {
                const highlighted = nameRegex ? p.replace(nameRegex, '<span class="char-tag">$1</span>') : p;
                const isEndingChanged = (state.chapterIndex >= 4 && uiMode === 'detective' && state.story.activeEndingBranch !== 'เส้นเรื่องมาตรฐาน');
                const extraStyle = (isEndingChanged && idx >= 2) ? ' style="border-left: 3px solid var(--accent); padding-left: 10px; background: rgba(255,255,255,0.04); border-radius: 4px;"' : '';
                return `<p class="story-para" id="para-${idx}"${extraStyle}>${highlighted}</p>`;
            }).join('');

            contentEl.innerHTML = povHeader + paragraphsHtml;
        }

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
        if (!povBar) return;
        const state = WorldState.getState();
        const activeChars = CastManager.getActiveCast(state.chapterIndex);

        let html = `<button class="pov-btn ${state.activePov === 'narrator' ? 'active' : ''}" onclick="PlayerUI.switchPov('narrator')">🎙️ ผู้เล่าหลัก (บุคคลที่ 3)</button>`;
        activeChars.forEach(c => {
            if (ch.povs[c.id]) {
                html += `<button class="pov-btn ${state.activePov === c.id ? 'active' : ''}" onclick="PlayerUI.switchPov('${c.id}')" title="${c.role}">${c.icon} ${c.name}</button>`;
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
        const options = state.story.debateOptions || [];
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
                feedEl.textContent = `🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบ "${state.story.activeEndingBranch}" เรียบร้อยแล้ว! (บทที่ 5–6 อัปเดตแล้ว)`;
            } else {
                feedEl.textContent = `✓ บันทึกผลโหวต "${theory}" เข้าสู่ระบบคำนวณน้ำหนัก AI แล้ว`;
            }
        }
        renderCurrentState();
    }

    function submitDebate() {
        const input = document.getElementById('debateInput');
        if (!input) return;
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
                feedEl.textContent = `🔮 [โหมดเจาะลึก] ปลดล็อกฉากจบลับจากข้อสันนิษฐาน "${val}" แล้ว! (บทที่ 5–6 อัปเดตแล้ว)`;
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
        const sumText = document.getElementById('summaryText');
        const sumModal = document.getElementById('summaryModal');
        if (sumText) {
            sumText.textContent = `คุณไขความลับและสำรวจมุมมองตัวละครไปได้ ${stats.percentage}% ของเหตุการณ์ทั้งหมด${branchNote} ข้อมูลการฟังถูกส่งไปปรับค่าน้ำหนักเรื่องเล่าในอนาคตเรียบร้อยแล้ว`;
        }
        if (sumModal) sumModal.style.display = 'flex';
    }

    function copyShareCard() {
        const state = WorldState.getState();
        const stats = WorldState.getDiscoveryStats();
        const shareMsg = `🕵️ ฉันเพิ่งสืบคดี "${state.story.title}" บน BobStory จบ 6 บท (ไขความลับได้ ${stats.percentage}% | ${stats.endingBranch}) ลองเข้ามาเทียบมุมมองตัวละครดูสิ!`;
        navigator.clipboard.writeText(shareMsg);
        alert('คัดลอกข้อความสรุปทฤษฎีเรียบร้อย! นำไปวางแชร์ในโซเชียลได้เลย');
    }

    function startNewStoryFromModal() {
        const sumModal = document.getElementById('summaryModal');
        if (sumModal) sumModal.style.display = 'none';
        const state = WorldState.getState();
        loadStory(state.genre, false);
    }

    function toggleSpeech() {
        if (isSpeaking) {
            stopSpeech();
        } else {
            isSpeaking = true;
            const btn = document.getElementById('btnSpeak');
            if (btn) {
                btn.classList.add('active');
                btn.textContent = '⏸️ หยุดเสียง';
            }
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

        const state = WorldState.getState();
        const charInfo = CastManager.getCharacterById(state.activePov);
        const rate = charInfo ? charInfo.voiceRate : 0.96;
        const pitch = charInfo ? charInfo.voicePitch : 1.0;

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
            utter.rate = rate;
            utter.pitch = pitch;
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
            if (btn) {
                btn.classList.add('active');
                btn.textContent = '🌧️ ซาวด์: เปิด';
            }
        } else {
            if (ambientNode) ambientNode.stop();
            isAmbientOn = false;
            if (btn) {
                btn.classList.remove('active');
                btn.textContent = '🌧️ ซาวด์ฝน';
            }
        }
    }
    function toggleAutoNext() {
autoNext = !autoNext;
const btn = document.getElementById('btnAutoNext');
if (btn) {
btn.classList.toggle('active', autoNext);
btn.textContent = autoNext ? '🔁 Auto: เปิด' : '🔁 Auto: ปิด';
}
}
    function setSleepTimer(minutes) {
        clearTimeout(sleepTimerId);
        document.querySelectorAll('.timer-btn').forEach(b => b.classList.remove('active'));
        const activeBtn = document.getElementById(`timer-${minutes}`);
        if (activeBtn) activeBtn.classList.add('active');
        const statusEl = document.getElementById('timerStatus');
        if (minutes === 0) {
            if (statusEl) statusEl.textContent = '';
            return;
        }
        if (statusEl) statusEl.textContent = `จะปิดอัตโนมัติใน ${minutes} นาที`;
        sleepTimerId = setTimeout(() => {
            stopSpeech();
            if (isAmbientOn) toggleAmbient();
            if (statusEl) statusEl.textContent = '💤 ปิดระบบตามเวลาแล้ว';
        }, minutes * 60 * 1000);
    }

window.addEventListener('DOMContentLoaded', init);
return {
openLobby, selectGenre, startFlagship, setMode,
switchPov, jumpToChapter, voteTheory, submitDebate,
nextChapter, copyShareCard, startNewStoryFromModal,
toggleSpeech, toggleAmbient, toggleAutoNext, setSleepTimer
};
})();

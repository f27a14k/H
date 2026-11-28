// js/analytics.js - BobStory Silent Telemetry & Behavioral Tracker
const BobAnalytics = (() => {
    const STORAGE_KEY = 'bobstory_research_telemetry_v1';

    const defaultData = {
        totalSessions: 0,
        completions: 0,
        genres: {
            'สยองขวัญ': 0,
            'กฎแห่งกรรม': 0,
            'สืบสวน': 0,
            'ดราม่า': 0,
            'ไซไฟ': 0,
            'แฟนตาซี': 0
        },
        chapterViews: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
        features: {
            povSwitches: 0,
            timelineClicks: 0,
            autoPlayToggles: 0,
            audioReads: 0,
            soundscapeToggles: 0,
            shares: 0
        },
        lastUpdated: new Date().toISOString()
    };

    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(defaultData));
            const parsed = JSON.parse(raw);
            return {
                ...defaultData,
                ...parsed,
                genres: { ...defaultData.genres, ...(parsed.genres || {}) },
                chapterViews: { ...defaultData.chapterViews, ...(parsed.chapterViews || {}) },
                features: { ...defaultData.features, ...(parsed.features || {}) }
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(defaultData));
        }
    }

    function saveData(data) {
        data.lastUpdated = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function trackSessionStart() {
        const data = loadData();
        data.totalSessions += 1;
        data.chapterViews[1] += 1;
        saveData(data);
    }

    function trackGenre(label) {
        const data = loadData();
        for (const key of Object.keys(data.genres)) {
            if (label.includes(key)) {
                data.genres[key] += 1;
                break;
            }
        }
        saveData(data);
    }

    function trackChapter(epNum) {
        const num = parseInt(epNum, 10);
        if (num >= 1 && num <= 6) {
            const data = loadData();
            data.chapterViews[num] += 1;
            if (num === 6) {
                data.completions += 1;
            }
            saveData(data);
        }
    }

    function trackFeature(featureName) {
        const data = loadData();
        if (data.features[featureName] !== undefined) {
            data.features[featureName] += 1;
            saveData(data);
        }
    }

    // Automatic DOM Listener (Zero-interference with existing UI)
    function initAutoTracker() {
        if (window.location.pathname.includes('research.html')) return;
        trackSessionStart();

        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, .genre-card, .pov-btn, .timeline-node, .node');
            if (!target) return;
            const text = (target.innerText || '').trim();

            if (target.classList.contains('genre-card') || /สยองขวัญ|กฎแห่งกรรม|สืบสวน|ดราม่า|ไซไฟ|แฟนตาซี/.test(text)) {
                trackGenre(text);
            }
            if (target.classList.contains('pov-btn') || /คุณเอก|ลุงมั่น|หมวดก้อง|ผู้เล่าเรื่อง/.test(text)) {
                trackFeature('povSwitches');
            }
            if (target.classList.contains('timeline-node') || target.classList.contains('node') || /บทที่|น\./.test(text)) {
                trackFeature('timelineClicks');
                const match = text.match(/[1-6]/);
                if (match) trackChapter(match[0]);
            }
            if (/ตอนถัดไป|บทถัดไป|ถัดไป/.test(text)) {
                const badge = document.body.innerText.match(/บทที่\s*([1-6])|ตอนที่\s*([1-6])/);
                if (badge) {
                    const current = parseInt(badge[1] || badge[2], 10);
                    if (current < 6) trackChapter(current + 1);
                }
            }
            if (/Auto/i.test(text)) trackFeature('autoPlayToggles');
            if (/อ่านออกเสียง|ฟังเสียง/.test(text)) trackFeature('audioReads');
            if (/ซาวด์|บรรยากาศ/.test(text)) trackFeature('soundscapeToggles');
            if (/แชร์|คัดลอก/.test(text)) trackFeature('shares');
        });
    }

    // Seed realistic simulated data for testing the Research Dashboard
    function seedSimulationData() {
        const sim = {
            totalSessions: 120,
            completions: 46,
            genres: {
                'สยองขวัญ': 48,
                'กฎแห่งกรรม': 31,
                'สืบสวน': 22,
                'ดราม่า': 9,
                'ไซไฟ': 6,
                'แฟนตาซี': 4
            },
            chapterViews: { 1: 120, 2: 94, 3: 72, 4: 58, 5: 50, 6: 46 },
            features: {
                povSwitches: 85,
                timelineClicks: 64,
                autoPlayToggles: 52,
                audioReads: 39,
                soundscapeToggles: 78,
                shares: 19
            },
            lastUpdated: new Date().toISOString()
        };
        saveData(sim);
        return sim;
    }

    function clearData() {
        localStorage.removeItem(STORAGE_KEY);
        return loadData();
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAutoTracker);
        } else {
            initAutoTracker();
        }
    }

    return {
        loadData,
        saveData,
        trackGenre,
        trackChapter,
        trackFeature,
        seedSimulationData,
        clearData
    };
})();

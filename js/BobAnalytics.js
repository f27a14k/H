window.BobAnalytics = (function() {
    const STORAGE_KEY = 'bobstory_v10_weights_data';

    const defaultData = {
        totalSessions: 0,
        genreCounts: {
            horror: 10,
            karma: 10,
            detective: 10,
            drama: 10,
            scifi: 10,
            fantasy: 10
        },
        elementWeights: {
            places: {},
            objects: {},
            anomalies: {},
            twists: {}
        },
        characterFocus: {
            narrator: 15,
            ek: 10,
            lungman: 10,
            kong: 10
        },
        episodeFunnel: {
            1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0
        },
        modeUsage: {
            stream: 0,
            detective: 0
        },
        debates: [
            {
                id: 'init-1',
                genre: 'detective',
                theory: 'ลุงมั่นจงใจหมุนเข็มนาฬิกาย้อนหลังเพื่อสร้างพยานเท็จ',
                comment: 'สังเกตจากไทม์ไลน์ตอน 22:30 น. ลุงมั่นหายไปจากห้องโถงพอดี!',
                votes: 14,
                timestamp: '21:15 น.'
            },
            {
                id: 'init-2',
                genre: 'horror',
                theory: 'เงาในกระจกไม่ใช่ผี แต่คือวิญญาณเจ้าของบ้านที่ถูกขังไว้',
                comment: 'ตอนสลับไปฟังมุมมองคุณเอก รู้สึกขนลุกตอนเงายิ้มตอบมาก',
                votes: 22,
                timestamp: '22:05 น.'
            }
        ]
    };

    let state = loadData();

    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return Object.assign({}, defaultData, parsed);
            }
        } catch (e) {
            console.warn('Analytics load fallback:', e);
        }
        return JSON.parse(JSON.stringify(defaultData));
    }

    function saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('Analytics save error:', e);
        }
    }

    function trackSessionStart(genre, elements) {
        state.totalSessions += 1;
        if (state.genreCounts[genre] !== undefined) {
            state.genreCounts[genre] += 2;
        }
        if (elements) {
            incrementWeight('places', elements.place, 1);
            incrementWeight('objects', elements.object, 1);
            incrementWeight('anomalies', elements.anomaly, 1);
            incrementWeight('twists', elements.twist, 1);
        }
        saveData();
    }

    function trackEpisode(epNumber, currentElements) {
        if (state.episodeFunnel[epNumber] !== undefined) {
            state.episodeFunnel[epNumber] += 1;
        }
        if (epNumber >= 4 && currentElements) {
            incrementWeight('places', currentElements.place, 2);
            incrementWeight('objects', currentElements.object, 2);
            incrementWeight('twists', currentElements.twist, 3);
        }
        saveData();
    }

    function trackCharacterSwitch(charId) {
        if (state.characterFocus[charId] !== undefined) {
            state.characterFocus[charId] += 1;
            saveData();
        }
    }

    function trackModeSwitch(mode) {
        if (state.modeUsage[mode] !== undefined) {
            state.modeUsage[mode] += 1;
            saveData();
        }
    }

    function submitDebate(genre, theory, comment, activeElements) {
        const now = new Date();
        const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ' น.';
        
        state.debates.unshift({
            id: 'db-' + Date.now(),
            genre: genre || 'detective',
            theory: theory || 'ทฤษฎีสมคบคิดของตัวละครในฉาก',
            comment: comment || '',
            votes: 1,
            timestamp: timeStr
        });

        if (state.debates.length > 50) {
            state.debates.pop();
        }

        if (state.genreCounts[genre] !== undefined) {
            state.genreCounts[genre] += 5;
        }
        if (activeElements) {
            incrementWeight('places', activeElements.place, 4);
            incrementWeight('objects', activeElements.object, 4);
            incrementWeight('twists', activeElements.twist, 5);
        }
        saveData();
        return state.debates;
    }

    function upvoteDebate(debateId) {
        const item = state.debates.find(d => d.id === debateId);
        if (item) {
            item.votes += 1;
            if (state.genreCounts[item.genre] !== undefined) {
                state.genreCounts[item.genre] += 2;
            }
            saveData();
        }
        return state.debates;
    }

    function incrementWeight(category, key, amount) {
        if (!key) return;
        if (!state.elementWeights[category][key]) {
            state.elementWeights[category][key] = 10;
        }
        state.elementWeights[category][key] += amount;
    }

    function getWeight(category, key) {
        if (!key || !state.elementWeights[category]) return 10;
        return state.elementWeights[category][key] || 10;
    }

    function simulateCrowdData() {
        state.totalSessions += 150;
        state.genreCounts.detective += 65;
        state.genreCounts.horror += 52;
        state.genreCounts.karma += 38;
        state.genreCounts.drama += 24;
        state.genreCounts.scifi += 19;
        state.genreCounts.fantasy += 15;

        state.episodeFunnel[1] += 150;
        state.episodeFunnel[2] += 128;
        state.episodeFunnel[3] += 110;
        state.episodeFunnel[4] += 92;
        state.episodeFunnel[5] += 84;
        state.episodeFunnel[6] += 79;

        state.modeUsage.stream += 105;
        state.modeUsage.detective += 45;

        state.characterFocus.narrator += 90;
        state.characterFocus.kong += 42;
        state.characterFocus.lungman += 35;
        state.characterFocus.ek += 28;

        incrementWeight('places', 'คฤหาสน์ปิดตายกลางพายุฝน', 28);
        incrementWeight('places', 'บ้านไม้สักเก่าริมคลอง', 24);
        incrementWeight('objects', 'นาฬิกาพกเรือนทองที่เข็มหยุดเดิน', 30);
        incrementWeight('objects', 'กระจกโบราณคลุมผ้าแดง', 25);
        incrementWeight('twists', 'มีคนจงใจหมุนเข็มนาฬิกาย้อนหลังเพื่อสร้างหลักฐานที่อยู่เท็จ', 35);
        incrementWeight('twists', 'เจ้าของสถานที่คนก่อนถูกขังวิญญาณไว้ในวัตถุชิ้นนั้น', 29);

        saveData();
        return state;
    }

    function resetData() {
        state = JSON.parse(JSON.stringify(defaultData));
        saveData();
        return state;
    }

    function getReport() {
        return state;
    }

    return {
        trackSessionStart,
        trackEpisode,
        trackCharacterSwitch,
        trackModeSwitch,
        submitDebate,
        upvoteDebate,
        getWeight,
        simulateCrowdData,
        resetData,
        getReport
    };
})();

window.AnalyticsEngine = {
    getWeights() {
        const rep = window.BobAnalytics.getReport();
        return { elements: Object.assign({}, rep.elementWeights.places, rep.elementWeights.objects, rep.elementWeights.anomalies, rep.elementWeights.twists) };
    },
    trackEvent(type, data) {
        if (type === 'genre_select') window.BobAnalytics.trackSessionStart(data.genre, data.elements);
        if (type === 'chapter_complete' || type === 'timeline_jump') window.BobAnalytics.trackEpisode(data.chapter, data.elements);
        if (type === 'pov_switch') window.BobAnalytics.trackCharacterSwitch(data.pov === 'man' ? 'lungman' : data.pov);
        if (type === 'mode_switch') window.BobAnalytics.trackModeSwitch(data.mode);
    },
    trackVote(theory, genre, elements) {
        window.BobAnalytics.submitDebate(genre, theory, '', elements);
    },
    trackComment(comment, genre, elements) {
        window.BobAnalytics.submitDebate(genre, 'ความเห็นจากผู้ฟัง', comment, elements);
    }
};

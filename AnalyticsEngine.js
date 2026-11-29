class AnalyticsManager {
  constructor() {
    this.cfg = window.AppConfig.analytics;
    this.defaultData = {
      totalSessions: 0,
      genreCounts: { horror: 10, karma: 10, detective: 10, drama: 10, scifi: 10, fantasy: 10 },
      elementWeights: { places: {}, objects: {}, anomalies: {}, twists: {} },
      characterFocus: { narrator: 15, c1: 10, c2: 10, c3: 10 },
      episodeFunnel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      modeUsage: { stream: 0, detective: 0 },
      debates: new Array()
    };
    this.state = this.loadData();
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.cfg.storageKey);
      if (raw) return Object.assign({}, this.defaultData, JSON.parse(raw));
    } catch (e) {}
    return JSON.parse(JSON.stringify(this.defaultData));
  }

  saveData() {
    try {
      localStorage.setItem(this.cfg.storageKey, JSON.stringify(this.state));
    } catch (e) {}
  }

  incrementWeight(category, key, amount) {
    if (!key) return;
    if (!this.state.elementWeights[category][key]) {
      this.state.elementWeights[category][key] = 10;
    }
    this.state.elementWeights[category][key] += amount;
  }

  trackEvent(type, data) {
    if (type === 'genre_select') {
      this.state.totalSessions += 1;
      if (this.state.genreCounts[data.genre] !== undefined) this.state.genreCounts[data.genre] += 2;
      if (data.elements) {
        const w = this.cfg.sessionWeight;
        this.incrementWeight('places', data.elements.place, w);
        this.incrementWeight('objects', data.elements.object, w);
        this.incrementWeight('anomalies', data.elements.anomaly, w);
        this.incrementWeight('twists', data.elements.twist, w);
      }
      this.saveData();
    } else if (type === 'chapter_complete' || type === 'timeline_jump') {
      const ep = data.chapter;
      if (this.state.episodeFunnel[ep] !== undefined) this.state.episodeFunnel[ep] += 1;
      if (ep >= 4 && data.elements) {
        const w = this.cfg.lateEpisodeWeight;
        this.incrementWeight('places', data.elements.place, w);
        this.incrementWeight('objects', data.elements.object, w);
        this.incrementWeight('twists', data.elements.twist, w + 1);
      }
      this.saveData();
    } else if (type === 'pov_switch') {
      if (this.state.characterFocus[data.pov] !== undefined) {
        this.state.characterFocus[data.pov] += 1;
        this.saveData();
      }
    } else if (type === 'mode_switch') {
      if (this.state.modeUsage[data.mode] !== undefined) {
        this.state.modeUsage[data.mode] += 1;
        this.saveData();
      }
    }
  }

  trackVote(theory, genre, elements) {
    this.submitDebate(genre, theory, '', elements);
  }

  trackComment(comment, genre, elements) {
    this.submitDebate(genre, 'ความเห็นจากผู้ฟัง', comment, elements);
  }

  submitDebate(genre, theory, comment, activeElements) {
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ' น.';
    this.state.debates.unshift({
      id: 'db-' + Date.now(), genre: genre || 'detective',
      theory: theory, comment: comment, votes: 1, timestamp: timeStr
    });
    if (this.state.debates.length > 50) this.state.debates.pop();
    if (this.state.genreCounts[genre] !== undefined) this.state.genreCounts[genre] += 5;
    if (activeElements) {
      const w = this.cfg.debateWeight;
      this.incrementWeight('places', activeElements.place, w);
      this.incrementWeight('objects', activeElements.object, w);
      this.incrementWeight('twists', activeElements.twist, w + 1);
    }
    this.saveData();
  }

  getWeights() {
    return {
      elements: Object.assign(
        {},
        this.state.elementWeights.places,
        this.state.elementWeights.objects,
        this.state.elementWeights.anomalies,
        this.state.elementWeights.twists
      )
    };
  }

  getReport() {
    return this.state;
  }
}

window.AnalyticsEngine = new AnalyticsManager();
window.BobAnalytics = window.AnalyticsEngine;
      

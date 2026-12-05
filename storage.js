// js/ui/storage.js
const AppStorage = {
  KEY: 'tauhid_masa_settings_v4',

  getDefaults() {
    return {
      lang: 'ms',
      theme: 'dark',
      hijriAdjust: 0,
      tune: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
      savedLocation: null
    };
  },

  load() {
    const defaults = this.getDefaults();
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEY)) || {};
      return {
        ...defaults,
        ...raw,
        tune: { ...defaults.tune, ...(raw.tune || {}) }
      };
    } catch (e) {
      return defaults;
    }
  },

  save(settingsObj) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(settingsObj));
    } catch (e) {}
  }
};

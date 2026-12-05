// js/ui/settings-modal.js
const SettingsModal = {
  formatSigned(val) {
    return val > 0 ? `+${val}` : `${val}`;
  },

  renderControls(userSettings, engine) {
    const dict = I18N[userSettings.lang] || I18N.ms;
    const container = document.getElementById('tune-controls-container');
    const hijriValEl = document.getElementById('val-hijri-adjust');
    if (hijriValEl) {
      hijriValEl.textContent = this.formatSigned(userSettings.hijriAdjust);
    }

    // Dapatkan tarikh Hijri semasa & jam waktu solat terkini dari enjin
    const localData = engine ? engine.getLocalData(new Date()) : null;
    const previewHijriEl = document.getElementById('preview-hijri-date');
    if (previewHijriEl && localData) {
      previewHijriEl.textContent = `${localData.dates.combinedDate.split('|')[0].trim()} (${localData.dates.hijriFull})`;
    }

    if (!container) return;
    container.innerHTML = AppRenderer.prayerKeys.map(key => {
      const val = userSettings.tune[key] || 0;
      const liveTime = localData && localData.prayers[key] ? localData.prayers[key] : '--:--';
      return `
        <div class="tune-item">
          <div class="tune-header-row">
            <span class="tune-name">${dict.prayers[key]}</span>
            <span class="tune-live-time" id="preview-time-${key}">${liveTime}</span>
          </div>
          <div class="stepper-control">
            <button type="button" class="btn-step" data-type="prayer" data-key="${key}" data-step="-1" aria-label="Kurang">&minus;</button>
            <span class="step-display" id="val-tune-${key}">${this.formatSigned(val)}</span>
            <button type="button" class="btn-step" data-type="prayer" data-key="${key}" data-step="1" aria-label="Tambah">+</button>
          </div>
        </div>
      `;
    }).join('');
  },

  init(userSettings, engine, onSettingChanged) {
    const overlay = document.getElementById('settings-overlay');
    if (!overlay) return;

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      this.renderControls(userSettings, engine);
      overlay.classList.remove('hidden');
    });

    const closeOverlay = () => overlay.classList.add('hidden');
    document.getElementById('btn-close-settings').addEventListener('click', closeOverlay);
    document.getElementById('btn-done-settings').addEventListener('click', closeOverlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeOverlay();
    });

    // Sasarkan .modal-body khusus di dalam #settings-overlay sahaja
    const settingsBody = overlay.querySelector('.modal-body');
    if (settingsBody) {
      settingsBody.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-step');
        if (!btn) return;

        const type = btn.dataset.type;
        const step = Number(btn.dataset.step);

        if (type === 'hijri') {
          userSettings.hijriAdjust = Math.min(5, Math.max(-5, (userSettings.hijriAdjust || 0) + step));
        } else if (type === 'prayer') {
          const key = btn.dataset.key;
          const nextVal = Math.min(30, Math.max(-30, (userSettings.tune[key] || 0) + step));
          userSettings.tune[key] = nextVal;
        }

        onSettingChanged();
        this.renderControls(userSettings, engine);
      });
    }

    document.getElementById('btn-reset-settings').addEventListener('click', () => {
      userSettings.hijriAdjust = 0;
      userSettings.tune = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
      onSettingChanged();
      this.renderControls(userSettings, engine);
    });
  }
};

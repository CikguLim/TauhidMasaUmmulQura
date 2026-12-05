// js/ui/renderer.js
const AppRenderer = {
  prayerKeys: ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'],

  applyLanguage(lang, isCustomLoc, placeName, coords) {
    const dict = I18N[lang] || I18N.ms;
    document.documentElement.lang = lang;
    //document.getElementById('lang-label').textContent = lang === 'ms' ? 'MY / EN' : 'EN / MY';
    document.getElementById('lang-label').textContent = lang === 'ms' ? 'EN' : 'MY';

    // Label Utama Header & Kad
    document.getElementById('ui-title').textContent = dict.title;
    document.getElementById('ui-subtitle').textContent = dict.subtitle;
    document.getElementById('makkah-badge').textContent = dict.makkahBadge;
    document.getElementById('makkah-title').textContent = dict.makkahTitle;

    // Label Panel Waktu Solat Lokasi Semasa
    const activeLocName = (isCustomLoc && placeName) ? placeName : dict.localTitleDefault;
    const prayerTitleEl = document.getElementById('prayer-panel-title');
    const prayerLocEl = document.getElementById('prayer-panel-loc');
    if (prayerTitleEl) prayerTitleEl.textContent = dict.prayerPanelTitle;
    if (prayerLocEl) prayerLocEl.textContent = activeLocName;

    // Label Bar Carian & Butang Footer
    document.getElementById('city-search-input').placeholder = dict.searchPlaceholder;
    document.getElementById('btn-search-city').textContent = dict.btnSearch;
    document.getElementById('btn-detect-location').textContent = dict.btnDetect;
    const btnDefaultLoc = document.getElementById('btn-default-location');
    if (btnDefaultLoc) btnDefaultLoc.textContent = dict.btnDefaultLoc;

    if (isCustomLoc && placeName) {
      document.getElementById('local-title').textContent = placeName;
      document.getElementById('coords-display').textContent =
        `${dict.coordsLabel} ${coords[0].toFixed(4)}°, ${coords[1].toFixed(4)}°`;
    } else {
      document.getElementById('local-title').textContent = dict.localTitleDefault;
      document.getElementById('coords-display').textContent = dict.coordsDefault;
    }

    // Label Modal Tetapan
    document.getElementById('modal-title').textContent = dict.modalTitle;
    document.getElementById('autosave-indicator').textContent = dict.autosaveActive;
    document.getElementById('label-hijri-adj').textContent = dict.labelHijriAdj;
    document.getElementById('label-prayer-adj').textContent = dict.labelPrayerAdj;
    document.getElementById('btn-reset-settings').textContent = dict.btnReset;
    document.getElementById('btn-done-settings').textContent = dict.btnDone;

    // Kemas kini Modal Informasi (i)
    this.renderInfoModal(lang);
  },

  renderInfoModal(lang) {
    const dict = I18N[lang] || I18N.ms;
    const titleEl = document.getElementById('info-modal-title');
    const btnEl = document.getElementById('btn-done-info');
    const container = document.getElementById('info-modal-body');

    if (titleEl) titleEl.textContent = dict.infoTitle;
    if (btnEl) btnEl.textContent = dict.infoBtnClose;
    if (!container || !dict.infoPoints) return;

    container.innerHTML = dict.infoPoints.map((pt, index) => {
      const cleanTitle = pt.title.replace(/^\d+\.\s*/, '');
      return `
        <div class="info-card-item">
          <div class="info-num-badge">${index + 1}</div>
          <div class="info-text-wrap">
            <h4>${cleanTitle}</h4>
            <p>${pt.desc}</p>
          </div>
        </div>
      `;
    }).join('');
  },

  renderPrayerGrid(containerId, prayersObj, lang) {
    const dict = I18N[lang] || I18N.ms;
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = this.prayerKeys.map(key => `
      <div class="prayer-item">
        <span>${dict.prayers[key]}</span>
        <strong>${prayersObj[key]}</strong>
      </div>
    `).join('');
  },

  renderClocksAndDates(engine, lang) {
    const dict = I18N[lang] || I18N.ms;
    const now = new Date();
    const makkah = engine.getMakkahCenterData(now);
    const local = engine.getLocalData(now);

    // Paparan Pusat Ummul Qura Makkah (+0)
    document.getElementById('makkah-clock').textContent = makkah.clock;
    document.getElementById('makkah-day').textContent = makkah.dates.dayName;
    document.getElementById('makkah-clock-ampm').textContent = makkah.clockAmPm;
    document.getElementById('makkah-combined-date').textContent = makkah.dates.combinedDate;
    document.getElementById('makkah-hijri-full').textContent = makkah.dates.hijriFull;
    document.getElementById('makkah-status').textContent = makkah.statusText;

    // Paparan Lokasi Semasa Setempat
    document.getElementById('local-zone-badge').textContent = `${dict.zonePrefix} ${local.zone}`;
    document.getElementById('local-method-badge').textContent = local.methodName;
    document.getElementById('local-clock').textContent = local.clock;
    document.getElementById('local-day').textContent = local.dates.dayName;
    document.getElementById('local-clock-ampm').textContent = local.clockAmPm;
    document.getElementById('local-combined-date').textContent = local.dates.combinedDate;
    document.getElementById('local-hijri-full').textContent = local.dates.hijriFull;
    document.getElementById('local-status').textContent = local.statusText;

    // Paparan Jadual Waktu Solat Sebaris Khusus Lokasi Semasa
    this.renderPrayerGrid('local-prayers', local.prayers, lang);
  }
};
